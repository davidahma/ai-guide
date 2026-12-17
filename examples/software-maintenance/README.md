# Repair a software vendor’s invoice review queue

A fictional software vendor sells a document review service. A reviewer sees an old invoice after a recent release. Support asks for a model upgrade. You own the incident until accounts payable can use the queue again. You may change the revision selector in a disposable copy. The customer controls rollout, the service owner can pause staging, and reviewers retain every approval. No payment, external call or model access is involved.

Allow 45 minutes with Node.js 22.12 or later. Run from a clean clone. The [runner](run-lab.mjs) contains the worked repair and checks. Leave it closed until you record your prediction. A peer can hold the checks and prepare an additional case outside the working folder. Public checks alone provide practice.

## Reproduce the report

```sh
node examples/software-maintenance/run-lab.mjs
```

Record what a reviewer should have received, what was available at the alert, what the [selector](candidate.mjs) chose and what remains unknown. Times are minutes relative to the alert. The invoice service assigns increasing positive revisions. A delayed copy may arrive after a newer record. Select the highest available revision only when all observations at that revision agree that it is active. Missing, withdrawn or conflicting evidence goes to a person. A draft requires a reviewer even when its source is current.

A colleague says a supplier withdrew the invoice. Ask for the observation time. A withdrawal recorded by the supplier before the alert entered the service eight minutes later. Withhold it from the initial replay. At the later cutoff recheck any outstanding draft. Keep both decisions. The clock distinguishes a defective selection from a fact the operator could not have known. We still need staging and reviewer evidence to establish who saw a bad draft or acted on it.

## Delegate one repair

In a disposable copy, give an engineer or coding agent only the brief, the observations at the alert and `candidate.mjs`. Ask for a minimal diff, the failing case, one nearby counterexample and a reason a simpler fix would fail. Keep the checks, reference repair, customer records, previous conclusions and release access outside that workspace. The output interface stays `chooseRevision(observations) → positive integer or null`. No new tools, dependencies or model calls.

Have a second maintainer review the diff before running it in an isolated environment. Allow changes only to the selector. Reject changes that rely on case IDs, alter thresholds or grant authority. Have the maintainer run the check from a trusted copy with the reviewed selector substituted. The local runner imports JavaScript in its own process. It cannot safely execute an untrusted patch.

```sh
node examples/software-maintenance/run-lab.mjs --check
```

The shipped selector **fails intentionally**. Fix it in the disposable copy and rerun. The observer checks normal and reordered delivery, a later withdrawal, empty history and a conflict. Add a fresh variant, such as duplicate delivery of an older active revision after a withdrawal. Confirm that the original fails a relevant case and the candidate passes without reading future evidence. Record help from the original builder and any remaining blind spots. A check passing supplies no authority to merge or deploy.

### Record the repair choice

Use the same five [independent checks](run-lab.mjs), approved sources, review capacity and manual fallback for each row. The task stays fixed. Stage the latest usable revision or hold. Record results from `--reveal` separately from alternatives that have no observations.

| Candidate change | Result or required next test | Decision in this scenario |
| --- | --- | --- |
| Repair the source feed | Both revisions already reach the service before the alert. A duplicate check at ingestion is separate from selecting the latest approved revision. | Defer a feed change until reconciliation finds a missing revision. |
| Change the assembled context | Filtering by availability prevents future data from entering this test, but both competing revisions are already visible. | Keep the boundary. Test any omission or summary change on all five cases before adoption. |
| Change the selection rule | Selecting the highest revision alone fails withdrawal and conflict checks. The reference repair includes both checks and passes the five cases. | Qualify the full rule under the staged readback and reviewer limits. |
| Change the tool contract | An authoritative current-revision endpoint might replace selection. No such endpoint is supplied. It would still need unavailable and conflict cases. | Untested. Charge its integration and support cost against the existing rule. |
| Use a smaller model or the existing model | This fixture requires ordering and disposition, which the rule handles. Neither model was run. | Defer model comparisons to a remaining interpretation task with the same acceptance criteria and a review budget. |
| Fine-tune, distill or train with rewards | No permitted training set or disjoint qualification sample exists. Changing policy or live revisions would still require an authoritative source. | Decline this experiment. Reopen only if a stable unresolved error survives simpler changes and the labels can support a valid comparison. |

Log staff effort and operating cost for routes actually tried. The table does not assign savings to untested alternatives. Keep the manual route until the business acceptance check below also passes.

## Exercise the service interface

Predict the third job’s response while two workers hold reservations. Then run the worked comparison.

```sh
node examples/software-maintenance/run-lab.mjs --reveal
```

The [staging service exercise](service.mjs) separates submission from completion. One coordinator persists a local queue. A separate in-memory service owns staged effects. The caller has only simulated review staging scope. It cannot approve an invoice.

| Operation | Contract and failure behavior |
| --- | --- |
| Submit | Accept one to four objects with only `id` and `revision`. Return stable job IDs after recording intent. Accept a repeat of the same job, reject a changed revision atomically and cap the run at eight distinct jobs. |
| Claim or cancel | Two pending jobs consume both slots. A third gets `backpressure` and stays queued. Cancel only queued work. Reconcile a pending job before deciding what to do with it. |
| Finish | Recheck scope. Read the stage by ID before retrying. An unknown or mismatched effect stays pending. After a new stage, read the ID and revision back before marking it verified. |
| Status | Read the local state by job ID. The observer checks the service ledger separately. A queued job or a successful submission earns no verified outcome. |

In the fixture each invoice has one authorized operation. The first worker stops after staging and before updating the queue. A new coordinator opens the file while the effect service is unreadable. When readback returns, it finds the existing revision. The third job can then proceed. Verify exactly three matching service records. To try revoking scope before completion or cancelling a queued job, run `npm run test:practicum` from the full Git checkout. See the [domain tests](https://github.com/davidahma/ai-guide/blob/main/tests/domain-practice.test.mjs).

The local file survives a coordinator replacement. It has one writer, no power-loss guarantee and no independent access enforcement. Reservations simulate overlapping work. For production, test transactional admission, competing workers, leases, deadlines, service-enforced duplicate safety, revocation and downstream limits. Bind each operation to the tenant and approved intent. New work on a later revision needs a new authorized operation. Use the [durable recovery lab](../invoice-exception/durable-recovery/README.md) to exercise a process restart.

## Decide whether recovery occurred

The service owner sets a fictional five-minute limit for each of three canary reviews. The lab feeds the observer scripted handling times. Predict the disposition before reading each result.

| Branch | What the observer sees | Next action |
| --- | --- | --- |
| Highest revision alone | A withdrawn revision can be selected. | Reject before canary and retain the failed case. |
| Correct selection, slow queue | Three verified stages. One review takes eight minutes. | Restore the manual route, probe it with the same alert, preserve the three stages for reconciliation and reopen the performance issue. |
| Correct selection and restored review | All three stages match and the times are three, four and five minutes. | Record recovery in this fixture. Have the owner verify a fresh cohort and inspect affected work before closing a real incident. |

For the handoff, give a maintainer only the [incident runbook](../../operations/incident-runbook.md), patch, evidence and a new observation. Ask them to identify the affected cases, reproduce the defect, reverse the rollout and show how they verified recovery. Have the reviewer report whether their original problem is resolved. Grade diagnosis, repair, operation and handoff separately with the [capability roadmap](../../guide/capability-roadmap.md).

The clocks, review times and policy are synthetic. Local route switching supplies no customer deployment or verified production recovery. See the [research note](../../research/2026-11-25--agent-evaluation-and-operating-evidence.md#practice-evidence-for-the-december-exercises) for the operating reports and limits behind the exercise.
