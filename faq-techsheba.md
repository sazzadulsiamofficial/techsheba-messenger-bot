# Messenger Bot — FAQ draft (Tech Sheba Digital as default)

These are the answers baked into `server.js` (keyword FAQ). They are a
**starting draft** — Siam to confirm / correct before going live.

## What customers usually ask (from Siam's own work)

| Question | Bot's draft answer |
|---|---|
| দাম কত? / Price? | No fixed price — depends on service. Bot asks which service + phone number; Siam quotes personally. |
| কী কী সার্ভিস? | Meta/Google Ads, SEO, social media content, AI video, ওয়েবসাইট বানানো, ব্যবসা গ্রো করা। |
| কতদিনে পাবো? / ডেলিভারি? | সার্ভিস আর সাইজের উপর নির্ভর করে — bot সার্ভিস + নাম্বার নেয়; Siam নিজে সময় জানায়। |
| পেমেন্ট কিভাবে? | Bot invent করে না — Siam নিজে confirm করে। |
| WhatsApp / ফোন নাম্বার? | WhatsApp: 01817306832 — Messenger-এও মেসেজ দেওয়া যায়। |
| আগের কাজের নমুনা? | কোন সার্ভিসের নমুনা চান জিজ্ঞেস করে; Siam নিজে নমুনা পাঠায়। |
| Ads-এর বাজেট কত? | কাজ আর লক্ষ্যের উপর নির্ভর করে, ad spend আলাদা — Siam নিজে বাজেট জানায়। |
| ওয়েবসাইট বানাতে কি লাগবে? | ব্যবসার নাম, পেজের লিস্ট, ছবি/তথ্য — নাম্বার নিয়ে Siam সময় + quote জানায়। |
| AI video কেমন হবে? | দৈর্ঘ্য আর রিভিশন কাজের উপর নির্ভর করে — Siam নিজে জানায়। |
| শুরু করতে কি দিতে হবে? | ব্যবসার নাম, লোগো (থাকলে), ছবি, কি চান — Siam নিজে লিস্ট পাঠায়। |
| অর্ডার করতে চাই | Bot takes service + phone number; Siam confirms personally. |
| ঠিকানা / location? | Based in Dhaka, work mostly online. |
| হাই / সালাম | Welcome + asks: ads, content, website, AI video, না business growth? |

## Things Siam still needs to fill in (bot never invents these)

- [ ] Real price list or starting prices (if he wants the bot to quote at all — recommended: keep quoting human-only)
- [x] WhatsApp number / contact for handover — Tech Sheba Digital WhatsApp: 01817306832 (confirmed by Siam Dec 1, 2026; this is the business WhatsApp, not his personal number)
- [ ] Delivery / turnaround time per service (e.g. "AI video in 2–3 days")
- [ ] Payment method (bKash / bank) if customers ask
- [ ] Confirm the Page: Tech Sheba Digital, his own business, or a client's Page?
  → If it's a client's Page, replace the BUSINESS text in `server.js` and this FAQ — the code stays the same.

## Rules the bot follows

- Personal-profile Messenger cannot have a bot — Page Messenger only. Trying on a personal profile risks an account ban.
- Bot only replies within 24 hours of the customer's message (Meta's rule) — it only answers incoming messages, so this holds.
- Test mode first: only Siam + added testers can message it until Meta approves it for public use.
- Complex questions → bot says Siam will reply personally. It never invents prices or promises.
