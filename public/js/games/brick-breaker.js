// 4. Neon Breakout (Brick Breaker)
class BrickBreakerGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 480;
    this.canvas.height = 540;
    this.container.appendChild(this.canvas);

    this.paddle = { x: 190, y: 500, w: 100, h: 14, speed: 7 };
    this.balls = [];
    this.bricks = [];
    this.particles = [];
    this.powerups = [];
    this.score = 0;
    this.isRunning = false;
    this.keys = {};

    this.bindControls();
  }

  bindControls() {
    this.kd = (e) => this.keys[e.key] = true;
    this.ku = (e) => this.keys[e.key] = false;
    this.mm = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      this.paddle.x = Math.max(0, Math.min(this.canvas.width - this.paddle.w, mouseX - this.paddle.w / 2));
    };
    window.addEventListener('keydown', this.kd);
    window.addEventListener('keyup', this.ku);
    this.canvas.addEventListener('mousemove', this.mm);
  }

  start() {
    this.paddle.w = 100;
    this.paddle.x = (this.canvas.width - this.paddle.w) / 2;
    this.balls = [{ x: 240, y: 480, vx: 4 * (Math.random() > 0.5 ? 1 : -1), vy: -5, radius: 7 }];
    this.score = 0;
    this.powerups = [];
    this.particles = [];
    this.isRunning = true;
    this.onScore(this.score);

    this.buildBricks();
    this.loop();
  }

  buildBricks() {
    this.bricks = [];
    const rows = 6;
    const cols = 8;
    const padding = 6;
    const width = (this.canvas.width - 40 - (cols - 1) * padding) / cols;
    const height = 20;

    const colors = ['#ff0055', '#ff00aa', '#aa00ff', '#00aeff', '#00ffaa', '#ffff00'];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        this.bricks.push({
          x: 20 + c * (width + padding),
          y: 50 + r * (height + padding),
          w: width,
          h: height,
          hp: r === 0 ? 2 : 1,
          color: colors[r % colors.length]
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
    // Keyboard paddle control
    if ((this.keys['ArrowLeft'] || this.keys['a']) && this.paddle.x > 0) {
      this.paddle.x -= this.paddle.speed;
    }
    if ((this.keys['ArrowRight'] || this.keys['d']) && this.paddle.x < this.canvas.width - this.paddle.w) {
      this.paddle.x += this.paddle.speed;
    }

    // Update Balls
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      b.x += b.vx;
      b.y += b.vy;

      // Wall bounce
      if (b.x - b.radius <= 0 || b.x + b.radius >= this.canvas.width) {
        b.vx *= -1;
        window.soundEngine.play('click');
      }
      if (b.y - b.radius <= 0) {
        b.vy *= -1;
        window.soundEngine.play('click');
      }

      // Bottom death
      if (b.y + b.radius >= this.canvas.height) {
        this.balls.splice(i, 1);
        continue;
      }

      // Paddle bounce
      if (
        b.y + b.radius >= this.paddle.y &&
        b.y - b.radius <= this.paddle.y + this.paddle.h &&
        b.x >= this.paddle.x &&
        b.x <= this.paddle.x + this.paddle.w
      ) {
        b.vy = -Math.abs(b.vy);
        const hitPos = (b.x - (this.paddle.x + this.paddle.w / 2)) / (this.paddle.w / 2);
        b.vx = hitPos * 6;
        window.soundEngine.play('hit');
      }

      // Brick collision
      for (let j = this.bricks.length - 1; j >= 0; j--) {
        const br = this.bricks[j];
        if (
          b.x + b.radius > br.x &&
          b.x - b.radius < br.x + br.w &&
          b.y + b.radius > br.y &&
          b.y - b.radius < br.y + br.h
        ) {
          b.vy *= -1;
          br.hp--;
          window.soundEngine.play('score');

          if (br.hp <= 0) {
            this.score += 15;
            this.onScore(this.score);
            this.addExplosion(br.x + br.w / 2, br.y + br.h / 2, br.color);

            // Chance to drop powerup
            if (Math.random() < 0.25) {
              this.powerups.push({
                x: br.x + br.w / 2,
                y: br.y + br.h / 2,
                type: Math.random() > 0.5 ? 'multiball' : 'expand'
              });
            }

            this.bricks.splice(j, 1);
          }
          break;
        }
      }
    }

    // Powerup fall
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.y += 2.5;

      // Catch powerup
      if (
        p.y >= this.paddle.y &&
        p.y <= this.paddle.y + this.paddle.h &&
        p.x >= this.paddle.x &&
        p.x <= this.paddle.x + this.paddle.w
      ) {
        window.soundEngine.play('powerup');
        if (p.type === 'expand') {
          this.paddle.w = Math.min(180, this.paddle.w + 30);
        } else if (p.type === 'multiball') {
          const mainBall = this.balls[0] || { x: 240, y: 400, vx: 4, vy: -4 };
          this.balls.push({ x: mainBall.x, y: mainBall.y, vx: -mainBall.vx, vy: mainBall.vy, radius: 7 });
        }
        this.powerups.splice(i, 1);
        continue;
      }

      if (p.y > this.canvas.height) {
        this.powerups.splice(i, 1);
      }
    }

    // Check game over or win
    if (this.balls.length === 0) {
      this.gameOver();
      return;
    }

    if (this.bricks.length === 0) {
      window.soundEngine.play('win');
      this.score += 200;
      this.onScore(this.score);
      this.buildBricks();
    }
  }

  addExplosion(x, y, color) {
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        color,
        life: 1.0
      });
    }
  }

  render() {
    this.ctx.fillStyle = '#0a0a18';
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

    // Draw Bricks
    this.bricks.forEach(b => {
      this.ctx.fillStyle = b.color;
      this.ctx.shadowBlur = 8;
      this.ctx.shadowColor = b.color;
      this.ctx.fillRect(b.x, b.y, b.w, b.h);
    });
    this.ctx.shadowBlur = 0;

    // Draw Paddle
    this.ctx.fillStyle = '#00ffff';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#00ffff';
    this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.w, this.paddle.h);
    this.ctx.shadowBlur = 0;

    // Draw Balls
    this.ctx.fillStyle = '#ffffff';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#ffffff';
    this.balls.forEach(b => {
      this.ctx.beginPath();
      this.ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      this.ctx.fill();
    });
    this.ctx.shadowBlur = 0;

    // Draw Powerups
    this.powerups.forEach(p => {
      this.ctx.fillStyle = p.type === 'expand' ? '#00ffaa' : '#ff00ff';
      this.ctx.fillRect(p.x - 8, p.y - 8, 16, 16);
    });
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
    this.canvas.removeEventListener('mousemove', this.mm);
    this.canvas.remove();
  }
}

window.BrickBreakerGame = BrickBreakerGame;
