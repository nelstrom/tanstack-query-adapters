import { defineConfig } from 'vite';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import { resolve } from 'path';

export default defineConfig({
  root: 'src',
  build: {
    outDir: '../dist',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
        provider: resolve(__dirname, 'src/index-provider.html'),
      },
      plugins: [
        nodeResolve(),
        commonjs(),
      ],
    },
  },
  plugins: [],
});