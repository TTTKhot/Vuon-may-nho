export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.maxParticles = 260;
  }

  clear() {
    this.particles.length = 0;
  }

  emitBurst(x, y, {
    count = 14,
    colors = ['#ff6b9d', '#ffd166', '#ff0844'],
    speedMin = 40,
    speedMax = 190,
    sizeMin = 3,
    sizeMax = 7,
    gravity = 220,
    lifeMin = 0.35,
    lifeMax = 0.85,
    shape = 'circle'
  } = {}) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const life = lifeMin + Math.random() * (lifeMax - lifeMin);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        gravity,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        color: colors[i % colors.length],
        life,
        maxLife: life,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 8,
        shape
      });
    }
  }

  emitHearts(x, y, count = 12) {
    this.emitBurst(x, y, {
      count,
      colors: ['#ff6b9d', '#ff0844', '#ffb3c6'],
      speedMin: 45,
      speedMax: 165,
      sizeMin: 5,
      sizeMax: 10,
      gravity: 110,
      lifeMin: 0.5,
      lifeMax: 1.0,
      shape: 'heart'
    });
  }

  emitSparkles(x, y, count = 12, color = '#ffd166') {
    this.emitBurst(x, y, {
      count,
      colors: [color, '#fffafb', '#ff6b9d'],
      speedMin: 35,
      speedMax: 160,
      sizeMin: 3,
      sizeMax: 7,
      gravity: 80,
      lifeMin: 0.35,
      lifeMax: 0.75,
      shape: 'star'
    });
  }

  emitArmorShards(x, y, count = 10) {
    this.emitBurst(x, y, {
      count,
      colors: ['#141118', '#9b5de5', '#3d1e36'],
      speedMin: 70,
      speedMax: 240,
      sizeMin: 4,
      sizeMax: 9,
      gravity: 380,
      lifeMin: 0.4,
      lifeMax: 0.8,
      shape: 'shard'
    });
  }

  emitBubbles(x, y, count = 10) {
    this.emitBurst(x, y, {
      count,
      colors: ['#ffffff', '#bde0fe', '#ffe6f0'],
      speedMin: 20,
      speedMax: 85,
      sizeMin: 4,
      sizeMax: 9,
      gravity: -75,
      lifeMin: 0.45,
      lifeMax: 0.9,
      shape: 'bubble'
    });
  }

  emitConfetti(x, y, count = 34) {
    this.emitBurst(x, y, {
      count,
      colors: ['#ff6b9d', '#ffd166', '#ff0844', '#9b5de5', '#6ef3d6'],
      speedMin: 90,
      speedMax: 300,
      sizeMin: 5,
      sizeMax: 9,
      gravity: 260,
      lifeMin: 0.8,
      lifeMax: 1.6,
      shape: 'shard'
    });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.rotSpeed * dt;
    }
  }

  render(ctx) {
    for (const p of this.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.shape === 'heart') {
        const s = p.size * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s * 1.6, -s * 0.2, -s * 0.9, -s * 1.5, 0, -s * 0.5);
        ctx.bezierCurveTo(s * 0.9, -s * 1.5, s * 1.6, -s * 0.2, 0, s);
        ctx.fill();
      } else if (p.shape === 'star') {
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.35, -s * 0.35);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.35, s * 0.35);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.35, s * 0.35);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.35, -s * 0.35);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'shard') {
        ctx.fillRect(-p.size * 0.6, -p.size * 0.4, p.size * 1.2, p.size * 0.8);
      } else if (p.shape === 'bubble') {
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
