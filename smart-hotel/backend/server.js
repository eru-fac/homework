const http = require('node:http');
const rooms = [
  { id: 1, name: 'Стандарт', price: 1000, booked: false },
  { id: 2, name: 'Комфорт', price: 1500, booked: false },
  { id: 3, name: 'Люкс', price: 2500, booked: false }
];
http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    if (req.method === 'GET' && req.url === '/api/rooms') return res.end(JSON.stringify(rooms));
    if (req.method === 'POST' && /^\/api\/rooms\/\d+$/.test(req.url)) {
      const room = rooms.find(r => r.id === Number(req.url.split('/').pop()));
      if (room) { room.booked = !room.booked; return res.end(JSON.stringify(room)); }
    }
    if (req.method === 'GET' && req.url === '/api/stats') {
      const response = await fetch('http://hotel-analytics:3001/stats', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rooms), signal: AbortSignal.timeout(3000) });
      res.statusCode = response.status;
      return res.end(await response.text());
    }
    res.statusCode = 404; res.end('{}');
  } catch { res.statusCode = 503; res.end(JSON.stringify({ error: 'Analytics unavailable' })); }
}).listen(3000, '0.0.0.0');
