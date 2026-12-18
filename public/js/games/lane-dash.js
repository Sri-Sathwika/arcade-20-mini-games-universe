// 8. 3D Lane Dash
class LaneDashGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 440;
    this.canvas.height = 540;
    this.container.appendChild(this.canvas);

    this.lane = 1; // 0: Left, 1: Center, 2: Right
    this.obstacles = [];
    this.coins = [];
    this.particles = [];
    this.score = 0;
    this.speed = 4;
    this.timer = 0;
    this.isRunning = false;

    this.bindControls();
  }

  bindControls() {
    this.keyHandler = (e) => {
      if (!this.isRunning) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (this.lane > 0) { this.lane--; window.soundEngine.play('click'); }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (this.lane < 2) { this.lane++; window.soundEngine.play('click'); }
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  start() {
    this.lane = 1;
    this.obstacles = [];
    this.coins = [];
    this.particles = [];
    this.score = 0;
    this.speed = 5;
    this.timer = 0;
    this.isRunning = true;
    this.onScore(this.score);

    this.loop();
  }

  loop() {
    if (!this.isRunning) return;
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }

  update() {
    this.timer++;
    if (this.timer % 40 === 0) {
      const lane = Math.floor(Math.random() * 3);
      if (Math.random() > 0.4) {
        this.obstacles.push({ lane, y: 0, z: 0.1 });
      } else {
        this.coins.push({ lane, y: 0, z: 0.1 });
      }
    }

    this.speed += 0.001;

    // Move Obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.z += 0.02 * (this.speed / 5);
      obs.y = obs.z * this.canvas.height;

      // Collision check near bottom
      if (obs.z >= 0.85 && obs.z <= 0.95 && obs.lane === this.lane) {
        this.gameOver();
        return;
      }

      if (obs.z >= 1.1) {
        this.obstacles.splice(i, 1);
        this.score += 5;
        this.onScore(this.score);
      }
    }

    // Move Coins
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      coin.z += 0.02 * (this.speed / 5);
      coin.y = coin.z * this.canvas.height;

      if (coin.z >= 0.85 && coin.z <= 0.95 && coin.lane === this.lane) {
        this.score += 25;
        this.onScore(this.score);
        window.soundEngine.play('score');
        this.addParticles(this.getLaneX(this.lane, 0.9), this.canvas.height * 0.9, '#ffff00');
        this.coins.splice(i, 1);
        continue;
      }

      if (coin.z >= 1.1) {
        this.coins.splice(i, 1);
      }
    }
  }

  getLaneX(laneIndex, z) {
    const horizonCenterX = this.canvas.width / 2;
    const bottomLaneWidth = 120;
    const topLaneWidth = 30;

    const currentLaneWidth = topLaneWidth + (bottomLaneWidth - topLaneWidth) * z;
    const totalWidth = currentLaneWidth * 3;
    const startX = horizonCenterX - totalWidth / 2;

    return startX + currentLaneWidth * laneIndex + currentLaneWidth / 2;
  }

  addParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        color,
        life: 1.0
      });
    }
  }

  render() {
    this.ctx.fillStyle = '#060614';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Pseudo-3D Perspective Road
    const horizonY = 80;
    const horizonX = this.canvas.width / 2;

    // Road grid lines
    this.ctx.strokeStyle = 'rgba(0, 229, 255, 0.3)';
    this.ctx.lineWidth = 2;

    // 4 perspective lane divider lines
    for (let l = 0; l <= 3; l++) {
      const bottomX = (l / 3) * 360 + 40;
      const topX = horizonX + (l - 1.5) * 30;
      this.ctx.beginPath();
      this.ctx.moveTo(topX, horizonY);
      this.ctx.lineTo(bottomX, this.canvas.height);
      this.ctx.stroke();
    }

    // Draw Coins
    this.coins.forEach(c => {
      const x = this.getLaneX(c.lane, c.z);
      const y = horizonY + c.z * (this.canvas.height - horizonY);
      const size = 6 + c.z * 24;

      this.ctx.fillStyle = '#ffff00';
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = '#ffff00';
      this.ctx.beginPath();
      this.ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // Draw Obstacles
    this.obstacles.forEach(obs => {
      const x = this.getLaneX(obs.lane, obs.z);
      const y = horizonY + obs.z * (this.canvas.height - horizonY);
      const w = 12 + obs.z * 60;
      const h = 8 + obs.z * 40;

      this.ctx.fillStyle = '#ff0055';
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = '#ff0055';
      this.ctx.fillRect(x - w / 2, y - h, w, h);
    });
    this.ctx.shadowBlur = 0;

    // Draw Player Vehicle
    const playerZ = 0.9;
    const playerX = this.getLaneX(this.lane, playerZ);
    const playerY = horizonY + playerZ * (this.canvas.height - horizonY);

    this.ctx.fillStyle = '#00ffff';
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = '#00ffff';
    this.ctx.beginPath();
    this.ctx.moveTo(playerX, playerY - 30);
    this.ctx.lineTo(playerX + 25, playerY);
    this.ctx.lineTo(playerX - 25, playerY);
    this.ctx.closePath();
    this.ctx.fill();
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
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    this.isRunning = false;
    window.removeEventListener('keydown', this.keyHandler);
    this.canvas.remove();
  }
}

window.LaneDashGame = LaneDashGame;
