import path from "node:path";
import { pathToFileURL } from "node:url";
import { InstructionOverhead, OptimizationProfile } from "../schemas/benchmark.js";
import { createMetricValue, DataOrigin } from "../schemas/provenance.js";
import { computeSha256 } from "../security/guards.js";

interface TokenWiseCliExports {
  estimateTokens: (text: string) => number;
  packProfile: (repoDir: string, profileName: string, opts?: { compact?: boolean }) => string;
}

const PACKABLE_PROFILES = new Set(["lite", "core", "coding", "research", "mcp", "delegation", "full"]);

async function loadCliExports(repoRoot: string): Promise<TokenWiseCliExports> {
  const cliPath = path.join(repoRoot, "tools", "tokenwise.mjs");
  const mod = (await import(pathToFileURL(cliPath).href)) as TokenWiseCliExports;
  return mod;
}

/**
 * Measure static instruction footprint using the existing tools/tokenwise.mjs compiler.
 * Avoids introducing a second incompatible profile compiler.
 */
export async function measureProfileOverhead(params: {
  repoRoot: string;
  profile: OptimizationProfile;
  compact?: boolean;
  includedInProviderInput: boolean;
  origin: DataOrigin;
}): Promise<InstructionOverhead> {
  const { repoRoot, profile, compact = false, includedInProviderInput, origin } = params;

  if (profile === "none" || profile === "runtime" || profile === "competitor") {
    return {
      profile,
      profile_hash: null,
      estimated_instruction_tokens: createMetricValue({
        value: 0,
        unit: "tokens",
        provenance: "estimated",
        source: "cli_audit",
        origin,
        notes:
          profile === "none"
            ? "Baseline without TokenWise instruction overhead"
            : `No static markdown profile packed for '${profile}'`,
      }),
      included_in_provider_input: includedInProviderInput,
      measurement_method: "static_profile_none",
    };
  }

  if (!PACKABLE_PROFILES.has(profile)) {
    throw new Error(`Unsupported pack profile: ${profile}`);
  }

  const cli = await loadCliExports(repoRoot);
  const bundled = cli.packProfile(repoRoot, profile, { compact });
  const tokens = cli.estimateTokens(bundled);
  const hash = computeSha256(bundled);

  return {
    profile,
    profile_hash: hash,
    estimated_instruction_tokens: createMetricValue({
      value: tokens,
      unit: "tokens",
      provenance: "estimated",
      source: "cli_audit",
      origin,
      notes: `Estimated (~4 chars/token) via tools/tokenwise.mjs packProfile('${profile}', compact=${compact})`,
    }),
    included_in_provider_input: includedInProviderInput,
    measurement_method: "tokenwise_pack_char_estimate",
  };
}

/**
 * Compute effective total tokens including instruction overhead exactly once.
 * Never adds static overhead if provider usage already billed those instructions.
 */
export function computeEffectiveTotalTokens(params: {
  usageTotalTokens: number | null;
  overhead: InstructionOverhead;
}): { total: number | null; includesOverheadOnce: boolean; note: string } {
  const { usageTotalTokens, overhead } = params;
  if (usageTotalTokens === null) {
    return {
      total: null,
      includesOverheadOnce: false,
      note: "Usage total_tokens is unavailable; effective total cannot be computed.",
    };
  }
  const overheadTokens = overhead.estimated_instruction_tokens.value ?? 0;
  if (overhead.included_in_provider_input) {
    return {
      total: usageTotalTokens,
      includesOverheadOnce: true,
      note: "Instruction overhead is already included in provider-reported input_tokens (not added again).",
    };
  }
  return {
    total: usageTotalTokens + overheadTokens,
    includesOverheadOnce: true,
    note: `Added static instruction overhead (${overheadTokens} est. tokens) once because trace excluded system prompt.`,
  };
}
