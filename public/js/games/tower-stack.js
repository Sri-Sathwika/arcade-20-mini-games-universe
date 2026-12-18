// 9. Tower Bloxx Stacker
class TowerStackGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 400;
    this.canvas.height = 540;
    this.container.appendChild(this.canvas);

    this.stack = [];
    this.currentBlock = null;
    this.score = 0;
    this.combo = 0;
    this.cameraY = 0;
    this.targetCameraY = 0;
    this.direction = 1;
    this.speed = 3;
    this.isRunning = false;

    this.bindControls();
  }

  bindControls() {
    this.clickHandler = () => this.dropBlock();
    this.keyHandler = (e) => {
      if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.dropBlock();
      }
    };
    this.canvas.addEventListener('click', this.clickHandler);
    window.addEventListener('keydown', this.keyHandler);
  }

  start() {
    this.stack = [
      { x: 100, y: 460, w: 200, h: 30, color: '#ff0055' }
    ];
    this.score = 0;
    this.combo = 0;
    this.cameraY = 0;
    this.targetCameraY = 0;
    this.speed = 3;
    this.isRunning = true;
    this.onScore(this.score);

    this.spawnBlock();
    this.loop();
  }

  spawnBlock() {
    const prev = this.stack[this.stack.length - 1];
    this.currentBlock = {
      x: 0,
      y: prev.y - 30,
      w: prev.w,
      h: 30,
      color: `hsl(${(this.stack.length * 25) % 360}, 100%, 55%)`
    };
    this.direction = 1;
  }

  dropBlock() {
    if (!this.isRunning || !this.currentBlock) return;

    const prev = this.stack[this.stack.length - 1];
    const diff = this.currentBlock.x - prev.x;

    if (Math.abs(diff) < 4) {
      // Perfect Drop!
      this.currentBlock.x = prev.x;
      this.combo++;
      this.score += 20 * this.combo;
      window.soundEngine.play('score');
    } else if (Math.abs(diff) >= prev.w) {
      // Completely missed!
      this.gameOver();
      return;
    } else {
      // Partial Drop: Cut block width
      this.combo = 0;
      this.score += 10;
      if (diff > 0) {
        this.currentBlock.w = prev.w - diff;
      } else {
        this.currentBlock.w = prev.w + diff;
        this.currentBlock.x = prev.x;
      }
      window.soundEngine.play('hit');
    }

    this.stack.push(this.currentBlock);
    this.onScore(this.score);

    if (this.stack.length > 6) {
      this.targetCameraY += 30;
    }

    this.speed = Math.min(8, 3 + this.stack.length * 0.15);
    this.spawnBlock();
  }

  loop() {
    if (!this.isRunning) return;
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }

  update() {
    // Smooth camera shift
    this.cameraY += (this.targetCameraY - this.cameraY) * 0.1;

    // Move current sliding block
    if (this.currentBlock) {
      this.currentBlock.x += this.speed * this.direction;
      if (this.currentBlock.x <= 0) {
        this.currentBlock.x = 0;
        this.direction = 1;
      } else if (this.currentBlock.x + this.currentBlock.w >= this.canvas.width) {
        this.currentBlock.x = this.canvas.width - this.currentBlock.w;
        this.direction = -1;
      }
    }
  }

  render() {
    this.ctx.fillStyle = '#080816';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.save();
    this.ctx.translate(0, this.cameraY);

    // Draw Stacked Blocks
    this.stack.forEach((b, idx) => {
      this.ctx.fillStyle = b.color;
      this.ctx.shadowBlur = 8;
      this.ctx.shadowColor = b.color;
      this.ctx.fillRect(b.x, b.y, b.w, b.h);
      this.ctx.strokeStyle = '#ffffff';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(b.x, b.y, b.w, b.h);
    });

    // Draw Current Moving Block
    if (this.currentBlock) {
      this.ctx.fillStyle = this.currentBlock.color;
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = this.currentBlock.color;
      this.ctx.fillRect(this.currentBlock.x, this.currentBlock.y, this.currentBlock.w, this.currentBlock.h);
    }

    this.ctx.restore();
    this.ctx.shadowBlur = 0;
  }

  gameOver() {
    this.isRunning = false;
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    this.isRunning = false;
    this.canvas.removeEventListener('click', this.clickHandler);
    window.removeEventListener('keydown', this.keyHandler);
    this.canvas.remove();
  }
}

window.TowerStackGame = TowerStackGame;
