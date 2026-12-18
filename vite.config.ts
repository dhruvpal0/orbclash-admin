import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const monorepoShared = path.resolve(__dirname, '../shared/src/index.ts');
const vendorShared = path.resolve(__dirname, './vendor/shared/src/index.ts');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@orbclash/shared': fs.existsSync(monorepoShared) ? monorepoShared : vendorShared,
    },
  },
  server: {
    port: 5175,
    host: true,
  },
});
