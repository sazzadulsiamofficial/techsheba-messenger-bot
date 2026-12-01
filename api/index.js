// Vercel serverless function for the site root (health check).
// Reuses the handler exported by server.js.
const handleRequest = require('../handler');

module.exports = (req, res) => {
  req.url = '/';
  return handleRequest(req, res);
};
