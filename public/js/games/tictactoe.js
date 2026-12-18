// 10. Tic-Tac-Toe Royale
class TicTacToeGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'ttt-game-container';
    this.container.appendChild(this.wrapper);

    this.board = Array(9).fill(null);
    this.turn = 'X'; // Human player
    this.vsAI = true;
    this.score = 0;
    this.wins = 0;
  }

  start() {
    this.board = Array(9).fill(null);
    this.turn = 'X';
    this.score = 0;
    this.onScore(this.score);
    this.render();
  }

  makeMove(index) {
    if (this.board[index] || this.checkWinner(this.board)) return;

    this.board[index] = this.turn;
    window.soundEngine.play('click');

    const win = this.checkWinner(this.board);
    if (win) {
      this.handleEnd(win);
      return;
    }

    if (this.board.every(cell => cell !== null)) {
      this.handleEnd('draw');
      return;
    }

    this.turn = this.turn === 'X' ? 'O' : 'X';
    this.render();

    if (this.vsAI && this.turn === 'O') {
      setTimeout(() => this.aiMove(), 350);
    }
  }

  aiMove() {
    // Minimax AI
    let bestScore = -Infinity;
    let move = -1;

    for (let i = 0; i < 9; i++) {
      if (!this.board[i]) {
        this.board[i] = 'O';
        let score = this.minimax(this.board, 0, false);
        this.board[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }

    if (move !== -1) {
      this.makeMove(move);
    }
  }

  minimax(board, depth, isMaximizing) {
    const winner = this.checkWinner(board);
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (board.every(c => c !== null)) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (!board[i]) {
          board[i] = 'O';
          let score = this.minimax(board, depth + 1, false);
          board[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (!board[i]) {
          board[i] = 'X';
          let score = this.minimax(board, depth + 1, true);
          board[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }

  checkWinner(b) {
    const lines = [
      [0,1,2], [3,4,5], [6,7,8],
      [0,3,6], [1,4,7], [2,5,8],
      [0,4,8], [2,4,6]
    ];
    for (let l of lines) {
      const [a, bIdx, c] = l;
      if (b[a] && b[a] === b[bIdx] && b[a] === b[c]) {
        return b[a];
      }
    }
    return null;
  }

  handleEnd(result) {
    this.render();
    if (result === 'X') {
      this.wins++;
      this.score = this.wins * 100;
      this.onScore(this.score);
      window.soundEngine.play('win');
      setTimeout(() => this.start(), 1200);
    } else if (result === 'O') {
      window.soundEngine.play('gameover');
      this.onGameOver(this.score);
    } else {
      window.soundEngine.play('clear');
      setTimeout(() => this.start(), 1200);
    }
  }

  render() {
    let html = `
      <div class="ttt-mode-bar">
        <button class="arcade-btn-sm ${this.vsAI ? 'active' : ''}" onclick="window.currentActiveGame.vsAI = true; window.currentActiveGame.start();">vs AI</button>
        <button class="arcade-btn-sm ${!this.vsAI ? 'active' : ''}" onclick="window.currentActiveGame.vsAI = false; window.currentActiveGame.start();">Pass & Play</button>
      </div>
      <div class="ttt-grid">
    `;
    this.board.forEach((val, idx) => {
      html += `
        <div class="ttt-cell ${val || ''}" onclick="window.currentActiveGame.makeMove(${idx})">
          ${val === 'X' ? '<span class="ttt-x">✕</span>' : val === 'O' ? '<span class="ttt-o">◯</span>' : ''}
        </div>
      `;
    });
    html += `</div>`;
    this.wrapper.innerHTML = html;
  }

  destroy() {
    this.wrapper.remove();
  }
}

window.TicTacToeGame = TicTacToeGame;
