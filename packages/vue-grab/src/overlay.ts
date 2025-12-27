/**
 * Vue Grab UI Overlay
 * Handles visual highlighting and element labels
 */

import type { ThemeConfig, VueComponentTree } from './types';
import { formatComponentLocation } from './detector';

const OVERLAY_ID = 'vue-grab-overlay';
const LABEL_ID = 'vue-grab-label';
const CROSSHAIR_ID = 'vue-grab-crosshair';
const STYLES_ID = 'vue-grab-styles';

interface OverlayElements {
  overlay: HTMLDivElement;
  label: HTMLDivElement;
  crosshairH: HTMLDivElement;
  crosshairV: HTMLDivElement;
}

let elements: OverlayElements | null = null;

/**
 * Default theme configuration
 */
const defaultTheme: Required<ThemeConfig> = {
  enabled: true,
  hue: 150, // Green-ish color (Vue green)
  crosshair: { enabled: true },
  elementLabel: { enabled: true },
  highlight: {
    borderColor: 'hsl(150, 80%, 45%)',
    backgroundColor: 'hsla(150, 80%, 45%, 0.1)',
    borderWidth: 2,
  },
};

/**
 * Inject styles into the document
 */
function injectStyles(theme: ThemeConfig): void {
  if (document.getElementById(STYLES_ID)) return;

  const hue = theme.hue ?? defaultTheme.hue;
  const borderColor = theme.highlight?.borderColor ?? `hsl(${hue}, 80%, 45%)`;
  const bgColor = theme.highlight?.backgroundColor ?? `hsla(${hue}, 80%, 45%, 0.1)`;
  const borderWidth = theme.highlight?.borderWidth ?? 2;

  const styles = document.createElement('style');
  styles.id = STYLES_ID;
  styles.textContent = `
    #${OVERLAY_ID} {
      position: fixed;
      pointer-events: none;
      z-index: 2147483646;
      border: ${borderWidth}px solid ${borderColor};
      background: ${bgColor};
      transition: all 0.1s ease-out;
      box-sizing: border-box;
      display: none;
    }

    #${OVERLAY_ID}.vue-grab-active {
      display: block;
    }

    #${LABEL_ID} {
      position: fixed;
      pointer-events: none;
      z-index: 2147483647;
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
      font-size: 11px;
      font-weight: 500;
      line-height: 1.4;
      padding: 6px 10px;
      background: hsl(${hue}, 20%, 15%);
      color: hsl(${hue}, 60%, 85%);
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4), 0 0 0 1px hsla(${hue}, 60%, 50%, 0.3);
      max-width: 400px;
      word-break: break-all;
      white-space: pre-wrap;
      display: none;
      backdrop-filter: blur(8px);
    }

    #${LABEL_ID}.vue-grab-active {
      display: block;
    }

    #${LABEL_ID} .vue-grab-component-name {
      color: hsl(${hue}, 70%, 70%);
      font-weight: 600;
    }

    #${LABEL_ID} .vue-grab-file-path {
      color: hsl(${hue}, 30%, 60%);
      font-size: 10px;
      margin-top: 2px;
    }

    #${LABEL_ID} .vue-grab-ancestors {
      color: hsl(${hue}, 20%, 55%);
      font-size: 10px;
      margin-top: 4px;
      border-top: 1px solid hsla(${hue}, 30%, 40%, 0.3);
      padding-top: 4px;
    }

    .vue-grab-crosshair {
      position: fixed;
      pointer-events: none;
      z-index: 2147483645;
      background: hsla(${hue}, 80%, 50%, 0.4);
      display: none;
    }

    .vue-grab-crosshair.vue-grab-active {
      display: block;
    }

    .vue-grab-crosshair-h {
      height: 1px;
      width: 100vw;
      left: 0;
    }

    .vue-grab-crosshair-v {
      width: 1px;
      height: 100vh;
      top: 0;
    }

    /* Activation indicator */
    #vue-grab-indicator {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 2147483647;
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
      font-size: 12px;
      padding: 8px 12px;
      background: hsl(${hue}, 25%, 18%);
      color: hsl(${hue}, 60%, 80%);
      border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
      display: none;
      animation: vue-grab-fade-in 0.2s ease-out;
    }

    #vue-grab-indicator.vue-grab-active {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    #vue-grab-indicator::before {
      content: '';
      width: 8px;
      height: 8px;
      background: hsl(${hue}, 80%, 55%);
      border-radius: 50%;
      animation: vue-grab-pulse 1.5s ease-in-out infinite;
    }

    @keyframes vue-grab-fade-in {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes vue-grab-pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
  `;

  document.head.appendChild(styles);
}

/**
 * Create overlay elements
 */
function createElements(): OverlayElements {
  const overlay = document.createElement('div');
  overlay.id = OVERLAY_ID;

  const label = document.createElement('div');
  label.id = LABEL_ID;

  const crosshairH = document.createElement('div');
  crosshairH.id = `${CROSSHAIR_ID}-h`;
  crosshairH.className = 'vue-grab-crosshair vue-grab-crosshair-h';

  const crosshairV = document.createElement('div');
  crosshairV.id = `${CROSSHAIR_ID}-v`;
  crosshairV.className = 'vue-grab-crosshair vue-grab-crosshair-v';

  // Create activation indicator
  const indicator = document.createElement('div');
  indicator.id = 'vue-grab-indicator';
  indicator.textContent = 'Vue Grab Active - Click to copy';

  document.body.appendChild(overlay);
  document.body.appendChild(label);
  document.body.appendChild(crosshairH);
  document.body.appendChild(crosshairV);
  document.body.appendChild(indicator);

  return { overlay, label, crosshairH, crosshairV };
}

/**
 * Initialize the overlay UI
 */
export function initOverlay(theme: ThemeConfig = {}): void {
  if (elements) return;
  
  injectStyles(theme);
  elements = createElements();
}

/**
 * Show the overlay for a specific element
 */
export function showOverlay(
  target: HTMLElement,
  componentTree: VueComponentTree | null,
  theme: ThemeConfig = {}
): void {
  if (!elements) {
    initOverlay(theme);
  }
  if (!elements) return;

  const rect = target.getBoundingClientRect();
  const { overlay, label } = elements;

  // Position overlay
  overlay.style.top = `${rect.top}px`;
  overlay.style.left = `${rect.left}px`;
  overlay.style.width = `${rect.width}px`;
  overlay.style.height = `${rect.height}px`;
  overlay.classList.add('vue-grab-active');

  // Build label content
  if (theme.elementLabel?.enabled !== false && componentTree) {
    const { component, ancestors } = componentTree;
    
    let labelHtml = `<span class="vue-grab-component-name">${component.name}</span>`;
    
    if (component.file) {
      labelHtml += `<div class="vue-grab-file-path">${component.file}</div>`;
    }
    
    if (ancestors.length > 0) {
      const ancestorNames = ancestors
        .slice(0, 3)
        .map(a => formatComponentLocation(a))
        .join(' → ');
      labelHtml += `<div class="vue-grab-ancestors">in ${ancestorNames}</div>`;
    }
    
    label.innerHTML = labelHtml;
    label.classList.add('vue-grab-active');

    // Position label above element, or below if not enough space
    const labelHeight = label.offsetHeight || 60;
    const spaceAbove = rect.top;
    
    if (spaceAbove > labelHeight + 10) {
      label.style.top = `${rect.top - labelHeight - 8}px`;
    } else {
      label.style.top = `${rect.bottom + 8}px`;
    }
    
    label.style.left = `${Math.max(8, rect.left)}px`;
  } else if (!componentTree) {
    // Show basic HTML info if no Vue component found
    const tagName = target.tagName.toLowerCase();
    const classes = target.className ? `.${target.className.split(' ').join('.')}` : '';
    const id = target.id ? `#${target.id}` : '';
    
    label.innerHTML = `<span class="vue-grab-component-name">${tagName}${id}${classes}</span>
      <div class="vue-grab-file-path" style="opacity: 0.6;">No Vue component found</div>`;
    label.classList.add('vue-grab-active');
    
    label.style.top = `${rect.top - 50}px`;
    label.style.left = `${Math.max(8, rect.left)}px`;
  }
}

/**
 * Update crosshair position
 */
export function updateCrosshair(x: number, y: number, enabled: boolean = true): void {
  if (!elements) return;
  
  const { crosshairH, crosshairV } = elements;
  
  if (enabled) {
    crosshairH.style.top = `${y}px`;
    crosshairH.classList.add('vue-grab-active');
    
    crosshairV.style.left = `${x}px`;
    crosshairV.classList.add('vue-grab-active');
  } else {
    crosshairH.classList.remove('vue-grab-active');
    crosshairV.classList.remove('vue-grab-active');
  }
}

/**
 * Hide the overlay
 */
export function hideOverlay(): void {
  if (!elements) return;
  
  elements.overlay.classList.remove('vue-grab-active');
  elements.label.classList.remove('vue-grab-active');
  elements.crosshairH.classList.remove('vue-grab-active');
  elements.crosshairV.classList.remove('vue-grab-active');
}

/**
 * Show/hide activation indicator
 */
export function setIndicatorActive(active: boolean): void {
  const indicator = document.getElementById('vue-grab-indicator');
  if (indicator) {
    if (active) {
      indicator.classList.add('vue-grab-active');
    } else {
      indicator.classList.remove('vue-grab-active');
    }
  }
}

/**
 * Clean up all overlay elements
 */
export function destroyOverlay(): void {
  const ids = [OVERLAY_ID, LABEL_ID, `${CROSSHAIR_ID}-h`, `${CROSSHAIR_ID}-v`, STYLES_ID, 'vue-grab-indicator'];
  
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  
  elements = null;
}
