// Folds dist/ into one self-contained file that opens with a double click: dist/The Unfinished Atlas.html
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { join } from 'node:path';
const dir = process.argv[2] ?? 'dist'; let h = readFileSync(join(dir, 'index.html'), 'utf8'); const a = join(dir, 'assets');
const css = readdirSync(a).filter(f => f.endsWith('.css')).map(f => readFileSync(join(a, f), 'utf8')).join('\n').replace(/url\(["']?(?:\.\/|\/assets\/|assets\/)?([^"')]+\.woff2)["']?\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(join(a, f)).toString('base64')})`);
const js = readdirSync(a).filter(f => f.endsWith('.js')).map(f => readFileSync(join(a, f), 'utf8')).join('\n').replace(/<\/script/g, '<\\/script');
h = h.replace(/<script[^>]*src=[^>]*><\/script>/g, '').replace(/<link[^>]*stylesheet[^>]*>/g, '').replace('</head>', () => `<style>${css}</style></head>`).replace('</body>', () => `<script type="module">${js}</script></body>`);
if (/src="|href="\.?\/?assets/.test(h.replace(/<script type="module">[\s\S]*<\/script>/, ''))) throw new Error('something is still external'); const out = join(dir, 'The Unfinished Atlas.html'); writeFileSync(out, h); console.log(out, (h.length / 1e6).toFixed(2) + ' MB');
