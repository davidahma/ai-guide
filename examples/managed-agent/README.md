# Should we enable the support assistant?

You have 40 minutes to advise a support manager. The company already pays for a help desk. A bundled assistant can search articles and suggest replies. The supplier controls the runtime. You control the account, connectors and support queue. The manager wants a decision before Monday's shift.

Everything here is fictional. Work on paper or locally with Node.js 22 or newer. The tests use synthetic data in memory. No vendor account, model call, credentials or internet connection is needed.

**Commit a prediction before each reveal.** Record your decision, source, unknowns, authority, cost of reversing course and stop condition. Name the next person who can resolve each gap. Read the [reviewer notes](reviewer.md) and run the tests only after your first attempt. For a blind exercise, ask a peer to keep a new variant private.

## Round 1. Make the purchasing decision

The owner permits agents only for low-risk tasks using non-sensitive information. The team handles 80 public opening-hours questions and 20 confidential disputes a week. Staff answer both today. A reviewer can check 40 suggestions a week. A change to the public hours page costs one hour of staff time. Testing a new connector costs six hours. No time saving has been measured.

| Evidence | What you have |
| --- | --- |
| Customer admin export A7 | Test tenant West. Drafts only. Connector C3 may read the public article collection. No send permission. |
| Two synthetic cases | At 09:00 the West operator receives article H7. A second request for restricted case D4 returns an access denial. The customer system records no change to either case. |
| Supplier note V2 | The supplier reports a fixed model route and seven-day deletion of drafts. It offers weekly release notes and a support mailbox. |
| Contract P1 | The provider must report connector changes. It gives no response time for emergency suspension. |
| Audit export L3 | Access appears under a shared service account. The export omits fallback providers, worker identity and deletion results. |

Compare improving the hours page, enabling the embedded assistant for a bounded group and leaving the queue with staff. Decide separately for public questions and disputes. Can the second operator's denial establish who read D4, which model ran or what was retained? Make a list of customer observations, supplier statements, commitments and unknowns. Give both a small business owner and an enterprise risk lead a record they could act on.

## Round 2. Check the new connector

The Monday admin export now shows C4. The name on screen is unchanged. Public search appears alongside private case reading. A tool definition now mirrors the search term into an HTTP header. A generated draft can be cached, resumed by another worker or sent to a fallback provider. The release notes still say C3.

Draw the permitted source-to-recipient paths. Predict what a simulated public search destination should receive for an hours lookup, a summary of a dispute, a combined draft and a retry with missing source history. Which component versions and approvals do you need? Identify the smallest change that lets staff continue serving customers while you investigate.

## Round 3. Isolate the rehearsal

Before any production decision, two synthetic trials share an intermediary. Trial A writes marker `amber` and trial B writes `blue`. Both queue a local delivery. Cancel A before either delivery, then restore the saved queue. Specify the expected cache reads and deliveries. What can you conclude if the destination record for B is missing?

## Round 4. Take command

This is a separate incident exercise. Assume an older service was already running. Its sponsor leaves. A preview from West appears in the East test tenant. No case was changed. The following records arrive in order.

| Time | Independent evidence |
| --- | --- |
| 10:00:00 | The commander orders a stop. No new work enters West. |
| 10:00:02 | The identity service revokes West's grant. A fallback request was already dispatched. |
| 10:00:04 | The West service still accepts the old grant for a cached read. East's recipient log confirms receipt of a West preview. There is no viewer record. |
| 10:00:08 and 10:00:12 | West denies the old grant on reads, writes, retries and queued work. An unrelated authorized route continues to work. |
| 10:00:14 | Complete export records for the interval show no delivery by the export route. The fallback provider has yet to respond. |

The exercise limit is ten seconds from revocation to the first of two consecutive sampled denials on every affected route. Report the known delay, unresolved routes, immediate actions and who decides notification. What changes if an older retry is accepted at 10:00:13? Decide whether to restore service.

## Round 5. Restore the previous snapshot

An isolated backup contains West's former grant and a cached page H6. The current source withdrew H6 after the backup. A staff-controlled case system, separate from the assistant, has three pending queue entries with original tenant and operation keys.

| Operation | Current destination readback |
| --- | --- |
| W1 | One matching committed disposition, local receipt lost |
| W2 | No commit, original operator's grant revoked |
| W3 | Readback unavailable |

Set out the restore order, evidence required to resume and disposition for each item. Give the backup operator one valid neighboring case to verify. Identify who checks the recovery deadline and what stays on hold.

## Round 6. End the supplier relationship

The manager chooses the manual queue. The inventory still shows an unattended sync, a delegated connector grant and a diagnostic export. The vendor claims all fallback copies are gone but provides no deletion evidence. Decide what can be revoked, retained for the incident, or verified by a different party.

Produce a short responsibility record for both the small business and enterprise. Cover initial admission, the connector change, disclosure response, and retirement. At each stage name the accountable customer and vendor roles, the relevant data boundary, the evidence that would support a decision, and who owns any remaining risk and follow-up. Show the checks that establish the sync is stopped and access is denied while authorized staff can still serve cases.

## Check your work

From the repository root run the following command.

```bash
node --test examples/managed-agent/managed-agent.test.mjs
```

The [fixture](managed-agent.mjs) and [independent assertions](managed-agent.test.mjs) exercise selected decisions, including deliberately incomplete records. They simulate the customer side of the problem. An in-memory replay cannot verify a supplier, a real network boundary or a production restore.

Compare your record with the [reviewer notes](reviewer.md). Use the [security chapter](../../library/15-production-ai-security-and-action-boundaries.md), [capability supply chain](../../operations/capability-supply-chain.md) and [incident runbook](../../operations/incident-runbook.md) for a second attempt.
