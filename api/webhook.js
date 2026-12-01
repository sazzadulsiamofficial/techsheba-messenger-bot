// Vercel serverless function for the Messenger webhook (/webhook).
// Reuses the handler exported by server.js, preserving the query string
// Meta sends for verification (hub.mode / hub.verify_token / hub.challenge).
const handleRequest = require('../handler');

module.exports = (req, res) => {
  const query = req.url && req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  req.url = '/webhook' + query;
  return handleRequest(req, res);
};
