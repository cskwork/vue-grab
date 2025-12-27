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
import { getDetectionCapabilities, getCurrentStrategy } from './detector';
import type { VueGrabAPI, VueGrabOptions, DetectionStrategy } from './types';

// Auto-initialize when imported
let instance: VueGrabAPI | null = null;

/**
 * 개발 모드 여부 확인 (다중 레이어 감지)
 */
function isDevMode(): boolean {
  // 1. NODE_ENV 확인 (번들러 의존적)
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') {
    return false;
  }

  // 2. Vue dev mode 플래그 확인
  if (window.__VUE__) {
    return true;
  }

  // 3. Vue DevTools 확인 (enabled가 명시적으로 false가 아닌 경우)
  if (window.__VUE_DEVTOOLS_GLOBAL_HOOK__ && window.__VUE_DEVTOOLS_GLOBAL_HOOK__.enabled !== false) {
    return true;
  }

  // 4. 기본값: 개발 모드로 가정 (NODE_ENV가 설정되지 않은 경우)
  return true;
}

/**
 * 초기화 로그 출력
 */
function logInitialization(strategy: DetectionStrategy): void {
  const strategyLabels: Record<DetectionStrategy, string> = {
    'vue-internal': 'Full (dev mode)',
    'devtools-hook': 'DevTools',
    'data-attributes': 'Basic (data-v-*)',
    'none': 'Limited',
  };

  console.log(
    '%c Vue Grab %c Initialized %c Hold Cmd/Ctrl+C and click to grab elements',
    'background: #42b883; color: white; padding: 2px 6px; border-radius: 3px 0 0 3px;',
    'background: #35495e; color: white; padding: 2px 6px;',
    'background: transparent; color: #42b883; padding: 2px 6px;'
  );

  if (strategy !== 'vue-internal') {
    console.info(
      `[vue-grab] Detection mode: ${strategyLabels[strategy]}. ` +
      (strategy === 'none'
        ? 'Vue not detected. Component info unavailable.'
        : 'For full component info, ensure Vue dev mode is enabled.')
    );
  }
}

function autoInit(): void {
  // SSR 환경에서는 실행하지 않음
  if (typeof window === 'undefined') return;

  // 프로덕션 모드 감지
  if (!isDevMode()) {
    console.info(
      '[vue-grab] Production mode detected. Vue Grab disabled. ' +
      'Import from "vue-grab/core" to force-enable.'
    );
    return;
  }

  // DOM이 준비되면 초기화
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      instance = init();
      logInitialization(getCurrentStrategy());
    });
  } else {
    instance = init();
    logInitialization(getCurrentStrategy());
  }
}

// Auto-initialize
autoInit();

// Export the instance getter
export function getInstance(): VueGrabAPI | null {
  return instance;
}

// Re-export everything
export { init } from './core';
export * from './types';
export { getComponentTree, isVueDetected, getDetectionCapabilities, getCurrentStrategy, resetDetectionCache } from './detector';
export { defaultClipboardFormatter, copyToClipboard } from './clipboard';
