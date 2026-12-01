// Messenger bot starter for Siam's Facebook Page — plain Node.js, no dependencies.
// Runs on any free Node host (Render / Railway / Fly.io free tier).
// Needs only environment variables — never hard-code tokens here.
//
//   PAGE_ACCESS_TOKEN  — from your Meta developer app (Page access token)
//   VERIFY_TOKEN       — any secret word you invent; must match the webhook setting in Meta
//   GROQ_API_KEY       — your Groq key (same kind you use for Pooja AI)
//   GROQ_MODEL         — optional, default llama-3.3-70b-versatile
//   PORT               — set by the host, default 3000
//
// How it answers, in order:
//   1. Keyword FAQ (faq-techsheba.md) — instant, free, no AI call.
//   2. Groq AI reply, grounded in the business description below.
//   3. If the customer asks something complex / wants a human, it says
//      you'll reply yourself — it never invents prices or promises.
//
// Meta's rule: a Page can only reply within 24 hours of the customer's message.
// This bot only answers incoming messages, so it stays inside that rule.
//
// Vercel note: the request handler is exported below so Vercel serverless
// functions (api/index.js, api/webhook.js) can reuse it. Running
// `node server.js` directly still starts the HTTP server as before.

const http = require('http');

const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN || '';
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'change-me-verify-token';
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
const PORT = Number(process.env.PORT || 3000);

// ---- EDIT THIS: what the bot says about the business -----------------------
// Default draft is for Tech Sheba Digital. If the Page is for another
// business / a client, replace this block and faq-techsheba.md — the code
// stays the same.
const BUSINESS =
  'Tech Sheba Digital, Dhaka — digital marketing, content creation and ' +
  'AI video services for clients. Services: Meta/Google ads, SEO, social ' +
  'media content, AI video. Prices are given per project after a short chat — ' +
  'the bot never quotes a fixed price. For orders or a quote, the bot asks ' +
  'for the service needed and a contact number, then says Siam will reply personally.';
// ----------------------------------------------------------------------------

// Simple keyword FAQ. Keep answers short; Bangla first, English in brackets.
const FAQ = [
  {
    keys: ['price', 'দাম', 'কত', 'cost', 'charge', 'ফি'],
    answer:
      'দামটা সার্ভিস আর কাজের উপর নির্ভর করে — একটা fixed price নেই। আপনি কোন সার্ভিসটা চান (ads / content / AI video) আর আপনার নাম্বারটা দিলে Siam নিজে quote দেবে। (Price depends on the service — please tell us which service you need and your number, and Siam will send a quote personally.)',
  },
  {
    keys: ['service', 'সার্ভিস', 'কী করেন', 'কি করেন', 'offer'],
    answer:
      'আমরা করি: Meta/Google Ads, SEO, social media content, আর AI video। কোনটা লাগবে বলুন, detail পাঠাচ্ছি। (We do Meta/Google Ads, SEO, social media content and AI video — tell us which one you need.)',
  },
  {
    keys: ['order', 'অর্ডার', 'book', 'বুক', 'নিতে চাই'],
    answer:
      'অবশ্যই! কোন সার্ভিসটা চান আর আপনার ফোন নাম্বারটা দিন — Siam নিজে confirm করবে। (Sure! Please tell us the service and your phone number — Siam will confirm personally.)',
  },
  {
    keys: ['location', 'ঠিকানা', 'কোথায়', 'address', 'dhaka', 'ঢাকা'],
    answer:
      'আমরা ঢাকায় আছি — অনলাইনেই বেশিরভাগ কাজ হয়। (We are based in Dhaka and work mostly online.)',
  },
  {
    keys: ['hello', 'hi', 'hey', 'আসসালামু', 'সালাম', 'হাই'],
    answer:
      'আসসালামু আলাইকুম! Tech Sheba Digital-এ স্বাগতম। কী help লাগবে — ads, content, না AI video? (Hello! Welcome to Tech Sheba Digital — how can we help: ads, content or AI video?)',
  },
];

function faqAnswer(text) {
  const lower = text.toLowerCase();
  for (const item of FAQ) {
    if (item.keys.some((k) => lower.includes(k.toLowerCase()))) return item.answer;
  }
  return null;
}

async function groqReply(userText) {
  if (!GROQ_API_KEY) return null;
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + GROQ_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.3,
      max_tokens: 200,
      messages: [
        {
          role: 'system',
          content:
            'You are the Messenger assistant for this business: ' +
            BUSINESS +
            ' Reply in the customer\'s language (Bangla if they write Bangla, else English). ' +
            'Keep it under 3 short sentences. Never invent a price, deadline or promise. ' +
            'If the question needs a human, say Siam will reply personally soon.',
        },
        { role: 'user', content: userText },
      ],
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.choices && data.choices[0] ? data.choices[0].message.content.trim() : null;
}

async function sendMessage(recipientId, text) {
  if (!PAGE_ACCESS_TOKEN) {
    console.log('[send skipped: PAGE_ACCESS_TOKEN is not set] to ' + recipientId);
    return false;
  }
  try {
    const res = await fetch(
      'https://graph.facebook.com/v27.0/me/messages?access_token=' +
        encodeURIComponent(PAGE_ACCESS_TOKEN),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: { id: recipientId },
          message: { text: text.slice(0, 1900) },
        }),
        signal: AbortSignal.timeout(10000),
      },
    );
    const body = await res.text();
    if (!res.ok) {
      console.error('send failed:', res.status, body.slice(0, 500));
      return false;
    }
    console.log('send ok:', res.status, 'to ' + recipientId);
    return true;
  } catch (e) {
    console.error('send error:', e.message);
    return false;
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

async function handleRequest(req, res) {
  // On Vercel, req.url can be /api/webhook or /api/index even after a
  // rewrite, so normalize those to /webhook and / before routing.
  const normalizedUrl = (req.url || '/')
    .replace(/^\/api\/webhook/, '/webhook')
    .replace(/^\/api\/index\/?$/, '/');
  const url = new URL(normalizedUrl, 'http://localhost');

  // Meta webhook verification (GET) — Meta checks VERIFY_TOKEN once at setup.
  if (req.method === 'GET' && url.pathname === '/webhook') {
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');
    if (mode === 'subscribe' && token === VERIFY_TOKEN) {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(challenge);
    } else {
      res.writeHead(403);
      res.end('Verification token mismatch');
    }
    return;
  }

  // Incoming message events (POST) — answer fast, always return 200 quickly.
  if (req.method === 'POST' && url.pathname === '/webhook') {
    try {
      const body = JSON.parse(await readBody(req));
      if (body.object === 'page') {
        for (const entry of body.entry || []) {
          for (const event of entry.messaging || []) {
            const sender = event.sender && event.sender.id;
            const text = event.message && event.message.text;
            if (!sender || !text || event.message.is_echo) continue;
            const reply =
              faqAnswer(text) ||
              (await groqReply(text)) ||
              'ধন্যবাদ! আপনার মেসেজটা পেয়েছি — Siam নিজে একটু পর reply দেবে। (Thanks! Siam will reply personally soon.)';
            await sendMessage(sender, reply);
          }
        }
      }
    } catch (e) {
      console.error('webhook error:', e.message);
    }
    res.writeHead(200);
    res.end('EVENT_RECEIVED');
    return;
  }

  // Health check for the host.
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Messenger bot is running.');
}

const server = http.createServer(handleRequest);

// Export the handler for Vercel serverless functions (api/*.js).
// Only start a listening server when run directly: `node server.js`.
module.exports = handleRequest;
if (require.main === module) {
  server.listen(PORT, () => console.log('Listening on port ' + PORT));
}
