// 20. Laser Ninja Blade (Fruit Slicer)
class FruitSlicerGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;

    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 600;
    this.canvas.height = 440;
    this.container.appendChild(this.canvas);

    this.score = 0;
    this.lives = 3;
    this.bladeTrail = []; // Array of {x, y, time}
    this.isMouseDown = false;
    this.targets = [];
    this.slicedHalves = [];
    this.particles = [];
    this.floatingTexts = [];
    this.spawnTimer = 0;
    this.gameLoop = null;

    this.TARGET_TYPES = {
      APPLE: { name: 'Cyber Apple', color: '#ff1744', pts: 10, radius: 24 },
      ORANGE: { name: 'Neon Orange', color: '#ff9100', pts: 15, radius: 26 },
      MELON: { name: 'Cyber Melon', color: '#00e676', pts: 20, radius: 32 },
      STAR: { name: 'Quantum Star', color: '#ffd700', pts: 40, radius: 20 },
      BOMB: { name: 'Firewall Bomb', color: '#222', pts: -50, radius: 25, isBomb: true }
    };

    this.bindEvents();
  }

  bindEvents() {
    const addPoint = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const x = (e.clientX || (e.touches && e.touches[0].clientX)) * scaleX - rect.left * scaleX;
      const y = (e.clientY || (e.touches && e.touches[0].clientY)) * scaleY - rect.top * scaleY;

      this.bladeTrail.push({ x, y, time: performance.now() });
      this.checkSlices();
    };

    this.onMouseDown = (e) => {
      this.isMouseDown = true;
      this.bladeTrail = [];
      addPoint(e);
    };

    this.onMouseMove = (e) => {
      if (this.isMouseDown || e.type === 'touchmove') {
        addPoint(e);
      }
    };

    this.onMouseUp = () => {
      this.isMouseDown = false;
    };

    this.canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);

    this.canvas.addEventListener('touchstart', (e) => { e.preventDefault(); this.onMouseDown(e); });
    window.addEventListener('touchmove', this.onMouseMove);
    window.addEventListener('touchend', this.onMouseUp);
  }

  start() {
    this.score = 0;
    this.lives = 3;
    this.targets = [];
    this.slicedHalves = [];
    this.particles = [];
    this.bladeTrail = [];
    this.floatingTexts = [];
    this.spawnTimer = 0;
    this.onScore(this.score);

    let lastTime = performance.now();
    const update = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      this.tick(dt);
      this.render();

      if (this.gameLoop) {
        this.gameLoop = requestAnimationFrame(update);
      }
    };
    this.gameLoop = requestAnimationFrame(update);
  }

  spawnTargetGroup() {
    const count = Math.floor(Math.random() * 3) + 1;
    const types = Object.keys(this.TARGET_TYPES);

    for (let i = 0; i < count; i++) {
      const typeKey = types[Math.floor(Math.random() * types.length)];
      const type = this.TARGET_TYPES[typeKey];

      const x = Math.random() * (this.canvas.width - 160) + 80;
      const vx = (Math.random() - 0.5) * 4;
      const vy = -(Math.random() * 4 + 11);

      this.targets.push({
        x, y: this.canvas.height + 30,
        vx, vy,
        gravity: 0.28,
        radius: type.radius,
        typeKey,
        type,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.1
      });
    }
  }

  checkSlices() {
    if (this.bladeTrail.length < 2) return;
    const p1 = this.bladeTrail[this.bladeTrail.length - 2];
    const p2 = this.bladeTrail[this.bladeTrail.length - 1];

    let slicedInSwipe = 0;

    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      if (this.lineIntersectsCircle(p1, p2, t, t.radius)) {
        this.sliceTarget(t, i);
        slicedInSwipe++;
      }
    }

    if (slicedInSwipe >= 3) {
      this.score += 30;
      this.onScore(this.score);
      this.addFloatingText(`TRIPLE SLICE +30!`, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2 - 20, '#ffff00');
      window.soundEngine.play('powerup');
    }
  }

  lineIntersectsCircle(p1, p2, c, r) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    if (len === 0) return false;

    const u = ((c.x - p1.x) * dx + (c.y - p1.y) * dy) / (len * len);
    const clampedU = Math.max(0, Math.min(1, u));

    const nearestX = p1.x + clampedU * dx;
    const nearestY = p1.y + clampedU * dy;

    const dist = Math.hypot(c.x - nearestX, c.y - nearestY);
    return dist <= r;
  }

  sliceTarget(target, index) {
    this.targets.splice(index, 1);

    if (target.type.isBomb) {
      window.soundEngine.play('hit');
      this.createParticles(target.x, target.y, '#ff3366', 30);
      this.lives--;
      this.addFloatingText('BOOM! -1 LIFE', target.x, target.y - 30, '#ff3366');
      if (this.lives <= 0) {
        this.gameOver();
      }
      return;
    }

    // Normal fruit slice
    this.score += target.type.pts;
    this.onScore(this.score);
    window.soundEngine.play('laser');

    this.addFloatingText(`+${target.type.pts}`, target.x, target.y - 20, target.type.color);
    this.createParticles(target.x, target.y, target.type.color, 20);

    // Create 2 half fragments
    this.slicedHalves.push({
      x: target.x - 6, y: target.y,
      vx: target.vx - 3, vy: target.vy - 1,
      radius: target.radius * 0.8,
      color: target.type.color,
      rotation: target.rotation,
      rotSpeed: -0.15,
      life: 1.0
    });
    this.slicedHalves.push({
      x: target.x + 6, y: target.y,
      vx: target.vx + 3, vy: target.vy - 1,
      radius: target.radius * 0.8,
      color: target.type.color,
      rotation: target.rotation,
      rotSpeed: 0.15,
      life: 1.0
    });
  }

  addFloatingText(text, x, y, color) {
    this.floatingTexts.push({ text, x, y, color, opacity: 1.0, vy: -1.5 });
  }

  createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        color,
        life: 1.0
      });
    }
  }

  tick(dt) {
    // Spawn targets
    this.spawnTimer += dt;
    if (this.spawnTimer > 1.8) {
      this.spawnTimer = 0;
      this.spawnTargetGroup();
    }

    // Move targets
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      t.vy += t.gravity;
      t.x += t.vx;
      t.y += t.vy;
      t.rotation += t.rotSpeed;

      // Missed fruit fell off bottom
      if (t.y > this.canvas.height + 40) {
        if (!t.type.isBomb) {
          this.lives--;
          this.addFloatingText('MISSED!', t.x, this.canvas.height - 40, '#ff3366');
          if (this.lives <= 0) {
            this.gameOver();
            return;
          }
        }
        this.targets.splice(i, 1);
      }
    }

    // Move sliced halves
    for (let i = this.slicedHalves.length - 1; i >= 0; i--) {
      const h = this.slicedHalves[i];
      h.vy += 0.3;
      h.x += h.vx;
      h.y += h.vy;
      h.rotation += h.rotSpeed;
      h.life -= dt * 1.5;
      if (h.y > this.canvas.height + 50 || h.life <= 0) {
        this.slicedHalves.splice(i, 1);
      }
    }

    // Clean up blade trail (keep points under 200ms old)
    const now = performance.now();
    this.bladeTrail = this.bladeTrail.filter(pt => now - pt.time < 180);

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 3;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Floating text
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy;
      ft.opacity -= dt * 1.5;
      if (ft.opacity <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  render() {
    this.ctx.fillStyle = '#0a0a18';
    this.fillRect = this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Lives display top right
    this.ctx.fillStyle = '#ff3366';
    this.ctx.font = 'bold 18px monospace';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(`LIVES: ${'❤️'.repeat(Math.max(0, this.lives))}`, this.canvas.width - 20, 30);

    // Draw Targets
    this.targets.forEach(t => {
      this.ctx.save();
      this.ctx.translate(t.x, t.y);
      this.ctx.rotate(t.rotation);

      if (t.type.isBomb) {
        this.ctx.shadowBlur = 12;
        this.ctx.shadowColor = '#ff3366';
        this.ctx.fillStyle = '#1e1e2e';
        this.ctx.beginPath();
        this.ctx.arc(0, 0, t.radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.strokeStyle = '#ff3366';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();

        this.ctx.fillStyle = '#ff3366';
        this.ctx.font = 'bold 16px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('💣', 0, 0);
      } else {
        this.ctx.shadowBlur = 12;
        this.ctx.shadowColor = t.type.color;
        this.ctx.fillStyle = t.type.color;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, t.radius, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = 'rgba(255,255,255,0.4)';
        this.ctx.beginPath();
        this.ctx.arc(-t.radius * 0.3, -t.radius * 0.3, t.radius * 0.3, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    });

    // Draw Sliced Halves
    this.slicedHalves.forEach(h => {
      this.ctx.save();
      this.ctx.translate(h.x, h.y);
      this.ctx.rotate(h.rotation);
      this.ctx.globalAlpha = Math.max(0, h.life);
      this.ctx.shadowBlur = 8;
      this.ctx.shadowColor = h.color;
      this.ctx.fillStyle = h.color;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, h.radius, 0, Math.PI);
      this.ctx.fill();
      this.ctx.restore();
    });

    // Draw Laser Blade Trail
    if (this.bladeTrail.length > 1) {
      this.ctx.save();
      this.ctx.shadowBlur = 15;
      this.ctx.shadowColor = '#00e5ff';
      this.ctx.strokeStyle = '#00e5ff';
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';

      for (let i = 1; i < this.bladeTrail.length; i++) {
        const p1 = this.bladeTrail[i - 1];
        const p2 = this.bladeTrail[i];
        const alpha = i / this.bladeTrail.length;

        this.ctx.beginPath();
        this.ctx.moveTo(p1.x, p1.y);
        this.ctx.lineTo(p2.x, p2.y);
        this.ctx.lineWidth = alpha * 8;
        this.ctx.globalAlpha = alpha;
        this.ctx.stroke();
      }

      this.ctx.restore();
    }

    // Draw Particles
    this.particles.forEach(p => {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(p.x - 2, p.y - 2, 5, 5);
      this.ctx.restore();
    });

    // Draw Floating Text
    this.floatingTexts.forEach(ft => {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, ft.opacity);
      this.ctx.fillStyle = ft.color;
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = ft.color;
      this.ctx.font = 'bold 18px monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(ft.text, ft.x, ft.y);
      this.ctx.restore();
    });
  }

  gameOver() {
    if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
    this.gameLoop = null;

    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('touchmove', this.onMouseMove);
    window.removeEventListener('touchend', this.onMouseUp);
    this.canvas.remove();
  }
}

window.FruitSlicerGame = FruitSlicerGame;
