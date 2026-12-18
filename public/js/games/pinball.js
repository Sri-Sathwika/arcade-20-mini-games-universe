// 15. Mini Arcade Pinball
class PinballGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 400;
    this.canvas.height = 540;
    this.container.appendChild(this.canvas);

    this.ball = { x: 375, y: 480, vx: 0, vy: -12, radius: 8 };
    this.leftFlipper = { angle: 0.3, active: false };
    this.rightFlipper = { angle: -0.3, active: false };
    this.bumpers = [
      { x: 130, y: 160, radius: 24, score: 50, color: '#ff00aa' },
      { x: 270, y: 160, radius: 24, score: 50, color: '#00ffaa' },
      { x: 200, y: 240, radius: 28, score: 100, color: '#ffff00' }
    ];
    this.particles = [];
    this.score = 0;
    this.lives = 3;
    this.isRunning = false;

    this.bindControls();
  }

  bindControls() {
    this.kd = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.leftFlipper.active = true;
        window.soundEngine.play('click');
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.rightFlipper.active = true;
        window.soundEngine.play('click');
      }
    };
    this.ku = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.leftFlipper.active = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.rightFlipper.active = false;
    };
    window.addEventListener('keydown', this.kd);
    window.addEventListener('keyup', this.ku);
  }

  start() {
    this.ball = { x: 375, y: 480, vx: (Math.random() - 0.5) * 2, vy: -14, radius: 8 };
    this.score = 0;
    this.lives = 3;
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
    // Gravity
    this.ball.vy += 0.25;
    this.ball.x += this.ball.vx;
    this.ball.y += this.ball.vy;

    // Outer Walls Bounce
    if (this.ball.x - this.ball.radius <= 10) {
      this.ball.x = 10 + this.ball.radius;
      this.ball.vx = Math.abs(this.ball.vx) * 0.8;
      window.soundEngine.play('hit');
    }
    if (this.ball.x + this.ball.radius >= 390) {
      this.ball.x = 390 - this.ball.radius;
      this.ball.vx = -Math.abs(this.ball.vx) * 0.8;
      window.soundEngine.play('hit');
    }
    if (this.ball.y - this.ball.radius <= 10) {
      this.ball.y = 10 + this.ball.radius;
      this.ball.vy = Math.abs(this.ball.vy) * 0.8;
      window.soundEngine.play('hit');
    }

    // Bumper Collisions
    this.bumpers.forEach(b => {
      const dist = Math.hypot(this.ball.x - b.x, this.ball.y - b.y);
      if (dist <= this.ball.radius + b.radius) {
        const nx = (this.ball.x - b.x) / dist;
        const ny = (this.ball.y - b.y) / dist;

        this.ball.vx = nx * 10;
        this.ball.vy = ny * 10;

        this.score += b.score;
        this.onScore(this.score);
        window.soundEngine.play('score');
        this.addExplosion(b.x, b.y, b.color);
      }
    });

    // Flipper collisions (bottom area)
    if (this.ball.y >= 440 && this.ball.y <= 480) {
      if (this.ball.x > 80 && this.ball.x < 190 && this.leftFlipper.active) {
        this.ball.vy = -12;
        this.ball.vx = 4;
        window.soundEngine.play('powerup');
      } else if (this.ball.x > 210 && this.ball.x < 320 && this.rightFlipper.active) {
        this.ball.vy = -12;
        this.ball.vx = -4;
        window.soundEngine.play('powerup');
      }
    }

    // Drain Bottom check
    if (this.ball.y > this.canvas.height) {
      this.lives--;
      window.soundEngine.play('explosion');
      if (this.lives <= 0) {
        this.gameOver();
        return;
      } else {
        // Respawn ball
        this.ball = { x: 375, y: 480, vx: (Math.random() - 0.5) * 2, vy: -14, radius: 8 };
      }
    }
  }

  addExplosion(x, y, color) {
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
    this.ctx.fillStyle = '#080616';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Outer Table Walls
    this.ctx.strokeStyle = '#00ffff';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(10, 10, 380, 520);

    // Draw Bumpers
    this.bumpers.forEach(b => {
      this.ctx.fillStyle = b.color;
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = b.color;
      this.ctx.beginPath();
      this.ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      this.ctx.fill();
    });
    this.ctx.shadowBlur = 0;

    // Draw Flippers
    this.ctx.strokeStyle = '#ff00aa';
    this.ctx.lineWidth = 8;

    // Left flipper
    this.ctx.beginPath();
    this.ctx.moveTo(80, 460);
    this.ctx.lineTo(180, this.leftFlipper.active ? 430 : 470);
    this.ctx.stroke();

    // Right flipper
    this.ctx.beginPath();
    this.ctx.moveTo(320, 460);
    this.ctx.lineTo(220, this.rightFlipper.active ? 430 : 470);
    this.ctx.stroke();

    // Draw Ball
    this.ctx.fillStyle = '#ffffff';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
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

    // Lives
    for (let l = 0; l < this.lives; l++) {
      this.ctx.fillStyle = '#ff00aa';
      this.ctx.beginPath();
      this.ctx.arc(30 + l * 20, 30, 6, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  gameOver() {
    this.isRunning = false;
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    this.isRunning = false;
    window.removeEventListener('keydown', this.kd);
    window.removeEventListener('keyup', this.ku);
    this.canvas.remove();
  }
}

window.PinballGame = PinballGame;
