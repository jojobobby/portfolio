---
title: 'Stripe sent two notices for one purchase, and my server rejected the second'
date: 2026-12-23
kind: engineering
tag: postmortem
summary: A webhook race in Arcana's checkout that answered 400 to Stripe for weeks without costing anyone access.
project: arcana
---

**Impact:** four new Full Access subscriptions to Arcana (Nov 22, Nov 24, Nov 25 and Dec 13)
had one of their Stripe notices rejected by my server. Stripe retried each one for three days and
then gave up. Every player kept the access they paid for, renewals were never affected, and no
money was lost or charged twice. The post-payment receipt page also couldn't find those purchases.

**Status:** the fix is merged into `main` and waiting on its website-only deploy.

## Background

Arcana sells a monthly Full Access subscription through Stripe Checkout. When a new subscription
starts, Stripe sends my web server two separate events:

- `checkout.session.completed`: the checkout page finished.
- `invoice.paid`: the first month was paid. This is the one that grants Full Access.

Stripe doesn't promise the order these arrive in. My code quietly assumed it did.

When a player starts checkout, the server saves a purchase record with the checkout session id
(`cs_...`). Each webhook handler looks the record up and checks that the ids match before it does
anything, so a forged or stray event can't fulfil someone else's purchase.

## Detection

I alert on payment errors. Every Stripe error case in the server is logged and counted, and it
all lands in a Grafana dashboard I built for the game. A Grafana alert on that data paged me
when a Dec 13 purchase errored. That page was the first time I knew anything was wrong, even
though the same thing had already happened three times in November.

## Root cause

The `invoice.paid` handler, after granting access, replaced the session id on the purchase
record with the subscription id (`sub_...`), because renewals are found by subscription.

That's fine when the checkout event arrives first. When `invoice.paid` won the race, the record
already said `sub_...` by the time `checkout.session.completed` showed up. The handler compared
the stored id to the event's session id, saw a mismatch, logged
`Stripe session mismatch`, and answered **400**. Stripe treats a 400 as "try again later", got
the same 400 on every retry, and stopped after three days.

The same overwrite broke the receipt page, which looks a purchase up by its checkout session id.

## Why it got past me

- **Access never broke.** The rejected event wasn't the one that grants access, so no player
  wrote in and nothing in the game looked wrong.
- **It depends on timing.** The Dec 2 and Dec 8 subscriptions went through fine because their
  events arrived in the "expected" order. Most of my testing did too.
- **A security check turned into a correctness bug.** The id match exists to stop forged
  events. It just matched on a field another handler was allowed to change.

## Diagnosis and fix

The same evening, I had an AI assistant go through the Stripe delivery records and the
webhook code. It traced the 400 to the id overwrite, found the three November purchases stuck
the same way, and proposed a fix. I reviewed it and merged it as its own change.

```csharp
// checkout.session.completed: a record whose first invoice was handled first
// carries the subscription id. Both name the same purchase.
var sameSession = string.IsNullOrEmpty(rec.ProviderSessionId)
    || string.Equals(rec.ProviderSessionId, session.Id, StringComparison.Ordinal)
    || (!string.IsNullOrEmpty(session.SubscriptionId)
        && string.Equals(rec.ProviderSessionId, session.SubscriptionId, StringComparison.Ordinal));
```

- `checkout.session.completed` accepts a record that carries its own subscription id.
- `invoice.paid` keeps the checkout session id on the first month, so the receipt page finds it
  whichever event lands first. Only renewals, which have no session, carry the subscription id.
- A refund of a first month now finds its subscription through the checkout session, so the
  subscription is still cancelled.

## Shipping only the fix

`main` was 33 commits ahead of production, holding an unreleased game update. A normal push to
`main` deploys everything, so I merged the fix with the automatic deploy skipped and added a
**website only** option to the production pipeline. It ships the website's new image tag
through Argo CD and leaves the game server and client on the build players already have.

## What I changed in how I work

- **Never assume webhook order.** Each handler has to be correct whether it runs first or second.
- **Match on something that never changes.** Purchases now keep the id they were created with.
- **Alert on non-2xx webhook answers, not just exceptions.** A 400 that Stripe retries for
  three days is an incident even when nothing visibly breaks.
- **Keep a small release path.** A one-file payment fix shouldn't have to wait behind a game
  update.
