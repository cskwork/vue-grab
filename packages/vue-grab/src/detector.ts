/**
 * Vue Component Detector
 * Extracts Vue component information from DOM elements
 */

import type { VueComponentInfo, VueComponentTree, DetectionStrategy, DetectionCapabilities } from './types';

// Vue 3 internal property keys
const VUE_COMPONENT_KEY = '__vueParentComponent';
const VUE_INSTANCE_KEY = '__vue__';

// 현재 감지 전략 캐시
let cachedStrategy: DetectionStrategy | null = null;

/**
 * Detect the best available detection strategy
 */
function detectStrategy(): DetectionStrategy {
  // 캐시된 결과 반환 (페이지 로드 후 변경되지 않음)
  if (cachedStrategy) return cachedStrategy;

  // 1. Vue 내부 속성 확인 (개발 모드에서만 사용 가능)
  const testElement = document.body?.firstElementChild as HTMLElement | null;
  if (testElement && (testElement as unknown as Record<string, unknown>)[VUE_COMPONENT_KEY]) {
    cachedStrategy = 'vue-internal';
    return cachedStrategy;
  }

  // 2. Vue DevTools hook 확인
  if (window.__VUE_DEVTOOLS_GLOBAL_HOOK__?.apps?.size) {
    cachedStrategy = 'devtools-hook';
    return cachedStrategy;
  }

  // 3. Vue scoped style data-v-* 속성 확인 (기본 정보만)
  if (document.querySelector('[data-v-]')) {
    cachedStrategy = 'data-attributes';
    return cachedStrategy;
  }

  cachedStrategy = 'none';
  return cachedStrategy;
}

/**
 * Get detection capabilities based on current strategy
 */
export function getDetectionCapabilities(): DetectionCapabilities {
  const strategy = detectStrategy();
  return {
    strategy,
    hasComponentInfo: strategy === 'vue-internal' || strategy === 'devtools-hook',
    hasFileInfo: strategy === 'vue-internal',
    hasProps: strategy === 'vue-internal',
  };
}

/**
 * Reset cached strategy (useful for testing)
 */
export function resetDetectionCache(): void {
  cachedStrategy = null;
}

interface VueInternalInstance {
  type: {
    name?: string;
    __name?: string;
    __file?: string;
    __hmrId?: string;
    displayName?: string;
  };
  parent: VueInternalInstance | null;
  props: Record<string, unknown>;
  proxy: Record<string, unknown> | null;
  uid: number;
}

/**
 * Get Vue component instance from a DOM element
 */
function getVueInstance(element: HTMLElement): VueInternalInstance | null {
  // Vue 3: Check for __vueParentComponent
  const vueComponent = (element as unknown as Record<string, unknown>)[VUE_COMPONENT_KEY];
  if (vueComponent) {
    return vueComponent as VueInternalInstance;
  }

  // Vue 3 alternative: Check for __vue__ (less common)
  const vueInstance = (element as unknown as Record<string, unknown>)[VUE_INSTANCE_KEY];
  if (vueInstance) {
    return vueInstance as VueInternalInstance;
  }

  return null;
}

/**
 * Walk up the DOM tree to find the nearest Vue component
 */
function findNearestVueComponent(element: HTMLElement): VueInternalInstance | null {
  let current: HTMLElement | null = element;
  
  while (current) {
    const instance = getVueInstance(current);
    if (instance) {
      return instance;
    }
    current = current.parentElement;
  }
  
  return null;
}

/**
 * Extract component name from Vue internal instance
 */
function getComponentName(instance: VueInternalInstance): string {
  const type = instance.type;
  
  // Try various sources for the component name
  if (type.name) return type.name;
  if (type.__name) return type.__name;
  if (type.displayName) return type.displayName;
  
  // Try to extract from file path
  if (type.__file) {
    const match = type.__file.match(/([^/\\]+)\.vue$/);
    if (match) return match[1];
  }
  
  // Fallback to Anonymous
  return 'Anonymous';
}

/**
 * Parse source location from Vue's __file property
 */
function parseSourceLocation(instance: VueInternalInstance): {
  file?: string;
  line?: number;
  column?: number;
} {
  const file = instance.type.__file;
  
  if (!file) {
    return {};
  }

  // Vue's __file typically just contains the path
  // Line/column info would need source maps or additional tooling
  return {
    file,
    line: undefined,
    column: undefined,
  };
}

/**
 * Check if a component is a built-in Vue component
 */
function isBuiltInComponent(name: string): boolean {
  const builtIns = [
    'Transition',
    'TransitionGroup',
    'KeepAlive',
    'Teleport',
    'Suspense',
    'Fragment',
    'RouterView',
    'RouterLink',
  ];
  return builtIns.includes(name);
}

/**
 * Extract component info from a Vue internal instance
 */
function extractComponentInfo(instance: VueInternalInstance): VueComponentInfo {
  const name = getComponentName(instance);
  const location = parseSourceLocation(instance);
  
  // Extract props (filter out internal props)
  const props: Record<string, unknown> = {};
  if (instance.props) {
    for (const [key, value] of Object.entries(instance.props)) {
      if (!key.startsWith('__') && !key.startsWith('on')) {
        // Serialize props safely
        try {
          if (typeof value === 'function') {
            props[key] = '[Function]';
          } else if (typeof value === 'object' && value !== null) {
            props[key] = JSON.stringify(value).slice(0, 100);
          } else {
            props[key] = value;
          }
        } catch {
          props[key] = '[Unserializable]';
        }
      }
    }
  }

  return {
    name,
    file: location.file,
    line: location.line,
    column: location.column,
    props: Object.keys(props).length > 0 ? props : undefined,
    isBuiltIn: isBuiltInComponent(name),
  };
}

/**
 * Build the component tree from an element up to the root
 */
export function getComponentTree(element: HTMLElement): VueComponentTree | null {
  const instance = findNearestVueComponent(element);
  
  if (!instance) {
    return null;
  }

  const componentInfo = extractComponentInfo(instance);
  const ancestors: VueComponentInfo[] = [];

  // Walk up the component tree
  let parent = instance.parent;
  while (parent) {
    const parentInfo = extractComponentInfo(parent);
    
    // Skip built-in and fragment components in the tree
    if (!parentInfo.isBuiltIn && parentInfo.name !== 'Anonymous') {
      ancestors.push(parentInfo);
    }
    
    parent = parent.parent;
  }

  return {
    component: componentInfo,
    ancestors,
  };
}

/**
 * Check if Vue is detected on the page
 */
export function isVueDetected(): boolean {
  const strategy = detectStrategy();
  return strategy !== 'none';
}

/**
 * Get current detection strategy
 */
export function getCurrentStrategy(): DetectionStrategy {
  return detectStrategy();
}

/**
 * Format component location as a string
 */
export function formatComponentLocation(info: VueComponentInfo): string {
  if (!info.file) {
    return info.name;
  }

  // Clean up the file path for display
  let displayPath = info.file;
  
  // Remove common prefixes
  displayPath = displayPath.replace(/^.*?\/src\//, 'src/');
  displayPath = displayPath.replace(/^.*?\/components\//, 'components/');
  
  if (info.line) {
    return `${info.name} (at ${displayPath}:${info.line})`;
  }
  
  return `${info.name} (at ${displayPath})`;
}
