/**
 * Vue Grab Clipboard Formatter
 * Formats selected element data for AI coding tools
 */

import type { SelectedElement, VueComponentInfo } from './types';
import { formatComponentLocation } from './detector';

/**
 * Truncate HTML to a reasonable length
 */
function truncateHtml(html: string, maxLength: number = 500): string {
  if (html.length <= maxLength) return html;
  
  // Try to truncate at a tag boundary
  const truncated = html.slice(0, maxLength);
  const lastTagEnd = truncated.lastIndexOf('>');
  
  if (lastTagEnd > maxLength * 0.8) {
    return truncated.slice(0, lastTagEnd + 1) + '...';
  }
  
  return truncated + '...';
}

/**
 * Clean up and format HTML for display
 */
function formatHtml(element: HTMLElement, maxLength: number = 500): string {
  // Clone the element to avoid modifying the original
  const clone = element.cloneNode(true) as HTMLElement;
  
  // Remove script and style tags
  clone.querySelectorAll('script, style').forEach(el => el.remove());
  
  // Get the outer HTML
  let html = clone.outerHTML;
  
  // Basic formatting
  html = html
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '>\n<')
    .trim();
  
  return truncateHtml(html, maxLength);
}

/**
 * Format component tree as a string
 */
function formatComponentTree(ancestors: VueComponentInfo[]): string {
  if (ancestors.length === 0) return '';
  
  return ancestors
    .map(info => formatComponentLocation(info))
    .join('\n  in ');
}

/**
 * Format a single selected element for clipboard
 */
function formatElement(element: SelectedElement): string {
  const parts: string[] = [];
  
  // HTML Frame
  parts.push('## HTML');
  parts.push('```html');
  parts.push(element.html);
  parts.push('```');
  parts.push('');
  
  // Component Information
  if (element.componentTree) {
    const { component, ancestors } = element.componentTree;
    
    parts.push('## Component');
    parts.push(`**Name:** ${component.name}`);
    
    if (component.file) {
      parts.push(`**File:** ${component.file}`);
      if (component.line) {
        parts.push(`**Line:** ${component.line}`);
      }
    }
    
    if (component.props && Object.keys(component.props).length > 0) {
      parts.push('**Props:**');
      for (const [key, value] of Object.entries(component.props)) {
        parts.push(`  - ${key}: ${value}`);
      }
    }
    parts.push('');
    
    // Component Tree
    if (ancestors.length > 0) {
      parts.push('## Component Tree');
      parts.push(`${component.name}`);
      parts.push(`  in ${formatComponentTree(ancestors)}`);
      parts.push('');
    }
  }
  
  return parts.join('\n');
}

/**
 * Default clipboard formatter
 * Creates an AI-friendly format similar to react-grab
 */
export function defaultClipboardFormatter(elements: SelectedElement[]): string {
  if (elements.length === 0) return '';
  
  const parts: string[] = [];
  
  // Opening tag with metadata
  parts.push('<selected_element>');
  parts.push('');
  
  // Format each element
  for (const element of elements) {
    parts.push(formatElement(element));
  }
  
  // Closing tag
  parts.push('</selected_element>');
  
  return parts.join('\n');
}

/**
 * Create a SelectedElement from a DOM element
 */
export function createSelectedElement(element: HTMLElement, componentTree: ReturnType<typeof import('./detector').getComponentTree>): SelectedElement {
  return {
    element,
    html: formatHtml(element),
    componentTree,
    textContent: (element.textContent || '').trim().slice(0, 200),
    classes: Array.from(element.classList),
    tagName: element.tagName.toLowerCase(),
  };
}

/**
 * Copy content to clipboard
 */
export async function copyToClipboard(content: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(content);
  } catch (error) {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = content;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

/**
 * Show a brief "Copied!" notification
 */
export function showCopiedNotification(): void {
  const notification = document.createElement('div');
  notification.id = 'vue-grab-copied';
  notification.textContent = 'Copied to clipboard!';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 2147483647;
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, Consolas, monospace;
    font-size: 13px;
    padding: 10px 16px;
    background: hsl(150, 60%, 25%);
    color: hsl(150, 80%, 90%);
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
    animation: vue-grab-notification 2s ease-out forwards;
  `;
  
  // Add animation keyframes if not present
  if (!document.getElementById('vue-grab-notification-styles')) {
    const style = document.createElement('style');
    style.id = 'vue-grab-notification-styles';
    style.textContent = `
      @keyframes vue-grab-notification {
        0% { opacity: 0; transform: translateY(-10px); }
        15% { opacity: 1; transform: translateY(0); }
        85% { opacity: 1; transform: translateY(0); }
        100% { opacity: 0; transform: translateY(-10px); }
      }
    `;
    document.head.appendChild(style);
  }
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 2000);
}
