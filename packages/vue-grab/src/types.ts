/**
 * Vue Grab Types
 * Type definitions for the vue-grab library
 */

/**
 * Detection strategy for Vue component identification
 * - 'vue-internal': Uses Vue's __vueParentComponent (dev mode only, full info)
 * - 'devtools-hook': Uses Vue DevTools global hook (if extension installed)
 * - 'data-attributes': Uses Vue's scoped style data-v-* attributes (basic info)
 * - 'none': No Vue detected
 */
export type DetectionStrategy = 'vue-internal' | 'devtools-hook' | 'data-attributes' | 'none';

/**
 * Capabilities available based on current detection strategy
 */
export interface DetectionCapabilities {
  /** Current detection strategy in use */
  strategy: DetectionStrategy;
  /** Whether component names can be detected */
  hasComponentInfo: boolean;
  /** Whether file paths are available */
  hasFileInfo: boolean;
  /** Whether component props can be extracted */
  hasProps: boolean;
}

export interface VueComponentInfo {
  /** Component display name */
  name: string;
  /** File path where component is defined */
  file?: string;
  /** Line number in source file */
  line?: number;
  /** Column number in source file */
  column?: number;
  /** Component props */
  props?: Record<string, unknown>;
  /** Whether this is a built-in component */
  isBuiltIn?: boolean;
}

export interface VueComponentTree {
  /** Current component info */
  component: VueComponentInfo;
  /** Parent components in the tree (closest first) */
  ancestors: VueComponentInfo[];
}

export interface SelectedElement {
  /** The DOM element that was selected */
  element: HTMLElement;
  /** Outer HTML of the element (truncated) */
  html: string;
  /** Component tree information */
  componentTree: VueComponentTree | null;
  /** Text content of the element */
  textContent: string;
  /** CSS classes */
  classes: string[];
  /** Element tag name */
  tagName: string;
}

export interface ThemeConfig {
  /** Whether to show UI elements */
  enabled?: boolean;
  /** Hue shift for colors (0-360) */
  hue?: number;
  /** Crosshair configuration */
  crosshair?: {
    enabled?: boolean;
  };
  /** Element label configuration */
  elementLabel?: {
    enabled?: boolean;
  };
  /** Highlight configuration */
  highlight?: {
    /** Border color */
    borderColor?: string;
    /** Background color */
    backgroundColor?: string;
    /** Border width in pixels */
    borderWidth?: number;
  };
}

export interface VueGrabOptions {
  /** Theme configuration */
  theme?: ThemeConfig;
  /** Callback when an element is selected */
  onElementSelect?: (element: SelectedElement) => void;
  /** Callback when content is copied to clipboard */
  onCopySuccess?: (elements: SelectedElement[], content: string) => void;
  /** Callback when copy fails */
  onCopyError?: (error: Error) => void;
  /** Callback when state changes */
  onStateChange?: (state: VueGrabState) => void;
  /** Custom clipboard formatter */
  formatClipboard?: (elements: SelectedElement[]) => string;
  /** Keyboard shortcut to activate (default: Meta+c or Ctrl+c) */
  activationKey?: 'c' | 'g' | 'x';
  /** Whether to auto-initialize on import */
  autoInit?: boolean;
}

export interface VueGrabState {
  /** Whether grab mode is currently active */
  isActive: boolean;
  /** Currently hovered element */
  hoveredElement: HTMLElement | null;
  /** Selected elements */
  selectedElements: SelectedElement[];
}

export interface VueGrabAPI {
  /** Activate grab mode */
  activate: () => void;
  /** Deactivate grab mode */
  deactivate: () => void;
  /** Toggle grab mode */
  toggle: () => void;
  /** Get current state */
  getState: () => VueGrabState;
  /** Copy a specific element */
  copyElement: (element: HTMLElement) => Promise<void>;
  /** Destroy the instance and clean up */
  destroy: () => void;
  /** Update options */
  setOptions: (options: Partial<VueGrabOptions>) => void;
}

// Vue internal types (for accessing Vue's devtools hook)
export interface VueDevToolsHook {
  enabled?: boolean;
  apps: Map<number, unknown>;
  emit: (event: string, ...args: unknown[]) => void;
  on: (event: string, handler: (...args: unknown[]) => void) => void;
}

declare global {
  interface Window {
    __VUE_DEVTOOLS_GLOBAL_HOOK__?: VueDevToolsHook;
    __VUE__?: boolean;
    VueGrab?: VueGrabAPI;
  }
}
