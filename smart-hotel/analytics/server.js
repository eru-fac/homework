const http = require('node:http');
http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST' || req.url !== '/stats') { res.statusCode = 404; return res.end('{}'); }
  try {
    let body = '';
    for await (const chunk of req) body += chunk;
    const rooms = JSON.parse(body);
    const booked = rooms.filter(r => r.booked).length;
    res.end(JSON.stringify({ total: rooms.length, booked, free: rooms.length - booked }));
  } catch { res.statusCode = 400; res.end('{}'); }
}).listen(3001, '0.0.0.0');
