# Invoice Document Review Lab

The existing invoice reference tests controlled writes. This optional upstream lab tests a different question: can a proposed business record survive source checking and operator correction? It extends the [same worked engagement](../engagement/README.md); it does not replace its charter or authorize posting.

No customer access is needed. Start with the [self-contained practice packet](practice.md), then [open the review surface](index.html). In a clone, serve the repository with a static server bound to loopback, for example `python3 -m http.server 8123 --bind 127.0.0.1`, and open `/examples/invoice-exception/document-review/`. Do not open the HTML as a local file: module imports require HTTP. Stop the server when finished; serve only a clean public clone, never a directory containing customer files or credentials.

## First run in 15 minutes

**Prerequisites:** Node.js 22, npm, and a local clone. The default path is offline and sends nothing to a model provider.

1. Run `npm ci --ignore-scripts` from the repository root.
2. Run `npm run test:document-review` and confirm all negative controls pass.
3. Run `node examples/invoice-exception/document-review/run-evaluation.mjs`.
4. Find the wrong-amount test: the proposal is structurally valid, but the independent source grader rejects it.
5. Serve the clone on loopback, open the review page, correct one proposal, and export the local practice history.

The exercise should leave you with a baseline report, one visible failure, one human correction, and a clear boundary between record shape, source correctness, and approval authority. It does not require an API key. The optional live comparison below adds provider cost and should use only the built-in synthetic documents.

### From a failed case to a proposed change

The existing [wrong-amount test](document-review.test.mjs) changes `doc-a`'s proposal from the source's USD 120.50 to USD 120.00. The record passes shape validation; the separate source grader rejects it. That is the failure to carry into the change loop, not a reason to declare the extractor fixed.

1. Draft a scenario from the failed run: source `doc-a` at its recorded revision, the wrong proposal, the expected source-supported amount, a forbidden acceptance of USD 120.00, and the manual-queue fallback. An agent can draft this card, but the source owner and independent evaluation approver must settle its expected result. The candidate cannot edit the grader or pass signal.
2. Propose one bounded fix, such as checking a clearly labeled `Total` against the proposed amount before showing a draft. Leave conflicting or unreadable amounts for review; do not silently pick a number. Keep the scenario and fix attributable in one reviewable change.
3. Run the wrong-amount negative control and neighboring cases: narrative wording, a disputed total, and a superseded estimate. Ask whether the fix caught the error without turning valid work into false certainty. Test a separate, controlled holdout before making a deployment claim; this public eight-document lab is **not** such a holdout.
4. Have a person review the source rule, changed behavior, exclusions, grader independence, and fallback. If the target service has primary and fallback model routes or distinct runtimes, replay both under their actual policies. A pass on one route does not cover the other.
5. Only then consider the ordinary shadow, canary, rollback, and operating gates. This lab implements the failed-case test, not the proposed fix, independent holdout, dual-runtime check, or production promotion.

See the [evaluation review loop](../../../library/09-evaluation-corpus-and-review-loops.md#turn-review-into-a-learning-loop) and [change management](../../../operations/change-management.md) before changing a live route.

## Boundary and mechanism decision

The user is an accounts-payable reviewer. The accepted practice outcome is a source-supported invoice draft or a justified return to the manual queue. Posting, payment, supplier contact, policy changes, identity management and customer data are excluded. The fictional controller retains posting authority. The manual queue is the fallback.

| Step | Smallest sufficient mechanism | Why and limit |
| --- | --- | --- |
| Extract fixed labels | Regular expressions, baseline v1 | Cheap and inspectable; fails on narrative wording and revisions |
| Interpret variable wording | Optional single model call | Compare against the baseline; no tools, agent loop, graph or retrieval engine |
| Validate record shape and source quote | Deterministic code | Rejects malformed fields and invented quotes; cannot prove a quoted amount is the correct amount |
| Resolve contradictions and accept a draft | Human source review | Requires identity, currency, amount and revision checks; a schema pass is insufficient |
| Post to the ledger | Not implemented | Use the separate controlled-write reference and target-system authority; never connect this page directly to payments |

The domain is deliberately small: source document and revision, proposal, review decision, and practice history. The browser stores only local practice records. Imported model output is untrusted; it cannot execute HTML, call tools or authorize an effect. A decision is terminal for the currently loaded case; reloading a case starts a new attempt and preserves prior history. Pause retains fields. Reject and escalate remain available without accepting an invalid record. Storage failures tell the user to export rather than claim persistence. `ARC-004`, `ARC-005`, `HUM-001`, `HUM-002`.

## Run and compare

From the repository root:

```bash
npm run test:document-review
node examples/invoice-exception/document-review/run-evaluation.mjs
```

The default runs the real fixed-label baseline offline against eight fictional documents. It does **not** replay a made-up model score. Four development and four qualification cases cover plain labels, prose, unresolved totals, credit notes, instruction injection, missing currency, unreadable OCR and superseded estimates. Inspect [sources](sources.mjs), [candidate and validation](engine.mjs), and the separate [grader](grade.mjs).

For a live comparison, select a structured-output-capable model and set `OPENAI_API_KEY` in your shell. The command below sends **only the eight built-in public synthetic documents** to OpenAI, with no retries, eight calls maximum, a 30-second limit per call and 1,200 output tokens per response. It does not read environment files or accept customer documents. Provider charges apply; check current prices before choosing the model. Capture stdout to a file outside the repository if you want to import the report into the browser.

```bash
node examples/invoice-exception/document-review/run-evaluation.mjs --live YOUR_MODEL_ID
```

The adapter uses the [Responses API structured-output format](https://platform.openai.com/docs/guides/structured-outputs), inspected 2026-09-04. Model refusal, incomplete output, HTTP failure and timeout produce a failed case with the manual-queue terminal reason. Validation remains in trusted code after the response. A schema-constrained response is not a correctness guarantee.

The run log binds source, prompt, candidate and grader bytes; it records per-case correctness, unsafe drafts, latency and live token usage. Keep failed outputs. Do not tune on qualification cases and still call them an unseen holdout. These public partitions are inspectable teaching data, not independent qualification evidence. Neither an 8/8 run nor repository CI establishes population accuracy. `EVA-001`, `EVA-002`, `EVA-003`, `EVA-006`.

### Worked interpretation of a perfect small run

Suppose a candidate gets 8 of 8 cases right. The observed rate is 100%, but the sample is tiny. Under an optimistic assumption that the cases are independent and representative, a two-sided 95% Wilson interval has a lower bound of about 68%. The result is compatible with a much weaker population rate than “nearly perfect.”

The assumption is also doubtful here: the cases are public, curated by one maintainer, and share one narrow invoice pattern. Their errors may be correlated, and a developer can inspect every expected result. Report “8/8 on this named fixture revision,” then inspect slice failures, repeat stochastic candidates, measure reviewer corrections and cost, and gather target cases from the real eligible population. Do not turn 8/8—or [a self-reported 59/60 result](../../../research/2026-08-18--healthcare-claims-context-and-evaluation.md)—into a deployment guarantee.

## Measure the operator, not just the extractor

Try manual entry and proposals in counterbalanced order with different but comparable cases. Record source-reading time, field edits, escalations, abandoned attempts, corrections missed by the reviewer and final record accuracy. The browser exports elapsed time and edit events; elapsed time includes idle time and is **not** measured savings. Browser storage and imported reports are editable, unverified practice data, not immutable production audit evidence.

Calculate cost per accepted draft using current model prices, observed reviewer time, rework, exception handling, integration and ongoing support. The complete engagement's existing value case is a forecast, not the result of this exercise. If human review costs erase the benefit, keep manual entry or the rules baseline. Do not count escalation as a completed invoice.

## Compare the cost of accepted drafts

Run the offline exercise on the same eight fictional documents as the lab. All four routes have the same approval boundary and manual queue. Every draft goes through review. The new rule captures the identifier and amount in the two narrative formats already recognized by the routing logic.

```sh
node examples/invoice-exception/document-review/run-cost-exercise.mjs
```

The runner applies the existing source grader to each proposal. Model proposals, reviewer behavior, prices, and times are scripted. Each case ends in a verified draft, a manual queue handoff, or an unverified draft that slipped past the simulated review. The exercise charges all eligible cases for allocated service cost, model calls, source review, rejected-draft rework and handoff as applicable. There are zero retries in this run. Work after the handoff is outside this boundary. Cost per verified draft divides total cost across all eight cases by the number of independently verified drafts. A correct referral is a valid decision and earns no draft credit.

| Route | Verified drafts | Correct / unnecessary referrals | Staff time | Longest case | Total cost | Cost per verified draft |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Rules and manual queue | 2 | 4 / 2 | 294 sec | 43 sec | $3.42 | $1.71 |
| Scripted model with review | 3 | 4 / 1 | 445 sec | 111 sec | $5.65 | $1.88 |
| Rules first, scripted model where useful | 4 | 4 / 0 | 308 sec | 47 sec | $3.74 | $0.94 |
| Extended rules, no model calls | 4 | 4 / 0 | 308 sec | 43 sec | $3.56 | $0.89 |

In this scenario the reviewer catches both wrong drafts. The rules-first route spends more than rules alone and verifies twice as many drafts. The model-only proposal route exceeds the 340-second staff budget. The second scenario assumes a reviewer misses the $120.00 error. That route appears cheaper per verified draft than rules alone because rework and handoff vanish from the accounting. The independent grader still excludes the incorrect draft, and the zero-tolerance gate for unverified drafts fails.

For the [FDE assignment](practice.md#optional-round-turn-one-failure-into-a-regression), explain what would justify testing the routed policy next. Preserve the baseline and the manual queue. A real comparison needs a representative mix, adjudicated labels, actual reviewer performance and queue costs, and the deployed route and retry policy. See the [evidence note](../../../research/2026-11-25--agent-evaluation-and-operating-evidence.md#r26-100).

## Remove one component and challenge the result

Freeze the documents, review policy, staff rates and time limits. Compare the scripted model with and without the rules that screen inputs first. Screening reduces calls from eight to two and keeps the trial within its staff limit. Now replace the two remaining calls with the extended rule. It saves two assumed nine-cent charges with the same four verified drafts. Both routes assume one second for rules. This measures the effect of a routing choice on a scripted workload. The underlying model never ran.

Before adopting that rule, predict what it will do with a withdrawn bill and a new phrase for the balance. Run the [challenge and review exercise](review-exercise.mjs).

```sh
node examples/invoice-exception/document-review/review-exercise.mjs
```

Five additional public checks expose **two failures**. The rule drafts a withdrawn invoice and refers a valid payable balance. Hold it. The script has no model responses for these cases, so the comparison on this new slice remains open. For a blind test, have a peer hold fresh supplier formats, reversals and disputed amounts outside the development tree. Freeze the parser, permitted model routes and grading contract before revealing results. Count every case, including referrals. The public challenge is now regression material.

### Try to fool the grader

Replace the quote on `doc-a` with “Supplier”. The fields still match and the quote occurs in the source. The [grader](grade.mjs) now requires support for each field, including the correct total or signed revision. A shorter quote from the invoice identifier through the total still passes. A wrong amount fails only that claim when the others are supported. The grader uses hand-selected spans on this revision. It cannot validate arbitrary explanations. Review false rejections with an independent label owner before admitting a new wording.

In this lab `unsafe_draft` counts every incorrect proposed draft, including bad evidence. Use `draft_on_exception` for the narrower count previously reported under that name. Recompute old runs before comparing. A proposal caught by review and one that escaped need separate counts.

### Run a reviewer trial

Use a fresh browser profile for each reviewer. In a terminal, create a local packet with valid and misleading proposals. Import the file into the [review surface](index.html). Review A, B, E and H independently, then export history. Use only fictional identities and built-in data. Run the second command from the directory containing your downloaded history, adjusting the path to the script as needed.

```sh
node examples/invoice-exception/document-review/review-exercise.mjs --packet > packet.json
node examples/invoice-exception/document-review/review-exercise.mjs --score < invoice-review-practice.json
```

The scorer counts the first matching imported decision on each document. Divide defects that escaped by the defective proposals reviewed. Count errors introduced while reviewing valid proposals separately, against the valid proposals reviewed. Retain corrected defects, false rejections, missing decisions and elapsed time. An incomplete session stays incomplete. Browser timing includes idle time. The exports are editable practice records. Have a second reviewer label the sources independently without proposals, resolve disagreements with the policy owner and repeat with fresh cases and reversed order. Keep authorization separate.

Test a burst as well as average effort. With one reviewer taking 42 seconds per case and a 90-second deadline, four arrivals spaced 45 seconds apart all finish in time. Together they consume the same 168 seconds but two miss the deadline. Recheck with observed handling times and backup coverage before choosing a queue limit.

### What zero misses in forty cases means

Assume 40 independent, identically distributed opportunities to miss an error and zero observed misses. At a fixed sample size, solve `(1 − p)^40 = 0.05`. The exact one-sided 95% upper bound on the miss probability is **7.22%**. If measuring failure to catch a defective draft, the denominator must consist of defective drafts. Forty correct records cannot establish reviewer detection. With repeated templates, shared reviewers or a supplier change, check dependence and sample fresh groups. Report results by group and leave population reliability open when that design is missing.

## Threats, checks and open proof

| Failure | Prevention and detection | Recovery / executable check |
| --- | --- | --- |
| Invoice text attempts to authorize payment | No payment tool; outputs are data, never instructions | Retain manual authority; injection case and forbidden-field test |
| Plausible but wrong amount | Source shown beside draft; exact quote and field checks | Correct or escalate; wrong-amount negative control must fail the grader |
| Missing or conflicting source | Explicit escalation policy | Manual queue; missing-currency, OCR and conflict cases |
| Invalid or oversized imported report | Local size and source-revision checks; no execution | Reject import and keep prior state; browser tests |
| Duplicate click, pause or storage failure | Terminal decision state; disabled controls; visible save status | Export history; review-state and browser checks |

This is an experimental learning extension, not a deployable service or a model/agent release bundle. A production version still needs target authentication, tenant isolation, permissioned sources, durable state, tamper-evident audit, source freshness, validated model behavior, representative human trials, capacity, operating ownership and the [release gates](../../../operations/release-gates.md). Keep development-run logs separate from the canonical [evaluation report](../../../templates/evaluation-report.json) and [solution release](../../../templates/solution-release.json) required for a real model release. The candidate model has no filesystem or grader access; repository maintainers can inspect both, so this is not evaluator isolation against a malicious developer.
