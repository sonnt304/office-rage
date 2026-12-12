// OFFICE RAGE — máy chủ nhiều người chơi (relay WebSocket + phục vụ file tĩnh)
// Chạy: npm install && node server.js   (mặc định cổng 8080, đổi bằng PORT=xxxx)
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const PORT = +process.env.PORT || 8080, ROOT = __dirname;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || '/').split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(ROOT, path.normalize(p).replace(/^([.][.][/\\])+/, ''));
  if (!f.startsWith(ROOT) || f.endsWith('server.js')) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end('404'); } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
const wss = new WebSocketServer({ server, maxPayload: 64 * 1024 });
const rooms = new Map(); let nextId = 1;
const clean = (s, n) => String(s || '').replace(/[<>&"'`]/g, '').slice(0, n);
function send(ws, m) { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }
function bcast(room, m, except) { const r = rooms.get(room); if (!r) return; const s = JSON.stringify(m); for (const c of r.values()) if (c !== except && c.readyState === 1) c.send(s); }
wss.on('connection', ws => {
  ws.id = nextId++; ws.room = null; ws.alive = true; ws.on('pong', () => { ws.alive = true; });
  let budget = 60, last = Date.now();
  ws.on('message', raw => {
    const now = Date.now(); budget = Math.min(60, budget + (now - last) / 1000 * 40); last = now; if (--budget < 0) return; // chống spam
    let m; try { m = JSON.parse(raw); } catch (e) { return; } if (!m || typeof m.t !== 'string') return;
    if (m.t === 'join' && !ws.room) {
      const room = clean(m.room, 24) || 'vanphong'; if (!rooms.has(room)) rooms.set(room, new Map()); const r = rooms.get(room);
      if (r.size >= 8) return send(ws, { t: 'full' });
      ws.room = room; ws.name = clean(m.name, 16) || ('Nhân viên ' + ws.id); ws.outfit = clean(m.outfit, 16) || 'congso';
      send(ws, { t: 'welcome', id: ws.id, peers: [...r.values()].map(c => ({ id: c.id, name: c.name, outfit: c.outfit })) });
      r.set(ws.id, ws); bcast(room, { t: 'peer', id: ws.id, name: ws.name, outfit: ws.outfit }, ws);
      return;
    }
    if (!ws.room) return;
    if (m.t === 'state' || m.t === 'ev') bcast(ws.room, { t: m.t, id: ws.id, d: m.d }, ws);
  });
  ws.on('close', () => { if (!ws.room) return; const r = rooms.get(ws.room); if (r) { r.delete(ws.id); bcast(ws.room, { t: 'leave', id: ws.id }); if (!r.size) rooms.delete(ws.room); } });
});
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 15000);
server.listen(PORT, () => {
  const ips = Object.values(require('os').networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log('OFFICE RAGE đang chạy ở cổng ' + PORT);
  console.log('  Máy này:  http://localhost:' + PORT);
  for (const ip of ips) console.log('  Mạng LAN: http://' + ip + ':' + PORT);
});
