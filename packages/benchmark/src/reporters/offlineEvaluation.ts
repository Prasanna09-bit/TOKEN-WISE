import os from "node:os";
import { BenchmarkExperimentSchema, BenchmarkRunSchema } from "../schemas/benchmark.js";
import { buildBenchmarkReport } from "./reportGenerator.js";
import { computeSha256 } from "../security/guards.js";

export interface OfflineEvaluation {
  task_id: string;
  group_id: string;
  run_id: string;
  duration_ms: number;
  validation_ms: number;
  passed: boolean;
  status?: "skipped" | "blocked";
  score: number;
  evidence: string;
}

export function sharedOfflineReport(experiment_id: string, fingerprint: string, name: string,
  evaluations: OfflineEvaluation[], reproduction: string, evaluationKind: "retrieval evidence" | "deterministic output") {
  const taskIds = [...new Set(evaluations.map(row => row.task_id))];
  const groups = [...new Set(evaluations.map(row => row.group_id))];
  const experiment = BenchmarkExperimentSchema.parse({
    schema_version: "benchmark.experiment.v1", experiment_id, name,
    description: `Offline ${evaluationKind} validation`, task_ids: taskIds, execution_mode: "offline_fixture",
    groups: groups.map((id, index) => ({ group_id: id, label: id, kind: index === 0 ? "baseline" : "tokenwise_runtime", profile: "none" })),
    environment_constraints: { allow_network: false }, usage_collection: "fixture_replay",
    quality_scoring: "deterministic_validators",
  });
  const stamp = new Date().toISOString();
  const origin = "synthetic_fixture";
  const unavailable = (unit: string) => ({ unit, value: null, provenance: "unavailable", source: null, origin });
  const runs = evaluations.map(row => BenchmarkRunSchema.parse({
    schema_version: "benchmark.run.v1", run_id: row.run_id, experiment_id, task_id: row.task_id,
    task_revision: fingerprint, repetition_index: 1, execution_mode: "offline_fixture", data_origin: origin,
    group_id: row.group_id, optimization_profile: "none", model_id: null, agent_id: null, agent_version: null,
    repo_revision: "local-workspace", environment: { os: os.platform(), arch: os.arch(), node_version: process.version },
    config_fingerprint: fingerprint, started_at: stamp, ended_at: stamp, status: row.passed ? "success" : (row.status ?? "failed"), usage: null,
    instruction_overhead: { profile: "none", profile_hash: null, estimated_instruction_tokens: unavailable("tokens"),
      included_in_provider_input: false, measurement_method: "unavailable" },
    latency_ms: { value: row.duration_ms, unit: "ms", provenance: "measured", source: "runner_clock", origin },
    quality: { status: row.passed ? "PASS" : "FAIL", critical_passed: row.passed, score: row.score, validators: [{
      validator_id: "independent-evaluation-v1", type: evaluationKind, passed: row.passed, score: row.score,
      criticality: "critical", evidence: row.evidence, failure_reason: row.passed ? null : "Required validation did not pass", duration_ms: row.validation_ms,
    }] },
    tool_calls: unavailable("count"), retries: unavailable("count"), errors: [], warnings: [], artifact_refs: [],
    reproducibility: { fixture_hash: fingerprint, config_fingerprint: fingerprint,
      functional_digest: computeSha256(JSON.stringify([row.run_id, row.passed, row.score])) },
  }));
  return buildBenchmarkReport({
    experiment, configFingerprint: fingerprint, runs,
    tasks: taskIds.map(task_id => ({ task: { task_id, revision: fingerprint }, fixtureHash: fingerprint })),
  }, [reproduction], evaluationKind);
}
