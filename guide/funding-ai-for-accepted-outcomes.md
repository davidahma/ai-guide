# Fund AI Work That Can Earn Acceptance

Use this executive route to choose which workflow to investigate first or decide whether an existing initiative has earned another investment.

The decision is not “Is the demo impressive?” It is:

> Does this workflow have an owned outcome, a credible way to verify it, a tolerable authority and loss boundary, and a plausible positive value case after full cost?

If one of those four gates is missing, fund discovery—not deployment.

## Choose the first investment

Name the business objective, the suspected constraint, and the decision the sponsor needs to make. Record who can commit funding, who owns the affected work, and who can verify a change in operating results. Ask for the smallest permitted evidence set that could change the decision. That may be an expense baseline, a sample of transactions with exceptions, or a walkthrough of the system that owns the record.

Follow a transaction across handoffs. Ask operators what they correct, what managers recheck, and what valuable work routinely goes undone. Check whether a process repair or an existing system configuration can address the constraint. Use an [observation log](../templates/field-observation-log.md) to preserve the source, scope, and limits of what you saw.

### Opportunity register

Use one row per bounded decision. Set a common baseline period and currency for comparisons. Keep one-time cash release, recurring contribution, and released capacity visible in their own units. Link the evidence and proposed benefit owner. Missing evidence can justify a small investigation. Apply the hard gates in the [Discovery and Value playbook](../playbooks/01-discovery-and-value.md#1-qualify-before-discovery) before ranking delivery investments.

| Candidate decision and owner | Baseline and evidence limits | Potential benefit, units, and verifier | Blocker or dependency | Next test, cost and decision owner | Disposition and reconsideration trigger |
| --- | --- | --- | --- | --- | --- |
| Bounded workflow and business owner | Population, period, source, confidence | Outcome, counterfactual, possible overlap, verifier | Required prerequisite or possible reuse | Time, spend, reviewer capacity, decision-changing result | Investigate / repair first / qualify / defer / stop |

Choose one next investment. Cap its spend, duration, and reviewer time. Say which finding would change the decision. Hand the selected workflow to [workflow qualification](../.agents/skills/qualify-ai-workflow/SKILL.md) and use the resulting [workflow charter](../templates/workflow-charter.json) for the governed decision. Portfolio funding grants no access, release approval, or authority to act on individual transactions.

See the [enterprise-discovery source notes](../research/2026-08-08--operational-redesign-and-applied-ai-practice.md#material-reviewed) for the practitioner material behind this comparison.

### Worked choice at a fictional distributor

Northfield Distribution wants to protect margin as order volume grows. The CFO uses the same illustrative trailing twelve months and US dollars across the candidates. Each row describes a hypothesis and the evidence needed to test it.

| Candidate and owner | Illustrative baseline and evidence strength | Dependency or overlap | Next test, cost, and disposition |
| --- | --- | --- | --- |
| Freight invoice assurance, logistics lead | USD 14M annual freight spend. The spend reconciles in the example and documents are available for sampling. Incremental recoveries are unmeasured. | Prove effective-date and shipment matching on the named carriers. An evidence packet may be reusable in deductions after local checks. | Qualify a review-only trial within the CFO's budget below. |
| Customer deductions, receivables manager | USD 6M annual deductions. Staff estimate USD 450,000 in recoveries under the existing process. Finance has yet to reconcile the estimate. | Carrier credits and retailer deductions can refer to the same shipment charge. Reviewer capacity is unresolved. | Defer pilot spend. The manager requests half a day of Finance time to reconcile the baseline. Reconsider once Finance confirms the baseline, the manager names a reviewer, and a matched cost check clears the gates below. |
| Replenishment, procurement lead | USD 65M average inventory in the example. The potential cash release and freight benefit are unmeasured. Sales omit some unmet demand during stockouts. | Order corrections, stockout intervals, and supplier constraints need source work. | Fund a source repair only after the data owner estimates its cost. Reconsider a pilot when procurement can validate a backtest against its service-level guardrail. |

The CFO funds up to **two weeks and USD 5,000** to qualify the freight slice on two carriers, with **four hours of reviewer time** reserved. If qualification passes, the logistics lead routes findings to an employee reviewer. Before the trial, Finance and logistics agree on a sample that includes correct invoices and known exceptions, a minimum acceptable rate of supported findings, and a limit on missed discrepancies. Continue proving only if the trial meets those thresholds within the review budget. Stop or narrow if carrier terms cannot be tied to the invoice date or the review load exceeds the limit. External claims stay with authorized employees under a separate decision. A flagged charge has no realized recovery value until Finance reconciles an incremental credit against what the existing process would have recovered. If two projects trace a potential benefit to the same freight charge, the portfolio counts the attributable portion once.

#### When a lower cost reopens a deferred decision

Suppose the receivables manager can reuse shipment matching rules to cut manual searches for carrier credits. After Finance reconciles the original recovery baseline and the manager reserves reviewer time, the CFO can fund a one-week offline comparison capped at USD 750 and four reviewer hours across both routes. The manager selects 40 authorized historical cases, including ambiguous deductions and overlapping carrier credits. Both routes use the same cases, source revisions, and cutoff. A reviewer independent of the candidate checks each packet against the deduction, invoice, and contract records.

In this fictional comparison, the current route costs USD 144 for 36 verified packets, or **USD 4 per verified packet**. That is the break-even figure for producing the same work. If the simpler route costs USD 126 for the same 36 verified packets, its cost is **USD 3.50**. Charge each route for all 40 cases, including tools, human review, retries, rework, referrals, and an allocated share of delivery and support. Only verified packets enter the denominator. At USD 126 for 32 verified packets, the unit cost is still below break-even at USD 3.94. That route fails the outcome gate.

The CFO can reopen qualification at the one-week review if the candidate costs less than USD 4 per verified packet, matches the baseline's verified outcomes, refers unresolved cases to the existing receivables queue, has zero material errors in accepted packets, and stays within 120 reviewer minutes for the candidate. Otherwise the receivables manager keeps the existing process and records which gate failed. Claim submission and rollout require separate approval. Finance verifies any later incremental recovery and counts a shared credit once. The [invoice lab comparison](../examples/invoice-exception/document-review/README.md#compare-the-cost-of-accepted-drafts) shows how to put review and fallback into the route comparison.

Try the [Ontario distributor capstone](../examples/canadian-distributor/README.md) to negotiate a paid diagnosis, test an earlier intervention and reconcile two closes. It uses a separate fictional company and Canadian dollars.

## Ask for one decision contract

Before a pilot, require a short, inspectable answer to these questions:

| Question | Evidence worth funding | Warning sign |
| --- | --- | --- |
| What work is changing? | One observed workflow, named user, recent cases, exceptions, and current fallback | A broad function, persona, or model capability |
| What outcome matters? | A source event or accountable reviewer can independently accept it | “The agent completed the task” |
| Who owns the decision? | Business, operational, risk, technical, and receiving-service owners are named | The delivery team owns every decision indefinitely |
| What may the system do? | The maximum effect, approval path, stop conditions, and recovery are explicit | Autonomy is treated as the objective |
| What changes for the people doing the work? | The sponsor states whether the aim is lower spending, avoided hiring, redeployment, or better quality or throughput. Name who allocates released time and what affected employees have been told. | Operators are asked to design and test the change before they know how it could affect their work. |
| What must be true economically? | Baseline, eligible population, attribution, full cost, residual loss, and stop threshold are falsifiable | Time saved is annualized before adoption or acceptance is measured |
| What happens when the brief is wrong? | Competing claims stay cited; an authorized person accepts, rejects, or defers a scoped reframe | The project quietly rewrites its goal after failure |
| Can the operating team own it? | Users can inspect and correct the work; the receiving team exercises release, support, incident, rollback, and retirement | Handoff means a document folder and a training call |

Discuss the workforce objective with affected operators before asking them to contribute. Use the [delivery and adoption plan](../templates/delivery-and-adoption-plan.md#adoption-design) to reserve time for their participation and record any planned change in responsibilities.

## Release money in evidence stages

Use a sequence with a decision at each boundary:

```text
observe the work
  -> bound the outcome and economics
  -> make data fit for the decision
  -> prove one controlled slice
  -> shadow with real users
  -> canary one named segment
  -> continue, reshape, expand, pause, or stop
```

Keep technical performance, operator acceptance, adoption, business value, full economics, production readiness, and receiving-team capability as separate gates. A strong score in one cannot average away a failed authority or safety boundary.

## Read one worked decision

In the hypothetical [invoice-exception engagement](../examples/invoice-exception/engagement/README.md), the team promised to resolve and post eligible exceptions automatically. Field evidence shows that a reviewer must approve a staged correction before posting.

The reframe narrows the slice to recommendation and staging. The manual queue remains the fallback. A review-only trial would measure usable review packets and reviewer effort; it would not count ledger corrections. The [worked value case](../examples/invoice-exception/engagement/value-case.md) forecasts $320 per month in net time value for a later authorized workflow, assuming 240 independently verified ledger corrections. Small misses in adoption, acceptance, review effort, or support cost erase that margin. A [hypothetical time comparison](../examples/invoice-exception/engagement/value-case.md#when-preparation-gets-faster-and-review-gets-slower) shows when the team should hold despite an overall capacity gain.

The fixture runtime passes five committed deterministic cases, including authority and duplicate-safety paths. That is useful engineering evidence. It is not customer value, adoption, deployment approval, or handoff proof. The worked review therefore says: continue as a review-only shadow candidate; do not deploy.

That is what an honest gate looks like. Evidence can support another bounded step without supporting production.

## Use the full framework when needed

The definitive value framework is the [12 Factors of AI Value Engineering](../library/14-twelve-factors-ai-value-engineering.md). Use its [one-page scorecard](ai-value-engineering-scorecard.md) for a live decision. Then follow the [canonical lifecycle](../README.md#from-idea-to-production) and retain the exact artifacts that justify each transition.

The Guide does not certify an initiative. It gives funders, delivery leaders, operators, and engineers a shared way to ask what has been proved, what remains assumed, who owns the next decision, and when the rational answer is to stop.
