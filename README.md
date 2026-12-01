# Messenger Bot — setup checklist (about 30 minutes, no cost to start)

File: `server.js` (plain Node.js, zero dependencies). FAQ draft: `faq-techsheba.md`.

## Steps

1. **Create the Facebook Page** (if not already made) — Page name = business name.
   This bot works on Page Messenger only, never on a personal profile.
2. **Meta developer app** — https://developers.facebook.com → Create App → type "Other" → add the **Messenger** product.
3. **Webhook** — in the Messenger product settings:
   - Callback URL: your deployed server URL + `/webhook` (e.g. `https://your-app.onrender.com/webhook`)
   - Verify token: the same word you set as `VERIFY_TOKEN` on the server
   - Subscribe to the `messages` event.
4. **Page access token** — in the same Messenger settings, connect the Page and copy the token → set as `PAGE_ACCESS_TOKEN` on the server.
5. **Deploy the server** — free Node host (Render free tier works: New Web Service → Node → start command `node server.js`). Set env vars on the host:
   - `PAGE_ACCESS_TOKEN`, `VERIFY_TOKEN`, `GROQ_API_KEY` (your Groq key — same kind as Pooja AI uses; never paste it in chat or in the code)
6. **Test mode first** — message the Page from your own account; only you + added testers can use it until Meta approves.
7. **Go public** — in the Meta app, request the `pages_messaging` permission (app review) so any customer can message the Page and get replies.

## Local test (no Meta needed)

```
node --check server.js   # syntax check
PORT=3000 node server.js # then open http://localhost:3000 — should say "Messenger bot is running."
```

With no tokens set, incoming-message handling logs "[would send ...]" instead of calling Facebook — safe to test the FAQ logic.

## Costs

- Server: free tier (Render/Railway/Fly.io) is enough for a small Page.
- Groq AI replies: free tier of Groq; FAQ answers cost nothing (no AI call).
- Meta: no fee for the Messenger API itself; app review is free.
