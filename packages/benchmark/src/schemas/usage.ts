import { z } from "zod";
import { DataOriginSchema, MetricValueSchema } from "./provenance.js";

export const AccountingSemanticsSchema = z.enum([
  "inclusive_input_and_output",
  "anthropic_split_input",
  "gemini_split_thoughts",
  "generic",
]);
export type AccountingSemantics = z.infer<typeof AccountingSemanticsSchema>;

export const CanonicalUsageSchema = z
  .object({
    schema_version: z.literal("usage.canonical.v1"),
    provider: z.string().min(1),
    origin: DataOriginSchema,
    accounting_semantics: AccountingSemanticsSchema,
    input_tokens: MetricValueSchema,
    uncached_input_tokens: MetricValueSchema,
    cached_read_tokens: MetricValueSchema,
    cache_creation_tokens: MetricValueSchema,
    output_tokens: MetricValueSchema,
    visible_output_tokens: MetricValueSchema,
    reasoning_tokens: MetricValueSchema,
    total_tokens: MetricValueSchema,
    tool_related_tokens: MetricValueSchema,
    request_count: MetricValueSchema,
    provider_cost_usd: MetricValueSchema,
    estimated_cost_usd: MetricValueSchema,
    latency_ms: MetricValueSchema,
    deduplicated_event_count: z.number().int().nonnegative().default(0),
    warnings: z.array(z.string()),
    raw_metadata: z.record(z.unknown()).optional(),
  })
  .superRefine((u, ctx) => {
    const inputVal = u.input_tokens.value;
    const cachedVal = u.cached_read_tokens.value;
    if (inputVal !== null && cachedVal !== null && cachedVal > inputVal) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `cached_read_tokens (${cachedVal}) cannot exceed total input_tokens (${inputVal})`,
        path: ["cached_read_tokens"],
      });
    }
    const outputVal = u.output_tokens.value;
    const reasonVal = u.reasoning_tokens.value;
    if (outputVal !== null && reasonVal !== null && reasonVal > outputVal) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `reasoning_tokens (${reasonVal}) cannot exceed total output_tokens (${outputVal})`,
        path: ["reasoning_tokens"],
      });
    }
    const totalVal = u.total_tokens.value;
    if (totalVal !== null && inputVal !== null && outputVal !== null) {
      if (totalVal < inputVal || totalVal < outputVal) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `total_tokens (${totalVal}) cannot be smaller than input_tokens (${inputVal}) or output_tokens (${outputVal})`,
          path: ["total_tokens"],
        });
      }
    }
  });

export type CanonicalUsage = z.infer<typeof CanonicalUsageSchema>;
