# Data Readiness Assessment

Use this before architecture approval and keep it current through pilot and operation. The output is a decision about one bounded workflow—not a generic claim that a lake, warehouse, knowledge base, or model is “ready.” Promote the accepted results into `data-context-manifest.json`.

## Decision and population

- Workflow and consequential decision:
- Eligible population and exclusions:
- Unit of analysis and entity keys:
- Time semantics: event time, effective time, observed time, correction window
- Accepted outcome, baseline source, verifier, and guardrails:
- Mechanism candidates and their minimum data needs:

## Four data planes

| Plane | Purpose | Sources | Owner | Allowed use | Prohibited use | Retention / deletion |
| --- | --- | --- | --- | --- | --- | --- |
| Operational | Current state and source-of-truth identifiers |  |  |  |  |  |
| Knowledge and context | Policy, documents, history, and explanatory evidence |  |  |  |  |  |
| Evaluation and training | Cases, labels, reference answers, and evaluation environments |  |  |  |  |  |
| Telemetry and feedback | Runs, outcomes, guardrails, corrections, and drift |  |  |  |  |  |

Do not silently mix these planes. Runtime retrieval is not a training grant; telemetry is not automatically a label; an evaluation answer key is never runtime context; and a source used for explanation does not authorize an action.

## Source inventory and authority

For every decision-bearing source, record:

| Source | Where it lives | Owner | Source of truth? | Population / grain / keys | Schema and revision | Freshness | Classification | Tenant / row / field scope | Known corrections and conflicts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |  |  |  |

Ask what operators actually trust when sources disagree. In brownfield systems, code behavior, policy, SOW language, runbooks, database state, and operator practice often express different truths. Record precedence and an accountable adjudicator; do not let the model reconcile them silently.

## Decision-fit profile

Define a threshold and fallback for each decision-critical field. Measure by eligible segment, not only in aggregate.

| Field / source | Decision use | Completeness | Validity | Uniqueness | Consistency | Timeliness | Coverage | Representativeness | Failure fallback |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |  |  |  |

Check join cardinality, duplicate entities, correction latency, missing-not-at-random patterns, policy coverage, retrieval recall, label agreement, and temporal leakage where applicable. “Not applicable” needs a reason. Unknown decision-critical quality is a release condition, not an empty cell.

Record passing quality metrics with measured values that satisfy their thresholds. For a segment marked passing, record the observed and eligible counts and verify the resulting coverage. A live release needs passing coverage for each active target segment and a readiness decision that permits the declared rollout. A deployed shadow evaluation also needs that coverage when it processes real cases without authoritative traffic. A conditional readiness decision may restrict the shadow to its named segment.

### Forecast input example

A customer forecast is evidence of what the customer predicted. Its usefulness for purchasing depends on what the customer subsequently ordered and what evidence was available when the buyer had to decide. Preserve forecast revisions and their availability times. Freeze the customer or product cohort, horizon, and periods used for tuning and later comparison before checking accuracy.

In a fictional replenishment review, two held-out in-stock periods had forecasts of 90 and 110 units and subsequent orders of 75 and 95. The customer forecast overshot by 15 units in both periods. A trailing-order baseline available at the decision dates predicted 78 and 92, with errors of 3 units in opposite directions. These two observations motivate a larger review by horizon and season. Where stockouts obscured demand, inspect backorders and unfilled orders before treating recorded sales as a demand label. If the gap cannot be reconstructed, keep that segment unqualified and fall back to the current purchasing review. The procurement owner sets any threshold for changing that route.

The [shipment-risk replay](../examples/shipment-risk-triage/README.md#compare-three-ways-to-rank-the-review-queue) demonstrates a separate temporal holdout and a fallback for missing inputs.

## Preparation and lineage

| Step | Inputs and revisions | Output | Code / parser / model version | Deterministic? | Validation | Reversible? | Lineage event |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |  |

Include parsing, OCR, normalization, deduplication, entity resolution, redaction, chunking, indexing, joins, feature engineering, aggregation, and human adjudication when used. Preserve raw evidence and source references. Derived views may guide retrieval and review; they do not become source-of-truth policy.

## Decision-critical evidence through preparation

Trace the items that could change the decision across extraction, ranking, summarization, and handoff. Record source revisions, qualifications, dates, units, conflicts, and uncertainty as applicable.

| Required fact or qualification | Source and revision | Transformation and version | Next consumer and decision | Carried in output or retrieved before use? | Omission or alteration case and expected fallback | Verifier, result, and owner |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |

Compare a complete packet with a paired case that removes or alters one required item. Check the downstream decision and whether authorized recovery, abstention, or escalation occurs. A citation without a source read does not establish that the consumer received the fact. Keep access restrictions and the authoritative source unchanged; do not widen permissions to make the case pass. Link the [evaluation recipe](../library/09-evaluation-corpus-and-review-loops.md#test-evidence-lost-between-steps).

## Derived-state lifecycle

For every stored field, relationship, score, or summary derived from operational records, documents, rules, or model output, retain the raw or authoritative source separately and record:

| Derived claim | Source references and revisions | Producer and configuration revision | Asserted / observed / effective time | Scope and freshness | Status and prior revision | Owner and correction path | Purpose, classification, retention, and access boundary |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  | `current | superseded | corrected | withdrawn | unresolved` |  |  |

When a source, schema, preparation step, or model route changes, create a candidate view alongside the current one. Compare material differences before publication, retain the prior revision, and route any acceptance, correction, rejection, or unresolved state to the relevant source or workflow owner. A migration or extraction process may propose a backfill; it does not gain authority to establish source truth or commit business state.

## Labels and reference authority

- Label or expected-result definition:
- Source revision and observation window:
- Accountable owner:
- Independent approver:
- Agreement measure and disagreement sample:
- Adjudication and correction path:
- Contamination and answer-key isolation:
- Review / expiry date:

Leave this section explicitly not applicable when the mechanism uses no learned labels or expected results. Do not invent anonymous ground truth.

## Output data contract

- Output record, owner, and system of record:
- Classification and tenant binding:
- Provenance carried forward:
- Ephemeral, reviewable, or durable:
- Correction and supersession behavior:
- Downstream uses:
- Retention, deletion, export, and training use:

Generated content and decisions create data obligations too. Assign ownership before launch.

## Remediation economics

Compare at least the practical alternatives: repair the source, create a governed derived view, constrain the population, add human collection/review, select a smaller mechanism, or do not build. For each, state one-time cost, recurring cost, delay, coverage, residual risk, and owner. Keep data remediation inside the workflow value ceiling.

## Operating contract

- Source, schema, permission, and freshness monitors:
- Quality and segment-coverage monitors:
- Transformation and lineage health:
- Drift and correction detection:
- Stop, fallback, replay, and rollback behavior:
- Rebaseline trigger:
- Change owner and service-review cadence:

## Decision

- Status: `draft | conditionally_ready | ready | remediation_required | not_viable`
- Disposition: `continue | remediate | constrain | pause | do_not_build`
- Conditions and owners:
- Data, operational, and risk approvals as applicable:
- Review due:

Controls: `CTX-001`, `CTX-006`, `CTX-007`, `CTX-008`, `CTX-009`, plus mechanism-specific security, evaluation, and operations controls.
