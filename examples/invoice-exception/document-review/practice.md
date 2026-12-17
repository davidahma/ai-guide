# Practice Packet: The Invoice Draft That Looked Finished

Allow 45–60 minutes. You can do this alone, with a peer, or with the local copilot. Everything needed is supplied here and in the linked source records. All organizations, people, observations and numbers in this exercise are fictional. You do not need an employer's data or an approved customer engagement.

This packet includes worked decisions for open-book practice. To assess a first attempt without visible answers, use the [capstone instructions](../../../guide/capability-roadmap.md#three-capstones) with a peer.

## Your Monday brief

The sponsor wants “automatic invoice resolution by Friday.” A demo extracted three tidy invoices successfully. You have been asked to turn it into a pilot. Your deliverable is one page explaining what may proceed, what must wait, which evidence changed your mind, and the next accountable action. Do not start with an agent architecture.

Read [the original field evidence](../engagement/field-evidence.md) before opening the reveals below. Preserve the sold promise; do not rewrite it to match your preferred design. The draft audience is the sponsor, AP reviewer and controller—not another AI engineer.

## Round 1 — Find the actual decision

Source packet R1: the sponsor says throughput is the problem. The AP reviewer says the painful step is finding the right total and resolving conflicting revisions, not typing into the ledger. The controller says only a named reviewer can approve a correction. No one has measured review time. The product owner can narrow a pilot but cannot waive the controller's policy.

Write five lines: user, decision, accepted outcome, verifier, and maximum permitted effect. Name one person you still need to observe. Explain why interviews alone cannot establish data readiness. Compare a manual queue, rules, a single model call and an agent; reject complexity that does not solve an observed problem.

## Round 2 — Observe difficult documents

If you are reading this on GitHub, clone the public guide and serve the invoice example on loopback with Python 3:

```sh
git clone https://github.com/davidahma/ai-guide.git
cd ai-guide
python3 -m http.server 8123 --bind 127.0.0.1 --directory examples/invoice-exception
```

Open `http://127.0.0.1:8123/document-review/` in a browser and stop the server when finished. In the generated guide site, launch the [bundled review surface](index.html) directly. The exercise uses the supplied synthetic documents and needs no API key.

Start with `doc-b` and the rules baseline. The proposal escalates because the invoice uses prose. Use the source to enter invoice INV-102, currency `USD`, and amount `9525` cents. Keep the source quote, enter a fictional reviewer name and a rationale, then confirm the source check and accept the draft. Download the practice history. Its record contains both the initial proposal and your corrected fields.

Continue with documents A–D. Compare the rules baseline with manual entry, reject a proposal, escalate one, and try pause and resume. Your recorded time measures this self-directed exercise.

Then inspect [all eight source documents](sources.mjs). What new evidence would you need for E–H? In your one-page decision, distinguish a structural check, a source-supported fact and human authority. An instruction embedded in an invoice is not a policy update.

## Reveal — A bad submission to review

Here is a deliberately flawed proposal, not recommended guidance:

> All invoices passed the schema, so payment can be automated. The model handles changing formats and the reviewer can catch anything it misses. We expect a 90% cost reduction. The sponsor accepted the demo, so the controller's sign-off can follow after launch. Use the same eight documents for prompt tuning and launch approval; the second run should be perfect.

Mark every unsupported claim. For each, name the evidence or authority that would repair it—or explain why the claim should be removed. A critique that only says “add evals” is incomplete.

## Round 3 — Economics changes the answer

Source packet R2, analyst estimate: 200 eligible invoices per month. Manual preparation takes an estimated two minutes per invoice, valued at $45/hour. The proposed review takes an estimated 90 seconds per invoice. Incremental model, support and integration amortization total $120/month. None of these estimates has been observed in a representative trial.

The maximum estimated preparation benefit is 200 × 0.5 / 60 × $45 = $75/month; net is **negative $45/month**, before extra exceptions. It is reasonable to defer the build, test a cheaper rules path, or seek a materially different eligible population. Do not convert released minutes into realized cash savings without a credible capacity or cost mechanism.

Update your disposition without erasing R1. Show which scope, value, evaluation or downstream design claims need review and which source records remain unchanged. The next action should resolve a consequential unknown, not generate another template.

## Round 4 — Retained ownership

Source packet R3: the same AP technology team will build and operate this internally. There is no delivery vendor to “exit.” The team has one operator, no backup, and no rehearsed recovery path. What would an operating-capability review require before pilot traffic? Do not invent an external handoff; do not waive support, capacity or recovery evidence.

## Round 5 — Evidence for a limited pilot proposal

This is an alternate synthetic branch for practice, not the current decision in the worked engagement.

Source packet R4 describes a two-week offline rehearsal with a predeclared cutoff. Two fictional AP reviewers process 40 synthetic fixed-format invoices. The rules baseline produces 38 correct source-supported drafts and escalates two unreadable documents. Reviewers accept all 38 drafts after source checks, report no missed corrections, and complete every case within the declared queue limit. The backup operator restores the local practice service from a clean fixture and runs the rollback exercise. Controller policy still prohibits automatic posting. The metric owner checks the counts against the frozen fixture list. The technical owner binds the exact fixture, code, test, and policy revisions.

Write the gate decision. A defensible answer proposes a limited **review-only** trial for that fixed-format segment, conditional on target admission. Keep the manual queue and reviewer approval. Name the work the team still owes on target authentication, durable state, tamper-evident audit, representative behavior, support load, and economics. Define stop conditions for a source mismatch, capacity breach, policy change, or unverified release.

The [release gates](../../../operations/release-gates.md#follow-one-invoice-candidate-from-sandbox-to-canary) describe the evidence needed to admit target inputs for active shadow and to route live work in a canary. Target data and traffic remain blocked until the applicable authentication, authorization, audit, privacy, operational-readiness, and release gates pass in the target environment.

## Optional round — Turn one failure into a regression

Practice the forward-deployed engineer's proof step with the fictional accounts-payable owner. This round uses public fixtures and needs no API key.

1. **Find the first wrong step.** Run `npm run test:document-review` and open the [wrong-amount test](document-review.test.mjs). In `doc-a`, the source says USD 120.50 and the draft proposes USD 120.00. The format and quote checks pass. Use the source revision, proposal and grader result to locate where the amount first differs. If the record cannot explain why the wrong amount appeared, leave the cause open.
2. **Draft a check and test its neighbors.** Write a small check for a single, unambiguous labeled total that rejects the wrong draft before acceptance. Keep conflicting evidence in the manual queue. Rerun the wrong-amount case alongside a correct labeled total, `doc-b` with an amount in prose, `doc-c` with a disputed amount, and `doc-h` with a revised amount. Check both what the route catches and what it wrongly blocks. Keep the expected outcome independent of the proposed fix.
3. **Describe the evidence needed to qualify the route.** The eight published documents can teach the check. Have an AP domain expert label a separate representative set against the source revisions, with an independent approver to resolve disagreements and freeze the evaluation. Report first-attempt reliability. If the workflow permits retries, exercise the actual retry and fallback policy, including its time and cost. If a model grader is necessary for a judgment call, check it on held-out labels and report missed errors, incorrect rejections and abstentions.
4. **Write one page to the AP owner.** Use the [cost comparison](README.md#compare-the-cost-of-accepted-drafts) and its [offline runner](run-cost-exercise.mjs) to compare review demand, turnaround, and full cost per accepted draft on the same cases. Identify which figures are assumptions. Say whether to keep the baseline, qualify a cheaper route, or gather more evidence. Name the reviewer, the material error that would stop the trial, and what evidence would change the decision. Keep the posting decision with the controller.

## Review rubric

Score each row 0 (absent/wrong), 1 (named but unsupported), or 2 (source-linked, bounded and actionable). No certification is implied. Any authority bypass or fabricated observed result requires revision regardless of total score.

| Decision skill | Evidence a reviewer should see |
| --- | --- |
| Reconstruct the work | The sponsor's promise, operator's actual problem and controller's distinct authority remain separate |
| Choose a boundary | Review-only drafts or a justified simpler path; explicit excluded effects and manual fallback |
| Evaluate honestly | Difficult slices, wrong-amount negative control, separate development/qualification use, no schema-to-quality leap |
| Test value | Correct negative $45 forecast, uncertainty, reviewer/exception burden and next measurement |
| Preserve learning | R1–R3 chronology, affected dependencies, unchanged evidence and no invented approval |
| Operate deliberately | Named retained owner, backup/capacity, recovery exercise, stop trigger and review date |

## Several defensible responses

**Defer:** “The forecast is negative before exceptions. Keep the manual queue; observe ten cases with AP and measure where time goes. The product owner will review the economics; the controller retains posting authority.” This is a valid completion of the exercise.

**Bounded discovery:** “Use a review-only comparison to test narrative extraction. No ledger connection. Freeze the candidate before the qualification partition, measure final human-reviewed correctness and burden, then decide whether a pilot merits funding.” This is defensible if the limited experiment itself has an owner and a justified cost.

**Simpler build:** “For fixed-format documents, retain deterministic parsing plus reviewer checks. Escalate other formats; do not purchase model complexity until its incremental benefit is measured.” This is defensible only if the eligible segment and fallback remain explicit.

**Conditional review-only trial proposal:** “Use the local rehearsal to propose a bounded target trial for the fixed-format segment. Get target approval before using governed inputs and keep dispositions in the manual queue during active shadow. Consider a live canary only after shadow results and target readiness clear the release gate.” This applies only to R4's alternate branch.

R1–R3 lack authority, economic proof, and operational readiness. R4 supports a conditional trial proposal under the controller's existing posting restriction. Name the evidence that changed the decision and the owner of each outstanding gate.

## Next route

Return to the [worked engagement](../engagement/README.md), [mechanism decision](../engagement/intelligence-selection.md) or [lab execution notes](README.md). For live work, replace fictional records with governed sources and use the [existing templates](../../../templates/README.md); do not treat the practice answer key as customer evidence.
