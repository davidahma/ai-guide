# The Friday deduction

At 9 a.m. on Monday, October 5, the CFO of Ayrfield Foods, an Ontario distributor, asks you to automate retailer disputes and guarantee recoveries. By Friday one of the supporting reports will be blank. You have four hours of staff time this week. What will you sell, change and leave running?

This is a fictional engagement in Canadian dollars and Toronto time, set in 2026. It uses local data only. No customer access, submissions or posting authority. The [source note](../../research/2026-12-16--canadian-distributor-practice.md) separates real workflow details from invented amounts, deadlines and terms.

Work one round at a time. Before each reveal, give a peer your decision, supporting record, remaining unknown, owner and reason to stop. Preserve revisions. For a blind practical the peer issues an unseen variant and holds the answers. Solo readers can use the figures below and run the commands from the repository root with Node.js.

## 1. Negotiate the diagnostic

The CFO will pay up to CAD 5,000 for a decision this week. The shipping lead owns evidence about receipt of goods. The controller verifies credits. The account manager alone can raise external disputes. Your firm expects six presales hours, twenty delivery hours and four follow-up hours at CAD 100 per hour including founder time, plus CAD 200 travel.

Write a [short scope](../../templates/discovery-pack.md#negotiate-the-first-test) naming the fee, payment event, evidence needed, acceptance of a no-build finding and what would cause you to decline. Calculate contribution and margin. Allocate the four customer hours. Give the internal alternative if the controller does the work.

**Reveal after quoting.** Finance cannot provide remittances until next week. The CFO wants you to reconstruct them at your expense, another ten hours. Shipping can provide a permitted sample of notices, appointment records and the receiving log. Renegotiate or stop. Preserve the original terms.

## 2. Choose the intervention

Three teams want the same analyst next quarter.

| Proposal | Owner's estimate for one quarter | What remains uncertain |
| --- | --- | --- |
| Faster quotes | CAD 16,000 additional sales, 10,000 product cost, 3,000 freight and 2,000 displaced contribution | Which orders would actually be won and fulfilled? |
| Fewer searches | Eight hours released, overtime rate CAD 50 per hour | Would paid overtime actually fall? |
| Earlier shipping review | Two potential charges of CAD 650 each | Would either have been levied or later reversed anyway? |

Rank the next evidence check. What would change your ranking? Draw the current path from a shipment to a deduction and the earliest step that could avoid a dispute. Retain controls over valid rebates and customer contact.

**Reveal after mapping.** Under this fictional retailer's terms, shipping can supply evidence to the account manager before Friday at 4 p.m. Finance sees short payments later. At 2 p.m. Friday, a junior sees zero notices. The supervisor sees two for the same filters. The shipping lead is away. One notice cites a missed delivery, but a receipt shows the truck arrived under a rescheduled appointment. An unrelated promotion also appears on the account. Decide what the backup does before the cutoff and what needs more evidence.

**Reconstruct the first week.** On the branch where the CFO accepts a narrower scope, the team waits for access from Monday noon until Tuesday noon. Wednesday's demo omits an exception. On Thursday at 9 a.m. the controller reproduces a normal and an exception case from the approved shipping sample, confirming the agreed test can distinguish a supported referral from a missing receipt. Calculate elapsed time to the first accepted business test. Name exactly what the test established.

## 3. Challenge the proposed automation

After authorized source access returns, compare the same 40 historical notices and source revisions. The independent reviewer requires at least 36 verified packets, no material defect escaping review and at most 120 reviewer minutes. Unresolved work goes to the existing queue. Costs in CAD cover all 40 cases including setup allocation, review, rework, recovery and support. The counts are simulated.

| Route | Verified | Defects caught / present | Reviewer minutes | Total cost |
| --- | ---: | ---: | ---: | ---: |
| Existing spreadsheet and manual search | 36 | 2 / 2 | 120 | 160 |
| Shipping checklist and earlier handoff | 36 | 1 / 1 | 100 | 126 |
| Existing ERP matching with staff review | 37 | 2 / 2 | 92 | 120 |
| Specialist software with evidence extraction | 38 | 3 / 3 | 108 | 152 |
| Outsourced packet preparation | 37 | 1 / 1 | 125 | 130 |
| Local script built with coding assistance | 36 | 2 / 3 | 80 | 110 |

Compute cost per verified packet and the missed-defect count. Recommend one next test. Challenge the ERP license assumption, the specialist's setup allocation, outsourced evidence access and the script's maintenance burden. What would justify paying for the extra packet? Which duties stay with the reviewer? Identify what no route has earned.

**Reveal after choosing.** The ERP team offers a draft disposition on top of matching. On the same cases the route saves CAD 30 in preparation, adds CAD 18 in supervisory review and CAD 8 in recovery. It still verifies 37 packets but reviewers catch only two of three material defects. What did [delegation](../../templates/value-case.md#what-does-delegation-cost) save, and which step should remain in use?

## 4. Close twice

The controller now supplies six October cases and overlapping exports. Only posted receivables events verify settlement here. Identical posting IDs can recur across exports. A signed negative adjustment reopens a balance. An agreed rebate and an exemption before deduction sit outside collectible exposure. Preserve both in your account of the six cases.

```sh
node examples/canadian-distributor/replay.mjs october
```

Write down the settled and still-open amounts per case. Run the same command followed by your two whole-dollar totals, settled first and open second. The checker only evaluates arithmetic. Freeze that close before moving to November.

```sh
node examples/canadian-distributor/replay.mjs november
```

Reconcile the movement and rerun the check with your second prediction. Finance reports CAD 1,600 settled at equal follow-up on a prior cohort of equal face value, but provides no retailer or dispute mix. What can Finance recognize as incremental? Who owns the remaining claims? Keep acceleration, prevention, settled recovery and released capacity separate.

## 5. Hand over the week

The junior objects, “I can approve these matches, but I can't reconstruct the queue if the report goes down.” Give a second operator and maintainer only your runbook and the fixture. Have the maintainer inject a conflicting amount for the same posting in a disposable copy, exercise the stop and restore a known revision. The operator must resume manually through the last verified posting and account for every case. Repeat with the first operator absent. Log help and errors using the [unaided handoff](../../templates/customer-enablement-handoff.md#unaided-handoff). Defend [four separate decisions](../../templates/delivery-and-adoption-plan.md#four-separate-decisions) if the technical build passes but the junior needs coaching.

## 6. Quote customer two

Use a separate implementation scenario after both customers buy an equivalent review-only setup. Each accepted delivery earns CAD 12,000 for the same volume and support period. Direct cost is CAD 100 per hour plus CAD 500 per customer. The first team uses an ERP export. The second gets weekly files with different supplier IDs, local agreement terms and an additional shift. Both retain local approval.

| Customer | Setup hours | Mapping and validation | Training | Support and rework |
| --- | ---: | ---: | ---: | ---: |
| First | 40 | 20 | 10 | 10 |
| Second | 20 | 35 | 15 | 20 |

The second team revalidated and reused an approved reconciliation routine, revision 1. A local build would have required an estimated 40 setup hours. Shared investment in the reusable routine cost CAD 1,200 outside these hours. Compute [direct contribution](../../templates/workflow-portfolio-review.md#would-a-second-implementation-pay) for each delivery and separately estimate the return on that reuse. Which local work must survive a third quote?

Give the CFO a one-page recommendation and the operator a restart procedure. Save your [first attempt and correction](../../templates/field-learning-register.md#personal-experience-record) before opening the [reviewer's notes](review.md).
