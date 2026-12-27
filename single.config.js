import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {viteSingleFile} from 'vite-plugin-singlefile';
import {readFileSync} from 'node:fs';
const inlineStore = {name:'inline-store', transformIndexHtml:{order:'pre', handler: h => h.replace('<script src="./store.js"></script>', () => `<script>${readFileSync('public/store.js','utf8')}</script>`)}};
export default defineConfig({base:'./',publicDir:false,plugins:[inlineStore,react(),viteSingleFile()],build:{outDir:'single'}});
