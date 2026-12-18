// 1. Neon Snake Arcade
class SnakeGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.gridSize = 20;
    this.cols = 24;
    this.rows = 24;
    this.canvas.width = this.cols * this.gridSize;
    this.canvas.height = this.rows * this.gridSize;
    this.container.appendChild(this.canvas);

    this.snake = [];
    this.dir = { x: 1, y: 0 };
    this.nextDir = { x: 1, y: 0 };
    this.food = null;
    this.specialFood = null;
    this.score = 0;
    this.level = 1;
    this.speed = 120; // ms per tick
    this.timer = null;
    this.isPaused = false;
    this.particles = [];

    this.bindControls();
  }

  bindControls() {
    this.keyHandler = (e) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W':
          if (this.dir.y === 0) this.nextDir = { x: 0, y: -1 };
          break;
        case 'ArrowDown': case 's': case 'S':
          if (this.dir.y === 0) this.nextDir = { x: 0, y: 1 };
          break;
        case 'ArrowLeft': case 'a': case 'A':
          if (this.dir.x === 0) this.nextDir = { x: -1, y: 0 };
          break;
        case 'ArrowRight': case 'd': case 'D':
          if (this.dir.x === 0) this.nextDir = { x: 1, y: 0 };
          break;
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  start() {
    this.snake = [
      { x: 6, y: 10 },
      { x: 5, y: 10 },
      { x: 4, y: 10 }
    ];
    this.dir = { x: 1, y: 0 };
    this.nextDir = { x: 1, y: 0 };
    this.score = 0;
    this.level = 1;
    this.speed = 120;
    this.spawnFood();
    this.spawnSpecialFood();
    this.onScore(this.score);

    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), this.speed);
    this.render();
  }

  spawnFood() {
    let valid = false;
    while (!valid) {
      this.food = {
        x: Math.floor(Math.random() * this.cols),
        y: Math.floor(Math.random() * this.rows)
      };
      valid = !this.snake.some(s => s.x === this.food.x && s.y === this.food.y);
    }
  }

  spawnSpecialFood() {
    if (Math.random() > 0.4) {
      this.specialFood = null;
      return;
    }
    let valid = false;
    while (!valid) {
      this.specialFood = {
        x: Math.floor(Math.random() * this.cols),
        y: Math.floor(Math.random() * this.rows),
        type: Math.random() > 0.5 ? 'multiplier' : 'speed',
        life: 30 // ticks remaining
      };
      valid = !this.snake.some(s => s.x === this.specialFood.x && s.y === this.specialFood.y) &&
              (this.specialFood.x !== this.food.x || this.specialFood.y !== this.food.y);
    }
  }

  tick() {
    if (this.isPaused) return;

    this.dir = this.nextDir;
    const head = { x: this.snake[0].x + this.dir.x, y: this.snake[0].y + this.dir.y };

    // Wall collision
    if (head.x < 0 || head.x >= this.cols || head.y < 0 || head.y >= this.rows) {
      this.gameOver();
      return;
    }

    // Self collision
    if (this.snake.some(s => s.x === head.x && s.y === head.y)) {
      this.gameOver();
      return;
    }

    this.snake.unshift(head);

    // Food collision
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      this.onScore(this.score);
      window.soundEngine.play('score');
      this.createParticles(head.x * this.gridSize + 10, head.y * this.gridSize + 10, '#00ffcc');
      this.spawnFood();

      if (this.score % 50 === 0) {
        this.level++;
        this.speed = Math.max(50, this.speed - 10);
        clearInterval(this.timer);
        this.timer = setInterval(() => this.tick(), this.speed);
        window.soundEngine.play('powerup');
      }

      if (!this.specialFood) this.spawnSpecialFood();
    } else if (this.specialFood && head.x === this.specialFood.x && head.y === this.specialFood.y) {
      const pts = this.specialFood.type === 'multiplier' ? 30 : 20;
      this.score += pts;
      this.onScore(this.score);
      window.soundEngine.play('powerup');
      this.createParticles(head.x * this.gridSize + 10, head.y * this.gridSize + 10, '#ff00ff');
      this.specialFood = null;
    } else {
      this.snake.pop();
    }

    if (this.specialFood) {
      this.specialFood.life--;
      if (this.specialFood.life <= 0) this.specialFood = null;
    }

    this.render();
  }

  createParticles(x, y, color) {
    for (let i = 0; i < 10; i++) {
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
    this.ctx.fillStyle = '#0a0a16';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Grid
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    this.ctx.lineWidth = 1;
    for (let r = 0; r < this.rows; r++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, r * this.gridSize);
      this.ctx.lineTo(this.canvas.width, r * this.gridSize);
      this.ctx.stroke();
    }
    for (let c = 0; c < this.cols; c++) {
      this.ctx.beginPath();
      this.ctx.moveTo(c * this.gridSize, 0);
      this.ctx.lineTo(c * this.gridSize, this.canvas.height);
      this.ctx.stroke();
    }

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

    // Draw Food
    if (this.food) {
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = '#00ffcc';
      this.ctx.fillStyle = '#00ffcc';
      this.ctx.beginPath();
      this.ctx.arc(
        this.food.x * this.gridSize + this.gridSize / 2,
        this.food.y * this.gridSize + this.gridSize / 2,
        this.gridSize / 2 - 2, 0, Math.PI * 2
      );
      this.ctx.fill();
    }

    // Draw Special Food
    if (this.specialFood) {
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = '#ff00ff';
      this.ctx.fillStyle = this.specialFood.type === 'multiplier' ? '#ff00ff' : '#ffff00';
      this.ctx.fillRect(
        this.specialFood.x * this.gridSize + 3,
        this.specialFood.y * this.gridSize + 3,
        this.gridSize - 6,
        this.gridSize - 6
      );
    }
    this.ctx.shadowBlur = 0;

    // Draw Snake
    this.snake.forEach((segment, index) => {
      this.ctx.shadowBlur = index === 0 ? 12 : 5;
      this.ctx.shadowColor = index === 0 ? '#00e5ff' : '#00a3ff';
      this.ctx.fillStyle = index === 0 ? '#ffffff' : `hsl(190, 100%, ${60 - index * 2}%)`;
      this.ctx.fillRect(
        segment.x * this.gridSize + 1,
        segment.y * this.gridSize + 1,
        this.gridSize - 2,
        this.gridSize - 2
      );
    });
    this.ctx.shadowBlur = 0;
  }

  gameOver() {
    clearInterval(this.timer);
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    clearInterval(this.timer);
    window.removeEventListener('keydown', this.keyHandler);
    this.canvas.remove();
  }
}

window.SnakeGame = SnakeGame;
