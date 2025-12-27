/**
 * Vue Grab
 * Grab any element in your Vue app and give it to Claude Code, Cursor, etc
 *
 * @example
 * // Auto-initialize (default)
 * import 'vue-grab';
 *
 * // Or with options
 * import { init } from 'vue-grab/core';
 * const api = init({ theme: { hue: 200 } });
 */

import { init } from './core';
import type { VueGrabAPI, VueGrabOptions } from './types';

// Auto-initialize when imported
let instance: VueGrabAPI | null = null;

function autoInit(): void {
  // Don't run in SSR
  if (typeof window === 'undefined') return;
  
  // Don't run in production
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') {
    return;
  }

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      instance = init();
    });
  } else {
    instance = init();
  }
}

// Auto-initialize
autoInit();

// Log initialization
if (typeof window !== 'undefined') {
  console.log(
    '%c Vue Grab %c Initialized %c Hold Cmd/Ctrl+C and click to grab elements',
    'background: #42b883; color: white; padding: 2px 6px; border-radius: 3px 0 0 3px;',
    'background: #35495e; color: white; padding: 2px 6px;',
    'background: transparent; color: #42b883; padding: 2px 6px;'
  );
}

// Export the instance getter
export function getInstance(): VueGrabAPI | null {
  return instance;
}

// Re-export everything
export { init } from './core';
export * from './types';
export { getComponentTree, isVueDetected } from './detector';
export { defaultClipboardFormatter, copyToClipboard } from './clipboard';
