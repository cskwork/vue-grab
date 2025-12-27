import { defineConfig } from 'tsup';

export default defineConfig([
  // Server and main exports
  {
    entry: {
      index: 'src/index.ts',
      cli: 'src/cli.ts',
      server: 'src/server.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    minify: false, // Keep readable for debugging
    sourcemap: true,
    platform: 'node',
    target: 'node18',
    banner: {
      js: '#!/usr/bin/env node',
    },
  },
  // Client build for browser
  {
    entry: {
      client: 'src/client.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    clean: false,
    minify: true,
    sourcemap: true,
    platform: 'browser',
  },
  // Global/IIFE client build
  {
    entry: {
      'client.global': 'src/client.ts',
    },
    format: ['iife'],
    globalName: 'VueGrabClaudeCode',
    clean: false,
    minify: true,
    sourcemap: true,
    platform: 'browser',
  },
]);
