import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { finished } from "node:stream/promises";

export function summarizeJsonl(text) {
  if (!text.trim()) return "unavailable";
  try {
    const events = text.trimEnd().split(/\r?\n/).map(line => JSON.parse(line));
    return events.at(-1)?.type === "turn.completed" ? "complete" : "incomplete";
  } catch {
    return text.endsWith("\n") ? "malformed" : "incomplete";
  }
}

export function summarizeAttempts(rows) {
  const success = rows.filter(row => row.outcome === "passed").length;
  const complete = rows.every(({ usage }) => usage &&
    [usage.input, usage.output, usage.cached, usage.reasoning].every(n => Number.isSafeInteger(n) && n >= 0) &&
    usage.cached <= usage.input && usage.reasoning <= usage.output &&
    (usage.total === undefined || usage.total === usage.input + usage.output));
  const total = complete ? rows.reduce((n, { usage }) => n + usage.input + usage.output, 0) : null;
  const uncached = complete ? rows.reduce((n, { usage }) => n + usage.input - usage.cached, 0) : null;
  return { attempted: rows.length, success, total, uncached, perSuccess: success && total !== null ? total / success : null };
}

export function comparePair(a, b) {
  if (a.task !== b.task || a.group !== "A" || b.group !== "B") throw new Error("Invalid pair");
  const baseline = summarizeAttempts([a]).total;
  const treatment = summarizeAttempts([b]).total;
  return { task: a.task, baselineOutcome: a.outcome, treatmentOutcome: b.outcome,
    difference: baseline === null || treatment === null ? null : treatment - baseline,
    reduction: baseline > 0 && treatment !== null ? (baseline - treatment) / baseline : null };
}

// Host-side offline qualification interface. Only launches Node with deterministic mock code.
export async function runMock({ cwd, evidence, label, source, timeoutMs, signal }) {
  if (!/^[a-z0-9-]+$/.test(label) || !Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 180000) {
    throw new Error("Invalid mock invocation");
  }
  const directory = fs.realpathSync(cwd);
  const outputRoot = fs.realpathSync(evidence);
  const outputRelative = path.relative(directory, outputRoot);
  if (!path.isAbsolute(outputRelative) && outputRelative !== ".." && !outputRelative.startsWith(".." + path.sep)) {
    throw new Error("Evidence directory must be outside the mock workspace");
  }
  // Reserve the attempt before spawning. A prior failure still consumes this ID.
  const attempt = path.join(outputRoot, label);
  fs.mkdirSync(attempt);
  const start = new Date();
  fs.writeFileSync(path.join(attempt, "started.json"), JSON.stringify({ start: start.toISOString() }), { flag: "wx" });
  const stdout = fs.createWriteStream(path.join(attempt, "stdout.jsonl"), { flags: "wx" });
  const stderr = fs.createWriteStream(path.join(attempt, "stderr.txt"), { flags: "wx" });
  const flushed = Promise.all([finished(stdout), finished(stderr)]);
  const child = spawn(process.execPath, ["--eval", source], {
    cwd: directory, shell: false, windowsHide: true, detached: process.platform !== "win32",
    env: process.platform === "win32" ? { SystemRoot: process.env.SystemRoot } : {},
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.pipe(stdout);
  child.stderr.pipe(stderr);
  let launchError;
  child.on("error", error => { launchError = error.code ?? "unknown"; });
  let stopped;
  let terminationAccepted;
  let terminationStatus;
  let terminationDiagnostic;
  const stop = reason => {
    if (stopped || !child.pid || child.exitCode !== null || child.signalCode !== null) return;
    stopped = reason;
    if (process.platform === "win32") {
      const taskkill = path.join(process.env.SystemRoot, "System32", "taskkill.exe");
      const result = spawnSync(taskkill, ["/PID", String(child.pid), "/T", "/F"], { windowsHide: true, timeout: 10000 });
      terminationAccepted = result.status === 0;
      terminationStatus = result.error?.code ?? result.status;
      terminationDiagnostic = Buffer.concat([result.stdout ?? Buffer.alloc(0), result.stderr ?? Buffer.alloc(0)])
        .toString("utf8").trim().slice(0, 500);
    } else {
      try {
        process.kill(-child.pid, "SIGKILL");
        terminationAccepted = true;
      } catch {
        terminationAccepted = false;
      }
    }
    if (!terminationAccepted) child.kill("SIGKILL");
  };
  const onAbort = () => stop("cancelled");
  const timer = setTimeout(() => stop("timeout"), timeoutMs);
  signal?.addEventListener("abort", onAbort, { once: true });
  if (signal?.aborted) onAbort();
  // An error event is captured separately. The close callback also fires on spawn failure.
  const [exitCode, exitSignal] = await new Promise(resolve => child.once("close", (...args) => resolve(args)));
  clearTimeout(timer);
  signal?.removeEventListener("abort", onAbort);
  await flushed;
  const output = summarizeJsonl(fs.readFileSync(path.join(attempt, "stdout.jsonl"), "utf8"));
  const result = {
    origin: "offline_mock", start: start.toISOString(), end: new Date().toISOString(),
    pid: child.pid, exitCode, exitSignal, launchError, terminationAccepted, terminationStatus, terminationDiagnostic, output,
    outcome: launchError ? "launch_failure" : stopped ?? (exitCode !== 0 ? "execution_failure" : output),
  };
  fs.writeFileSync(path.join(attempt, "result.json"), JSON.stringify(result, null, 2), { flag: "wx" });
  return result;
}

if (process.argv[1] && path.basename(process.argv[1]) === "c3-supervisor.mjs") {
  if (process.argv[2] !== "--launch") throw new Error("Use the targeted offline test command for qualification");
  console.error("Launch blocked: live execution is disabled in P1 pending model entitlement, isolation and explicit authorization.");
  process.exitCode = 2;
}
