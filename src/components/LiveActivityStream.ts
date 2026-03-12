

export class LiveActivityStream {
  private container: HTMLElement;
  private logBox: HTMLElement;
  private ws: WebSocket | null = null;
  private flashOverlay: HTMLElement;
  private logs: { ts: string; severity: string; action: string; target: string; color: string; id: string }[] = [];
  
  private readonly STORAGE_KEY = 'information_terminal_logs';
  private readonly MAX_LOGS = 1000; // Store up to 1000 historical logs



  constructor(private parentElement: HTMLElement) {
    this.container = document.createElement('div');
    this.container.className = 'live-activity-stream';
    
    // Style as a fixed bottom bar
    Object.assign(this.container.style, {
      position: 'fixed',
      bottom: '0',
      left: '0',
      width: '100vw',
      height: '160px',
      background: 'rgba(11, 15, 25, 0.96)', // Rose pine dark background
      borderTop: '1px solid rgba(49, 116, 143, 0.5)', // Pine border
      zIndex: '1000',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'monospace',
      fontSize: '11px',
      color: 'var(--text-dim)',
      boxShadow: '0 -4px 20px rgba(0,0,0,0.7)',
      backdropFilter: 'blur(12px)'
    });

    const header = document.createElement('div');
    Object.assign(header.style, {
      padding: '4px 10px',
      background: 'rgba(38, 35, 58, 0.8)', // Surface
      borderBottom: '1px solid rgba(49, 116, 143, 0.3)',
      color: 'var(--text)',
      display: 'flex',
      justifyContent: 'space-between',
      textTransform: 'uppercase',
      fontSize: '10px',
      letterSpacing: '1px',
      flexShrink: '0'
    });
    
    // Clear logs button
    const clearBtn = document.createElement('button');
    clearBtn.textContent = '[ FLUSH LOGS ]';
    Object.assign(clearBtn.style, {
      background: 'transparent',
      border: 'none',
      color: 'var(--threat-high)',
      cursor: 'pointer',
      fontFamily: 'inherit',
      fontSize: 'inherit'
    });
    clearBtn.onclick = () => this.flushLogs();

    const titleSection = document.createElement('div');
    titleSection.innerHTML = `<span style="color:var(--status-live); margin-right: 6px;">●</span> REAL-TIME PERSISTENT INTELLIGENCE STREAM`;

    header.appendChild(titleSection);
    header.appendChild(clearBtn);
    
    this.logBox = document.createElement('div');
    this.logBox.className = 'custom-scrollbar'; // ensure it gets decent scrolling
    Object.assign(this.logBox.style, {
      flex: '1',
      padding: '8px 10px',
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '2px'
    });

    this.flashOverlay = document.createElement('div');
    Object.assign(this.flashOverlay.style, {
      position: 'absolute',
      inset: '0',
      background: 'rgba(235, 111, 146, 0.2)', // Love / Red
      pointerEvents: 'none',
      opacity: '0',
      transition: 'opacity 0.1s ease-out'
    });

    this.container.appendChild(header);
    this.container.appendChild(this.logBox);
    this.container.appendChild(this.flashOverlay);
    this.parentElement.appendChild(this.container);

    this.loadHistory();
    this.startStreaming();
  }

  private loadHistory() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        this.logs = JSON.parse(stored);
      }
      // Initial render of all logs
      if (this.logs.length === 0) {
        this.addLog('SYS_OP', 'Initializing Information Intelligence Terminal OS (IIT-OS) via bootloader', 'SYSTEM-0', 'var(--text-dim)');
        this.addLog('INFO', 'Restoring historical intelligence ledger from persistent storage. Access granted.', 'DB-CACHE', 'var(--text)');
      } else {
        this.addLog('SYS_OP', `Restored ${this.logs.length} historical threat operations to the terminal...`, 'IIT-OS', 'var(--threat-info)');
      }
      this.renderAll();
    } catch {
      this.logs = [];
    }
  }

  private saveHistory() {
    try {
      if (this.logs.length > this.MAX_LOGS) {
        this.logs = this.logs.slice(-this.MAX_LOGS);
      }
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.logs));
    } catch (e) {
      // LocalStorage full?
    }
  }

  private flushLogs() {
    this.logs = [];
    this.logBox.innerHTML = '';
    this.addLog('WARN', 'Analyst initiated FLUSH_LOGS command. Historical records wiped.', 'AUTHORITY-1', 'var(--threat-high)');
  }

  private renderAll() {
    this.logBox.innerHTML = ''; // clear
    // Render last 150 items to DOM for performance, keep the rest in state/LS
    const visibleLogs = this.logs.slice(-150);
    visibleLogs.forEach(entry => {
      this.logBox.appendChild(this.createLogLine(entry));
    });
    this.scrollToBottom();
  }

  private scrollToBottom() {
    requestAnimationFrame(() => {
      this.logBox.scrollTop = this.logBox.scrollHeight;
    });
  }

  // Allow external sources to push directly into our persistent terminal stream
  public addLog(severity: string, action: string, target: string, color: string) {
    const ts = new Date().toISOString().substring(11, 23); // HH:MM:SS.mmm
    const id = this.generateRandomHash();
    
    const entry = { ts, severity, action, target, color, id };
    this.logs.push(entry);
    this.saveHistory();

    const line = this.createLogLine(entry);
    this.logBox.appendChild(line);

    // Prune DOM slightly if too big (keep 150 dom nodes max to avoid slow scroll)
    if (this.logBox.children.length > 150) {
      this.logBox.firstChild?.remove();
    }

    // Auto-scroll logic: only scroll to bottom if we are already near it
    const isAtBottom = this.logBox.scrollHeight - this.logBox.scrollTop <= this.logBox.clientHeight + 40;
    if (isAtBottom) {
      this.scrollToBottom();
    }
  }

  private createLogLine(entry: any): HTMLElement {
    const line = document.createElement('div');
    line.style.whiteSpace = 'nowrap';
    line.style.overflow = 'hidden';
    line.style.textOverflow = 'ellipsis';
    line.style.opacity = '0.85';
    
    line.innerHTML = `<span style="color:var(--text-dim)">[${entry.ts}]</span> <span style="color:${entry.color}">[${entry.severity}]</span> ${entry.action} <span style="color:var(--text); font-weight:bold;">${entry.target}</span> :: TRACE_ID: ${entry.id}`;
    return line;
  }

  private startStreaming() {
    this.ws = new WebSocket('ws://localhost:8080');

    this.ws.onopen = () => {
      this.addLog('SYS_OP', 'Persistent WebSocket connection established with backend API', 'IIT-OS', 'var(--status-live)');
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'LOG' && msg.data) {
          const { severity, action, target, color } = msg.data;
          this.addLog(severity, action, target, color);
          if (severity === 'CRITICAL') {
            this.triggerFlash();
          }
        }
      } catch (e) {
        console.error('Failed to parse WS log', e);
      }
    };

    this.ws.onclose = () => {
      this.addLog('CRITICAL', 'WebSocket Log Firehose connection lost. Attempting reconnect...', 'BACKEND', '#eb6f92');
      setTimeout(() => this.startStreaming(), 5000);
    };

    this.ws.onerror = (err) => {
      console.error('WebSocket Error:', err);
    };
  }

  private generateRandomHash() {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }

  private triggerFlash() {
    this.flashOverlay.style.opacity = '1';
    this.container.style.borderTopColor = '#eb6f92';
    setTimeout(() => {
      this.flashOverlay.style.opacity = '0';
      this.container.style.borderTopColor = 'rgba(49, 116, 143, 0.5)';
    }, 150);
  }

  destroy() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.container.remove();
  }
}
