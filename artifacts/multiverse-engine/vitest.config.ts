import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Deliberately independent of the dev-server config: no PORT, API, or build needed.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    dedupe: ['react', 'react-dom'],
  },
  test: {
    environment: 'jsdom',
    include: [
      'src/navigation.test.tsx',
      'src/architecture*.test.tsx',
      'src/judges-guide.test.tsx',
      '../../apps/what-if/src/multiverse-map.test.tsx',
    ],
    clearMocks: true,
  },
});
