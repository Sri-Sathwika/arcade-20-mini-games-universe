// 17. Tetris Block Master
class TetrisGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;

    this.wrapper = document.createElement('div');
    this.wrapper.style.display = 'flex';
    this.wrapper.style.gap = '20px';
    this.wrapper.style.alignItems = 'flex-start';
    this.wrapper.style.justifyContent = 'center';

    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.cols = 10;
    this.rows = 20;
    this.tileSize = 22;
    this.canvas.width = this.cols * this.tileSize;
    this.canvas.height = this.rows * this.tileSize;

    this.sidePanel = document.createElement('div');
    this.sidePanel.style.display = 'flex';
    this.sidePanel.style.flexDirection = 'column';
    this.sidePanel.style.gap = '15px';
    this.sidePanel.style.color = '#fff';
    this.sidePanel.style.fontFamily = 'monospace';

    this.nextCanvas = document.createElement('canvas');
    this.nextCanvas.width = 100;
    this.nextCanvas.height = 100;
    this.nextCtx = this.nextCanvas.getContext('2d');

    this.holdCanvas = document.createElement('canvas');
    this.holdCanvas.width = 100;
    this.holdCanvas.height = 100;
    this.holdCtx = this.holdCanvas.getContext('2d');

    this.sidePanel.innerHTML = `
      <div style="background:rgba(255,255,255,0.05); padding:10px; border-radius:8px; text-align:center;">
        <div style="font-size:12px; color:#888;">NEXT</div>
        <div id="tetris-next-container"></div>
      </div>
      <div style="background:rgba(255,255,255,0.05); padding:10px; border-radius:8px; text-align:center;">
        <div style="font-size:12px; color:#888;">HOLD (C)</div>
        <div id="tetris-hold-container"></div>
      </div>
      <div style="background:rgba(255,255,255,0.05); padding:10px; border-radius:8px; text-align:center;">
        <div style="font-size:12px; color:#888;">LINES</div>
        <div id="tetris-lines" style="font-size:18px; color:#00ffcc; font-weight:bold;">0</div>
      </div>
      <div style="background:rgba(255,255,255,0.05); padding:10px; border-radius:8px; text-align:center;">
        <div style="font-size:12px; color:#888;">LEVEL</div>
        <div id="tetris-level" style="font-size:18px; color:#ff00ff; font-weight:bold;">1</div>
      </div>
    `;

    this.wrapper.appendChild(this.canvas);
    this.wrapper.appendChild(this.sidePanel);
    this.container.appendChild(this.wrapper);

    this.sidePanel.querySelector('#tetris-next-container').appendChild(this.nextCanvas);
    this.sidePanel.querySelector('#tetris-hold-container').appendChild(this.holdCanvas);

    this.SHAPES = {
      I: { shape: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], color: '#00e5ff' },
      J: { shape: [[1,0,0],[1,1,1],[0,0,0]], color: '#2b5cff' },
      L: { shape: [[0,0,1],[1,1,1],[0,0,0]], color: '#ff9100' },
      O: { shape: [[1,1],[1,1]], color: '#ffea00' },
      S: { shape: [[0,1,1],[1,1,0],[0,0,0]], color: '#00e676' },
      T: { shape: [[0,1,0],[1,1,1],[0,0,0]], color: '#d500f9' },
      Z: { shape: [[1,1,0],[0,1,1],[0,0,0]], color: '#ff1744' }
    };

    this.grid = [];
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.current = null;
    this.next = null;
    this.hold = null;
    this.canHold = true;
    this.dropInterval = 800; // ms
    this.lastDrop = 0;
    this.particles = [];
    this.animLoop = null;

    this.bindControls();
  }

  bindControls() {
    this.keyHandler = (e) => {
      if (!this.current) return;
      switch (e.key) {
        case 'ArrowLeft': case 'a': case 'A':
          this.move(-1);
          break;
        case 'ArrowRight': case 'd': case 'D':
          this.move(1);
          break;
        case 'ArrowDown': case 's': case 'S':
          this.drop();
          this.score += 1;
          this.onScore(this.score);
          break;
        case 'ArrowUp': case 'w': case 'W':
          this.rotate();
          break;
        case ' ':
          e.preventDefault();
          this.hardDrop();
          break;
        case 'c': case 'C': case 'Shift':
          this.holdPiece();
          break;
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  initGrid() {
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
  }

  getRandomPiece() {
    const keys = Object.keys(this.SHAPES);
    const key = keys[Math.floor(Math.random() * keys.length)];
    const shape = this.SHAPES[key].shape.map(row => [...row]);
    return {
      type: key,
      shape: shape,
      color: this.SHAPES[key].color,
      x: Math.floor((this.cols - shape[0].length) / 2),
      y: 0
    };
  }

  start() {
    this.initGrid();
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.dropInterval = 800;
    this.hold = null;
    this.canHold = true;
    this.particles = [];

    this.current = this.getRandomPiece();
    this.next = this.getRandomPiece();
    this.onScore(this.score);

    this.updateUI();

    let lastTime = performance.now();
    const update = (now) => {
      const dt = now - lastTime;
      lastTime = now;

      this.lastDrop += dt;
      if (this.lastDrop > this.dropInterval) {
        this.drop();
        this.lastDrop = 0;
      }

      this.updateParticles();
      this.render();
      this.renderSide();

      if (this.animLoop) {
        this.animLoop = requestAnimationFrame(update);
      }
    };
    this.animLoop = requestAnimationFrame(update);
  }

  collide(piece, offsetX = 0, offsetY = 0) {
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) {
          const newX = piece.x + c + offsetX;
          const newY = piece.y + r + offsetY;
          if (newX < 0 || newX >= this.cols || newY >= this.rows) return true;
          if (newY >= 0 && this.grid[newY][newX]) return true;
        }
      }
    }
    return false;
  }

  move(dir) {
    if (!this.collide(this.current, dir, 0)) {
      this.current.x += dir;
      window.soundEngine.play('click');
    }
  }

  rotate() {
    const s = this.current.shape;
    const N = s.length;
    const rotated = Array.from({ length: N }, () => Array(N).fill(0));
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        rotated[c][N - 1 - r] = s[r][c];
      }
    }
    const prevShape = this.current.shape;
    this.current.shape = rotated;

    // Wall kick simple check
    if (this.collide(this.current)) {
      if (!this.collide(this.current, -1, 0)) this.current.x -= 1;
      else if (!this.collide(this.current, 1, 0)) this.current.x += 1;
      else this.current.shape = prevShape;
    } else {
      window.soundEngine.play('click');
    }
  }

  drop() {
    if (!this.collide(this.current, 0, 1)) {
      this.current.y++;
    } else {
      this.lockPiece();
    }
  }

  hardDrop() {
    let drops = 0;
    while (!this.collide(this.current, 0, 1)) {
      this.current.y++;
      drops++;
    }
    this.score += drops * 2;
    this.onScore(this.score);
    window.soundEngine.play('hit');
    this.lockPiece();
  }

  holdPiece() {
    if (!this.canHold) return;
    window.soundEngine.play('powerup');
    if (!this.hold) {
      this.hold = {
        type: this.current.type,
        shape: this.SHAPES[this.current.type].shape.map(r => [...r]),
        color: this.SHAPES[this.current.type].color
      };
      this.current = this.next;
      this.next = this.getRandomPiece();
    } else {
      const tempType = this.current.type;
      this.current = {
        type: this.hold.type,
        shape: this.SHAPES[this.hold.type].shape.map(r => [...r]),
        color: this.SHAPES[this.hold.type].color,
        x: Math.floor((this.cols - this.SHAPES[this.hold.type].shape[0].length) / 2),
        y: 0
      };
      this.hold = {
        type: tempType,
        shape: this.SHAPES[tempType].shape.map(r => [...r]),
        color: this.SHAPES[tempType].color
      };
    }
    this.canHold = false;
  }

  lockPiece() {
    this.current.shape.forEach((row, r) => {
      row.forEach((val, c) => {
        if (val) {
          const gridY = this.current.y + r;
          const gridX = this.current.x + c;
          if (gridY >= 0 && gridY < this.rows) {
            this.grid[gridY][gridX] = this.current.color;
          }
        }
      });
    });

    this.checkLines();
    this.canHold = true;
    this.current = this.next;
    this.next = this.getRandomPiece();

    if (this.collide(this.current)) {
      this.gameOver();
    }
  }

  checkLines() {
    let cleared = 0;
    for (let r = this.rows - 1; r >= 0; r--) {
      if (this.grid[r].every(cell => cell !== 0)) {
        this.grid.splice(r, 1);
        this.grid.unshift(Array(this.cols).fill(0));
        cleared++;
        r++; // recheck same row index

        // Add line clear particles across row
        for (let c = 0; c < this.cols; c++) {
          this.createLineParticles(c * this.tileSize + 11, (r) * this.tileSize + 11);
        }
      }
    }

    if (cleared > 0) {
      const lineScores = [0, 100, 300, 500, 800];
      this.score += (lineScores[cleared] || cleared * 200) * this.level;
      this.lines += cleared;
      this.level = Math.floor(this.lines / 10) + 1;
      this.dropInterval = Math.max(100, 800 - (this.level - 1) * 70);

      this.onScore(this.score);
      this.updateUI();

      if (cleared === 4) {
        window.soundEngine.play('powerup');
      } else {
        window.soundEngine.play('score');
      }
    }
  }

  createLineParticles(x, y) {
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        color: '#00ffcc',
        life: 1.0
      });
    }
  }

  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  updateUI() {
    const linesEl = this.sidePanel.querySelector('#tetris-lines');
    const levelEl = this.sidePanel.querySelector('#tetris-level');
    if (linesEl) linesEl.textContent = this.lines;
    if (levelEl) levelEl.textContent = this.level;
  }

  renderSide() {
    // Render Next
    this.nextCtx.fillStyle = '#0a0a1a';
    this.nextCtx.fillRect(0, 0, 100, 100);
    if (this.next) {
      this.drawMiniPiece(this.nextCtx, this.next.shape, this.next.color);
    }

    // Render Hold
    this.holdCtx.fillStyle = '#0a0a1a';
    this.holdCtx.fillRect(0, 0, 100, 100);
    if (this.hold) {
      this.drawMiniPiece(this.holdCtx, this.hold.shape, this.hold.color);
    }
  }

  drawMiniPiece(ctx, shape, color) {
    const size = 18;
    const offsetX = (100 - shape[0].length * size) / 2;
    const offsetY = (100 - shape.length * size) / 2;
    ctx.shadowBlur = 6;
    ctx.shadowColor = color;
    ctx.fillStyle = color;
    shape.forEach((row, r) => {
      row.forEach((val, c) => {
        if (val) {
          ctx.fillRect(offsetX + c * size, offsetY + r * size, size - 2, size - 2);
        }
      });
    });
    ctx.shadowBlur = 0;
  }

  render() {
    this.ctx.fillStyle = '#0a0a1a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Grid lines
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    this.ctx.lineWidth = 1;
    for (let r = 0; r < this.rows; r++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, r * this.tileSize);
      this.ctx.lineTo(this.canvas.width, r * this.tileSize);
      this.ctx.stroke();
    }
    for (let c = 0; c < this.cols; c++) {
      this.ctx.beginPath();
      this.ctx.moveTo(c * this.tileSize, 0);
      this.ctx.lineTo(c * this.tileSize, this.canvas.height);
      this.ctx.stroke();
    }

    // Draw Locked blocks
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c]) {
          this.ctx.shadowBlur = 4;
          this.ctx.shadowColor = this.grid[r][c];
          this.ctx.fillStyle = this.grid[r][c];
          this.ctx.fillRect(c * this.tileSize + 1, r * this.tileSize + 1, this.tileSize - 2, this.tileSize - 2);
        }
      }
    }
    this.ctx.shadowBlur = 0;

    // Draw Ghost piece
    if (this.current) {
      let ghostY = this.current.y;
      while (!this.collide(this.current, 0, ghostY - this.current.y + 1)) {
        ghostY++;
      }
      this.ctx.strokeStyle = this.current.color;
      this.ctx.lineWidth = 1;
      this.ctx.globalAlpha = 0.35;
      this.current.shape.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val) {
            this.ctx.strokeRect(
              (this.current.x + c) * this.tileSize + 1,
              (ghostY + r) * this.tileSize + 1,
              this.tileSize - 2,
              this.tileSize - 2
            );
          }
        });
      });
      this.ctx.globalAlpha = 1.0;

      // Draw Active piece
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = this.current.color;
      this.ctx.fillStyle = this.current.color;
      this.current.shape.forEach((row, r) => {
        row.forEach((val, c) => {
          if (val) {
            this.ctx.fillRect(
              (this.current.x + c) * this.tileSize + 1,
              (this.current.y + r) * this.tileSize + 1,
              this.tileSize - 2,
              this.tileSize - 2
            );
          }
        });
      });
      this.ctx.shadowBlur = 0;
    }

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
    if (this.animLoop) cancelAnimationFrame(this.animLoop);
    this.animLoop = null;
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    if (this.animLoop) cancelAnimationFrame(this.animLoop);
    window.removeEventListener('keydown', this.keyHandler);
    this.wrapper.remove();
  }
}

window.TetrisGame = TetrisGame;
