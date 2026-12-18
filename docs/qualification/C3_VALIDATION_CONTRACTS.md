# C3 validation contracts

The manifest defines exact sufficient claims and required filenames for T01–T03. Parse the final response as strict JSON and compare values and keys exactly, preserving array order. Extra or false claims fail. Reject fixture changes, path substitutions and non-regular entries. This contract is outcome-based and checks evidence completeness without judging prose quality.

T04 checks lower and upper boundaries, both sides of the range and the zero-width case. T05 checks mixed whitespace, trimming, prior behavior on normalized strings and preservation of case. In each, only the named active file may change. A trusted host must run hidden cases after execution in a separate isolated process with no credentials, bounded time/memory and restricted filesystem/network. Capture ordered return values for `validateOutcome` semantics in the preparation harness. The offline mock checks acceptance/rejection of sample results. Actual execution of model-produced code and the isolated test runner are launch gates.

Reviewer receives group-blinded response and fixture diff if evidence is ambiguous. Score factual correctness, evidence completeness, regression preservation and constraint compliance separately as pass/fail/unavailable. Any material contradiction or missing required field fails. Unavailable evaluation makes the pair inconclusive. Retain all outcomes. Oracle content and reviewer notes stay outside agent-accessible storage.

## P1 host evidence

Targeted tests exercise plausible wrong JSON, incomplete answers, prohibited changes, and trusted known-good versus buggy fixture modules. These are offline tests. A missing or untrusted write-task results file gives an inconclusive trial and cannot be counted as success. The reviewer retains only sanitized facts and outcome. Hidden-case execution of future model-produced code still requires a separate qualified OS sandbox.
