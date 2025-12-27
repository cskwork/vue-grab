/**
 * Vue Grab Core
 * Main API for programmatic control
 */

import type {
  VueGrabAPI,
  VueGrabOptions,
  VueGrabState,
  SelectedElement,
} from './types';
import { getComponentTree, isVueDetected } from './detector';
import {
  initOverlay,
  showOverlay,
  hideOverlay,
  updateCrosshair,
  setIndicatorActive,
  destroyOverlay,
} from './overlay';
import {
  defaultClipboardFormatter,
  createSelectedElement,
  copyToClipboard,
  showCopiedNotification,
} from './clipboard';

/**
 * Default options
 */
const defaultOptions: VueGrabOptions = {
  theme: {
    enabled: true,
    hue: 150,
    crosshair: { enabled: true },
    elementLabel: { enabled: true },
  },
  activationKey: 'c',
  autoInit: true,
};

/**
 * Validate user options and warn on invalid values
 */
function validateOptions(userOptions: VueGrabOptions): VueGrabOptions {
  const validated = { ...userOptions };

  // activationKey 검증
  const validKeys = ['c', 'g', 'x'];
  if (validated.activationKey && !validKeys.includes(validated.activationKey)) {
    console.warn(`[vue-grab] Invalid activationKey "${validated.activationKey}". Using "c".`);
    validated.activationKey = 'c';
  }

  // theme.hue 검증 (0-360 범위)
  if (validated.theme?.hue !== undefined) {
    if (typeof validated.theme.hue !== 'number' || validated.theme.hue < 0 || validated.theme.hue > 360) {
      console.warn(`[vue-grab] Invalid hue "${validated.theme.hue}". Must be 0-360. Using 150.`);
      validated.theme.hue = 150;
    }
  }

  return validated;
}

/**
 * Initialize Vue Grab
 */
export function init(userOptions: VueGrabOptions = {}): VueGrabAPI {
  const validatedUserOptions = validateOptions(userOptions);
  const options: VueGrabOptions = {
    ...defaultOptions,
    ...validatedUserOptions,
    theme: {
      ...defaultOptions.theme,
      ...validatedUserOptions.theme,
    },
  };

  // State
  const state: VueGrabState = {
    isActive: false,
    hoveredElement: null,
    selectedElements: [],
  };

  // Track key state
  let isKeyPressed = false;

  // RAF for debouncing mousemove
  let rafId: number | null = null;

  // Event handlers
  const handleKeyDown = (e: KeyboardEvent) => {
    const key = options.activationKey || 'c';
    const isActivationKey = e.key.toLowerCase() === key;
    const hasModifier = e.metaKey || e.ctrlKey;

    if (isActivationKey && hasModifier && !isKeyPressed) {
      isKeyPressed = true;
      activate();
      e.preventDefault();
    }
  };

  const handleKeyUp = (e: KeyboardEvent) => {
    const key = options.activationKey || 'c';
    if (e.key.toLowerCase() === key) {
      isKeyPressed = false;
      deactivate();
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!state.isActive) return;

    // RAF 디바운싱으로 60fps 성능 보장
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement;

      if (!target || target === state.hoveredElement) return;

      // Ignore our own overlay elements
      if (target.id?.startsWith('vue-grab')) return;

      state.hoveredElement = target;

      const componentTree = getComponentTree(target);
      showOverlay(target, componentTree, options.theme);

      if (options.theme?.crosshair?.enabled !== false) {
        updateCrosshair(e.clientX, e.clientY, true);
      }

      options.onStateChange?.(state);
    });
  };

  const handleClick = async (e: MouseEvent) => {
    if (!state.isActive || !state.hoveredElement) return;

    e.preventDefault();
    e.stopPropagation();

    const target = state.hoveredElement;
    const componentTree = getComponentTree(target);
    const selectedElement = createSelectedElement(target, componentTree);

    state.selectedElements = [selectedElement];
    
    options.onElementSelect?.(selectedElement);

    // Format and copy to clipboard
    const formatter = options.formatClipboard || defaultClipboardFormatter;
    const content = formatter(state.selectedElements);

    try {
      await copyToClipboard(content);
      showCopiedNotification();
      options.onCopySuccess?.(state.selectedElements, content);
    } catch (error) {
      options.onCopyError?.(error as Error);
    }

    // Deactivate after copying
    deactivate();
  };

  const handleBlur = () => {
    if (state.isActive) {
      deactivate();
    }
  };

  // API methods
  const activate = () => {
    if (state.isActive) return;

    state.isActive = true;
    initOverlay(options.theme);
    setIndicatorActive(true);
    
    document.body.style.cursor = 'crosshair';
    
    options.onStateChange?.(state);
  };

  const deactivate = () => {
    if (!state.isActive) return;

    state.isActive = false;
    state.hoveredElement = null;
    
    hideOverlay();
    setIndicatorActive(false);
    updateCrosshair(0, 0, false);
    
    document.body.style.cursor = '';
    
    options.onStateChange?.(state);
  };

  const toggle = () => {
    if (state.isActive) {
      deactivate();
    } else {
      activate();
    }
  };

  const getState = () => ({ ...state });

  const copyElement = async (element: HTMLElement) => {
    const componentTree = getComponentTree(element);
    const selectedElement = createSelectedElement(element, componentTree);
    
    const formatter = options.formatClipboard || defaultClipboardFormatter;
    const content = formatter([selectedElement]);
    
    await copyToClipboard(content);
    showCopiedNotification();
  };

  const destroy = () => {
    // RAF 정리
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    deactivate();
    destroyOverlay();

    document.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('keyup', handleKeyUp);
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('click', handleClick, true);
    window.removeEventListener('blur', handleBlur);
  };

  const setOptions = (newOptions: Partial<VueGrabOptions>) => {
    Object.assign(options, newOptions);
    if (newOptions.theme) {
      Object.assign(options.theme!, newOptions.theme);
    }
  };

  // Set up event listeners
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('keyup', handleKeyUp);
  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('click', handleClick, true);
  window.addEventListener('blur', handleBlur);

  // Check for Vue
  if (!isVueDetected()) {
    console.warn('[vue-grab] Vue was not detected on this page. Make sure Vue is loaded.');
  }

  const api: VueGrabAPI = {
    activate,
    deactivate,
    toggle,
    getState,
    copyElement,
    destroy,
    setOptions,
  };

  // Expose globally for debugging
  window.VueGrab = api;

  return api;
}

// Re-export types
export type { VueGrabAPI, VueGrabOptions, VueGrabState, SelectedElement };
