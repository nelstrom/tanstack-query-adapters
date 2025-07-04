import { vitePlugin } from '@remcovaes/web-test-runner-vite-plugin';

export default {
  files: ['tests/**/*.test.ts'],
  plugins: [vitePlugin()],
};
