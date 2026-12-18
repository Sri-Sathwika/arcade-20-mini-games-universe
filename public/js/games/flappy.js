// 3. Cyber Flappy Bird
class FlappyGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 400;
    this.canvas.height = 540;
    this.container.appendChild(this.canvas);

    this.bird = { x: 80, y: 250, radius: 14, vy: 0, gravity: 0.45, jump: -7.5 };
    this.pipes = [];
    this.score = 0;
    this.pipeTimer = 0;
    this.isRunning = false;

    this.bindControls();
  }

  bindControls() {
    this.clickHandler = () => this.flap();
    this.keyHandler = (e) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this.flap();
      }
    };
    this.canvas.addEventListener('mousedown', this.clickHandler);
    this.canvas.addEventListener('touchstart', this.clickHandler);
    window.addEventListener('keydown', this.keyHandler);
  }

  flap() {
    if (!this.isRunning) return;
    this.bird.vy = this.bird.jump;
    window.soundEngine.play('jump');
  }

  start() {
    this.bird.y = 250;
    this.bird.vy = 0;
    this.pipes = [];
    this.score = 0;
    this.pipeTimer = 0;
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
    // Bird gravity
    this.bird.vy += this.bird.gravity;
    this.bird.y += this.bird.vy;

    // Floor & Ceiling bounds
    if (this.bird.y + this.bird.radius >= this.canvas.height || this.bird.y - this.bird.radius <= 0) {
      this.gameOver();
      return;
    }

    // Spawn Pipes
    this.pipeTimer++;
    if (this.pipeTimer % 90 === 0) {
      const gap = 130;
      const minHeight = 60;
      const maxHeight = this.canvas.height - gap - minHeight;
      const topHeight = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;

      this.pipes.push({
        x: this.canvas.width,
        top: topHeight,
        bottom: this.canvas.height - topHeight - gap,
        passed: false
      });
    }

    // Move Pipes
    for (let i = this.pipes.length - 1; i >= 0; i--) {
      const p = this.pipes[i];
      p.x -= 3;

      // Score increment
      if (!p.passed && p.x + 50 < this.bird.x) {
        p.passed = true;
        this.score += 10;
        this.onScore(this.score);
        window.soundEngine.play('score');
      }

      // Check collision
      if (
        this.bird.x + this.bird.radius > p.x &&
        this.bird.x - this.bird.radius < p.x + 50
      ) {
        if (
          this.bird.y - this.bird.radius < p.top ||
          this.bird.y + this.bird.radius > this.canvas.height - p.bottom
        ) {
          this.gameOver();
          return;
        }
      }

      if (p.x < -60) {
        this.pipes.splice(i, 1);
      }
    }
  }

  render() {
    this.ctx.fillStyle = '#0c071d';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Pipes
    this.pipes.forEach(p => {
      this.ctx.fillStyle = '#ff00aa';
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = '#ff00aa';

      // Top Pipe
      this.ctx.fillRect(p.x, 0, 50, p.top);
      // Bottom Pipe
      this.ctx.fillRect(p.x, this.canvas.height - p.bottom, 50, p.bottom);

      this.ctx.shadowBlur = 0;
    });

    // Draw Bird
    this.ctx.fillStyle = '#00ffff';
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = '#00ffff';
    this.ctx.beginPath();
    this.ctx.arc(this.bird.x, this.bird.y, this.bird.radius, 0, Math.PI * 2);
    this.ctx.fill();

    // Eye
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(this.bird.x + 5, this.bird.y - 3, 4, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
  }

  gameOver() {
    this.isRunning = false;
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    this.isRunning = false;
    this.canvas.removeEventListener('mousedown', this.clickHandler);
    this.canvas.removeEventListener('touchstart', this.clickHandler);
    window.removeEventListener('keydown', this.keyHandler);
    this.canvas.remove();
  }
}

window.FlappyGame = FlappyGame;
