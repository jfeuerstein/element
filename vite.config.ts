import { defineConfig } from 'vite';
import { regions } from './tools/pack.mjs';
const trial = !!process.env.TRIAL;
export default defineConfig({ base: './', plugins: [regions({ trial })], worker: { format: 'iife', plugins: () => [regions({ trial, worker: true })] }, build: { target: 'es2022', chunkSizeWarningLimit: 4000, modulePreload: false }, server: { host: '127.0.0.1', port: 5199 } });
