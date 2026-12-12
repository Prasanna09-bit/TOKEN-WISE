import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { QualityStatusSchema, ValidatorConfig, ValidatorResult } from "../schemas/benchmark.js";
import { assertNoPrototypePollution, readTextFileBounded, resolveSafeSubpath } from "../security/guards.js";

export interface ValidationSubject {
  workspaceDir: string;
  outputText: string;
  exitCode: number;
  satisfiedCriteriaIds: string[];
  maxOutputBytes: number;
}

export interface QualityEvaluation {
  status: typeof QualityStatusSchema._type;
  critical_passed: boolean;
  score: number;
  validators: ValidatorResult[];
}

function getNestedField(obj: Record<string, unknown>, dottedPath: string): { found: boolean; value: unknown } {
  const parts = dottedPath.split(".");
  let cursor: unknown = obj;
  for (const part of parts) {
    if (cursor === null || typeof cursor !== "object" || Array.isArray(cursor)) {
      return { found: false, value: undefined };
    }
    const rec = cursor as Record<string, unknown>;
    if (!(part in rec)) {
      return { found: false, value: undefined };
    }
    cursor = rec[part];
  }
  return { found: true, value: cursor };
}

function runSingleValidator(config: ValidatorConfig, subject: ValidationSubject): ValidatorResult {
  const start = performance.now();
  const finish = (passed: boolean, score: number, evidence: string, failure_reason: string | null): ValidatorResult => ({
    validator_id: config.id,
    type: config.type,
    passed,
    score,
    criticality: config.criticality,
    evidence,
    failure_reason,
    duration_ms: Number((performance.now() - start).toFixed(3)),
  });

  try {
    switch (config.type) {
      case "exact_output": {
        const actual = config.trim ? subject.outputText.trim() : subject.outputText;
        const expected = config.trim ? config.expected.trim() : config.expected;
        const passed = actual === expected;
        return finish(
          passed,
          passed ? 1 : 0,
          passed ? "Output matches expected string exactly" : `Expected '${expected.slice(0, 80)}'`,
          passed ? null : "Exact output mismatch"
        );
      }

      case "normalized_text": {
        const hay = config.case_sensitive ? subject.outputText : subject.outputText.toLowerCase();
        const missing = config.required_substrings.filter((sub) => {
          const needle = config.case_sensitive ? sub : sub.toLowerCase();
          return !hay.includes(needle);
        });
        const words = subject.outputText.trim() ? subject.outputText.trim().split(/\s+/).length : 0;
        const overWords = config.max_words !== undefined && words > config.max_words;
        const matchedCount = config.required_substrings.length - missing.length;
        const ratio = matchedCount / config.required_substrings.length;
        const passed = missing.length === 0 && !overWords;
        const reasons: string[] = [];
        if (missing.length > 0) reasons.push(`Missing required substrings: ${missing.join(", ")}`);
        if (overWords) reasons.push(`Word count ${words} exceeds max_words ${config.max_words}`);
        return finish(
          passed,
          passed ? 1 : overWords && missing.length === 0 ? 0.5 : ratio,
          `Matched ${matchedCount}/${config.required_substrings.length} required substrings (${words} words)`,
          reasons.length > 0 ? reasons.join("; ") : null
        );
      }

      case "forbidden_patterns": {
        const hay = config.case_sensitive ? subject.outputText : subject.outputText.toLowerCase();
        const hits = config.patterns.filter((pat) => hay.includes(config.case_sensitive ? pat : pat.toLowerCase()));
        const passed = hits.length === 0;
        return finish(
          passed,
          passed ? 1 : 0,
          passed ? "No forbidden patterns detected" : `Detected forbidden pattern(s): ${hits.join(", ")}`,
          passed ? null : `Forbidden pattern(s) matched: ${hits.join(", ")}`
        );
      }

      case "json_fields": {
        let parsed: unknown;
        try {
          parsed = JSON.parse(subject.outputText);
          assertNoPrototypePollution(parsed);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          return finish(false, 0, "Output is not valid JSON", `Malformed JSON output: ${msg}`);
        }
        if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
          return finish(false, 0, "Parsed JSON is not an object", "Expected top-level JSON object");
        }
        const rec = parsed as Record<string, unknown>;
        const missing = config.required_fields.filter((f) => !getNestedField(rec, f).found);
        const mismatches: string[] = [];
        if (config.expected_values) {
          for (const [k, expectedVal] of Object.entries(config.expected_values)) {
            const got = getNestedField(rec, k);
            if (!got.found || JSON.stringify(got.value) !== JSON.stringify(expectedVal)) {
              mismatches.push(`${k}: expected ${JSON.stringify(expectedVal)}, got ${JSON.stringify(got.value)}`);
            }
          }
        }
        const passed = missing.length === 0 && mismatches.length === 0;
        const reasons: string[] = [];
        if (missing.length > 0) reasons.push(`Missing fields: ${missing.join(", ")}`);
        if (mismatches.length > 0) reasons.push(`Value mismatches: ${mismatches.join("; ")}`);
        return finish(
          passed,
          passed ? 1 : 0,
          passed ? `All ${config.required_fields.length} JSON fields verified` : reasons.join("; "),
          passed ? null : reasons.join("; ")
        );
      }

      case "file_check": {
        const target = resolveSafeSubpath(subject.workspaceDir, config.path);
        const exists = fs.existsSync(target) && fs.lstatSync(target).isFile();
        if (config.must_exist && !exists) {
          return finish(false, 0, `File missing: ${config.path}`, `Expected file does not exist: ${config.path}`);
        }
        if (!config.must_exist && !exists) {
          return finish(true, 1, `File absent as expected: ${config.path}`, null);
        }
        const content = readTextFileBounded(subject.workspaceDir, config.path, subject.maxOutputBytes);
        const missing = config.contains.filter((c) => !content.includes(c));
        const forbidden = config.not_contains.filter((nc) => content.includes(nc));
        const passed = missing.length === 0 && forbidden.length === 0;
        const reasons: string[] = [];
        if (missing.length > 0) reasons.push(`Missing expected content: ${missing.join(", ")}`);
        if (forbidden.length > 0) reasons.push(`Forbidden content found: ${forbidden.join(", ")}`);
        return finish(
          passed,
          passed ? 1 : 0,
          passed ? `File check passed for ${config.path}` : reasons.join("; "),
          passed ? null : reasons.join("; ")
        );
      }

      case "exit_code": {
        const passed = subject.exitCode === config.expected_code;
        return finish(
          passed,
          passed ? 1 : 0,
          `Observed exit code ${subject.exitCode} (expected ${config.expected_code})`,
          passed ? null : `Exit code ${subject.exitCode} !== ${config.expected_code}`
        );
      }

      case "node_test": {
        const testPath = resolveSafeSubpath(subject.workspaceDir, config.test_file);
        if (!fs.existsSync(testPath) || !fs.lstatSync(testPath).isFile()) {
          return finish(false, 0, `Test file missing: ${config.test_file}`, `Missing test file: ${config.test_file}`);
        }
        // Execute strictly via node --test without shell interpolation and with minimal env.
        execFileSync(process.execPath, ["--test", testPath], {
          cwd: subject.workspaceDir,
          shell: false,
          timeout: config.timeout_ms,
          maxBuffer: 1024 * 1024,
          env: {
            PATH: process.env.PATH ?? "",
            SystemRoot: process.env.SystemRoot ?? "",
          },
          stdio: "pipe",
        });
        return finish(true, 1, `Node test suite passed: ${config.test_file}`, null);
      }

      case "acceptance_criteria": {
        const satisfied = new Set(subject.satisfiedCriteriaIds);
        const missing = config.required_ids.filter((id) => !satisfied.has(id));
        const passed = missing.length === 0;
        const score = (config.required_ids.length - missing.length) / config.required_ids.length;
        return finish(
          passed,
          score,
          `Satisfied ${config.required_ids.length - missing.length}/${config.required_ids.length} criteria`,
          passed ? null : `Unmet acceptance criteria: ${missing.join(", ")}`
        );
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return finish(false, 0, "Validator threw an error", msg);
  }
}

/**
 * Evaluate all configured validators independently.
 * A critical validator failure forces overall status = FAIL regardless of average score.
 */
export function evaluateQualityValidators(
  configs: ValidatorConfig[],
  subject: ValidationSubject
): QualityEvaluation {
  const results = configs.map((cfg) => runSingleValidator(cfg, subject));
  const criticalFailures = results.filter((r) => r.criticality === "critical" && !r.passed);
  const advisoryFailures = results.filter((r) => r.criticality === "advisory" && !r.passed);
  const criticalPassed = criticalFailures.length === 0;

  const avgScore =
    results.length > 0
      ? Number((results.reduce((sum, r) => sum + r.score, 0) / results.length).toFixed(4))
      : 0;

  let status: QualityEvaluation["status"] = "PASS";
  if (!criticalPassed) {
    status = "FAIL";
  } else if (advisoryFailures.length > 0) {
    status = "PARTIAL";
  }

  return {
    status,
    critical_passed: criticalPassed,
    score: avgScore,
    validators: results,
  };
}
