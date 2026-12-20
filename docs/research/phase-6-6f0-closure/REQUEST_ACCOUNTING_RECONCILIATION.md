# Frozen request reconciliation

Reconstructed each mock capture from the frozen fixture using the existing harness. Independently counted UTF-8 bytes and hashed the serialized representations against the [freeze](../phase-6-6f0/freeze.json). [Eight records](requests.json) include matching masked hashes per pair when only diagnostic text is masked. This checks the frozen serializer's output using the same constructor, without independent provider serialization.

| Task | Diagnostic A/B bytes | Complete A | Complete B | A minus B |
|---|---:|---:|---:|---:|
| T01 |135 / 64|606|527|79|
| T02 |275 / 221|821|759|62|
| T03 |167 / 167|644|644|0|
| T04 |98 / 197|570|665|-95|
| Total |675 / 649|2641|2595|46|

The wire payload saves 26 bytes including notices. JSON escaping accounts for another 20 bytes of difference with identical framing. T03 bypasses filtering. T04 expands even after serialization. Earlier 6.6D aggregate payload results cover a different population and cannot replace these four pairs.

100 × 46 / 2641 = 1.742%. Replacing the model sentinel requires a new approved freeze. Provider input depends on tokenization and service framing. Generated output can move independently. Both are unavailable. Sum input plus output over all attempts including failures once, keeping cached input and reasoning output within their parent counts. Missing usage stays unknown. Require eight valid receipts, valid delivery, lower aggregate input, at least 5% lower aggregate total, at least three A passes, no lost A pass and zero critical evidence or security failures. No effectiveness conclusion follows from bytes.
