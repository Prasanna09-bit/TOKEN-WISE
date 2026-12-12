import { importCodex } from "./codex.js";
import fs from "node:fs";
import path from "node:path";
import { profile, renderProfile } from "./profile.js";
import { loadTrace, reconstruct, TelemetrySession } from "./trace.js";
import { readJsonFileSafely, resolveSafeSubpath } from "../security/guards.js";

const usage = "Usage: tokenwise inspect FILE [--format json] [--adapter codex [--synthetic]] | telemetry import FILE | telemetry sessions | telemetry export ID | telemetry delete ID | stats | doctor";
export function runTelemetry(args: string[], root: string): number {
  const [command, action, arg, ...rest] = args;
  if (action === "--help" || (command === "telemetry" && !action)) {
    console.log(usage);
    return 0;
  }
  if (command === "inspect" && action && (args.length === 2 || (arg === "--format" && rest.length === 1 && rest[0] === "json"))) {
    const reports = reconstruct(loadTrace(path.resolve(root, action))).map(session => profile(session));
    console.log(arg ? JSON.stringify(reports, null, 2) : reports.map(renderProfile).join("\n\n"));
    return 0;
  }
  if (command === "inspect" && action) {
    const flags = args.slice(2).join(" ");
    if (!["--adapter codex", "--adapter codex --format json", "--adapter codex --synthetic",
        "--adapter codex --synthetic --format json"].includes(flags)) throw new Error(usage);
    const imported = importCodex(path.resolve(root, action),
      flags.includes("--synthetic") ? "synthetic_fixture" : "real_imported");
    const { events, ...metadata } = imported;
    const reports = reconstruct(events).map(session => profile(session));
    const summary = { ...metadata, imported_events: events.length };
    console.log(flags.endsWith("--format json")
      ? JSON.stringify({ source: summary, reports }, null, 2)
      : [`Source ${summary.format}: ${summary.imported_events} imported, ${summary.unsupported} unsupported, ${summary.duplicates} duplicates`,
        ...reports.map(renderProfile)].join("\n\n"));
    return 0;
  }
  const store = resolveSafeSubpath(root, "tmp/tokenwise-telemetry");
  if (command === "doctor" && args.length === 1) {
    console.log("Canonical JSON and JSONL import available. Codex exec JSONL inspection available. Continuous observation unavailable.");
    return 0;
  }
  if ((command === "stats" && args.length === 1) || (command === "telemetry" && action === "sessions" && args.length === 2)) {
    const files = fs.existsSync(store) ? fs.readdirSync(store, { withFileTypes: true })
      .filter(file => file.isFile() && file.name.endsWith(".json")).map(file => file.name).sort() : [];
    const summaries = files.map(file => {
      const session = TelemetrySession.parse(readJsonFileSafely(store, file, 16 * 1024 * 1024));
      return command === "stats" ? profile(session) : { session_id: session.session_id, origin: session.origin, events: session.events.length };
    });
    console.log(JSON.stringify(summaries, null, 2));
    return 0;
  }
  if (command === "telemetry" && action === "import" && arg && !rest.length) {
    const sessions = reconstruct(loadTrace(path.resolve(root, arg)));
    for (const session of sessions) profile(session);
    fs.mkdirSync(store, { recursive: true, mode: 0o700 });
    for (const session of sessions) {
      const target = resolveSafeSubpath(store, `${session.session_id}.json`);
      const serialized = JSON.stringify(session);
      if (fs.existsSync(target) && fs.readFileSync(target, "utf8") === serialized) continue;
      fs.writeFileSync(target, serialized, { flag: "wx", mode: 0o600 });
    }
    console.log(`Imported ${sessions.length} session(s)`);
    return 0;
  }
  if (command === "telemetry" && (action === "export" || action === "delete") &&
      arg && /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$/.test(arg) && !rest.length) {
    const name = `${arg}.json`;
    const session = TelemetrySession.parse(readJsonFileSafely(store, name, 16 * 1024 * 1024));
    if (session.session_id !== arg) throw new Error("Stored session ID mismatch");
    if (action === "export") {
      console.log(JSON.stringify({ schema_version: "telemetry.import.v1", events: session.events }, null, 2));
    } else {
      fs.unlinkSync(resolveSafeSubpath(store, name));
      console.log(`Deleted ${arg}`);
    }
    return 0;
  }
  throw new Error(usage);
}
