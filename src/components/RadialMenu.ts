export class RadialMenu {
  private currentOverlay: HTMLElement | null = null;
  private actions = [
    { label: 'TRACE S-NET', color: 'var(--accent)' },
    { label: 'ISOLATE NODE', color: 'var(--threat-high)' },
    { label: 'ANALYZE SENT', color: 'var(--threat-info)' },
    { label: 'DEPLOY C-M', color: 'var(--threat-critical)' }
  ];

  constructor(private container: HTMLElement) {
    // Bind context menu to any .panel element
    this.container.addEventListener('contextmenu', this.handleContextMenu.bind(this));
  }

  private handleContextMenu(e: MouseEvent) {
    const target = e.target as HTMLElement;
    const panel = target.closest('.panel');
    if (!panel) return;

    // It's inside a panel, hijack the right click!
    e.preventDefault();
    this.showMenu(e.clientX, e.clientY);
  }

  private showMenu(x: number, y: number) {
    this.closeMenu(); // Close existing

    const overlay = document.createElement('div');
    overlay.className = 'radial-menu-overlay';
    
    // Close on click outside
    overlay.addEventListener('click', () => this.closeMenu());
    // Close on scroll
    window.addEventListener('scroll', () => this.closeMenu(), { once: true });

    // Center pivot point
    const pivot = document.createElement('div');
    pivot.style.position = 'absolute';
    pivot.style.left = `${x}px`;
    pivot.style.top = `${y}px`;

    // Center graphic
    const center = document.createElement('div');
    center.className = 'radial-menu-center';
    center.innerHTML = `★`;
    pivot.appendChild(center);

    // Create 4 radial items
    const radius = 90; // pixels away from center
    const startAngle = -Math.PI / 2; // Top
    
    this.actions.forEach((action, i) => {
      const angle = startAngle + (i * Math.PI) / 2; // 0, 90, 180, 270 degrees
      
      const itemX = Math.cos(angle) * radius;
      const itemY = Math.sin(angle) * radius;

      const btn = document.createElement('div');
      btn.className = 'radial-menu-item';
      btn.textContent = action.label;
      
      // We start them at 0,0 for animation, and translate them out
      btn.style.left = `0px`;
      btn.style.top = `0px`;
      // Use css variables to allow transition to destination
      btn.style.transform = `translate(${itemX}px, ${itemY}px) scale(0)`;
      
      if (action.color) {
         // Specific hover borders
         btn.style.borderLeft = `3px solid ${action.color}`;
      }

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.executeAction(action.label);
      });

      pivot.appendChild(btn);

      // Trigger animation on next frame
      requestAnimationFrame(() => {
        btn.classList.add('active');
        btn.style.transform = `translate(${itemX}px, ${itemY}px) scale(1)`;
      });
    });

    overlay.appendChild(pivot);
    document.body.appendChild(overlay);
    this.currentOverlay = overlay;
  }

  private executeAction(action: string) {
    // Visual feedback before closing
    const center = this.currentOverlay?.querySelector('.radial-menu-center') as HTMLElement;
    if (center) {
      center.style.background = 'var(--status-live)';
      center.style.boxShadow = '0 0 30px var(--status-live)';
    }

    setTimeout(() => {
      this.closeMenu();
      // Optional: Could integrate with notification system
      console.log(`[SYS_EXEC] Executing: ${action}`);
    }, 300);
  }

  private closeMenu() {
    if (this.currentOverlay) {
      this.currentOverlay.remove();
      this.currentOverlay = null;
    }
  }

  destroy() {
    this.closeMenu();
    // In a full cleanup, we'd remove the global contextmenu listener, 
    // but since it's on container and bounded, it's tied to DOM lifetime mostly.
  }
}
