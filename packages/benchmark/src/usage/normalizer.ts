import { isDeepStrictEqual } from "node:util";
import { z } from "zod";
import {
  createMetricValue,
  DataOrigin,
  DataOriginSchema,
  MetricValue,
  ProvenanceKind,
  unavailableMetric,
} from "../schemas/provenance.js";
import { AccountingSemantics, CanonicalUsage, CanonicalUsageSchema } from "../schemas/usage.js";
import { redactSensitiveValue } from "../security/guards.js";

export const SupportedProviderSchema = z.enum([
  "openai_chat",
  "openai_responses",
  "anthropic",
  "gemini",
  "generic",
]);
export type SupportedProvider = z.infer<typeof SupportedProviderSchema>;

export interface ModelPricingEntry {
  model_id: string;
  provider: SupportedProvider;
  currency: "USD";
  source_date: string;
  source_url: string;
  input_per_1m: number;
  cached_read_per_1m: number | null;
  cache_creation_per_1m: number | null;
  output_per_1m: number;
}

export interface UsageEventInput {
  event_id?: string | undefined;
  provider: string;
  mode?: "incremental" | "cumulative" | undefined;
  origin: DataOrigin;
  model_id?: string | null | undefined;
  latency_ms?: number | null | undefined;
  provider_cost_usd?: number | null | undefined;
  tool_related_tokens?: number | null | undefined;
  payload: unknown;
}

export interface NormalizeOptions {
  pricingTable?: ReadonlyMap<string, ModelPricingEntry>;
}

const NonNegIntSchema = z.number().finite().nonnegative();

function readOptionalNum(obj: Record<string, unknown>, key: string, context: string): number | undefined {
  if (!(key in obj) || obj[key] === undefined || obj[key] === null) {
    return undefined;
  }
  const parsed = NonNegIntSchema.safeParse(obj[key]);
  if (!parsed.success) {
    throw new Error(`Invalid numeric field '${context}.${key}': expected finite non-negative number`);
  }
  return parsed.data;
}

function asRecord(val: unknown, label: string): Record<string, unknown> {
  if (val === null || typeof val !== "object" || Array.isArray(val)) {
    throw new Error(`Malformed ${label}: expected JSON object`);
  }
  return val as Record<string, unknown>;
}

function metricOrUnavailable(
  val: number | undefined,
  unit: "tokens" | "usd" | "ms" | "count",
  provenance: ProvenanceKind,
  source: "provider_usage" | "derived_sum" | "derived_diff" | "synthetic_fixture" | "runner_clock",
  origin: DataOrigin,
  notes?: string
): MetricValue {
  if (val === undefined) {
    return unavailableMetric(unit, origin, notes);
  }
  return createMetricValue({
    value: val,
    unit,
    provenance,
    source: origin === "synthetic_fixture" ? "synthetic_fixture" : source,
    origin,
    ...(notes !== undefined ? { notes } : {}),
  });
}

interface ParsedSingleEvent {
  provider: SupportedProvider;
  semantics: AccountingSemantics;
  inputTokens?: number;
  uncachedInputTokens?: number;
  cachedReadTokens?: number;
  cacheCreationTokens?: number;
  outputTokens?: number;
  visibleOutputTokens?: number;
  reasoningTokens?: number;
  totalTokens?: number;
  totalInferred?: boolean;
  toolRelatedTokens?: number;
  providerCostUsd?: number;
  latencyMs?: number;
  warnings: string[];
  rawMetadata: Record<string, unknown>;
}

function parseSinglePayload(input: UsageEventInput): ParsedSingleEvent {
  const providerParse = SupportedProviderSchema.safeParse(input.provider);
  if (!providerParse.success) {
    throw new Error(
      `Unsupported usage provider format '${input.provider}'. Supported: ${SupportedProviderSchema.options.join(", ")}`
    );
  }
  const provider = providerParse.data;
  const origin = DataOriginSchema.parse(input.origin);
  const root = asRecord(input.payload, "usage payload");
  const warnings: string[] = [];

  if (provider === "openai_chat") {
    const u = root.usage !== undefined ? asRecord(root.usage, "openai_chat.usage") : root;
    const promptTokens = readOptionalNum(u, "prompt_tokens", "openai_chat");
    const completionTokens = readOptionalNum(u, "completion_tokens", "openai_chat");
    const totalTokens = readOptionalNum(u, "total_tokens", "openai_chat");

    const pDetails =
      u.prompt_tokens_details !== undefined ? asRecord(u.prompt_tokens_details, "prompt_tokens_details") : undefined;
    const cDetails =
      u.completion_tokens_details !== undefined
        ? asRecord(u.completion_tokens_details, "completion_tokens_details")
        : undefined;

    const cached = pDetails ? readOptionalNum(pDetails, "cached_tokens", "prompt_tokens_details") : undefined;
    const reasoning = cDetails ? readOptionalNum(cDetails, "reasoning_tokens", "completion_tokens_details") : undefined;

    if (promptTokens !== undefined && cached !== undefined && cached > promptTokens) {
      throw new Error(`Contradictory OpenAI usage: cached_tokens (${cached}) > prompt_tokens (${promptTokens})`);
    }
    if (completionTokens !== undefined && reasoning !== undefined && reasoning > completionTokens) {
      throw new Error(
        `Contradictory OpenAI usage: reasoning_tokens (${reasoning}) > completion_tokens (${completionTokens})`
      );
    }

    const uncached = promptTokens !== undefined ? promptTokens - (cached ?? 0) : undefined;
    const visibleOut = completionTokens !== undefined ? completionTokens - (reasoning ?? 0) : undefined;
    if (totalTokens !== undefined && promptTokens !== undefined && completionTokens !== undefined &&
        totalTokens !== promptTokens + completionTokens) {
      throw new Error("Contradictory usage total");
    }
    const resolvedTotal =
      totalTokens ??
      (promptTokens !== undefined && completionTokens !== undefined ? promptTokens + completionTokens : undefined);

    return {
      provider,
      semantics: "inclusive_input_and_output",
      ...(promptTokens !== undefined ? { inputTokens: promptTokens } : {}),
      ...(uncached !== undefined ? { uncachedInputTokens: uncached } : {}),
      ...(cached !== undefined ? { cachedReadTokens: cached } : {}),
      ...(completionTokens !== undefined ? { outputTokens: completionTokens } : {}),
      ...(visibleOut !== undefined ? { visibleOutputTokens: visibleOut } : {}),
      ...(reasoning !== undefined ? { reasoningTokens: reasoning } : {}),
      ...(resolvedTotal !== undefined ? { totalTokens: resolvedTotal, totalInferred: totalTokens === undefined } : {}),
      ...(input.tool_related_tokens != null ? { toolRelatedTokens: input.tool_related_tokens } : {}),
      ...(input.provider_cost_usd != null ? { providerCostUsd: input.provider_cost_usd } : {}),
      ...(input.latency_ms != null ? { latencyMs: input.latency_ms } : {}),
      warnings,
      rawMetadata: redactSensitiveValue(u) as Record<string, unknown>,
    };
  }

  if (provider === "openai_responses") {
    const u = root.usage !== undefined ? asRecord(root.usage, "openai_responses.usage") : root;
    const inputTokens = readOptionalNum(u, "input_tokens", "openai_responses");
    const outputTokens = readOptionalNum(u, "output_tokens", "openai_responses");
    const totalTokens = readOptionalNum(u, "total_tokens", "openai_responses");

    const iDetails =
      u.input_tokens_details !== undefined ? asRecord(u.input_tokens_details, "input_tokens_details") : undefined;
    const oDetails =
      u.output_tokens_details !== undefined ? asRecord(u.output_tokens_details, "output_tokens_details") : undefined;

    const cached = iDetails ? readOptionalNum(iDetails, "cached_tokens", "input_tokens_details") : undefined;
    const reasoning = oDetails ? readOptionalNum(oDetails, "reasoning_tokens", "output_tokens_details") : undefined;

    if (inputTokens !== undefined && cached !== undefined && cached > inputTokens) {
      throw new Error(`Contradictory Responses usage: cached_tokens (${cached}) > input_tokens (${inputTokens})`);
    }
    if (outputTokens !== undefined && reasoning !== undefined && reasoning > outputTokens) {
      throw new Error(`Contradictory Responses usage: reasoning_tokens (${reasoning}) > output_tokens (${outputTokens})`);
    }

    const uncached = inputTokens !== undefined ? inputTokens - (cached ?? 0) : undefined;
    const visibleOut = outputTokens !== undefined ? outputTokens - (reasoning ?? 0) : undefined;
    if (totalTokens !== undefined && inputTokens !== undefined && outputTokens !== undefined &&
        totalTokens !== inputTokens + outputTokens) {
      throw new Error("Contradictory usage total");
    }
    const resolvedTotal =
      totalTokens ??
      (inputTokens !== undefined && outputTokens !== undefined ? inputTokens + outputTokens : undefined);

    return {
      provider,
      semantics: "inclusive_input_and_output",
      ...(inputTokens !== undefined ? { inputTokens } : {}),
      ...(uncached !== undefined ? { uncachedInputTokens: uncached } : {}),
      ...(cached !== undefined ? { cachedReadTokens: cached } : {}),
      ...(outputTokens !== undefined ? { outputTokens } : {}),
      ...(visibleOut !== undefined ? { visibleOutputTokens: visibleOut } : {}),
      ...(reasoning !== undefined ? { reasoningTokens: reasoning } : {}),
      ...(resolvedTotal !== undefined ? { totalTokens: resolvedTotal, totalInferred: totalTokens === undefined } : {}),
      ...(input.tool_related_tokens != null ? { toolRelatedTokens: input.tool_related_tokens } : {}),
      ...(input.provider_cost_usd != null ? { providerCostUsd: input.provider_cost_usd } : {}),
      ...(input.latency_ms != null ? { latencyMs: input.latency_ms } : {}),
      warnings,
      rawMetadata: redactSensitiveValue(u) as Record<string, unknown>,
    };
  }

  if (provider === "anthropic") {
    const u = root.usage !== undefined ? asRecord(root.usage, "anthropic.usage") : root;
    const uncachedInput = readOptionalNum(u, "input_tokens", "anthropic");
    const cacheCreate = readOptionalNum(u, "cache_creation_input_tokens", "anthropic") ?? 0;
    const cacheRead = readOptionalNum(u, "cache_read_input_tokens", "anthropic") ?? 0;
    const outputTokens = readOptionalNum(u, "output_tokens", "anthropic");

    const oDetails =
      u.output_tokens_details !== undefined ? asRecord(u.output_tokens_details, "output_tokens_details") : undefined;
    const thinking = oDetails ? readOptionalNum(oDetails, "thinking_tokens", "output_tokens_details") : undefined;

    if (outputTokens !== undefined && thinking !== undefined && thinking > outputTokens) {
      throw new Error(`Contradictory Anthropic usage: thinking_tokens (${thinking}) > output_tokens (${outputTokens})`);
    }

    // Anthropic input_tokens excludes cached tokens; total input = uncached + cache_creation + cache_read.
    const totalInput = uncachedInput !== undefined ? uncachedInput + cacheCreate + cacheRead : undefined;
    const visibleOut = outputTokens !== undefined ? outputTokens - (thinking ?? 0) : undefined;
    const totalTokens =
      totalInput !== undefined && outputTokens !== undefined ? totalInput + outputTokens : undefined;

    if (origin === "live_api" && totalInput !== undefined && (cacheCreate > 0 || cacheRead > 0)) {
      warnings.push("Anthropic total input_tokens derived by summing uncached + cache_creation + cache_read.");
    }

    return {
      provider,
      semantics: "anthropic_split_input",
      ...(totalInput !== undefined ? { inputTokens: totalInput } : {}),
      ...(uncachedInput !== undefined ? { uncachedInputTokens: uncachedInput } : {}),
      ...(u.cache_read_input_tokens !== undefined ? { cachedReadTokens: cacheRead } : {}),
      ...(u.cache_creation_input_tokens !== undefined ? { cacheCreationTokens: cacheCreate } : {}),
      ...(outputTokens !== undefined ? { outputTokens } : {}),
      ...(visibleOut !== undefined ? { visibleOutputTokens: visibleOut } : {}),
      ...(thinking !== undefined ? { reasoningTokens: thinking } : {}),
      ...(totalTokens !== undefined ? { totalTokens, totalInferred: true } : {}),
      ...(input.tool_related_tokens != null ? { toolRelatedTokens: input.tool_related_tokens } : {}),
      ...(input.provider_cost_usd != null ? { providerCostUsd: input.provider_cost_usd } : {}),
      ...(input.latency_ms != null ? { latencyMs: input.latency_ms } : {}),
      warnings,
      rawMetadata: redactSensitiveValue(u) as Record<string, unknown>,
    };
  }

  if (provider === "gemini") {
    const u = root.usageMetadata !== undefined ? asRecord(root.usageMetadata, "gemini.usageMetadata") : root;
    const promptCount = readOptionalNum(u, "promptTokenCount", "gemini");
    const cachedCount = readOptionalNum(u, "cachedContentTokenCount", "gemini");
    const candidatesCount = readOptionalNum(u, "candidatesTokenCount", "gemini");
    const thoughtsCount = readOptionalNum(u, "thoughtsTokenCount", "gemini");
    const toolUsePromptCount = readOptionalNum(u, "toolUsePromptTokenCount", "gemini");
    const totalCount = readOptionalNum(u, "totalTokenCount", "gemini");

    if (promptCount !== undefined && cachedCount !== undefined && cachedCount > promptCount) {
      throw new Error(
        `Contradictory Gemini usage: cachedContentTokenCount (${cachedCount}) > promptTokenCount (${promptCount})`
      );
    }

    const totalInput =
      promptCount !== undefined ? promptCount + (toolUsePromptCount ?? 0) : undefined;
    const uncachedInput =
      totalInput !== undefined ? totalInput - (cachedCount ?? 0) : undefined;
    // Gemini thoughtsTokenCount is reported separately from candidatesTokenCount.
    const totalOutput =
      candidatesCount !== undefined
        ? candidatesCount + (thoughtsCount ?? 0)
        : thoughtsCount !== undefined
          ? thoughtsCount
          : undefined;
    if (totalCount !== undefined && totalInput !== undefined && totalOutput !== undefined &&
        totalCount !== totalInput + totalOutput) {
      throw new Error("Contradictory usage total");
    }
    const resolvedTotal =
      totalCount ??
      (totalInput !== undefined && totalOutput !== undefined ? totalInput + totalOutput : undefined);

    return {
      provider,
      semantics: "gemini_split_thoughts",
      ...(totalInput !== undefined ? { inputTokens: totalInput } : {}),
      ...(uncachedInput !== undefined ? { uncachedInputTokens: uncachedInput } : {}),
      ...(cachedCount !== undefined ? { cachedReadTokens: cachedCount } : {}),
      ...(totalOutput !== undefined ? { outputTokens: totalOutput } : {}),
      ...(candidatesCount !== undefined ? { visibleOutputTokens: candidatesCount } : {}),
      ...(thoughtsCount !== undefined ? { reasoningTokens: thoughtsCount } : {}),
      ...(toolUsePromptCount !== undefined
        ? { toolRelatedTokens: toolUsePromptCount }
        : input.tool_related_tokens != null
          ? { toolRelatedTokens: input.tool_related_tokens }
          : {}),
      ...(resolvedTotal !== undefined ? { totalTokens: resolvedTotal, totalInferred: totalCount === undefined } : {}),
      ...(input.provider_cost_usd != null ? { providerCostUsd: input.provider_cost_usd } : {}),
      ...(input.latency_ms != null ? { latencyMs: input.latency_ms } : {}),
      warnings,
      rawMetadata: redactSensitiveValue(u) as Record<string, unknown>,
    };
  }

  // generic
  const u = root.usage !== undefined ? asRecord(root.usage, "generic.usage") : root;
  const inputTokens =
    readOptionalNum(u, "input_tokens", "generic") ?? readOptionalNum(u, "prompt_tokens", "generic");
  const outputTokens =
    readOptionalNum(u, "output_tokens", "generic") ?? readOptionalNum(u, "completion_tokens", "generic");
  const cachedRead = readOptionalNum(u, "cached_tokens", "generic");
  const reasoning = readOptionalNum(u, "reasoning_tokens", "generic");
  const totalTokens = readOptionalNum(u, "total_tokens", "generic");

  if (inputTokens !== undefined && cachedRead !== undefined && cachedRead > inputTokens) {
    throw new Error(`Contradictory generic usage: cached_tokens (${cachedRead}) > input_tokens (${inputTokens})`);
  }
  if (outputTokens !== undefined && reasoning !== undefined && reasoning > outputTokens) {
    throw new Error(`Contradictory generic usage: reasoning_tokens (${reasoning}) > output_tokens (${outputTokens})`);
  }

  const uncached = inputTokens !== undefined ? inputTokens - (cachedRead ?? 0) : undefined;
  const visibleOut = outputTokens !== undefined ? outputTokens - (reasoning ?? 0) : undefined;
  const resolvedTotal =
    totalTokens ??
    (inputTokens !== undefined && outputTokens !== undefined ? inputTokens + outputTokens : undefined);

  return {
    provider,
    semantics: "generic",
    ...(inputTokens !== undefined ? { inputTokens } : {}),
    ...(uncached !== undefined ? { uncachedInputTokens: uncached } : {}),
    ...(cachedRead !== undefined ? { cachedReadTokens: cachedRead } : {}),
    ...(outputTokens !== undefined ? { outputTokens } : {}),
    ...(visibleOut !== undefined ? { visibleOutputTokens: visibleOut } : {}),
    ...(reasoning !== undefined ? { reasoningTokens: reasoning } : {}),
    ...(resolvedTotal !== undefined ? { totalTokens: resolvedTotal, totalInferred: totalTokens === undefined } : {}),
    ...(input.tool_related_tokens != null ? { toolRelatedTokens: input.tool_related_tokens } : {}),
    ...(input.provider_cost_usd != null ? { providerCostUsd: input.provider_cost_usd } : {}),
    ...(input.latency_ms != null ? { latencyMs: input.latency_ms } : {}),
    warnings,
    rawMetadata: redactSensitiveValue(u) as Record<string, unknown>,
  };
}

function sumDefined(values: Array<number | undefined>): number | undefined {
  if (!values.length || values.some(value => value === undefined)) return undefined;
  return values.reduce<number>((sum, value) => sum + value!, 0);
}

/**
 * Normalize one or more provider usage events into CanonicalUsage.
 * Handles deduplication by event_id and incremental vs cumulative streams.
 */
export function normalizeUsageEvents(
  events: UsageEventInput[],
  options: NormalizeOptions = {}
): CanonicalUsage {
  if (events.length === 0) {
    throw new Error("Cannot normalize empty usage event list");
  }

  const seenIds = new Map<string, UsageEventInput>();
  const dedupedEvents: UsageEventInput[] = [];
  let deduplicatedCount = 0;

  for (const ev of events) {
    if (ev.event_id) {
      const prior = seenIds.get(ev.event_id);
      if (prior) {
        if (!isDeepStrictEqual(prior, ev)) throw new Error("Conflicting usage event identity");
        deduplicatedCount++;
        continue;
      }
      seenIds.set(ev.event_id, ev);
    }
    dedupedEvents.push(ev);
  }

  const first = dedupedEvents[0]!;
  const origin = DataOriginSchema.parse(first.origin);
  const parsedList = dedupedEvents.map((ev) => {
    if (ev.origin !== origin) {
      throw new Error(`Mixed origins in usage stream: '${origin}' vs '${ev.origin}'`);
    }
    return { mode: ev.mode ?? "incremental", parsed: parseSinglePayload(ev), modelId: ev.model_id ?? null };
  });

  if (parsedList.some(item => item.parsed.provider !== parsedList[0]!.parsed.provider ||
      item.modelId !== parsedList[0]!.modelId)) {
    throw new Error("Mixed providers or models in usage stream");
  }

  const cumulativeItems = parsedList.filter((item) => item.mode === "cumulative");
  const incrementalItems = parsedList.filter((item) => item.mode === "incremental");
  if (cumulativeItems.length > 0 && incrementalItems.length > 0) {
    throw new Error("Cannot mix cumulative and incremental usage events in the same trace without explicit separation");
  }

  const effectiveItems =
    cumulativeItems.length > 0 ? [cumulativeItems[cumulativeItems.length - 1]!] : incrementalItems;

  const warnings: string[] = [];
  if (deduplicatedCount > 0) {
    warnings.push(`Deduplicated ${deduplicatedCount} duplicate usage event(s) by event_id.`);
  }
  for (const item of effectiveItems) {
    warnings.push(...item.parsed.warnings);
  }

  const inputTokens = sumDefined(effectiveItems.map((i) => i.parsed.inputTokens));
  const uncachedInput = sumDefined(effectiveItems.map((i) => i.parsed.uncachedInputTokens));
  const cachedRead = sumDefined(effectiveItems.map((i) => i.parsed.cachedReadTokens));
  const cacheCreation = sumDefined(effectiveItems.map((i) => i.parsed.cacheCreationTokens));
  const outputTokens = sumDefined(effectiveItems.map((i) => i.parsed.outputTokens));
  const visibleOutput = sumDefined(effectiveItems.map((i) => i.parsed.visibleOutputTokens));
  const reasoningTokens = sumDefined(effectiveItems.map((i) => i.parsed.reasoningTokens));
  const totalTokens = sumDefined(effectiveItems.map((i) => i.parsed.totalTokens));
  const toolTokens = sumDefined(effectiveItems.map((i) => i.parsed.toolRelatedTokens));
  const providerCost = effectiveItems.every(i => i.parsed.providerCostUsd !== undefined)
    ? sumDefined(effectiveItems.map(i => i.parsed.providerCostUsd)) : undefined;
  const latencyMs = sumDefined(effectiveItems.map((i) => i.parsed.latencyMs));

  const provBase: ProvenanceKind = origin === "synthetic_fixture" ? "measured" : "measured";
  const inferredOrMeasured: ProvenanceKind =
    effectiveItems[0]!.parsed.semantics === "anthropic_split_input" && (cacheCreation ?? 0) + (cachedRead ?? 0) > 0
      ? "inferred"
      : provBase;

  let estimatedCostMetric: MetricValue = unavailableMetric(
    "usd",
    origin,
    "Pricing metadata unavailable; cost not estimated"
  );
  const modelId = effectiveItems[0]!.modelId;
  if (modelId && options.pricingTable && options.pricingTable.has(modelId) && inputTokens !== undefined && outputTokens !== undefined) {
    const price = options.pricingTable.get(modelId)!;
    const uncached = uncachedInput ?? inputTokens - (cachedRead ?? 0) - (cacheCreation ?? 0);
    const cachedCost =
      cachedRead !== undefined && price.cached_read_per_1m !== null
        ? (cachedRead / 1_000_000) * price.cached_read_per_1m
        : ((cachedRead ?? 0) / 1_000_000) * price.input_per_1m;
    const createCost =
      cacheCreation !== undefined && price.cache_creation_per_1m !== null
        ? (cacheCreation / 1_000_000) * price.cache_creation_per_1m
        : ((cacheCreation ?? 0) / 1_000_000) * price.input_per_1m;
    const costVal =
      (Math.max(0, uncached) / 1_000_000) * price.input_per_1m +
      cachedCost +
      createCost +
      (outputTokens / 1_000_000) * price.output_per_1m;

    estimatedCostMetric = createMetricValue({
      value: Number(costVal.toFixed(8)),
      unit: "usd",
      provenance: "estimated",
      source: origin === "synthetic_fixture" ? "synthetic_fixture" : "derived_sum",
      origin,
      notes: `Estimated from ${price.model_id} pricing (${price.currency}, source date ${price.source_date})`,
    });
  }

  return CanonicalUsageSchema.parse({
    schema_version: "usage.canonical.v1",
    provider: effectiveItems[0]!.parsed.provider,
    origin,
    accounting_semantics: effectiveItems[0]!.parsed.semantics,
    input_tokens: metricOrUnavailable(inputTokens, "tokens", inferredOrMeasured, "provider_usage", origin),
    uncached_input_tokens: metricOrUnavailable(uncachedInput, "tokens", "inferred", "derived_diff", origin),
    cached_read_tokens: metricOrUnavailable(cachedRead, "tokens", "measured", "provider_usage", origin),
    cache_creation_tokens: metricOrUnavailable(cacheCreation, "tokens", "measured", "provider_usage", origin),
    output_tokens: metricOrUnavailable(outputTokens, "tokens", "measured", "provider_usage", origin),
    visible_output_tokens: metricOrUnavailable(visibleOutput, "tokens", "inferred", "derived_diff", origin),
    reasoning_tokens: metricOrUnavailable(reasoningTokens, "tokens", "measured", "provider_usage", origin),
    total_tokens: metricOrUnavailable(totalTokens, "tokens", effectiveItems.some(item => item.parsed.totalInferred) ? "inferred" : "measured", effectiveItems.some(item => item.parsed.totalInferred) ? "derived_sum" : "provider_usage", origin),
    tool_related_tokens: metricOrUnavailable(toolTokens, "tokens", "measured", "provider_usage", origin),
    request_count: createMetricValue({
      value: effectiveItems.length,
      unit: "count",
      provenance: "measured",
      source: origin === "synthetic_fixture" ? "synthetic_fixture" : "trace_count",
      origin,
    }),
    provider_cost_usd: metricOrUnavailable(providerCost, "usd", "measured", "provider_usage", origin),
    estimated_cost_usd: estimatedCostMetric,
    latency_ms: metricOrUnavailable(latencyMs, "ms", "measured", "runner_clock", origin),
    deduplicated_event_count: deduplicatedCount,
    warnings,
    raw_metadata: effectiveItems[effectiveItems.length - 1]!.parsed.rawMetadata,
  });
}
