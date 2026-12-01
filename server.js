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
  'Tech Sheba Digital, Dhaka — full digital solution for businesses. ' +
  'Services: Digital Marketing (Meta/Google ads, social media marketing, branding, lead generation), ' +
  'Creative Design (graphic design, logo design, motion graphics & video, AI video), ' +
  'Digital Solution (business page setup, social media management, SEO, landing page design, website design & development, business growth). ' +
  'Why choose us: experienced team, business-based customized strategy, quality and on-time service, regular reporting and support, committed to long-term business growth. ' +
  'Prices are given per project after a short chat — ' +
  'the bot never quotes a fixed price. For orders or a quote, the bot asks ' +
  'for the service needed and a contact number, then says Siam will reply personally. Contact WhatsApp: 01817306832.';
// ----------------------------------------------------------------------------

// Simple keyword FAQ. Keep answers short; Bangla first, English in brackets.
const FAQ = [
  {
    keys: ['price', 'দাম', 'কত', 'cost', 'charge', 'ফি'],
    answer:
      'দামটা সার্ভিস আর কাজের উপর নির্ভর করে — একটা fixed price নেই। আপনি কোন সার্ভিসটা চান (ads / content / AI video / website / business growth) আর আপনার নাম্বারটা দিলে Siam নিজে quote দেবে। (Price depends on the service — please tell us which service you need and your number, and Siam will send a quote personally.)',
  },
  {
    keys: ['service', 'সার্ভিস', 'কী করেন', 'কি করেন', 'offer', 'website', 'ওয়েবসাইট', 'business growth', 'ব্যবসা', 'grow', 'গ্রো'],
    answer:
      'আমরা করি: ডিজিটাল মার্কেটিং (Meta/Google Ads, সোশ্যাল মিডিয়া মার্কেটিং, ব্র্যান্ডিং, লিড জেনারেশন), ক্রিয়েটিভ ডিজাইন (গ্রাফিক ডিজাইন, লোগো ডিজাইন, মোশন গ্রাফিক্স ও ভিডিও, AI video), আর ডিজিটাল সল্যুশন (বিজনেস পেজ সেটআপ, সোশ্যাল মিডিয়া ম্যানেজমেন্ট, SEO, ল্যান্ডিং পেজ, ওয়েবসাইট ডিজাইন ও ডেভেলপমেন্ট, ব্যবসা গ্রো করা)। কোনটা লাগবে বলুন, detail পাঠাচ্ছি। (We do digital marketing, creative design and digital solutions — tell us which one you need.)',
  },
  {
    keys: ['graphic', 'গ্রাফিক', 'logo', 'লোগো', 'branding', 'ব্র্যান্ডিং', 'lead', 'লিড', 'motion', 'মোশন'],
    answer:
      'ডিজাইন আর ব্র্যান্ডিং করি: গ্রাফিক ডিজাইন, লোগো ডিজাইন, মোশন গ্রাফিক্স ও ভিডিও, ব্র্যান্ডিং, আর লিড জেনারেশন। কোনটা লাগবে আর আপনার নাম্বারটা দিন, Siam নিজে quote দেবে। (We do graphic design, logo design, motion graphics & video, branding and lead generation — please tell us which one you need and your number, and Siam will send a quote personally.)',
  },
  {
    keys: ['landing', 'ল্যান্ডিং', 'page setup', 'পেজ সেটআপ', 'social media management', 'ম্যানেজমেন্ট'],
    answer:
      'বিজনেস পেজ সেটআপ, সোশ্যাল মিডিয়া ম্যানেজমেন্ট, আর ল্যান্ডিং পেজ ডিজাইন — সবই করি। কোনটা লাগবে আর নাম্বারটা দিন, Siam নিজে detail জানাবে। (We do business page setup, social media management and landing page design — please tell us which one you need and your number.)',
  },
  {
    keys: ['কেন', 'why choose', 'ভালো কেন', 'বেছে নেবো', 'বেছে নেবেন', 'কেন আপনাদের'],
    answer:
      'আমাদের অভিজ্ঞ ও দক্ষ টিম আছে, প্রতিটা ব্যবসার জন্য কাস্টমাইজড কৌশল বানাই, মানসম্মত আর সময়মতো সেবা দিই, নিয়মিত রিপোর্টিং ও সাপোর্ট থাকে — আর আপনার ব্যবসার দীর্ঘমেয়াদি প্রবৃদ্ধিতে আমরা প্রতিশ্রুতিবদ্ধ। (Experienced team, customized strategy for your business, quality on-time service, regular reporting and support — committed to your long-term growth.)',
  },
  {
    keys: ['ওয়েবসাইট বানাতে', 'website বানাতে', 'ওয়েবসাইটের', 'site বানাতে'],
    answer:
      'ওয়েবসাইট বানাতে আপনার ব্যবসার নাম, কি কি পেজ লাগবে, আর ছবি/তথ্য লাগবে। আপনার নাম্বারটা দিন, Siam নিজে সময় আর quote জানাবে। (To build a website we need your business name, which pages you need, and photos/info — please share your number and Siam will confirm the timeline and quote.)',
  },
  {
    keys: ['delivery', 'ডেলিভারি', 'কতদিন', 'কবে পাবো', 'turnaround', 'দিন লাগবে'],
    answer:
      'কাজের ধরন আর সাইজের উপর নির্ভর করে — AI video, ওয়েবসাইট, ads-এর সময় আলাদা। কোন সার্ভিসটা চান আর নাম্বারটা দিন, Siam নিজে সময়টা জানাবে। (Delivery time depends on the service and size — please tell us which service you need and your number, and Siam will confirm the timeline.)',
  },
  {
    keys: ['payment', 'পেমেন্ট', 'bKash', 'বিকাশ', 'nagad', 'নগদ', 'bank', 'ব্যাংক', 'advance', 'অগ্রিম'],
    answer:
      'পেমেন্টের ব্যাপারটা Siam নিজে confirm করবে — কোন সার্ভিসটা চান আর নাম্বারটা দিন, উনি পেমেন্টের উপায়টা জানিয়ে দেবে। (Siam will confirm the payment method personally — please tell us the service and your number.)',
  },
  {
    keys: ['whatsapp', 'হোয়াটসঅ্যাপ', 'ফোন', 'contact', 'যোগাযোগ', 'call', 'কল'],
    answer:
      'WhatsApp-এ যোগাযোগ করতে চাইলে এই নাম্বারে মেসেজ দিন: 01817306832। আর এই Messenger-এই মেসেজ দিলেও Siam নিজে reply দেবে। (You can message us on WhatsApp at 01817306832, or message here on Messenger and Siam will reply personally.)',
  },
  {
    keys: ['portfolio', 'পোর্টফোলিও', 'নমুনা', 'sample', 'আগের কাজ', 'example', 'উদাহরণ', 'demo'],
    answer:
      'আগের কাজের নমুনা দেখতে চাইলে কোন সার্ভিসের নমুনা চান বলুন — ads, AI video, না ওয়েবসাইট? Siam নিজে নমুনা পাঠাবে। (Please tell us which service you want samples of — ads, AI video or website — and Siam will send samples personally.)',
  },
  {
    keys: ['budget', 'বাজেট', 'ad spend'],
    answer:
      'Ads-এর বাজেট কাজ আর লক্ষ্যের উপর নির্ভর করে — ad spend আলাদা থাকে। কোন ব্যবসার জন্য ads চান আর নাম্বারটা দিন, Siam নিজে বাজেটটা জানাবে। (Ad budget depends on the work and goal, and ad spend is separate — please tell us the business and your number, and Siam will confirm the budget.)',
  },
  {
    keys: ['ai video', 'এআই ভিডিও', 'ভিডিও বানাতে'],
    answer:
      'AI video কত সেকেন্ডের হবে আর কয়বার ঠিক করে দেওয়া যাবে, সেটা কাজের উপর নির্ভর করে। কোন ধরনের ভিডিও চান আর নাম্বারটা দিন, Siam নিজে জানাবে। (AI video length and revisions depend on the work — please tell us what kind of video you need and your number, and Siam will confirm.)',
  },
  {
    keys: ['কি লাগবে', 'কি দিতে হবে', 'শুরু করতে', 'লোগো', 'logo'],
    answer:
      'শুরু করতে সাধারণত ব্যবসার নাম, লোগো (থাকলে), ছবি আর কি চান সেটা লাগে। কোন সার্ভিসটা চান বলুন, Siam নিজে লিস্টটা পাঠাবে। (To start we usually need your business name, logo if you have one, photos and what you want — please tell us the service and Siam will send the list.)',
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
      'আসসালামু আলাইকুম! Tech Sheba Digital-এ স্বাগতম। কী help লাগবে — ads, design, website, AI video, SEO, না business growth? (Hello! Welcome to Tech Sheba Digital — how can we help: ads, design, website, AI video, SEO or business growth?)',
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
    // Graph v27.0 (matches the webhook version Meta uses now). v20.0 is old
    // and its send call was failing from the Vercel function.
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

// Exported so Vercel's api/webhook.js and api/index.js can reuse it as a
// serverless function. When run directly (node server.js / Render), it
// still starts its own HTTP server — see the guard at the bottom.
async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');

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

  // Incoming message events (POST).
  // IMPORTANT (Vercel serverless): do NOT end the response before sending.
  // The function can be frozen right after res.end(), so the Graph send
  // often never ran — Meta got 200 but the customer got no reply. Read the
  // body, send the reply first, and only then answer 200.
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

module.exports = handleRequest;

// Only start a listening server when run directly (node server.js).
// When Vercel requires this file from api/webhook.js / api/index.js,
// require.main !== module, so no server is started here.
if (require.main === module) {
  const server = http.createServer(handleRequest);
  server.listen(PORT, () => console.log('Listening on port ' + PORT));
}
