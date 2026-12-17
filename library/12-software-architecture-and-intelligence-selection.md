# Software Architecture and Intelligence Selection

Production AI is still production software. It needs explicit boundaries, owned state, data contracts, identity, delivery discipline, operations, and retirement. **Agents are components in operational software systems. They are not the system.**

The data contract is decision-bound, not a generic platform assertion. Use the [data-context manifest](../templates/data-context-manifest.json) to bind operational, knowledge/context, evaluation/training, and telemetry/feedback planes plus quality, preparation, labels, generated outputs, economics, and drift response before architecture approval. `CTX-006` through `CTX-009`.

Use this page when a workflow is ready to move from a value hypothesis to an architecture. Controls: `ARC-001`, `ARC-002`, `ARC-004`, `ARC-005`, `DEL-001`, `REL-002`, `OPS-001`.

## Select the mechanism per decision

Do not ask “where should we use an LLM?” Ask “what mechanism can make this decision safely, explainably, and economically?” A single workflow can combine several mechanisms.

| Decision shape | Default mechanism | Use it when | Required guardrail |
| --- | --- | --- | --- |
| Fixed policy, calculation, validation, or lifecycle rule | Deterministic code or rules engine | Inputs and branches are known | Tests and policy ownership |
| Scheduling, routing, allocation, or constrained planning | Optimization algorithm | Objective and constraints can be stated | Feasibility checks and fallback |
| Prediction, ranking, classification, anomaly, or fraud signal | Classical ML or statistics | Labeled evidence and measurable error trade-off exist | Drift monitoring and threshold review |
| Semantic lookup and evidence assembly | Search, embeddings, and retrieval | The answer depends on governed, changing content | Provenance, freshness, sufficiency, and citation |
| Language, document, image, audio, or ambiguous classification | Foundation model | Unstructured interpretation adds measurable value | Typed output, constrained context, evaluation, and human escalation |
| Open-ended but bounded multi-step coordination | Agent workflow | The path varies and feedback changes the next step | Tool ceilings, durable state, stop rules, verification |
| High-stakes, unclear, or weakly verifiable judgment | Human decision | The system cannot credibly bound or verify the decision | Review surface, evidence packet, and accountability |

Use a [selection record](../templates/intelligence-selection-record.md) for each consequential decision. The record must show the deterministic, optimization, classical ML, foundation-model, and human alternatives considered when relevant; it is not a mandate to introduce every component. [R26-40] [R26-56]

## Decide what to improve

An invoice reviewer reports an obsolete amount. Freeze the decision time, available inputs, authority, slice mix and acceptance task. A reviewer must be able to verify the current amount or see why it needs manual resolution. Reproduce the first wrong step. Test one change against the same cases before spending on a larger system.

| First observed failure | Candidate change | What would justify keeping it? |
| --- | --- | --- |
| The signed revision never reached the service | Repair ingestion and reconcile missing versions | The source and admitted revision agree at the decision cutoff |
| Retrieval found the revision but the summary lost the qualifier | Supply the permitted evidence directly and compare with the summary | Fewer unsupported totals without extra disclosure or an overloaded queue |
| The latest arrival overwrote a newer revision | Fix the ordering rule in code | Reordering or replaying old events cannot regress the decision |
| The reader cannot distinguish a missing document from denied access | Improve the tool’s typed result and recovery path | The authorized operator can resolve the gap without the caller learning restricted contents |
| Evidence is sufficient but variable prose still causes errors | Try a narrower prompt, a smaller model and the current model on matched cases | The least costly qualifying route preserves correct referrals and evidence under the same limits |
| A recurring interpretation error survives simpler changes | Consider training only with permitted examples, stable judgments and a separate holdout | Incremental gains on unseen groups cover labeling, training, refresh, serving and rollback costs |

Keep changing facts and policy in governed sources. Training a historical answer into weights cannot keep it current or confer permission. Freeze the before and after versions, record test exclusions and preserve the best simpler route. A candidate remains untested when labels, rights or budget are missing. See the [selection record](../templates/intelligence-selection-record.md) and [revision repair](../examples/software-maintenance/README.md#reproduce-the-report).

### Reassess the architecture each quarter

Use a quarterly appointment as a starting cadence for a changing product. Review sooner when pricing, a model, a customer requirement, a vendor’s native feature or an operating dependency changes. The product and service owners reopen one [architecture decision](../templates/architecture-decision-record.md#reassess-a-live-choice) with the latest eligible workload, failure costs, support hours, alternatives, compatibility and exit costs. Compare continuing as is, simplifying, replacing and retiring the route.

Suppose the host system now offers revision ordering. Replay the late-copy, withdrawal and conflicting-revision cases through the supported interface. If ordering passes but the host cannot show which source a reviewer saw, keep the current evidence check and limit replacement to ordering. Have the backup maintainer demonstrate reversal with pending work. Retire the old path only after an owner verifies the replacement and accepts ongoing support.

## Draw the system before any model or agent loop

At minimum, create these four views in an [architecture decision record](../templates/architecture-decision-record.md):

1. **System context:** initiating actor, applicable scope, trigger, working surface, upstream sources, downstream systems, durable result destination, external parties, and outcome owner.
2. **Container/component view:** user surface, bounded orchestration and state, domain/state service, governed context assembly, selected decision mechanisms, capability gateway, evaluation, and operations.
3. **Decision and state view:** decision inputs, state owner, invariants, allowed transitions, effects, postconditions, and recovery.
4. **Deployment and trust view:** identities, tenancy, credentials, network/egress, isolation, data classification, observability, release, and rollback.

Read the four views as one operating path, not as a layer count: an authenticated trigger enters a bounded workflow; governed context and the smallest sufficient mechanism produce a typed proposal; deterministic software and people retain the declared authority; evaluation, abstention, and escalation constrain behavior; and the verified result lands in a named durable destination. A model route is one replaceable component along that path.

The [operational ontology](../templates/operational-ontology.json) owns business objects, state, rules, actions, and evidence. The system design owns workflow behavior and authority. When a foundation-model or agent workflow is selected, the [agent-system](../templates/agent-system.json) records that route and the current model/agent behavior, evaluation, and release contracts bind it into the deployable system. Deterministic, optimization, or classical-ML-only routes retain equivalent target software design, evaluation, release, rollback, and retirement evidence.

When those views cross enough systems and teams that change review repeatedly misses dependencies, add a [versioned system map](../templates/system-map-manifest.json) and [change-impact assessment](../templates/change-impact-assessment.json). They preserve derived relationships, provenance, freshness, and owner review; they do not replace the underlying contracts or become a graph-driven control plane. See [Evidence Graphs and Change Intelligence](13-evidence-graphs-and-change-intelligence.md).

## Use a cloud-native baseline

Kevin Hoffman's *Beyond the Twelve-Factor App* adds API-first design, telemetry, and authentication/authorization to the classic cloud-native workload disciplines. Treat those as a software workload baseline—not as an agent-specific framework. [R26-62]

The full crosswalk is deliberately a workload baseline, not a second delivery framework:

| Beyond Twelve-Factor concern | Applied-AI implementation |
| --- | --- |
| One codebase, one application | One reviewable workflow/release unit with named service ownership |
| Dependencies | Pinned builds, SBOMs, capability provenance, and compatibility tests |
| Configuration | Externalized, versioned configuration; no authority or secrets in prompts |
| Backing services | Explicit source-of-truth, ownership, freshness, contract, and failure semantics for every dependency |
| Build, release, run | Evaluated mechanism configuration, admission, rollout, rollback, and retirement evidence; use a behavior bundle when model behavior is selected |
| Stateless processes | Durable workflow and domain state outside model/process memory |
| Port binding | API-first, typed interfaces for people, systems, models, tools, and event consumers |
| Concurrency | Bounded parallelism, idempotency, leases, cancellation, and replay-safe work |
| Disposability | Fast shutdown, safe restart, recovery, and external-effect reconciliation |
| Development/production parity | Versioned data/world assumptions, realistic evaluation, and explicit deployment topology |
| Logs | Privacy-minimized traces for decisions, policies, tools, effects, outcomes, adoption, and cost |
| Admin processes | Governed change, migration, repair, and retirement operations |
| API-first design | Versioned source/tool/data contracts and compatibility checks |
| Telemetry | Route-level quality, evidence, cost, reliability, and value attribution |
| Authentication and authorization | User or workload identity, tenant binding, least privilege, and enforcement at the action boundary |

The delivery method adds outcome definition, workflow observation, user adoption, service ownership, and value measurement around this software baseline.

## Design a hybrid system intentionally

```mermaid
flowchart LR
    A["Observed work and source data"] --> B["Deterministic validation and policy"]
    B --> C{"Decision mechanism"}
    C --> D["Rules / optimization / ML"]
    C --> E["Retrieval + foundation model"]
    D --> F["Persistent review artifact"]
    E --> F
    F --> G["Human review or policy gateway"]
    G --> H["Controlled action"]
    H --> I["Source-of-truth readback"]
    I --> J["Outcome, quality, adoption, and cost"]
    J --> A
    K["Identity, access, and data limits"] -.-> A
    K -.-> G
    L["Evaluation, traces, and rollback"] -.-> C
    L -.-> J
```

Each arrow needs a named owner, an authority limit, and failure behavior. The model can be absent from the decision step; source, action, and verification boundaries still apply. Build shared infrastructure only after more than one workflow proves the need for it.

The [hybrid intelligence-system blueprint](../blueprints/hybrid-intelligence-system.md) gives the exact component, state, trust-boundary, failure, telemetry, and release-test checklist. The default is serial and simple: add parallelism, additional models, or multiple agents only when measured constraints justify them.

The [shipment-risk triage walkthrough](../examples/shipment-risk-triage/README.md) is a compact executable companion: ML predicts, deterministic policy routes, a foundation model may explain, and a human retains the operational decision.

## Architectural non-negotiables

- When a model is used, it proposes; deterministic software validates, authorizes, executes, persists, and verifies consequential work. `ARC-002`
- Each component has a named purpose, version, owner, authority ceiling, evidence, cost allocation, monitor, fallback, and retirement path. `ARC-005`, `DEL-001`
- Source-of-truth state, identity, approvals, and completion proof live outside prompts and transient model context. `CTX-001`, `IAM-001`, `REL-003`
- The release unit binds data, domain, intelligence components, tools, policy, evaluation, user surface, and operations—not code alone. `DEL-001`
- A foundation model or agent is retained because it improves the accepted outcome under the required guardrails, not because it is novel or available. `ARC-004`, `VAL-002`

## Anti-patterns

- Calling a deterministic policy decision “agent reasoning.”
- Treating a model route as the architecture, while state, access, effects, and recovery remain implicit.
- Adding an LLM to a scheduling, allocation, validation, or classification problem without comparing the simpler mechanism.
- Training or routing an ML model without a stable label, error metric, drift monitor, or owner.
- Optimizing inference cost while ignoring tool, review, recovery, and customer-service cost.
- Treating an architecture diagram as complete when it has no state transitions, trust boundaries, failure behavior, or release tests.

[R26-40]: ../research/2026-02-07--2026-08-07-production-agent-source-ledger.md#r26-40
[R26-56]: ../research/2026-02-07--2026-08-07-production-agent-source-ledger.md#r26-56
[R26-62]: ../research/2026-02-07--2026-08-07-production-agent-source-ledger.md#r26-62
