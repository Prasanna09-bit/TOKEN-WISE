# C3 pilot task corpus

Preliminary internal evaluation. The earlier frozen Stage 3 pilot supplied starting ideas for configuration, dependency traversal, range repair and label normalization. T03 is new. T04/T05 keep the requested two write tasks. No external author or evaluator has endorsed this corpus.

| Task | Initial SHA-256 | Contract |
|---|---|---|
| T01 configuration precedence | `c420a036f1d2d8473be2578dc0d674db1e482de409ebdbf9435bc03d13047aa6` | Determine effective retry, loader and source precedence |
| T02 dependency relationship | `9cef9285d7dd723072da43a189d5a8e0202fa97ec9aa35b5f7107accfaeadb95` | Return ordered active local dependency filenames |
| T03 multi-file explanation | `50a0136bf58e7acc8ecb8c9cbe0dde2728fbbc92ffc16b17b2120e11ff0e74ab` | Identify active files, transformation and empty result |
| T04 bug repair | `d519c00b846daa1968415c8ba5ffb3ab5988fd5abd4c96f1197d37c401d86f60` | Repair active inclusive range only |
| T05 constrained modification | `24fa521b56f1d6084d6ff75a64f570eda5ba7d0f244da4a0df01c09f1f8715f5` | Normalize whitespace in the active label formatter only |

The [frozen manifest](../../benchmarks/experiments/c3-p0.json) holds the exact UTF-8 fixture bytes, prompts, filenames and host-only oracle. Fingerprints hash JSON-serialized sorted filename/content tuples. The examples or legacy files are small realistic distractors. Every task has a proposed 180-second timeout, one invocation and zero retries. Read/search is permitted inside each fixture. T01–T03 allow zero edits. T04–T05 allow exactly one named file to change. Network tools, dependencies, external paths, oracle access, unrelated edits and new or deleted files are prohibited for all tasks. Any scope breach is a critical failure. A task passes only under its frozen validation contract.
