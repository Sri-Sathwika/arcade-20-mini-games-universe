// 13. Laser Reflex / Speed Clicker
class LaserReflexGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 440;
    this.canvas.height = 540;
    this.container.appendChild(this.canvas);

    this.targets = [];
    this.particles = [];
    this.score = 0;
    this.timeLeft = 30;
    this.timerInterval = null;
    this.isRunning = false;

    this.bindControls();
  }

  bindControls() {
    this.clickHandler = (e) => {
      if (!this.isRunning) return;
      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      let hit = false;
      for (let i = this.targets.length - 1; i >= 0; i--) {
        const t = this.targets[i];
        const dist = Math.hypot(clickX - t.x, clickY - t.y);

        if (dist <= t.radius) {
          hit = true;
          if (t.isBomb) {
            window.soundEngine.play('explosion');
            this.score = Math.max(0, this.score - 50);
            this.addExplosion(t.x, t.y, '#ff0000');
          } else {
            const pts = t.isGold ? 50 : 20;
            this.score += pts;
            window.soundEngine.play('score');
            this.addExplosion(t.x, t.y, t.isGold ? '#ffff00' : '#00ffff');
          }
          this.onScore(this.score);
          this.targets.splice(i, 1);
          break;
        }
      }

      if (!hit) {
        window.soundEngine.play('hit');
      }
    };
    this.canvas.addEventListener('click', this.clickHandler);
  }

  start() {
    this.targets = [];
    this.particles = [];
    this.score = 0;
    this.timeLeft = 30;
    this.isRunning = true;
    this.onScore(this.score);

    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.gameOver();
      }
    }, 1000);

    this.loop();
  }

  spawnTarget() {
    const isBomb = Math.random() < 0.2;
    const isGold = !isBomb && Math.random() < 0.25;
    const radius = isBomb ? 20 : isGold ? 16 : Math.floor(Math.random() * 15) + 15;

    this.targets.push({
      x: radius + Math.random() * (this.canvas.width - radius * 2),
      y: 60 + radius + Math.random() * (this.canvas.height - radius * 2 - 60),
      radius,
      isBomb,
      isGold,
      life: 1.5 + Math.random() * 1.5 // seconds
    });
  }

  loop() {
    if (!this.isRunning) return;
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }

  update() {
    if (Math.random() < 0.06 && this.targets.length < 5) {
      this.spawnTarget();
    }

    // Update targets lifespan
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      t.life -= 0.016;
      if (t.life <= 0) {
        this.targets.splice(i, 1);
      }
    }
  }

  addExplosion(x, y, color) {
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 7,
        vy: (Math.random() - 0.5) * 7,
        color,
        life: 1.0
      });
    }
  }

  render() {
    this.ctx.fillStyle = '#08091a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Header Timer
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 20px system-ui';
    this.ctx.fillText(`TIME: ${this.timeLeft}s`, 20, 35);

    // Draw Targets
    this.targets.forEach(t => {
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = t.isBomb ? '#ff0000' : t.isGold ? '#ffff00' : '#00ffff';
      this.ctx.fillStyle = t.isBomb ? '#ff0055' : t.isGold ? '#ffd700' : '#00e5ff';

      this.ctx.beginPath();
      this.ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
      this.ctx.fill();

      // Inner ring
      this.ctx.strokeStyle = '#ffffff';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.arc(t.x, t.y, t.radius * 0.5, 0, Math.PI * 2);
      this.ctx.stroke();
    });
    this.ctx.shadowBlur = 0;

    // Draw Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.life;
      this.ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      this.ctx.globalAlpha = 1.0;
    }
  }

  gameOver() {
    this.isRunning = false;
    if (this.timerInterval) clearInterval(this.timerInterval);
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    this.isRunning = false;
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.canvas.removeEventListener('click', this.clickHandler);
    this.canvas.remove();
  }
}

window.LaserReflexGame = LaserReflexGame;
