// 6. 2048 Fusion
class Game2048 {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.size = 4;
    this.board = [];
    this.score = 0;
    this.previousState = null;

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'g2048-container';
    this.container.appendChild(this.wrapper);

    this.bindControls();
  }

  bindControls() {
    this.keyHandler = (e) => {
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': this.move('up'); break;
        case 'ArrowDown': case 's': case 'S': this.move('down'); break;
        case 'ArrowLeft': case 'a': case 'A': this.move('left'); break;
        case 'ArrowRight': case 'd': case 'D': this.move('right'); break;
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  start() {
    this.board = Array(this.size).fill(null).map(() => Array(this.size).fill(0));
    this.score = 0;
    this.onScore(this.score);
    this.spawnTile();
    this.spawnTile();
    this.render();
  }

  spawnTile() {
    const empty = [];
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.board[r][c] === 0) empty.push({ r, c });
      }
    }
    if (empty.length > 0) {
      const spot = empty[Math.floor(Math.random() * empty.length)];
      this.board[spot.r][spot.c] = Math.random() < 0.9 ? 2 : 4;
    }
  }

  move(direction) {
    this.previousState = JSON.parse(JSON.stringify(this.board));
    let moved = false;

    const rotate = (matrix) => matrix[0].map((_, i) => matrix.map(row => row[i]).reverse());

    let b = JSON.parse(JSON.stringify(this.board));

    // Rotate matrix to align direction with left sliding
    let rotations = 0;
    if (direction === 'up') rotations = 3;
    if (direction === 'right') rotations = 2;
    if (direction === 'down') rotations = 1;

    for (let i = 0; i < rotations; i++) b = rotate(b);

    // Slide & Merge left
    for (let r = 0; r < this.size; r++) {
      let row = b[r].filter(val => val !== 0);
      for (let c = 0; c < row.length - 1; c++) {
        if (row[c] === row[c + 1]) {
          row[c] *= 2;
          this.score += row[c];
          this.onScore(this.score);
          window.soundEngine.play('score');
          row.splice(c + 1, 1);
          moved = true;
        }
      }
      while (row.length < this.size) row.push(0);
      if (JSON.stringify(b[r]) !== JSON.stringify(row)) moved = true;
      b[r] = row;
    }

    // Un-rotate
    const unrotations = (4 - rotations) % 4;
    for (let i = 0; i < unrotations; i++) b = rotate(b);

    if (moved) {
      this.board = b;
      this.spawnTile();
      window.soundEngine.play('click');
      this.render();

      if (this.isGameOver()) {
        window.soundEngine.play('gameover');
        this.onGameOver(this.score);
      }
    }
  }

  isGameOver() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.board[r][c] === 0) return false;
        if (c < this.size - 1 && this.board[r][c] === this.board[r][c + 1]) return false;
        if (r < this.size - 1 && this.board[r][c] === this.board[r + 1][c]) return false;
      }
    }
    return true;
  }

  render() {
    const tileColors = {
      2: '#1a1f38', 4: '#282b52', 8: '#ff0055', 16: '#ff00aa',
      32: '#aa00ff', 64: '#7700ff', 128: '#00aeff', 256: '#00ffaa',
      512: '#ffff00', 1024: '#ffaa00', 2048: '#ff3300'
    };

    let html = `<div class="g2048-grid">`;
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const val = this.board[r][c];
        const color = tileColors[val] || '#ff0055';
        html += `<div class="g2048-tile" style="background:${val ? color : 'rgba(255,255,255,0.05)'}; color:${val > 4 ? '#fff' : '#00ffcc'}; box-shadow:${val ? '0 0 12px ' + color : 'none'}">
          ${val || ''}
        </div>`;
      }
    }
    html += `</div>`;
    this.wrapper.innerHTML = html;
  }

  destroy() {
    window.removeEventListener('keydown', this.keyHandler);
    this.wrapper.remove();
  }
}

window.Game2048 = Game2048;
