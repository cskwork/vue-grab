import { defineConfig } from 'tsup';

export default defineConfig([
  // ESM and CJS builds
  {
    entry: {
      index: 'src/index.ts',
      core: 'src/core.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    minify: true,
    sourcemap: true,
  },
  // Global/IIFE build for script tag usage
  {
    entry: {
      'index.global': 'src/index.ts',
    },
    format: ['iife'],
    globalName: 'VueGrab',
    clean: false,
    minify: true,
    sourcemap: true,
  },
]);
