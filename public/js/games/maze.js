// 19. Procedural Cyber Maze Runner
class MazeRunnerGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;

    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 520;
    this.canvas.height = 520;
    this.container.appendChild(this.canvas);

    this.score = 0;
    this.level = 1;
    this.cols = 13;
    this.rows = 13;
    this.cellSize = 40;

    this.maze = [];
    this.player = { x: 1, y: 1 };
    this.exit = { x: 11, y: 11 };
    this.orbs = [];
    this.sentries = [];
    this.particles = [];
    this.trail = [];
    this.sentryTimer = null;
    this.gameLoop = null;

    this.bindControls();
  }

  bindControls() {
    this.keyHandler = (e) => {
      let dx = 0, dy = 0;
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': dy = -1; break;
        case 'ArrowDown': case 's': case 'S': dy = 1; break;
        case 'ArrowLeft': case 'a': case 'A': dx = -1; break;
        case 'ArrowRight': case 'd': case 'D': dx = 1; break;
      }
      if (dx !== 0 || dy !== 0) {
        e.preventDefault();
        this.movePlayer(dx, dy);
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  generateMaze(cols, rows) {
    this.cols = cols;
    this.rows = rows;
    this.cellSize = Math.floor(this.canvas.width / cols);

    // 1 = wall, 0 = path
    this.maze = Array.from({ length: rows }, () => Array(cols).fill(1));

    const stack = [];
    const startX = 1, startY = 1;
    this.maze[startY][startX] = 0;
    stack.push({ x: startX, y: startY });

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const neighbors = [];

      const dirs = [
        { dx: 0, dy: -2 },
        { dx: 0, dy: 2 },
        { dx: -2, dy: 0 },
        { dx: 2, dy: 0 }
      ];

      for (const d of dirs) {
        const nx = current.x + d.dx;
        const ny = current.y + d.dy;
        if (nx > 0 && nx < cols - 1 && ny > 0 && ny < rows - 1 && this.maze[ny][nx] === 1) {
          neighbors.push({ x: nx, y: ny, wallX: current.x + d.dx / 2, wallY: current.y + d.dy / 2 });
        }
      }

      if (neighbors.length > 0) {
        const next = neighbors[Math.floor(Math.random() * neighbors.length)];
        this.maze[next.wallY][next.wallX] = 0;
        this.maze[next.y][next.x] = 0;
        stack.push({ x: next.x, y: next.y });
      } else {
        stack.pop();
      }
    }

    this.player = { x: 1, y: 1 };
    this.exit = { x: cols - 2, y: rows - 2 };
    this.maze[this.exit.y][this.exit.x] = 0;

    // Spawn Data Orbs
    this.orbs = [];
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (this.maze[r][c] === 0 && !(c === 1 && r === 1) && !(c === this.exit.x && r === this.exit.y)) {
          if (Math.random() < 0.15) {
            this.orbs.push({ x: c, y: r, collected: false });
          }
        }
      }
    }

    // Spawn Sentries
    this.sentries = [];
    const sentryCount = Math.min(6, Math.floor(this.level + 1));
    for (let i = 0; i < sentryCount; i++) {
      let sx = Math.floor(Math.random() * (cols - 4)) + 2;
      let sy = Math.floor(Math.random() * (rows - 4)) + 2;
      if (this.maze[sy][sx] === 0 && (Math.abs(sx - 1) + Math.abs(sy - 1) > 5)) {
        this.sentries.push({ x: sx, y: sy, dirX: 1, dirY: 0 });
      }
    }
  }

  start() {
    this.score = 0;
    this.level = 1;
    this.trail = [];
    this.particles = [];
    this.onScore(this.score);

    this.generateMaze(13, 13);

    if (this.sentryTimer) clearInterval(this.sentryTimer);
    this.sentryTimer = setInterval(() => this.moveSentries(), 400);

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

  movePlayer(dx, dy) {
    const nx = this.player.x + dx;
    const ny = this.player.y + dy;

    if (this.maze[ny] && this.maze[ny][nx] === 0) {
      this.player.x = nx;
      this.player.y = ny;
      window.soundEngine.play('click');

      this.trail.push({ x: nx, y: ny, alpha: 1.0 });

      // Check Orbs
      this.orbs.forEach(orb => {
        if (!orb.collected && orb.x === nx && orb.y === ny) {
          orb.collected = true;
          this.score += 25;
          this.onScore(this.score);
          window.soundEngine.play('score');
          this.createParticles((nx + 0.5) * this.cellSize, (ny + 0.5) * this.cellSize, '#00ffcc');
        }
      });

      // Check Exit
      if (nx === this.exit.x && ny === this.exit.y) {
        this.levelUp();
      }

      // Check Sentries
      this.checkSentryCollision();
    }
  }

  moveSentries() {
    this.sentries.forEach(s => {
      const dirs = [
        { dx: 1, dy: 0 }, { dx: -1, dy: 0 },
        { dx: 0, dy: 1 }, { dx: 0, dy: -1 }
      ];
      // Try to continue current direction or pick valid random
      const validDirs = dirs.filter(d => this.maze[s.y + d.dy] && this.maze[s.y + d.dy][s.x + d.dx] === 0);
      if (validDirs.length > 0) {
        const chosen = validDirs[Math.floor(Math.random() * validDirs.length)];
        s.x += chosen.dx;
        s.y += chosen.dy;
      }
    });

    this.checkSentryCollision();
  }

  checkSentryCollision() {
    this.sentries.forEach(s => {
      if (s.x === this.player.x && s.y === this.player.y) {
        this.gameOver();
      }
    });
  }

  levelUp() {
    this.score += 100 * this.level;
    this.level++;
    this.onScore(this.score);
    window.soundEngine.play('powerup');

    const nextSize = Math.min(21, 13 + (this.level - 1) * 2);
    this.generateMaze(nextSize, nextSize);
  }

  createParticles(x, y, color) {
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

  tick(dt) {
    // Fade trail
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].alpha -= dt * 1.5;
      if (this.trail[i].alpha <= 0) this.trail.splice(i, 1);
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 2.5;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  render() {
    this.ctx.fillStyle = '#070714';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cs = this.cellSize;

    // Draw Maze Walls
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.maze[r][c] === 1) {
          this.ctx.fillStyle = '#1e293b';
          this.ctx.fillRect(c * cs, r * cs, cs, cs);
          this.ctx.strokeStyle = '#334155';
          this.ctx.lineWidth = 1;
          this.ctx.strokeRect(c * cs, r * cs, cs, cs);
        }
      }
    }

    // Draw Player Trail
    this.trail.forEach(t => {
      this.ctx.save();
      this.ctx.globalAlpha = t.alpha * 0.4;
      this.ctx.fillStyle = '#00e5ff';
      this.ctx.fillRect(t.x * cs + cs * 0.2, t.y * cs + cs * 0.2, cs * 0.6, cs * 0.6);
      this.ctx.restore();
    });

    // Draw Orbs
    this.orbs.forEach(orb => {
      if (!orb.collected) {
        this.ctx.save();
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#00ffcc';
        this.ctx.fillStyle = '#00ffcc';
        this.ctx.beginPath();
        this.ctx.arc((orb.x + 0.5) * cs, (orb.y + 0.5) * cs, cs * 0.2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      }
    });

    // Draw Exit Core Portal
    this.ctx.save();
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = '#ff00ff';
    this.ctx.fillStyle = '#ff00ff';
    this.ctx.fillRect(this.exit.x * cs + 4, this.exit.y * cs + 4, cs - 8, cs - 8);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 12px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('EXIT', (this.exit.x + 0.5) * cs, (this.exit.y + 0.5) * cs);
    this.ctx.restore();

    // Draw Sentries
    this.sentries.forEach(s => {
      this.ctx.save();
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = '#ff1744';
      this.ctx.fillStyle = '#ff1744';
      this.ctx.beginPath();
      this.ctx.arc((s.x + 0.5) * cs, (s.y + 0.5) * cs, cs * 0.35, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    });

    // Draw Player
    this.ctx.save();
    this.ctx.shadowBlur = 14;
    this.ctx.shadowColor = '#00e5ff';
    this.ctx.fillStyle = '#00e5ff';
    this.ctx.beginPath();
    this.ctx.arc((this.player.x + 0.5) * cs, (this.player.y + 0.5) * cs, cs * 0.35, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc((this.player.x + 0.5) * cs, (this.player.y + 0.5) * cs, cs * 0.15, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    // Draw Particles
    this.particles.forEach(p => {
      this.ctx.save();
      this.ctx.globalAlpha = p.life;
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      this.ctx.restore();
    });
  }

  gameOver() {
    if (this.sentryTimer) clearInterval(this.sentryTimer);
    if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
    this.gameLoop = null;

    window.soundEngine.play('hit');
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    if (this.sentryTimer) clearInterval(this.sentryTimer);
    if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
    window.removeEventListener('keydown', this.keyHandler);
    this.canvas.remove();
  }
}

window.MazeRunnerGame = MazeRunnerGame;
