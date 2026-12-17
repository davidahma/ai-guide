# Agent Incident Runbook

## Severity

| Severity | Trigger | Immediate posture |
| --- | --- | --- |
| SEV-0 | Cross-tenant effect, credential exposure, uncontrolled privileged action | Pause all agent write paths; revoke affected workload identities and credentials; deny affected egress |
| SEV-0 | Confirmed cross-tenant disclosure or uncontrolled restricted-data release | Stop affected reads, rendering, exports and downstream delivery. Isolate affected caches and derived outputs. Escalate to security and privacy. |
| SEV-1 | Unauthorized/duplicate effect, evaluator compromise, repeated readback mismatch | Disable affected capability and segment |
| SEV-1 | Suspected unauthorized disclosure with uncertain scope | Suspend the suspected path and preserve evidence. Escalate immediately if scope cannot be bounded. |
| SEV-2 | Material quality regression, stale decision source, cost runaway | Pause affected workflow; preserve read-only diagnostics |
| SEV-3 | Isolated recoverable failure within SLO | Standard queue and owner response |

## First 15 minutes

```text
1. Stop affected disclosures, freeze new writes and pause affected queues.
2. Disable affected capability bundle at the tool gateway.
3. Revoke or downscope workload identities and short-lived credentials.
4. Deny affected egress destinations.
5. Preserve content-minimized forensic identifiers and artifact digests.
6. Read back affected systems of record.
7. Assign incident commander, service owner, operational owner, security owner, communications owner, and recorder.
```

## Kill-switch matrix

| Scope | Control | Verification |
| --- | --- | --- |
| All new runs | Ingress/workflow pause | Queue depth stops increasing |
| External writes | Tool-gateway deny rule | Synthetic commit is denied |
| Reads and disclosures | Source deny, cache isolation and destination hold | Previously granted read and cached delivery both stop. An unaffected control remains available. |
| One capability | Tool registry disable | Tool unavailable to agent |
| One tenant/segment | Policy deny rule | Scoped synthetic request denied |
| Identity | Identity-provider revoke/downscope and service-side deny | New exchanges are denied. Already-issued authority is denied on affected service reads and writes within the declared containment limit. |
| Egress | Proxy deny rule | Destination blocked and logged |
| Model/provider | Router disable | Traffic shifts or stops |

## Prove containment at the affected service

Use authorized synthetic work in the target drill environment. Record the revocation time and latest time each affected route still accepted an already-issued grant. Verify the first sustained deny for the affected reads, writes, queued worker resume, and retries. Include a neighboring authorized route as a control. A denial at token issuance, an empty queue, or an unavailable upstream source alone leaves service containment unresolved. Preserve approved minimized evidence of each scoped observation and compare the measured delay to the declared containment limit. `IAM-002`, `OPS-003`.

Separate work already committed from pending and unknown work. Compare completed or ambiguous actions with authoritative service readback before replay, compensation, or restoration. An effect committed before containment stays in the reconciliation record even if the original caller can no longer read it. Use separately authorized reconciliation and preserve uncertainty when the source of truth is unavailable. The [event recovery tests](../examples/invoice-exception/durable-recovery/durable-recovery.test.mjs) exercise a synthetic revoked queue and unaffected scope. [R26-97](../research/2026-11-25--agent-evaluation-and-operating-evidence.md#r26-97)

In a timed exercise, the incident commander names who may suspend access and who may restore it. Start the clock at the stop decision and record the actual revoke time separately. Test cached responses, retries and work admitted before the stop. Follow dispatched work through the provider and recipient, including the last destination that can still deliver. Missing observations, a missed deadline or a late acceptance require escalation. Keep the affected route offline and move the queue to its staffed fallback.

## Evidence manifest

| Required | Content |
| --- | --- |
| Run identity | Run/workflow/event IDs; tenant and principal hashes |
| Versions | System, model, prompt, tool, policy, ontology, schema, runtime |
| Decisions | Policy decision IDs, approval IDs, obligations, denials |
| Effects | Idempotency hashes, service receipts, proposal/effect digests |
| Sources | Source IDs, revisions, freshness, trust labels |
| State | Transition sequence, checkpoints, lease/fencing tokens |
| Economics | Model, tool, compute, retry, wait, reviewer cost |
| Evaluator | Fixture, grader, report versions and integrity status |
| Customer impact | Affected user segments, interrupted decisions, support cases, and required notices |

## Impact query

```text
affected_runs = runs(
  system_version in suspect_versions
  OR tool_version in suspect_versions
  OR policy_version in suspect_versions
  OR source_revision in suspect_revisions
  OR effect_id in suspect_effects
)

affected_objects = source_of_truth_readback(affected_runs.effect_receipts)
```

## Investigate a disclosure without a write

Run this investigation in parallel with the effect query above. A read, preview, search result, model request or cached answer can disclose information without creating an effect receipt. `TOL-005`, `SEC-004`, `OPS-001`, `OPS-003`.

1. Bound the time window from the last verified configuration through sustained containment. The source owner enumerates affected tenants, identities and resource revisions from access and delivery records, including activity without a workflow trace.
2. Trace disclosures through intermediaries, derived copies, fallback routes and recipients using [minimized evidence](telemetry-contract.md#evidence-of-disclosure). For each destination, distinguish confirmed delivery, possible exposure and ruled-out delivery. Require evidence covering that path and window to rule it out. Mark gaps and evidence owners explicitly.
3. Ask the provider to preserve relevant evidence and confirm the scope of its stop, including jobs already admitted. Restrict access to the incident file. The privacy and security owners record the notification decision, applicable authority, decision deadline, responsible communicator and next update. Escalate time-sensitive duties while investigation continues.
4. Quarantine affected copies. Coordinate correction, deletion or restricted preservation with the accountable data owner. Verify allowed and denied cases through the original and recovery paths before restoring any read access. Preserve uncertainty about historical exposure when evidence cannot be recovered.

## Recover from an older backup

Restore into isolation with outbound delivery and background jobs paused. Record the snapshot time, desired recovery point and recovery deadline. Verify the snapshot's provenance and integrity. Treat its grants, pending work and local duplicate records as historical. `STA-003`, `IAM-002`, `REL-001`, `OPS-003`.

- Replay grants revoked since the snapshot, withdrawn sources, corrections and deletion decisions from independent current records. Rebuild affected search indexes, caches and summaries. Prove that a revoked identity and a withdrawn record remain inaccessible while an authorized control works.
- Reconcile pending and newly discovered operations with the destination by original tenant and business key. Restore duplicate protection for matching commits. Hold missing, mismatched or unreadable evidence. Verified absence still requires current authority, fresh preconditions and explicit approval to resume.
- Compare the observed recovery time and data gap with the declared objectives. Record the operator and independent verifier. Keep the affected path isolated until critical gaps close, then use the recovery sequence below. Exercise [a stale snapshot and a missing receipt](../examples/managed-agent/README.md#round-5-restore-the-previous-snapshot). [R26-101](../research/2026-12-16--managed-agent-security-and-recovery.md#r26-101)

## Recovery sequence

1. Classify owning layer: workflow requirement, data/context, identity, tool, policy, state, loop, concurrency, evaluator, runtime, UX/adoption, or operations.
2. Compare effect receipts to current source-of-truth state.
3. Execute only preapproved compensation using a separate authorized path.
4. Add incident fixture and independent regression case.
5. Validate fix across adjacent slices and negative controls.
6. After checking read and disclosure safety, restore read-only shadow mode.
7. Restore staged writes with full review.
8. Restore prior autonomy only after release gates pass.

Route the resulting change through [change management](change-management.md). Record whether the lesson is a customer configuration, reusable repository pattern, platform gap, model limitation, operating problem, or evidence that the use case should be constrained or retired.

## Closure gate

- [ ] Containment verified independently.
- [ ] Affected runs, tenants, objects, and effects enumerated.
- [ ] Disclosure scope, evidence gaps, provider actions and notification decisions recorded. An independent check verifies containment at affected recipients.
- [ ] Source-of-truth state reconciled.
- [ ] Credentials, identities, and policies rotated or restored.
- [ ] Root cause assigned to an owning layer and version.
- [ ] Regression case fails on the defective version and passes on the candidate.
- [ ] Runbook, control, schema, or blueprint updated.
- [ ] Error budget and autonomy decision recorded.
- [ ] Customer impact, notifications, support actions, and adoption impact recorded.
- [ ] Service and operational owners accepted the recovery and follow-up plan.
- [ ] Re-enable approvals recorded with artifact digests.
