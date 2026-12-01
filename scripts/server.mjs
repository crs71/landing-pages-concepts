// Server local care imită Cloudflare Pages: aplică antetele din blocul "/*" din _headers
// (deci și CSP-ul real) și servește index.html pentru foldere. Doar pentru test.
// Folosire: node scripts/server.mjs [port]   (implicit 8792)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(import.meta.dirname, '..');
const port = Number(process.argv[2] || 8792);
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };

function headers() {
  const out = {}; let inGlobal = false;
  for (const line of fs.readFileSync(path.join(root, '_headers'), 'utf8').split(/\r?\n/)) {
    if (/^\S/.test(line)) { inGlobal = line.trim() === '/*'; continue; }
    const m = inGlobal && line.match(/^\s+([^:#]+):\s*(.+)$/);
    if (m) out[m[1].trim()] = m[2].trim();
  }
  return out;
}

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  if (!path.extname(p)) { res.writeHead(308, { Location: p + '/' }); return res.end(); }
  const file = path.join(root, p);
  if (!file.startsWith(root) || file.includes('node_modules')) { res.statusCode = 403; return res.end(); }
  for (const [k, v] of Object.entries(headers())) res.setHeader(k, v);
  fs.readFile(file, (err, data) => {
    if (err) {
      res.statusCode = 404; res.setHeader('Content-Type', mime['.html']);
      return res.end(fs.readFileSync(path.join(root, '404.html')));
    }
    const type = mime[path.extname(file)] || 'application/octet-stream';
    res.setHeader('Content-Type', type);
    // ca pe Cloudflare: textul pleacă comprimat, ca măsurătorile Lighthouse locale să fie realiste
    if (/text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      res.setHeader('Content-Encoding', 'gzip');
      return res.end(zlib.gzipSync(data));
    }
    res.end(data);
  });
}).listen(port, () => console.log(`http://localhost:${port}/`));
