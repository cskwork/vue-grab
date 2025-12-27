/**
 * Vue Grab Claude Code Client
 * Connects to the Vue Grab server and sends element data
 */

const SERVER_PORT = 4567;
const RECONNECT_DELAY = 3000;
const MAX_RECONNECT_ATTEMPTS = 5;

interface ElementData {
  type: 'element';
  content: string;
  timestamp: number;
}

class VueGrabClaudeCodeClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private isConnected = false;
  private messageQueue: ElementData[] = [];

  constructor() {
    this.connect();
    this.interceptCopy();
  }

  private connect(): void {
    try {
      this.ws = new WebSocket(`ws://localhost:${SERVER_PORT}`);

      this.ws.onopen = () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        console.log('[vue-grab] Connected to Claude Code server');
        
        // Send any queued messages
        while (this.messageQueue.length > 0) {
          const message = this.messageQueue.shift();
          if (message) this.send(message);
        }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        console.log('[vue-grab] Disconnected from Claude Code server');
        this.scheduleReconnect();
      };

      this.ws.onerror = (error) => {
        // Silently handle connection errors - server might not be running
        if (this.reconnectAttempts === 0) {
          console.log('[vue-grab] Claude Code server not available. Run: npx @vue-grab/claude-code');
        }
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'ack' && message.success) {
            // Server acknowledged receipt
          }
        } catch {
          // Ignore parse errors
        }
      };
    } catch (error) {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      return;
    }

    this.reconnectAttempts++;
    setTimeout(() => this.connect(), RECONNECT_DELAY);
  }

  private send(data: ElementData): void {
    if (this.ws && this.isConnected) {
      this.ws.send(JSON.stringify({
        type: 'element',
        data,
      }));
    } else {
      // Queue for later
      this.messageQueue.push(data);
    }
  }

  /**
   * Intercept the Vue Grab copy event and send to server
   */
  private interceptCopy(): void {
    // Listen for Vue Grab copy events
    const originalCopyToClipboard = (window as any).VueGrab?.copyElement;
    
    // Also intercept the clipboard write
    const originalWriteText = navigator.clipboard.writeText.bind(navigator.clipboard);
    
    navigator.clipboard.writeText = async (text: string) => {
      // Check if this looks like Vue Grab content
      if (text.includes('<selected_element>')) {
        this.send({
          type: 'element',
          content: text,
          timestamp: Date.now(),
        });
      }
      
      // Still copy to clipboard
      return originalWriteText(text);
    };
  }

  public sendElement(content: string): void {
    this.send({
      type: 'element',
      content,
      timestamp: Date.now(),
    });
  }
}

// Auto-initialize
let client: VueGrabClaudeCodeClient | null = null;

if (typeof window !== 'undefined') {
  // Wait for Vue Grab to be ready
  const initClient = () => {
    if (!client) {
      client = new VueGrabClaudeCodeClient();
      (window as any).__VUE_GRAB_CLAUDE_CODE_CLIENT__ = client;
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initClient);
  } else {
    // Small delay to ensure Vue Grab is initialized first
    setTimeout(initClient, 100);
  }
}

export { VueGrabClaudeCodeClient };
