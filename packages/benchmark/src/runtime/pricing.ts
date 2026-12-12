import { z } from "zod";

const rate = z.string().regex(/^\d{1,6}(?:\.\d{1,6})?$/);
const count = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
export const InclusivePricing = z.object({
  schema_version: z.literal("runtime.pricing.v1"),
  provider: z.string().min(1).max(80), model: z.string().min(1).max(120),
  effective_date: z.string().date(), source: z.string().url().max(400),
  currency: z.literal("USD"), semantics: z.literal("cached_subset_of_input"),
  input_per_million: rate, output_per_million: rate, cached_per_million: rate.optional(),
}).strict();

const usage = z.object({
  provider: z.string(), model: z.string(), date: z.string().date(),
  input: count.nullable(), output: count.nullable(), cached: count.nullable(),
}).strict();

function millionths(value: string) {
  const [whole, decimal = ""] = value.split(".");
  return BigInt(whole!) * 1_000_000n + BigInt(decimal.padEnd(6, "0"));
}

/** Exact estimate as integer trillionths of one USD, serialized as decimal text. */
export function estimateCost(input: z.input<typeof usage>, pricing: z.input<typeof InclusivePricing>) {
  const sample = usage.parse(input);
  const price = InclusivePricing.parse(pricing);
  const unavailable = { value: null, provenance: "unavailable" } as const;
  if (sample.provider !== price.provider || sample.model !== price.model || sample.date < price.effective_date ||
      sample.input === null || sample.output === null || sample.cached === null) return unavailable;
  if (sample.cached > sample.input) throw new Error("Cached count exceeds input count");
  if (sample.cached > 0 && price.cached_per_million === undefined) return unavailable;

  const total = BigInt(sample.input - sample.cached) * millionths(price.input_per_million) +
    BigInt(sample.output) * millionths(price.output_per_million) +
    BigInt(sample.cached) * millionths(price.cached_per_million ?? "0");
  return {
    value: total.toString(), unit: "trillionths_usd", provenance: "estimated",
    source: price.source, effective_date: price.effective_date,
  } as const;
}
