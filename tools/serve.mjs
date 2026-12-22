// Tiny static server for a built folder. usage: node tools/serve.mjs dir port
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { join, normalize } from 'node:path';
const [dir, port] = [process.argv[2] ?? 'dist', +(process.argv[3] ?? 5200)], T = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
createServer(async (q, r) => { let u = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (u.endsWith('/')) u += 'index.html'; try { const b = await readFile(join(dir, u)); r.writeHead(200, { 'content-type': T[u.split('.').pop()] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(port, '127.0.0.1');
