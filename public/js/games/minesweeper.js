// 11. Cyber Minesweeper
class MinesweeperGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;

    this.rows = 9;
    this.cols = 9;
    this.minesCount = 10;
    this.board = [];
    this.flagged = new Set();
    this.revealed = new Set();
    this.score = 0;
    this.timer = 0;
    this.timerInterval = null;
    this.firstClick = true;

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'ms-game-container';
    this.container.appendChild(this.wrapper);
  }

  start() {
    this.flagged.clear();
    this.revealed.clear();
    this.score = 0;
    this.timer = 0;
    this.firstClick = true;
    this.onScore(this.score);

    if (this.timerInterval) clearInterval(this.timerInterval);

    this.initBoard();
    this.render();
  }

  initBoard() {
    this.board = Array(this.rows).fill(null).map(() => Array(this.cols).fill(0));
  }

  placeMines(firstR, firstC) {
    let placed = 0;
    while (placed < this.minesCount) {
      const r = Math.floor(Math.random() * this.rows);
      const c = Math.floor(Math.random() * this.cols);

      // Don't place on first clicked spot
      if (this.board[r][c] !== 'M' && !(r === firstR && c === firstC)) {
        this.board[r][c] = 'M';
        placed++;
      }
    }

    // Calculate numbers
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c] === 'M') continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols && this.board[nr][nc] === 'M') {
              count++;
            }
          }
        }
        this.board[r][c] = count;
      }
    }
  }

  clickCell(r, c) {
    const key = `${r},${c}`;
    if (this.flagged.has(key) || this.revealed.has(key)) return;

    if (this.firstClick) {
      this.firstClick = false;
      this.placeMines(r, c);
      this.timerInterval = setInterval(() => {
        this.timer++;
      }, 1000);
    }

    if (this.board[r][c] === 'M') {
      // Mine Boom!
      window.soundEngine.play('explosion');
      this.revealAllMines();
      clearInterval(this.timerInterval);
      this.onGameOver(this.score);
      return;
    }

    this.revealRecursive(r, c);
    window.soundEngine.play('click');

    this.score = this.revealed.size * 10;
    this.onScore(this.score);

    // Win check
    if (this.revealed.size === (this.rows * this.cols - this.minesCount)) {
      clearInterval(this.timerInterval);
      window.soundEngine.play('win');
      this.score += 200;
      this.onScore(this.score);
      setTimeout(() => this.onGameOver(this.score), 1000);
    }

    this.render();
  }

  flagCell(r, c, e) {
    if (e) e.preventDefault();
    const key = `${r},${c}`;
    if (this.revealed.has(key)) return;

    if (this.flagged.has(key)) {
      this.flagged.delete(key);
    } else {
      if (this.flagged.size < this.minesCount) {
        this.flagged.add(key);
        window.soundEngine.play('click');
      }
    }
    this.render();
  }

  revealRecursive(r, c) {
    const key = `${r},${c}`;
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) return;
    if (this.revealed.has(key) || this.flagged.has(key)) return;

    this.revealed.add(key);

    if (this.board[r][c] === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr !== 0 || dc !== 0) {
            this.revealRecursive(r + dr, c + dc);
          }
        }
      }
    }
  }

  revealAllMines() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c] === 'M') {
          this.revealed.add(`${r},${c}`);
        }
      }
    }
    this.render();
  }

  render() {
    let html = `
      <div class="ms-header">
        <div class="ms-counter">💣 ${this.minesCount - this.flagged.size}</div>
        <div class="ms-counter">⏱️ ${this.timer}s</div>
      </div>
      <div class="ms-grid">
    `;

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const key = `${r},${c}`;
        const isRev = this.revealed.has(key);
        const isFlag = this.flagged.has(key);
        const val = this.board[r][c];

        let content = '';
        let cellClass = 'ms-cell';

        if (isRev) {
          cellClass += ' revealed';
          if (val === 'M') {
            content = '💣';
            cellClass += ' mine';
          } else if (val > 0) {
            content = val;
            cellClass += ` val-${val}`;
          }
        } else if (isFlag) {
          content = '🚩';
          cellClass += ' flagged';
        }

        html += `<div class="${cellClass}" onclick="window.currentActiveGame.clickCell(${r},${c})" oncontextmenu="window.currentActiveGame.flagCell(${r},${c},event)">${content}</div>`;
      }
    }
    html += `</div>`;
    this.wrapper.innerHTML = html;
  }

  destroy() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.wrapper.remove();
  }
}

window.MinesweeperGame = MinesweeperGame;
