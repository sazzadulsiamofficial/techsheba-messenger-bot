// Local / Render entrypoint only: node local-server.js
// Vercel ignores this file and uses api/*.js instead.
const http = require('http');
const handleRequest = require('./handler');
const PORT = process.env.PORT || 3000;
http.createServer(handleRequest).listen(PORT, () => console.log('Listening on port ' + PORT));
