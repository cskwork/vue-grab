# Vue Grab

[![npm version](https://img.shields.io/npm/v/vue-grab.svg?style=flat&colorA=000000&colorB=42b883)](https://npmjs.com/package/vue-grab)
[![bundle size](https://img.shields.io/bundlephobia/minzip/vue-grab?label=gzip&style=flat&colorA=000000&colorB=42b883)](https://bundlephobia.com/package/vue-grab)

**Grab any element in your Vue app and give it to Claude Code, Cursor, or other AI coding tools.**

Vue Grab allows you to select an element and copy its context (HTML, Vue component, and file source). It makes tools like Claude Code, Cursor, and Copilot run up to **66% faster** by providing exact component locations instead of making the AI search your codebase.

> Inspired by [react-grab](https://react-grab.com) - this is the Vue 3 equivalent.

![Vue Grab Demo](https://via.placeholder.com/800x400?text=Vue+Grab+Demo)

## Quick Start

### Install via CLI (Recommended)

```bash
npx @vue-grab/cli@latest
```

### Manual Installation

```bash
npm install vue-grab
```

#### Vite

Add this to your `index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <script type="module">
      if (import.meta.env.DEV) {
        import('vue-grab');
      }
    </script>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

Or in your `main.ts`:

```typescript
if (import.meta.env.DEV) {
  import('vue-grab');
}
```

#### Nuxt 3

Create a plugin at `plugins/vue-grab.client.ts`:

```typescript
export default defineNuxtPlugin(() => {
  if (process.dev) {
    import('vue-grab');
  }
});
```

## Usage

1. **Hold `Cmd/Ctrl + C`** to activate grab mode
2. **Hover** over any element to see its Vue component info
3. **Click** to copy the element context to your clipboard
4. **Paste** into Claude Code, Cursor, or any AI coding tool

The copied content includes:
- HTML structure of the element
- Vue component name
- File path and location
- Component tree (parent components)
- Props passed to the component

## Claude Code Integration

For seamless integration with Claude Code:

### 1. Start the Server

```bash
npx @vue-grab/claude-code
```

### 2. Add Client Script

In your `index.html`:

```html
<script src="//unpkg.com/vue-grab/dist/index.global.js"></script>
<script src="//unpkg.com/@vue-grab/claude-code/dist/client.global.js"></script>
```

Or in your build setup:

```typescript
// main.ts
if (import.meta.env.DEV) {
  import('vue-grab');
  import('@vue-grab/claude-code/client');
}
```

Now when you grab an element, it's automatically sent to your terminal where Claude Code can see it.

## API

For programmatic control:

```typescript
import { init } from 'vue-grab/core';

const api = init({
  theme: {
    enabled: true,
    hue: 150, // Vue green
    crosshair: { enabled: true },
    elementLabel: { enabled: true },
  },
  
  onElementSelect: (element) => {
    console.log('Selected:', element);
  },
  
  onCopySuccess: (elements, content) => {
    console.log('Copied:', content);
  },
  
  formatClipboard: (elements) => {
    // Custom clipboard format
    return JSON.stringify(elements, null, 2);
  },
});

// Control methods
api.activate();
api.deactivate();
api.toggle();
api.copyElement(document.querySelector('.my-element'));
api.destroy();
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `theme.enabled` | `boolean` | `true` | Show/hide UI elements |
| `theme.hue` | `number` | `150` | Color hue (0-360) |
| `theme.crosshair.enabled` | `boolean` | `true` | Show crosshair on hover |
| `theme.elementLabel.enabled` | `boolean` | `true` | Show component label |
| `activationKey` | `'c' \| 'g' \| 'x'` | `'c'` | Key to hold for activation |
| `onElementSelect` | `function` | - | Callback when element selected |
| `onCopySuccess` | `function` | - | Callback when copied |
| `onCopyError` | `function` | - | Callback on copy error |
| `formatClipboard` | `function` | - | Custom clipboard formatter |

## How It Works

Vue Grab uses Vue 3's internal component instance references (`__vueParentComponent`) to:

1. Find the Vue component that rendered a DOM element
2. Walk up the component tree to get the full hierarchy
3. Extract file paths from Vue's `__file` property (available in dev mode)
4. Format everything in an AI-friendly structure

**Important:** Vue Grab only works in development mode where Vue includes debug information. It should never be included in production builds.

## Clipboard Format

When you copy an element, Vue Grab creates this format:

```
<selected_element>

## HTML
```html
<button class="btn btn-primary">Click me</button>
```

## Component
**Name:** MyButton
**File:** src/components/MyButton.vue

## Component Tree
MyButton
  in App (at src/App.vue)

</selected_element>
```

This format is designed to be easily parsed by AI coding tools.

## Troubleshooting

### "No Vue component found"

- Make sure you're running in development mode
- Check that Vue is properly initialized before Vue Grab
- Some elements may be outside Vue's component tree

### Component file paths not showing

- Ensure your build tool includes source maps
- Check that Vue's `__file` property is preserved in dev builds

### Server connection issues

- Make sure the Claude Code server is running on port 4567
- Check for firewall or port blocking issues

## Contributing

Contributions are welcome! Please open an issue or PR.

## License

MIT

---

Built with inspiration from [react-grab](https://react-grab.com) by [Aiden Bai](https://github.com/aidenybai).
