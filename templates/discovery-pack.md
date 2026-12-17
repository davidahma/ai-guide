# Workflow Discovery Pack

Use for one customer or internal workflow. Capture only what is needed for the next decision; expand the packet as evidence and commitments mature.

## Inherited story and accountable field roles

Preserve the brief as received before improving or reconciling it. Treat it as an evidence-bearing hypothesis, not current truth.

| Inherited claim | Exact source and revision | Sold, stated, or assumed | Commitment or funding status | Limitation or unknown |
| --- | --- | --- | --- | --- |
| | | | | |

| Role | Named person or explicit unknown | Evidence or authority basis | Scope | Verified by |
| --- | --- | --- | --- | --- |
| Sponsor | | | | |
| Process knower | | | | |
| Operator | | | | |
| Disposition authority | | | | |
| Independent verifier | | | | |

Do not infer the process knower, operator, disposition authority, or verifier from the sponsor. One person may hold multiple roles only when each role has a separate, recorded basis.

## Engagement charter

| Field | Value |
| --- | --- |
| Engagement ID and organization/tenant boundary | |
| Approved evidence store, retention, and deletion rule | |
| Workflow ID | |
| Executive sponsor | |
| Independent sponsor or business-owner backup | |
| Operational owner | |
| Technical owner | |
| Risk owner | |
| Intended users/operators | |
| Receiving service owner | |
| Trigger | |
| Current work product or decision | |
| Initial segment and exclusions | |
| Accepted outcome | |
| Baseline status and evidence | Measured / estimated / unmeasured |
| Target | |
| Measurement window | |
| Verifier | |
| Maximum acceptable failure | |
| Pilot stop conditions | |
| Pilot maximum duration / evidence cutoff / graduation decision date | |
| Continuation mechanism and decision owner | External deployment or renewal / internal funding or sponsorship / other |

Use the machine-readable [workflow-charter template](workflow-charter.json) for the governed decision after discovery.

### Negotiate the first test

For a paid diagnosis, write down who can buy it, their decision, the deliverable they will accept even if the answer is to stop, fee and payment event, exclusions, evidence access, staff time, expiry and the response to missing access or a scope change. Price delivery hours and unavoidable follow-up before committing. Decline a promise that depends on an unverifiable recovery. For internal work, name the displaced priority and capacity owner instead of a fee.

| First-week check | Evidence to collect |
| --- | --- |
| On receipt | Timestamp and timezone, sponsor, operator, independent reviewer, access owner, permitted environment, manual fallback and a decision deadline |
| Before implementation | A normal case and exception, baseline and source revisions, pass and stop criteria, owner of each missing dependency and next check |
| At review | First reproducible result the business reviewer accepts as answering the agreed question, including negative results. Record rejection and retry separately. |

Measure wall time from the original brief to that acceptance. Report blocked intervals and active effort separately. If nothing qualifies, report elapsed time to date and the blocker. An accepted test can stop the project before a pilot. [Time to first accepted outcome and value](workflow-portfolio-review.md#stage-flow-and-pilot-graduation) run from the approved pilot start.

## Strategic and operating apertures

Use this as a reconciliation pass, not a fixed interview script. Begin with the widest relevant view that is available, inspect the work and its technical seams, then return unresolved differences to the people who hold the relevant decision rights.

| Aperture | Goal, blocker, workflow claim, or interaction | Exact source and owner | Evidence to inspect next | Conflict, limitation, or accountable next move |
| --- | --- | --- | --- | --- |
| Strategic intent | | | | |
| Operating reality | | | | |
| Customer-visible effect, if any | | | | |

| Candidate value surface | Current experience or exposure | Proposed observable change | Acceptance evidence and verifier | Why this candidate now |
| --- | --- | --- | --- | --- |
| Customer-visible interaction / internal enablement / cost or capacity / risk and control | | | | |

Do not require a customer-visible effect when an internal safety, control, or operating decision is more consequential. Do not treat executive sponsorship, interview volume, a survey, or a roadmap as proof of the workflow or permission to proceed.

## Field evidence register

| Evidence ID | Method | Case/segment | Date | Source owner | Redaction/classification | Observation supported | Limitation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | Interview / shadow / recording / event log / artifact / metric | | | | | | |

## Field claim comparison and accountable reframe

| Claim ID | Class | Statement | Exact source and owner | Scope and limitation | Contradiction or missing evidence | Currentness |
| --- | --- | --- | --- | --- | --- | --- |
| | sold / stated / observed / system-enforced / policy-authorized | | | | | current / contested / superseded |

No claim class universally outranks another or grants authority. Observation proves occurrence in scope; system testing proves exact-build behavior; policy remains normative within its revision and scope; a stakeholder assertion proves only that it was stated.

| Material conflict | Affected boundary or outcome | Safe fallback while unresolved | Proposed reframe | Required disposition and authority | Next field move |
| --- | --- | --- | --- | --- | --- |
| | | | | continue discovery / bounded kickoff / defer / stop | find owner / observe case / resolve cited conflict |

When field evidence materially changes the brief, use the machine-readable [engagement-reframe record](engagement-reframe.json) to preserve the competing claims, scoped decision, selective downstream impact, and chronology.

## Interaction receipts and current readout

Keep source material separate from proposed conclusions. For each meeting, observation, incident review, or artifact handoff, record the interaction ID, engagement boundary, source revisions, proposed additions, named review disposition, appended record IDs, and timestamp in the [field-observation log](field-observation-log.md). Preview the changes before append; rejected and deferred proposals remain visible.

The sponsor readout is a projection of these dated receipts and the current governed records. It states the evidence cutoff, current boundary, measured outcome, unresolved consequential decision, next move, and source links. Do not maintain it as an independent status artifact or let it silently override the engagement reframe, value case, release evidence, or service review.

## Workflow event log

| Sequence | Actor | Event | Input | System | Decision | Evidence | Effect | Exception |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | | | |

## Workflow reconstruction and redesign checkpoint

Complete this checkpoint before presenting a changed workflow. It documents whether the evidence is sufficient for a bounded redesign hypothesis; it is not a process-maturity score, production approval, or evidence that every case follows the same path.

| Evidence question | Current answer and source | Limitation, contradiction, or unknown | Owner and next validation |
| --- | --- | --- | --- |
| Can a normal case and a materially different exception be reconstructed from trigger to completion? | | | |
| Are active handling, wait, and rework time distinguished with a source and denominator? | | | |
| Which upstream input and downstream use can change the proposed boundary or value? | | | |
| Which source wins for each decision-critical conflict, or who must resolve it? | | | |
| Which steps are directly recorded, observed, reported, inferred, or still disputed? | | | |
| Who can approve a bounded test of the redesign, and what remains out of scope? | | | |

Event records show recorded system activity, not necessarily the whole workflow. A gap between timestamps measures elapsed time between those records; it does not prove active handling time or explain work that happened in a mailbox, spreadsheet, meeting, or uninstrumented system. Validate consequential gaps with a paired walkthrough or inspected artifact, and retain the uncertainty when it cannot be resolved.

## Source-of-truth map

| Source ID | Objects | Owner | Read/write | Classification | Freshness SLO | Identity | API maturity | Failure mode |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | |

## Technical reality check

Use direct evidence to test the stated workflow before assigning readiness or proposing architecture. A questionnaire, interview, diagram, or maturity score organizes hypotheses; it does not prove the target environment is ready.

| Surface inspected | Exact target / revision / environment | Owner | Evidence observed | Claim supported or contradicted | Gap, consequence, and next test |
| --- | --- | --- | --- | --- | --- |
| Code or configuration | | | | | |
| Data pipeline, source seam, or reconciliation | | | | | |
| Identity, permission, tenant, credential, or network boundary | | | | | |
| Representative execution, telemetry, failure, or recovery path | | | | | |
| Release, rollback, support, or dependency constraint | | | | | |

Mark an uninspected decision-bearing surface `unknown`. Do not infer readiness from document completeness or replace missing target access with a higher confidence score.

## Workflow step redesign

For each consequential step, ask why it exists before proposing automation. Use the recorded case and return paths, including work outside the main system. Keep an unresolved policy or ownership question visible.

| Observed step | Why it exists | Evidence and limitation | Keep / remove / combine / repair | Proposed change / later mechanism record | Retained control and exception path | Decision owner | Acceptance check and next test |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

Removing a repeated chase may require repairing its upstream input. Combining screens may still require separate approval and posting events. A lower step count is not permission to remove a policy-required control or to hide a wait, exception, or reviewer task.

During qualification, record the proposed change and open questions; mechanism selection remains a later decision. Once the boundary is approved, link the [intelligence selection record](intelligence-selection-record.md) for each retained consequential decision. Compare rules, optimization, classical ML, retrieval, a model, an agent, and human review where applicable.

Use the [return-loop measurements](field-observation-log.md#return-loop-measurements) and the [fictional invoice redesign exercise](../examples/invoice-exception/engagement/README.md#optional-workflow-redesign-exercise) to check the proposal. Controls: `FDE-002`, `ARC-004`, `ARC-005`, `VAL-001`, `VAL-002`.

## Decision decomposition

| Decision | Deterministic rule | Agent judgment | Human accountability | Required evidence | Postcondition |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Context extraction and operational redesign

Interview notes, recordings, documents, and demonstrations are discovery evidence. They do not become prompts, policy, memory, or production authority until the owning role validates them.

| Candidate knowledge | Observed source and owner | Classification / scope | Type | Validate with | Keep, repair, remove, escalate, or abstract | Production destination / invalidation trigger |
| --- | --- | --- | --- | --- | --- |
| | | Public / internal / confidential / restricted | Fact / rule / judgment / workaround / exception / instruction | | | |

Use this table to distinguish current evidence from rules, professional judgment, and historical scar tissue. Keep customer-specific context with the workflow owner. A reusable product or pattern candidate must be sanitized, recurrence-tested, and routed through the [field-learning register](field-learning-register.md); never copy customer data or local policy into a shared artifact.

## Exception taxonomy

| Exception ID | Frequency | Severity | Detection | Current handling | Target handling | Escalation owner | Eval slice |
| --- | ---: | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

## Operational ontology candidates

| Kind | ID | Source | Identity key | States/relations | Policy | Action | Invariant |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Entity | | | | | | | |

## Value-verifiability matrix

Make the strongest revenue idea compete with a cost or control repair for the same scarce staff time. For extra orders, estimate contribution after product cost, discounts, shipping, returns and displaced work. For a collection, separate incremental settlement from earlier cash. For efficiency, trace who can use the released hours. Compare all three on a common horizon and identify the assumption that changes the choice.

| Benefit, cost, or harm | Population and period | Baseline and counterfactual | Evidence, owner, and independent verifier | Units, range, and confidence | Overlap or gap | Next test |
| --- | --- | --- | --- | --- | --- | --- |
| Net capacity, incremental benefit, deployment/operating cost, or downstream consequence | | | | | | |

Measure operator and manager time before and after the proposed change, including review, escalation, and rework. Keep released time in hours until the benefit owner can support an identifiable reduction in spending, avoided expenditure, or additional accepted work. Record recurring margin, one-time working-capital release, and any financing benefit separately. Keep material unpriced harms visible with an owner and next test.

Trace a defect from its earliest supported origin to the decisions and effects it changes. For example, an incorrect quantity can cause a warehouse reallocation, an expedited shipment, and invoice rework. Link each consequence to the originating case. Count distinct incremental effects once, and reconcile shared claims against the same case and benefit before combining them across workflows.

Apply the owner, verifier, authority, safety, and adoption gates before ranking delivery candidates. Use the [value case](value-case.md#benefit-realization) to express supported monetary benefits and full cost on a common basis before a pilot decision. Use the [opportunity register](../guide/funding-ai-for-accepted-outcomes.md#opportunity-register) when comparing candidates across workflows.

## Assumption and decision log

| ID | Assumption or decision | Evidence | Owner | Test or review date | If false | Status |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | Open / validated / rejected / superseded |

## Readiness gates

| Charter dimension | Required evidence | Owner | Score (0–4) | Status |
| --- | --- | --- | ---: | --- |
| Workflow clarity | User, interface, decision, inputs, permitted action, accepted outcome, boundary | Operational | | |
| Context | Owners, source-of-truth rules, revisions, freshness, classification | Data | | |
| Verifier | Independent completion evidence, representative cases, safety slices, isolated graders | Evaluation | | |
| Integration | Typed tool contracts, identity, authorization, duplicate safety, dependency ownership | Platform | | |
| Adoption | User surface, training, review capacity, support, workflow integration | Operational | | |
| Operations | SLOs, alerts, runbooks, rollback, capacity | Operations | | |
| Risk | Threat model, secrets, egress, tenant isolation, prohibited effects, recovery | Security/risk | | |

Copy these seven dimensions and their evidence into `workflow-charter.readiness`. Authenticated authority, accountable ownership, and a lawful data path remain independent hard gates even when the scored dimensions are otherwise strong.

## Adoption and ownership plan

| Capability | Current owner | Receiving owner | Evidence of readiness | Exercise | Exit condition |
| --- | --- | --- | --- | --- | --- |
| Workflow and policy | | | | | |
| Data and tools | | | | | |
| Evaluation and release | | | | | |
| Support and incident response | | | | | |
| Cost and value review | | | | | |
| Retirement | | | | | |

## Stakeholder value and change contract

| Audience | Current work and consequence | Expected benefit | New responsibility or control | Evidence of acceptance | Owner |
| --- | --- | --- | --- | --- | --- |
| Executive or operational sponsor | | Outcome, risk, or economics | Fund, unblock, and decide scope | Baseline, guardrails, and value review | |
| Operator or domain expert | | Better evidence, reduced rework, or faster exception handling | Review, correct, escalate, or pause | Shadow comparison, training, feedback, and workload measures | |
| Product or applied-AI team | | Reusable capability or reduced delivery friction | Preserve the customer-specific boundary and own shared changes | Sanitized recurrence evidence and release decision | |

Controls: `FDE-001`, `FDE-002`, `FDE-003`, `FDE-004`, `FDE-005`, `ADP-001`, `CTX-001`, `CTX-002`.

## Cutover plan

| Stage | Traffic | Write capability | Entry gate | Exit gate | Rollback trigger |
| --- | ---: | --- | --- | --- | --- |
| Offline | 0% | None | Replay fixtures ready | Thresholds pass | Any prohibited effect |
| Shadow | Mirrored | None | Observability complete | Stable slice metrics | Data or policy drift |
| Canary | 1–5% | Staged/reversible | Human review, support, and rollback ready | SLO, adoption, and review thresholds | Error-budget burn |
| Bounded production | Named segment | Policy-gated | Customer owners and runbooks exercised | Outcome, adoption, and continuous controls | Kill-switch or value threshold |
