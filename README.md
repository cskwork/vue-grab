# Vue Grab

> Grab any element in your Vue app and give it to Claude Code, Cursor, or other AI coding tools.

This is a Vue 3 port of [react-grab](https://react-grab.com). It allows you to select an element and copy its context (HTML, Vue component, and file source), making AI coding tools **66% faster** by providing exact component locations.

## Packages

| Package | Description |
|---------|-------------|
| [vue-grab](./packages/vue-grab) | Core library for Vue 3 |
| [@vue-grab/claude-code](./packages/vue-grab-claude-code) | Claude Code integration |

## Quick Start

```bash
# Install the core library
npm install vue-grab

# In your main.ts or index.html
if (import.meta.env.DEV) {
  import('vue-grab');
}
```

Then:
1. Hold **Cmd/Ctrl + C**
2. Click on any element
3. Paste into your AI coding tool

## Claude Code Integration

```bash
# Terminal 1: Start the server
npx @vue-grab/claude-code

# Your Vue app will automatically send grabbed elements to the terminal
```

## Development

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Development mode
pnpm dev
```

## License

MIT
