import fs from "node:fs";
import path from "node:path";
import { BenchmarkTask, BenchmarkTaskSchema } from "../schemas/benchmark.js";
import {
  hashDirectorySafely,
  readJsonFileSafely,
  resolveSafeSubpath,
} from "../security/guards.js";

export interface LoadedTask {
  task: BenchmarkTask;
  taskFile: string;
  fixtureDir: string;
  fixtureHash: string;
  fixtureBytes: number;
}

/** Discover and validate all JSON task definitions under benchmarks/tasks/. */
export function loadTaskRegistry(repoRoot: string): Map<string, LoadedTask> {
  const tasksDir = resolveSafeSubpath(repoRoot, path.join("benchmarks", "tasks"));
  if (!fs.existsSync(tasksDir)) {
    throw new Error(`Benchmark tasks directory not found: ${tasksDir}`);
  }

  const entries = fs
    .readdirSync(tasksDir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".json"))
    .sort((a, b) => a.name.localeCompare(b.name));

  const registry = new Map<string, LoadedTask>();

  for (const entry of entries) {
    const relTaskFile = path.join("benchmarks", "tasks", entry.name);
    const raw = readJsonFileSafely(repoRoot, relTaskFile);
    const parsed = BenchmarkTaskSchema.safeParse(raw);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
      throw new Error(`Invalid task definition in ${relTaskFile}: ${issues}`);
    }

    const task = parsed.data;
    if (registry.has(task.task_id)) {
      throw new Error(`Duplicate task_id '${task.task_id}' in ${relTaskFile}`);
    }

    const fixtureDir = resolveSafeSubpath(repoRoot, task.fixture_ref);
    if (!fs.existsSync(fixtureDir) || !fs.statSync(fixtureDir).isDirectory()) {
      throw new Error(`Fixture directory not found for ${task.task_id}: ${task.fixture_ref}`);
    }

    const { hash, totalBytes } = hashDirectorySafely(fixtureDir, task.execution_constraints.max_fixture_bytes);
    if (totalBytes > task.execution_constraints.max_fixture_bytes) {
      throw new Error(
        `Fixture size (${totalBytes} bytes) exceeds max_fixture_bytes (${task.execution_constraints.max_fixture_bytes}) for ${task.task_id}`
      );
    }

    registry.set(task.task_id, {
      task,
      taskFile: relTaskFile.replace(/\\/g, "/"),
      fixtureDir,
      fixtureHash: hash,
      fixtureBytes: totalBytes,
    });
  }

  return registry;
}

export function selectTasksFromRegistry(
  registry: Map<string, LoadedTask>,
  selection: "*" | string[]
): LoadedTask[] {
  if (selection === "*") {
    return Array.from(registry.values()).sort((a, b) => a.task.task_id.localeCompare(b.task.task_id));
  }
  const selected: LoadedTask[] = [];
  for (const id of selection) {
    const found = registry.get(id);
    if (!found) {
      throw new Error(`Unknown benchmark task_id '${id}'. Available: ${Array.from(registry.keys()).join(", ")}`);
    }
    selected.push(found);
  }
  return selected;
}
