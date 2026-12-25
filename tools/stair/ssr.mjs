// Loads the game's own TypeScript into node, without a browser: const { load, close } = await ssr(); const m = await load('/src/...ts')
import { createServer } from 'vite'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
globalThis.document ??= { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} }; globalThis.addEventListener ??= () => {};
export async function ssr() { const root = join(dirname(fileURLToPath(import.meta.url)), '../..'), v = await createServer({ root, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }); return { load: p => v.ssrLoadModule(p), close: () => v.close() }; }
