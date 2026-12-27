// Regions as scripts of their own, for Vite (vite.config.ts). A region is a folder `src/regions/<id>` with two files: `head.ts` (small, always in the game) and `index.ts` (`export default` a `Region`), which becomes `regions/<id>.js`.
// It imports what it likes, as every other file does. What lies in its own folder goes into its script; what it takes from the game (`three`, `../../models/kit`) is not packed a second time but handed in when the script is run, and exactly those names are kept in the game for it (`virtual:regions`).
// A region whose head says `only: true` is there while one develops and tests, and in a build only if it is asked for by name (TRIAL=1, STAIR=1). The owner never gets it.
import { createHash } from 'node:crypto'; import { existsSync, readdirSync, readFileSync } from 'node:fs'; import { dirname, join, relative, resolve, sep } from 'node:path'; import { fileURLToPath } from 'node:url'; import { build } from 'vite';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), DIR = join(ROOT, 'src/regions'), PAGE = 'virtual:regions', WORKER = PAGE + '/worker';
/** What a region's script finds in the worker, where nothing is drawn: numbers and builders. The rest of the game is missing there, so nothing of it may be used while the script starts, or in `build`. */
export const IN_WORKER = ['three', 'core/math', 'data/lexicon', 'game/basket', 'game/bucket', 'game/felt', 'game/pipes', 'game/rub', 'game/wet', 'models/geo', 'models/kit', 'models/parts', 'models/places', 'models/rooftop', 'models/round', 'render/copies', 'world/layout', 'world/solids', 'world/tile', 'world/tiles'];
export const regionIds = (every = true) => readdirSync(DIR).filter(d => d !== 'delta' && existsSync(join(DIR, d, 'head.ts')) && existsSync(join(DIR, d, 'index.ts')) && (every || !!process.env[d.toUpperCase()] || !/\bonly: true\b/.test(readFileSync(join(DIR, d, 'head.ts'), 'utf8'))));

/** Makes the script of one region: its text, and which names it takes from which file of the game. `minify` for the owner. */
export async function packRegion(id, minify = false) {
  const own = join(DIR, id) + sep, takes = {}, key = s => 'engine:' + s, make = async (format, minify) => { const out = await build({
    root: ROOT, configFile: false, logLevel: 'error', publicDir: false, build: { write: false, minify, target: 'es2022', lib: { entry: join(own, 'index.ts'), formats: [format], name: 'R', fileName: 'r' }, rolldownOptions: { output: { exports: 'named', globals: s => `engine[${JSON.stringify(s.slice(7))}]` } } },
    plugins: [{ name: 'region', enforce: 'pre', resolveId(s, from) {
      if (!from || s[0] === '\0') return null; if (s[0] !== '.' && s[0] !== '/') return { id: key(s), external: true }; const f = s[0] === '.' ? resolve(dirname(from.split('?')[0]), s) : join(ROOT, s); if (f.startsWith(own)) return null;
      const r = relative(join(ROOT, 'src'), f).split(sep).join('/').replace(/\.ts$/, ''); if (r.startsWith('..')) throw new Error(`${id}: ${s} lies outside of src`); if (r.startsWith('regions')) throw new Error(`${id} may not take anything from another region or from the door: ${r}`); return { id: key(r), external: true };
    } }],
  }), q = [out].flat()[0].output.filter(c => c.type === 'chunk'); if (q.length !== 1) throw new Error(`${id}: one script expected, not ${q.map(c => c.fileName).join(', ')} (no import() in a region)`); return q[0].code; };
  /* the names are read from a version that was not made small, where `THREE` is still called that */ const es = await make('es', false), code = await make('iife', minify); if (/\bimport\s*\(/.test(es)) throw new Error(`${id}: import() is not possible in a region, it is one script`);
  for (const [, what, from] of es.matchAll(/import\s*([^'"()]*?)\s*from\s*["']engine:([^"']+)["']/g)) {
    const T = (takes[from] ??= new Set()), star = /\*\s*as\s+([\w$]+)/.exec(what)?.[1], list = /\{([^}]*)\}/.exec(what)?.[1]; if (list) for (const n of list.split(',')) if (n.trim()) T.add(n.trim().split(/\s+as\s+/)[0]);
    if (star) { const e = star.replace(/\$/g, '\\$'), rest = es.replace(new RegExp(`import\\s*\\*\\s*as\\s+${e}\\s*from[^;\\n]*`), '').replace(new RegExp(`(?<![\\w$.])${e}\\.([\\w$]+)`, 'g'), (_, n) => { T.add(n); return ''; }); if (new RegExp(`(?<![\\w$.])${e}(?![\\w$])`).test(rest)) throw new Error(`${id} hands on all of ${from}: name what you use of it`); }
    if (!star && !list && what) T.add('default'); }
  for (const [, from] of es.matchAll(/import\s*["']engine:([^"']+)["']/g)) takes[from] ??= new Set();
  const text = `atlas.region(${JSON.stringify(id)}, (engine => {\n${code.trim().replace(/;?$/, ';')}\nreturn R.default;\n}));\n`; /* the brackets round it tell the browser that it will be called at once: it is compiled while the script is read, not in the frame that opens the region */ return { id, text, hash: createHash('sha256').update(text).digest('hex').slice(0, 8), takes: Object.fromEntries(Object.entries(takes).map(([k, v]) => [k, [...v].sort()])) };
}
const fileOf = k => (existsSync(join(ROOT, 'src', k + '.ts')) ? `/src/${k}.ts` : k);
/** The names that regions take, as an object by file. Each is looked up when it is asked for, so whatever changes in the game is seen. */
function engine(all, only) { const T = {}; for (const r of all) for (const k in r.takes) if (!only || only.includes(k)) for (const n of r.takes[k]) (T[k] ??= new Set()).add(n); let q = 0; const head = [], body = Object.entries(T).map(([k, S]) => { const l = [...S].map(n => [n, 'e' + q++]); head.push(`import { ${l.map(([n, a]) => `${n} as ${a}`).join(', ')} } from ${JSON.stringify(fileOf(k))};`); return `${JSON.stringify(k)}: { ${l.map(([n, a]) => `get ${n}() { return ${a}; }`).join(', ')} }`; });
  const none = only ? [...new Set(all.flatMap(r => Object.keys(r.takes)))].filter(k => !T[k]).map(k => `${JSON.stringify(k)}: {}`) : []; return `${head.join('\n')}\nexport const engine = { ${[...body, ...none].join(',\n')} };`; }

/** Vite's side: the two virtual modules, the scripts beside the game, and in the dev server the same scripts on demand. */
export function regions({ worker = false } = {}) {
  let min = false, dev = false, kept = null; const all = () => (kept ??= Promise.all(regionIds(dev).map(id => packRegion(id, min)))), data = join(ROOT, 'src/models/parts.data.ts');
  return { name: 'regions' + (worker ? ' in the worker' : ''), enforce: 'pre',
    configResolved(c) { dev = c.command === 'serve'; min = !dev; },
    configureServer(s) { s.watcher?.on('change', f => { if (f.startsWith(DIR + sep) && !f.startsWith(join(DIR, 'delta')) && f !== join(DIR, 'index.ts')) { kept = null; for (const m of [PAGE, WORKER]) { const q = s.moduleGraph.getModuleById('\0' + m); if (q) s.moduleGraph.invalidateModule(q); } s.ws?.send({ type: 'full-reload' }); } });
      s.middlewares.use(async (q, r, next) => { const id = /^\/regions\/([\w-]+)\.js/.exec(q.url ?? '')?.[1]; if (!id) return next(); try { const R = (await all()).find(x => x.id === id); if (!R) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', 'text/javascript'); r.end(R.text); } catch (e) { next(e); } }); },
    resolveId(s, from) { if (s === PAGE || s === WORKER) return '\0' + s; if (worker && from) /* nothing is drawn in the worker: it needs neither the renderer nor the shaders, and the shared parts are handed to it by the page */ { if (s === 'three') return join(ROOT, 'node_modules/three/build/three.core.js'); if (/(^|\/)render\/ink$/.test(s)) return '\0bare:ink'; if (/(^|\/)parts\.data$/.test(s) && resolve(dirname(from), s + '.ts') === data) return '\0bare:parts'; } return null; },
    async load(i) {
      if (i === '\0bare:ink') return 'export const U = new Proxy({}, { get: () => ({ value: 0 }) }), FIGURE = {}, inkMat = () => ({});'; if (i === '\0bare:parts') return 'export const PARTS_HEAD = {}, PARTS_Z = "";'; if (i !== '\0' + PAGE && i !== '\0' + WORKER) return null; const R = await all();
      if (i === '\0' + WORKER) return R.length ? `export { Yard } from '/src/world/builder.ts';\n${engine(R, IN_WORKER)}` : 'export const Yard = null, engine = {};';
      return `${R.map((r, n) => `import { HEAD as h${n} } from '/src/regions/${r.id}/head.ts';`).join('\n')}\n${engine(R)}\nexport const heads = [${R.map((_, n) => 'h' + n)}], files = ${JSON.stringify(Object.fromEntries(R.map(r => [r.id, { url: `regions/${r.id}.js?${r.hash}`, bytes: r.text.length }])))};`;
    },
    async generateBundle() { if (!worker && !dev) for (const r of await all()) this.emitFile({ type: 'asset', fileName: `regions/${r.id}.js`, source: r.text }); },
  };
}
