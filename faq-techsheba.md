# Messenger Bot — FAQ draft (Tech Sheba Digital as default)

These are the answers baked into `server.js` (keyword FAQ). They are a
**starting draft** — Siam to confirm / correct before going live.

## What customers usually ask (from Siam's own work)

| Question | Bot's draft answer |
|---|---|
| দাম কত? / Price? | No fixed price — depends on service. Bot asks which service + phone number; Siam quotes personally. |
| কী কী সার্ভিস? | Meta/Google Ads, SEO, social media content, AI video. |
| অর্ডার করতে চাই | Bot takes service + phone number; Siam confirms personally. |
| ঠিকানা / location? | Based in Dhaka, work mostly online. |
| হাই / সালাম | Welcome + asks: ads, content, or AI video? |

## Things Siam still needs to fill in (bot never invents these)

- [ ] Real price list or starting prices (if he wants the bot to quote at all — recommended: keep quoting human-only)
- [ ] WhatsApp number / contact for handover
- [ ] Delivery / turnaround time per service (e.g. "AI video in 2–3 days")
- [ ] Payment method (bKash / bank) if customers ask
- [ ] Confirm the Page: Tech Sheba Digital, his own business, or a client's Page?
  → If it's a client's Page, replace the BUSINESS text in `server.js` and this FAQ — the code stays the same.

## Rules the bot follows

- Personal-profile Messenger cannot have a bot — Page Messenger only. Trying on a personal profile risks an account ban.
- Bot only replies within 24 hours of the customer's message (Meta's rule) — it only answers incoming messages, so this holds.
- Test mode first: only Siam + added testers can message it until Meta approves it for public use.
- Complex questions → bot says Siam will reply personally. It never invents prices or promises.
