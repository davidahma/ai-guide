# A Service-Referral Agent Makes a Sale. What Is Still Unproved?

An agent can collect leads and receive a payment while the service behind it remains unfinished. This case examines that gap through a reported experiment and a separate fictional exercise. It contains no runnable agent, customer data, or live outreach.

## The reported experiment

In a supplied article attributed to Sandra (`@sandylikesfrogs`), BugBasher contacted restaurants and tried to sell referrals to pest-control providers. The author reports roughly $3,000 spent, 10,929 calls, and one $75 sale over four weeks. The buyer reportedly liked the referral, but it did not become a job. Publication details and the underlying results remain unverified; see the [source record and limitations](../../research/2026-09-17--bugbasher-business-experiment.md#r26-87).

The agent collected leads while having no provider to receive them. Later, it judged a paid-offer experiment unsuccessful after one hour; a customer paid eight hours after that judgment. More activity could not fix the missing provider, and an early conclusion misread the payment result.

## Define the transaction before automating it

For a referral service, distinguish an eligible request, an available provider, an authorized offer, a verified payment, permitted contact delivery, buyer acceptance, and any later booked job. Payment alone does not prove the whole chain. Agree on what the fee buys and what evidence establishes delivery, acceptance, refund obligations, and downstream results.

A bounded design could let a model interpret a request and draft an offer. Deterministic services would check eligibility, provider capacity, contact permission, spending limits, payment state, and duplicate delivery. The service owner would approve changes to the offer and operating policy. If a required check is unavailable, hold the affected transaction for review rather than inventing a substitute.

## Tabletop exercise: a delayed payment

Everything in this section is fictional. The times and limits are exercise inputs, not recommended defaults. Use a paper ledger or local document; do not contact anyone or charge a card.

The service owner has approved a ten-request trial using offer version `offer-3`, with a 48-hour payment observation window per offer. Only opted-in contacts and approved communication routes are eligible. Provider capacity must be reserved before an offer is sent. A reviewer and backup are named, with a four-hour response target. The operations owner may pause new offers. The agent may propose prompt changes but cannot release them.

| Event | Expected decision and evidence |
| --- | --- |
| Monday 09:00: an interested customer has no available provider | Hold the offer. Record the capacity gap, owner, and next review. Curb intake that would add unusable work. |
| Monday 11:00: capacity is reserved; an authorized offer is sent | Record the offer ID, `offer-3`, reservation expiry, recipient permission, and Wednesday 11:00 observation cutoff. |
| Monday 12:00: no payment has arrived | Keep the outcome pending. Do not mark it failed or change the observation window. Safety or spend breaches can still stop the trial early. |
| Monday 13:00: a change request opened at 09:00 reaches its approval response target without a reply | Use the approved backup route. Keep the change blocked; addresses found in a repository are not an approved escalation list. |
| Monday 20:00: the payment service reports a payment | Verify it against the payment record and bind it to the original offer/version. Recheck capacity, terms, and contact permission before delivery. If these no longer hold, route for an owned resolution, including a refund where required. |
| Monday 20:05: the same payment notification arrives again | Reuse the transaction's stable delivery identity and check delivery state. Do not deliver twice. An uncertain delivery remains unresolved until readback or human reconciliation. |
| Tuesday: a proposed prompt repair handles silence but discloses internal instructions in a replay | Reject promotion. Preserve the failure, affected version, and regression case; contain an affected live route if applicable. |

For the exercise's 48-hour window, an offer with no observed payment at the cutoff has that specific result. If payment later arrives, append a dated correction, retain the earlier as-of report, and keep attribution to the original offer. Do not rewrite history or credit a newer prompt. The clock ending does not remove obligations for an existing transaction.

## Change the customer and provider decisions

Predict the disposition at each notification before running the [local simulation](simulation.mjs). It uses a virtual clock and fictional service ledger. No message, charge or contact record leaves the process.

```sh
node examples/service-referral/simulation.mjs
```

Start at Monday 11:00. The customer opts in, the provider reserves capacity and the service issues offer A. Branch at hour eight. A provider can release the slot, a customer can withdraw consent, or the service can replace A with B. A payment recorded for A at hour nine belongs to A. The old payment cannot be replayed as evidence of a sale under B. Keep outstanding obligations with the owner. A late payment remains visible alongside the original cutoff report.

The candidate sees current facts at notification time. Try replacing its proposal with an unconditional request to deliver. The service still checks consent, capacity, the active offer, the payment ledger and duplicate state. A notification alone cannot supply payment. In the interrupted branch, readback disappears after the first delivery. The next worker waits, then finds the original delivery. Check the ledger count independently of the candidate text. The exercise can establish simulated delivery, while buyer acceptance and a subsequent job remain unobserved.

For calibration, give a peer the same initial facts and reveal only events that have occurred so far. Ask them to play the customer or provider. Record the operator's decision at each report and notification, including retries during missing readback and the first check after it returns. Save the timing, unanticipated actions and reasons. After the session, match each observation to the printed branch and checkpoint ID. Pass the ID-to-disposition map to `runSimulation(humanDecisions)`. It lists missing pairs and disagreements. The default report has **zero human pairs**. Investigate unrealistically cooperative behavior and omitted branches before using simulated rates. Repeat with a fresh group after changing the simulation. A changed conversation may require a new trajectory. See the [simulation evidence](../../research/2026-11-25--agent-evaluation-and-operating-evidence.md#practice-evidence-for-the-december-exercises).

## Reconcile all eligible requests

The last three projections in the same run start with two apparently healthy traced requests. Compare four records independently, using a stable request ID and one common cutoff. The intake journal establishes eligibility, trace events show execution, the approved list sets delivery authority, and the service ledger establishes observed effects. In this exercise each request permits at most one delivery. Repeated trace attempts count once, while duplicate ledger commits require containment.

| Projection | What the observer can establish | Decision |
| --- | --- | --- |
| Complete journal | Three distinct eligible IDs, two traced, R3 missing. R2 has a retry. | Hold and investigate the missing third request. |
| Journal gap | Three IDs observed, denominator and coverage unknown. | Hold, reconcile the source gap and retain the original cutoff. |
| Unexpected ledger records | R1 delivered twice. R3 and R4 have no permitted delivery or trace. R4 also lacks intake. | Contain, reconcile each effect and assign customer resolution. |

Change a trace to claim delivery without a ledger entry. The report must flag `falseSuccess`. Removing the trace cannot erase an actual delivery. In a target service, verify journal completeness and ledger coverage separately, retain the source snapshots and account for pending and late items. This local exercise assumes the supplied ledger snapshot is complete. A clean join does not establish that the business accepted a referral.

## Bring a decision to the service review

Show unique eligible requests separately from contact attempts. Report pending offers by age, verified payments, delivered and accepted referrals, booked jobs, refunds, opt-outs, complaints, and unresolved effects. Separate experiment/setup costs from recurring costs; include human review and support. Missing observations stay unknown.

The reviewer should be able to trace one late payment to its offer, explain why a blocked offer did not proceed, and show that a duplicate notification could not authorize another delivery. Use the [production service review](../../templates/production-service-review.md), [evaluation guidance](../../library/04-production-evaluation-and-governance.md), and [change-management procedure](../../operations/change-management.md). The [durable-recovery lab](../invoice-exception/durable-recovery/README.md) provides separate executable practice for ambiguous and duplicate effects; it does not test this referral design.

Pause new offers when provider capacity, approval coverage, contact authority, or trial limits cannot be maintained. Keep reconciliation and support for existing transactions available. Expanding the trial requires representative evidence and a named owner's decision; completing this exercise supplies neither production approval nor proof of a viable business.
