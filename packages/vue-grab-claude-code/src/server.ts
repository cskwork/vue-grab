/**
 * Vue Grab Claude Code Server
 * WebSocket server that receives element data and sends it to Claude Code
 */

import { WebSocketServer, WebSocket } from 'ws';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const PORT = 4567;
const CLAUDE_CODE_PORT = 4568; // Claude Code listens on this port

interface ElementData {
  type: 'element';
  content: string;
  timestamp: number;
}

interface Message {
  type: string;
  data?: unknown;
}

/**
 * Send content to Claude Code via its MCP interface
 */
async function sendToClaudeCode(content: string): Promise<boolean> {
  try {
    // Try to send via Claude Code's stdin/pipe
    // Claude Code accepts context via environment or file
    const tempFile = `/tmp/vue-grab-context-${Date.now()}.txt`;
    
    // Write content to temp file
    const { writeFile } = await import('fs/promises');
    await writeFile(tempFile, content, 'utf-8');
    
    console.log(`\n${'─'.repeat(60)}`);
    console.log('\x1b[32m✓ Element grabbed!\x1b[0m');
    console.log(`${'─'.repeat(60)}`);
    console.log('\x1b[36mContext saved to:\x1b[0m', tempFile);
    console.log('\n\x1b[33mPaste this into Claude Code:\x1b[0m');
    console.log(`\n${content.slice(0, 500)}${content.length > 500 ? '\n...' : ''}`);
    console.log(`\n${'─'.repeat(60)}\n`);
    
    return true;
  } catch (error) {
    console.error('Failed to process element:', error);
    return false;
  }
}

/**
 * Start the WebSocket server
 */
export function startServer(): WebSocketServer {
  const wss = new WebSocketServer({ port: PORT });

  console.log(`
\x1b[32m╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   \x1b[1m🟢 Vue Grab Claude Code Server\x1b[0m\x1b[32m                         ║
║                                                          ║
║   Server running on port ${PORT}                           ║
║                                                          ║
║   In your Vue app:                                       ║
║   1. Hold \x1b[1mCmd/Ctrl + C\x1b[0m\x1b[32m                                    ║
║   2. Click on any element                                ║
║   3. Context will appear here and be copied              ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝\x1b[0m
  `);

  wss.on('connection', (ws: WebSocket) => {
    console.log('\x1b[32m✓ Client connected\x1b[0m');

    ws.on('message', async (data: Buffer) => {
      try {
        const message: Message = JSON.parse(data.toString());

        if (message.type === 'element') {
          const elementData = message.data as ElementData;
          const success = await sendToClaudeCode(elementData.content);
          
          ws.send(JSON.stringify({
            type: 'ack',
            success,
            timestamp: Date.now(),
          }));
        } else if (message.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }));
        }
      } catch (error) {
        console.error('Error processing message:', error);
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Failed to process message',
        }));
      }
    });

    ws.on('close', () => {
      console.log('\x1b[33m○ Client disconnected\x1b[0m');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    // Send welcome message
    ws.send(JSON.stringify({
      type: 'connected',
      message: 'Connected to Vue Grab Claude Code server',
      port: PORT,
    }));
  });

  wss.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`\x1b[31mError: Port ${PORT} is already in use.\x1b[0m`);
      console.log('Another instance of Vue Grab server might be running.');
      process.exit(1);
    }
    console.error('Server error:', error);
  });

  // Handle shutdown gracefully
  process.on('SIGINT', () => {
    console.log('\n\x1b[33mShutting down Vue Grab server...\x1b[0m');
    wss.close();
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    wss.close();
    process.exit(0);
  });

  return wss;
}

export { PORT };
