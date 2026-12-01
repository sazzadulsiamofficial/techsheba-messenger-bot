// Vercel serverless function for the site root (health check).
// Reuses the handler exported by server.js.
const handleRequest = require('../server');

module.exports = (req, res) => {
  req.url = '/';
  return handleRequest(req, res);
};
