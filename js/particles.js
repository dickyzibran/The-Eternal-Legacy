class Particle {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.reset(options);
  }

  reset(options = {}) {
    this.x = options.x ?? Math.random() * this.canvas.width;
    this.y = options.y ?? Math.random() * this.canvas.height;
    this.size = options.size ?? Math.random() * 2.5 + 0.5;
    this.speedX = options.speedX ?? (Math.random() - 0.5) * 0.5;
    this.speedY = options.speedY ?? (Math.random() - 0.5) * 0.3 - 0.2;
    this.opacity = options.opacity ?? Math.random() * 0.6 + 0.1;
    this.fadeSpeed = options.fadeSpeed ?? Math.random() * 0.003 + 0.001;
    this.fadeDirection = 1;
    this.life = options.life ?? Infinity;
    this.maxLife = this.life;
    this.color = options.color ?? { r: 212, g: 175, b: 55 };
    this.glow = options.glow ?? (Math.random() > 0.7);
    this.wobble = Math.random() * Math.PI * 2;
    this.wobbleSpeed = Math.random() * 0.02 + 0.01;
    this.wobbleRadius = Math.random() * 0.5 + 0.2;
  }

  update(scrollProgress = 0) {
    this.wobble += this.wobbleSpeed;
    this.x += this.speedX + Math.sin(this.wobble) * this.wobbleRadius;
    this.y += this.speedY;
    this.opacity += this.fadeSpeed * this.fadeDirection;
    if (this.opacity >= 0.7) this.fadeDirection = -1;
    if (this.opacity <= 0.05) this.fadeDirection = 1;
    if (this.life !== Infinity) {
      this.life--;
      if (this.life <= this.maxLife * 0.3) {
        this.opacity *= 0.95;
      }
    }
    if (this.x < -10) this.x = this.canvas.width + 10;
    if (this.x > this.canvas.width + 10) this.x = -10;
    if (this.y < -10) this.y = this.canvas.height + 10;
    if (this.y > this.canvas.height + 10) this.y = -10;

    return this.life > 0 && this.opacity > 0;
  }

  draw() {
    const { ctx } = this;
    const { r, g, b } = this.color;
    const alpha = Math.max(0, Math.min(1, this.opacity));

    ctx.save();

    if (this.glow && this.size > 1) {
      ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${alpha * 0.5})`;
      ctx.shadowBlur = this.size * 4;
    }

    ctx.globalAlpha = alpha;
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}


class ParticleSystem {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.animationId = null;
    this.isRunning = false;
    this.scrollProgress = 0;
    this.config = {
      maxParticles: options.maxParticles ?? 80,
      spawnRate: options.spawnRate ?? 2,
      color: options.color ?? { r: 212, g: 175, b: 55 },
      backgroundColor: options.backgroundColor ?? null,
      connectDistance: options.connectDistance ?? 0,
      responsive: options.responsive ?? true,
      ...options
    };
    if (window.innerWidth < 768) {
      this.config.maxParticles = Math.floor(this.config.maxParticles * 0.4);
    }

    this.handleResize = this._handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
    this._handleResize();
  }

  _handleResize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement?.getBoundingClientRect() 
      || { width: window.innerWidth, height: window.innerHeight };
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  start() {
    if (this.isRunning || !this.canvas) return;
    this.isRunning = true;
    const initialCount = Math.floor(this.config.maxParticles * 0.6);
    for (let i = 0; i < initialCount; i++) {
      this.particles.push(new Particle(this.canvas, {
        color: this.config.color
      }));
    }

    this._animate();
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  setScrollProgress(progress) {
    this.scrollProgress = Math.max(0, Math.min(1, progress));
  }
  burst(x, y, count = 20, options = {}) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = Math.random() * 3 + 1;
      this.particles.push(new Particle(this.canvas, {
        x,
        y,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed,
        size: Math.random() * 3 + 0.5,
        life: Math.random() * 60 + 30,
        opacity: Math.random() * 0.8 + 0.2,
        color: options.color ?? this.config.color,
        glow: true,
        ...options
      }));
    }
  }

  _animate() {
    if (!this.isRunning) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.particles.length < this.config.maxParticles) {
      for (let i = 0; i < this.config.spawnRate; i++) {
        if (this.particles.length >= this.config.maxParticles) break;
        this.particles.push(new Particle(this.canvas, {
          color: this.config.color,
          y: this.canvas.height + 10
        }));
      }
    }
    this.particles = this.particles.filter(p => {
      const alive = p.update(this.scrollProgress);
      if (alive) p.draw();
      return alive;
    });
    if (this.config.connectDistance > 0) {
      this._drawConnections();
    }

    this.animationId = requestAnimationFrame(() => this._animate());
  }

  _drawConnections() {
    const dist = this.config.connectDistance;
    const { ctx } = this;
    const { r, g, b } = this.config.color;

    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);

        if (d < dist) {
          const alpha = (1 - d / dist) * 0.15;
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(this.particles[i].x, this.particles[i].y);
          ctx.lineTo(this.particles[j].x, this.particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  destroy() {
    this.stop();
    this.particles = [];
    window.removeEventListener('resize', this.handleResize);
  }
}
window.ParticleSystem = ParticleSystem;
