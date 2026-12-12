import { z } from "zod";

export const ProvenanceKindSchema = z.enum(["measured", "estimated", "inferred", "unavailable"]);
export type ProvenanceKind = z.infer<typeof ProvenanceKindSchema>;

export const DataOriginSchema = z.enum(["live_api", "synthetic_fixture", "static_audit", "imported_log"]);
export type DataOrigin = z.infer<typeof DataOriginSchema>;

export const MetricUnitSchema = z.enum(["tokens", "usd", "ms", "count", "ratio"]);
export type MetricUnit = z.infer<typeof MetricUnitSchema>;

export const MetricSourceSchema = z
  .enum([
    "provider_usage",
    "tokenizer_estimate",
    "char_estimate",
    "derived_sum",
    "derived_diff",
    "synthetic_fixture",
    "cli_audit",
    "runner_clock",
    "trace_count",
  ])
  .nullable();
export type MetricSource = z.infer<typeof MetricSourceSchema>;

export const MetricValueSchema = z
  .object({
    value: z.number().finite().nonnegative().nullable(),
    unit: MetricUnitSchema,
    provenance: ProvenanceKindSchema,
    source: MetricSourceSchema,
    origin: DataOriginSchema,
    notes: z.string().optional(),
  })
  .superRefine((metric, ctx) => {
    if (metric.provenance === "unavailable") {
      if (metric.value !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Unavailable metrics must have value = null",
          path: ["value"],
        });
      }
      if (metric.source !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Unavailable metrics must have source = null",
          path: ["source"],
        });
      }
      return;
    }

    if (metric.value === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Metric with provenance '${metric.provenance}' must have a non-null numeric value`,
        path: ["value"],
      });
    }
    if (metric.source === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Metric with provenance '${metric.provenance}' must specify a non-null source`,
        path: ["source"],
      });
    }
  });

export type MetricValue = z.infer<typeof MetricValueSchema>;

export function createMetricValue(params: {
  value: number | null;
  unit: MetricUnit;
  provenance: ProvenanceKind;
  source: MetricSource;
  origin: DataOrigin;
  notes?: string;
}): MetricValue {
  const candidate: MetricValue = {
    value: params.value,
    unit: params.unit,
    provenance: params.provenance,
    source: params.source,
    origin: params.origin,
    ...(params.notes !== undefined ? { notes: params.notes } : {}),
  };
  return MetricValueSchema.parse(candidate);
}

export function unavailableMetric(unit: MetricUnit, origin: DataOrigin, notes?: string): MetricValue {
  return createMetricValue({
    value: null,
    unit,
    provenance: "unavailable",
    source: null,
    origin,
    ...(notes !== undefined ? { notes } : {}),
  });
}

/** Combine numeric metrics safely without dropping provenance or silently coercing nulls to zero. */
export function sumMetricsWithProvenance(
  metrics: MetricValue[],
  unit: MetricUnit,
  origin: DataOrigin
): { metric: MetricValue; warnings: string[] } {
  const warnings: string[] = [];
  if (metrics.length === 0) {
    return { metric: unavailableMetric(unit, origin, "No samples available"), warnings };
  }

  const available = metrics.filter((m) => m.provenance !== "unavailable" && m.value !== null);
  if (available.length === 0) {
    return { metric: unavailableMetric(unit, origin, "All input metrics unavailable"), warnings };
  }

  if (available.length < metrics.length) {
    warnings.push(
      `Excluded ${metrics.length - available.length} unavailable '${unit}' metric(s) from sum instead of coercing to zero.`
    );
  }

  const origins = new Set(available.map((m) => m.origin));
  if (origins.size > 1) {
    throw new Error(`Refusing to combine incompatible metric origins: ${Array.from(origins).join(", ")}`);
  }

  const provenances = new Set(available.map((m) => m.provenance));
  let combinedProvenance: ProvenanceKind = "measured";
  if (provenances.size > 1) {
    combinedProvenance = "inferred";
    warnings.push(
      `Combined mixed provenance categories (${Array.from(provenances).join(", ")}) as 'inferred'.`
    );
  } else {
    const only = available[0]!.provenance;
    combinedProvenance = only === "measured" ? "measured" : only === "estimated" ? "estimated" : "inferred";
  }

  const sum = available.reduce((acc, m) => acc + (m.value ?? 0), 0);
  const firstOrigin = available[0]!.origin;

  return {
    metric: createMetricValue({
      value: sum,
      unit,
      provenance: combinedProvenance,
      source: firstOrigin === "synthetic_fixture" ? "synthetic_fixture" : "derived_sum",
      origin: firstOrigin,
    }),
    warnings,
  };
}
