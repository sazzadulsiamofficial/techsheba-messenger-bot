// Vercel serverless function for the Privacy Policy page (/privacy).
// Serves the Tech Sheba Digital privacy policy as a static page so Meta
// App Review has a permanent public HTTPS URL:
//   https://techsheba-messenger-bot.vercel.app/privacy
// Deploy: copy this file to api/privacy.js in the bot repo and add the
// /privacy rewrite in vercel.json (see README-DEPLOY-PRIVACY.md).
const POLICY = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Privacy Policy — Tech Sheba Digital</title>
<style>body{font-family:system-ui,Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.6;color:#222}h1{font-size:26px}h2{font-size:19px;margin-top:28px}</style>
</head>
<body>
<h1>Privacy Policy — Tech Sheba Digital</h1>
<p>Last updated: 1 December 2026</p>
<p>Tech Sheba Digital is a digital marketing and creative agency based in Dhaka, Bangladesh. Contact: WhatsApp 01817306832. This policy explains what data our Facebook Messenger assistant collects, why, and how you can ask us to delete it.</p>
<h2>What we collect</h2>
<p>When you message our Facebook Page in Messenger, we receive from Meta only what is needed to reply: your message text, and the Page-scoped sender ID Meta attaches to the message. If you choose to share a phone number so we can send you a quote, we collect that number too. We do not collect your Facebook password, your friends list, or any other Facebook data.</p>
<h2>How we use it</h2>
<p>We use your message only to answer you in the same Messenger conversation — for example, to list our services, answer a frequently asked question, or take the details Siam (the owner) needs to send you a personal quote. For anything that needs a human decision — a price, a delivery date, a payment method, or a work sample — our assistant says Siam will reply personally, and Siam replies himself in Messenger.</p>
<p>Our assistant only replies to messages you send us, within 24 hours of your message. It never sends you unsolicited messages.</p>
<h2>What we do NOT do</h2>
<p>We do not sell your data. We do not share it with advertisers or any third party for marketing. We do not use it for advertising. The message text is processed by our hosting provider and, only for questions outside our FAQ, by our AI provider to generate the reply; they do not receive your Facebook profile.</p>
<h2>How long we keep it</h2>
<p>Messenger conversations remain in our Page inbox as Facebook keeps them. Our bot server keeps no separate database of your messages.</p>
<h2>Deleting your data</h2>
<p>You can ask us to delete your data at any time: send a message to our Facebook Page, or message us on WhatsApp at 01817306832, saying you want your messages and contact details deleted. We will delete them on request and confirm back to you.</p>
<h2>Changes</h2>
<p>If this policy changes, we will update the date at the top of this page.</p>
</body>
</html>`;

module.exports = (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(POLICY);
};
