// Serves the app folder on this computer.  npm start  ->  http://127.0.0.1:8080/workbench/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
export function serve(port = 0, base = '/workbench/') {
  const server = http.createServer((q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (!p.startsWith(base)) { r.writeHead(404).end(); return; }
    p = path.join(root, p.slice(base.length) || 'index.html');
    if (!p.startsWith(root) || !fs.existsSync(p)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'text/plain', 'cache-control': 'no-store' }).end(fs.readFileSync(p));
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok({ server, url: `http://127.0.0.1:${server.address().port}${base}` })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) serve(8080).then(({ url }) => console.log('Open ' + url));
