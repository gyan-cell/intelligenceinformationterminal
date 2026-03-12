export class GlobalOperationsMap {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationFrameId: number | null = null;
  private nodes: { x: number; y: number; alpha: number; flashFrame: number }[] = [];
  private pings: { x: number; y: number; radius: number; maxRadius: number; alpha: number }[] = [];
  private sweepAngle = 0;
  private width = 0;
  private height = 0;
  private resizeObserver: ResizeObserver;

  constructor(private container: HTMLElement) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'global-ops-map';
    this.ctx = this.canvas.getContext('2d', { alpha: true })!;
    
    // Position absolutely behind panels
    this.canvas.style.position = 'fixed';
    this.canvas.style.top = '0';
    this.canvas.style.left = '0';
    this.canvas.style.width = '100vw';
    this.canvas.style.height = '100vh';
    this.canvas.style.zIndex = '0'; // Behind everything
    this.canvas.style.pointerEvents = 'none'; // Click through

    // Insert into DOM
    this.container.insertBefore(this.canvas, this.container.firstChild);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.canvas);
    
    this.resize();
    this.initNodes();
    this.startAnimation();
  }

  private resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * window.devicePixelRatio;
    this.canvas.height = this.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    this.initNodes(); // Re-seed nodes
  }

  private initNodes() {
    this.nodes = [];
    const nodeCount = Math.floor((this.width * this.height) / 10000); // Density
    for (let i = 0; i < nodeCount; i++) {
      this.nodes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        alpha: Math.random() * 0.4 + 0.1,
        flashFrame: 0,
      });
    }
  }

  private startAnimation() {
    let lastPulse = Date.now();
    
    const draw = () => {
      this.ctx.clearRect(0, 0, this.width, this.height);
      
      const cx = this.width / 2;
      const cy = this.height / 2;

      // 1. Draw Radar Sweep
      this.sweepAngle += 0.015;
      if (this.sweepAngle > Math.PI * 2) this.sweepAngle = 0;

      // Draw nodes
      for (const node of this.nodes) {
        // Calculate angle to center
        const dx = node.x - cx;
        const dy = node.y - cy;
        let angleToNode = Math.atan2(dy, dx);
        if (angleToNode < 0) angleToNode += Math.PI * 2;

        let diff = this.sweepAngle - angleToNode;
        if (diff < 0) diff += Math.PI * 2;

        // Flash if caught by sweep line
        if (diff < 0.1) {
          node.flashFrame = 20;
        }

        const isFlashing = node.flashFrame > 0;
        if (isFlashing) node.flashFrame--;

        this.ctx.beginPath();
        this.ctx.arc(node.x, node.y, isFlashing ? 1.5 : 1, 0, Math.PI * 2);
        const nodeAlpha = isFlashing ? 0.9 : node.alpha;
        
        // Rose Pine "Pine" color mix for nodes
        this.ctx.fillStyle = `rgba(49, 116, 143, ${nodeAlpha})`; 
        if (isFlashing) {
          this.ctx.fillStyle = `rgba(156, 207, 216, ${nodeAlpha})`; // "Foam" for ping
        }
        this.ctx.fill();
      }

      // Draw Sweep Line and Gradient
      const grad = this.ctx.createConicGradient(this.sweepAngle - Math.PI/4, cx, cy);
      // Rose pine accent (Low opacity Iris/Pine)
      grad.addColorStop(0, 'rgba(49, 116, 143, 0)');
      grad.addColorStop(0.25, 'rgba(49, 116, 143, 0.15)');
      grad.addColorStop(0.25, 'rgba(156, 207, 216, 0.4)'); // Leading edge
      grad.addColorStop(0.26, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      this.ctx.fillStyle = grad;
      this.ctx.fillRect(0, 0, this.width, this.height);

      // Randomly inject pings (threat detections)
      const now = Date.now();
      if (now - lastPulse > 2000 && Math.random() > 0.97) {
         this.pings.push({
           x: Math.random() * this.width,
           y: Math.random() * this.height,
           radius: 0,
           maxRadius: 30 + Math.random() * 50,
           alpha: 1.0
         });
         lastPulse = now;
      }

      // Draw Pings (Love/Red threat indicator)
      for (let i = this.pings.length - 1; i >= 0; i--) {
        const ping = this.pings[i];
        if (!ping) continue;
        
        ping.radius += 1.5;
        ping.alpha -= 0.02;

        if (ping.alpha <= 0 || ping.radius > ping.maxRadius) {
          this.pings.splice(i, 1);
          continue;
        }

        this.ctx.beginPath();
        this.ctx.arc(ping.x, ping.y, ping.radius, 0, Math.PI * 2);
        this.ctx.strokeStyle = `rgba(235, 111, 146, ${ping.alpha})`; // Rose pine "Love"
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();
      }

      this.animationFrameId = requestAnimationFrame(draw);
    };

    draw();
  }

  destroy() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.resizeObserver.disconnect();
    this.canvas.remove();
  }
}
