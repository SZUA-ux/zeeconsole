import { defineConfig } from 'vite';

export default defineConfig({
 build: { rollupOptions: { input: { console: 'index.html', studio: 'studio/index.html' } } },
});
