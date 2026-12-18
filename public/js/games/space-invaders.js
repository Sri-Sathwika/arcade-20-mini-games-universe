// 2. Space Defender (Retro Shmup)
class SpaceInvadersGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 480;
    this.canvas.height = 540;
    this.container.appendChild(this.canvas);

    this.player = { x: 220, y: 480, w: 40, h: 20, speed: 6, lives: 3 };
    this.bullets = [];
    this.alienBullets = [];
    this.aliens = [];
    this.particles = [];
    this.score = 0;
    this.wave = 1;
    this.alienDirection = 1;
    this.alienStepDown = false;
    this.keys = {};
    this.lastShootTime = 0;
    this.isRunning = false;

    this.bindControls();
  }

  bindControls() {
    this.keydownHandler = (e) => { this.keys[e.key] = true; };
    this.keyupHandler = (e) => { this.keys[e.key] = false; };
    window.addEventListener('keydown', this.keydownHandler);
    window.addEventListener('keyup', this.keyupHandler);
  }

  start() {
    this.player.x = 220;
    this.player.lives = 3;
    this.bullets = [];
    this.alienBullets = [];
    this.particles = [];
    this.score = 0;
    this.wave = 1;
    this.isRunning = true;
    this.onScore(this.score);

    this.spawnAliens();
    this.loop();
  }

  spawnAliens() {
    this.aliens = [];
    const rows = 4 + Math.min(this.wave, 3);
    const cols = 8;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        this.aliens.push({
          x: 40 + c * 48,
          y: 40 + r * 35,
          w: 32,
          h: 24,
          type: r % 3,
          points: (3 - (r % 3)) * 10
        });
      }
    }
  }

  loop() {
    if (!this.isRunning) return;

    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }

  update() {
    // Player movement
    if ((this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) && this.player.x > 10) {
      this.player.x -= this.player.speed;
    }
    if ((this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) && this.player.x < this.canvas.width - this.player.w - 10) {
      this.player.x += this.player.speed;
    }
    if ((this.keys[' '] || this.keys['Spacebar']) && Date.now() - this.lastShootTime > 200) {
      this.bullets.push({ x: this.player.x + this.player.w / 2 - 2, y: this.player.y, w: 4, h: 12 });
      this.lastShootTime = Date.now();
      window.soundEngine.play('laser');
    }

    // Bullets movement
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.y -= 8;
      if (b.y < -10) {
        this.bullets.splice(i, 1);
        continue;
      }
      // Bullet vs Aliens
      for (let j = this.aliens.length - 1; j >= 0; j--) {
        const a = this.aliens[j];
        if (b.x < a.x + a.w && b.x + b.w > a.x && b.y < a.y + a.h && b.y + b.h > a.y) {
          this.score += a.points;
          this.onScore(this.score);
          this.addExplosion(a.x + a.w / 2, a.y + a.h / 2, '#ff0055');
          window.soundEngine.play('hit');
          this.aliens.splice(j, 1);
          this.bullets.splice(i, 1);
          break;
        }
      }
    }

    // Alien step movement
    let hitEdge = false;
    const alienSpeed = 1 + (this.wave * 0.4) + ((32 - this.aliens.length) * 0.05);

    this.aliens.forEach(a => {
      a.x += this.alienDirection * alienSpeed;
      if (a.x <= 10 || a.x + a.w >= this.canvas.width - 10) {
        hitEdge = true;
      }
    });

    if (hitEdge) {
      this.alienDirection *= -1;
      this.aliens.forEach(a => { a.y += 14; });
    }

    // Alien random fire
    if (Math.random() < 0.02 + this.wave * 0.005 && this.aliens.length > 0) {
      const randomAlien = this.aliens[Math.floor(Math.random() * this.aliens.length)];
      this.alienBullets.push({ x: randomAlien.x + randomAlien.w / 2, y: randomAlien.y + randomAlien.h, w: 4, h: 10 });
    }

    // Alien Bullets movement
    for (let i = this.alienBullets.length - 1; i >= 0; i--) {
      const ab = this.alienBullets[i];
      ab.y += 4 + this.wave * 0.5;
      if (ab.y > this.canvas.height) {
        this.alienBullets.splice(i, 1);
        continue;
      }

      // Check player hit
      if (ab.x < this.player.x + this.player.w && ab.x + ab.w > this.player.x && ab.y < this.player.y + this.player.h && ab.y + ab.h > this.player.y) {
        this.player.lives--;
        window.soundEngine.play('explosion');
        this.addExplosion(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, '#00ffff');
        this.alienBullets.splice(i, 1);
        if (this.player.lives <= 0) {
          this.gameOver();
          return;
        }
      }
    }

    // Check if aliens reach player
    if (this.aliens.some(a => a.y + a.h >= this.player.y)) {
      this.gameOver();
      return;
    }

    // Next wave
    if (this.aliens.length === 0) {
      this.wave++;
      this.score += 100;
      this.onScore(this.score);
      window.soundEngine.play('powerup');
      this.spawnAliens();
    }
  }

  addExplosion(x, y, color) {
    for (let i = 0; i < 12; i++) {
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
    this.ctx.fillStyle = '#070714';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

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

    // Draw Player
    this.ctx.fillStyle = '#00ffff';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#00ffff';
    this.ctx.beginPath();
    this.ctx.moveTo(this.player.x + this.player.w / 2, this.player.y);
    this.ctx.lineTo(this.player.x + this.player.w, this.player.y + this.player.h);
    this.ctx.lineTo(this.player.x, this.player.y + this.player.h);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.shadowBlur = 0;

    // Draw Player Lives
    for (let l = 0; l < this.player.lives; l++) {
      this.ctx.fillStyle = '#00ffff';
      this.ctx.fillRect(10 + l * 20, 10, 14, 10);
    }

    // Draw Bullets
    this.ctx.fillStyle = '#ffff00';
    this.bullets.forEach(b => this.ctx.fillRect(b.x, b.y, b.w, b.h));

    this.ctx.fillStyle = '#ff0055';
    this.alienBullets.forEach(ab => this.ctx.fillRect(ab.x, ab.y, ab.w, ab.h));

    // Draw Aliens
    this.aliens.forEach(a => {
      this.ctx.fillStyle = a.type === 0 ? '#ff0077' : a.type === 1 ? '#00ffaa' : '#ffaa00';
      this.ctx.shadowBlur = 6;
      this.ctx.shadowColor = this.ctx.fillStyle;
      this.ctx.fillRect(a.x, a.y, a.w, a.h);
    });
    this.ctx.shadowBlur = 0;
  }

  gameOver() {
    this.isRunning = false;
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    this.isRunning = false;
    window.removeEventListener('keydown', this.keydownHandler);
    window.removeEventListener('keyup', this.keyupHandler);
    this.canvas.remove();
  }
}

window.SpaceInvadersGame = SpaceInvadersGame;
