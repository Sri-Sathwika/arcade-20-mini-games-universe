// 14. Cipher Master (Word & Code Scramble)
class WordScrambleGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'ws-game-container';
    this.container.appendChild(this.wrapper);

    this.words = [
      { word: 'CYBERSPACE', hint: 'Virtual digital world' },
      { word: 'ALGORITHM', hint: 'Step-by-step problem solver' },
      { word: 'PIXEL', hint: 'Smallest element of a display' },
      { word: 'BITCOIN', hint: 'Decentralized digital currency' },
      { word: 'METAVERSE', hint: '3D virtual shared space' },
      { word: 'FULLSTACK', hint: 'Front and back end engineer' },
      { word: 'DATABASE', hint: 'Structured collection of data' },
      { word: 'FIREWALL', hint: 'Network security shield' },
      { word: 'QUANTUM', hint: 'Physics of subatomic scale' },
      { word: 'JAVASCRIPT', hint: 'Language of the web' }
    ];

    this.currentIdx = 0;
    this.scrambled = '';
    this.guess = '';
    this.score = 0;
    this.streak = 0;
  }

  start() {
    this.words = this.words.sort(() => Math.random() - 0.5);
    this.currentIdx = 0;
    this.score = 0;
    this.streak = 0;
    this.onScore(this.score);
    this.loadWord();
  }

  loadWord() {
    if (this.currentIdx >= this.words.length) {
      window.soundEngine.play('win');
      this.score += 100;
      this.onScore(this.score);
      this.onGameOver(this.score);
      return;
    }

    const item = this.words[this.currentIdx];
    this.scrambled = item.word.split('').sort(() => Math.random() - 0.5).join('');
    this.guess = '';
    this.render();
  }

  submitGuess() {
    const input = document.getElementById('ws-input');
    if (!input) return;
    const val = input.value.trim().toUpperCase();

    if (val === this.words[this.currentIdx].word) {
      this.streak++;
      this.score += 50 + this.streak * 10;
      this.onScore(this.score);
      window.soundEngine.play('score');
      this.currentIdx++;
      this.loadWord();
    } else {
      window.soundEngine.play('hit');
      input.classList.add('shake');
      setTimeout(() => input.classList.remove('shake'), 400);
    }
  }

  render() {
    const item = this.words[this.currentIdx];
    let html = `
      <div class="ws-card">
        <div class="ws-hint">💡 HINT: ${item.hint}</div>
        <div class="ws-scrambled">${this.scrambled}</div>
        <div class="ws-form">
          <input type="text" id="ws-input" class="ws-input" placeholder="DECODE THE WORD..." autofocus onkeydown="if(event.key==='Enter') window.currentActiveGame.submitGuess()" />
          <button class="arcade-btn" onclick="window.currentActiveGame.submitGuess()">SUBMIT</button>
        </div>
        <div class="ws-streak">CURRENT STREAK: 🔥 ${this.streak}</div>
      </div>
    `;
    this.wrapper.innerHTML = html;
  }

  destroy() {
    this.wrapper.remove();
  }
}

window.WordScrambleGame = WordScrambleGame;
