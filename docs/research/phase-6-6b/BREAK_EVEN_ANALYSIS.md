# Break-even and quality-adjusted accounting

For each predeclared arm, T = sum of inclusive input plus inclusive output for all attributable requests across all attempts. Use reconciled provider totals when reliable. Record failed attempts, preprocessing/validation model requests, retries and recovery. Actual totals already include delivered instructions, context and tool results. Do not add estimates to those totals. If a required attributable count is absent, report the complete-arm metric as unavailable and present the observed subtotal separately.

Net benefit = T_baseline − T_optimized. Relative reduction = net benefit / T_baseline when T_baseline is observed and positive. Tokens per independently verified success = all-attempt tokens / verified successes. With no verified successes or incomplete total usage, this ratio is unavailable. Noncached input = inclusive input − cached input when both are known. Output already includes reasoning when reported as a subset. Track cost separately with actual provider evidence or unavailable status. Wall-clock duration is a distinct metric and includes local overhead in timed comparisons.

For sensitivity let S be avoided baseline tokens, I incremental instruction tokens including repeat delivery, and X other incremental context, outputs, requests, recovery and model-validation tokens. The illustrative optimized total is baseline − S + I + X. Break-even requires S = I + X. Strict savings require more. Quality is an independent acceptance gate.

| Hypothetical baseline | I=100 and X=0 | I=400 and X=0 | I=1,000 and X=0 | I=400 and X=250 |
|---:|---:|---:|---:|---:|
| 1,000 | 10% | 40% | 100% | 65% |
| 4,000 | 2.5% | 10% | 25% | 16.25% |
| 16,000 | 0.625% | 2.5% | 6.25% | 4.0625% |

Cells are required gross avoided share at break-even. All inputs are hypothetical token counts, independent of the measured bytes and heuristic estimates. Example: 4,000 baseline, 500 avoided, 400 instructions and 250 additional recovery gives 4,150 optimized, −150 net or −3.75%. A tool output can shrink while total input grows through repeated prefixes, extra verification, retries or larger output. Do not infer quality or price from these examples.
