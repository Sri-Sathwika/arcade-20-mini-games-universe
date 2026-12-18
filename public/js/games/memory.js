// 7. Memory Matrix (Flip Card & Pattern Memory)
class MemoryGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'memory-game-container';
    this.container.appendChild(this.wrapper);

    this.icons = ['🚀', '👾', '⚡', '💣', '💎', '🔥', '🎮', '🛸'];
    this.cards = [];
    this.flipped = [];
    this.matched = [];
    this.score = 0;
    this.lock = false;
  }

  start() {
    this.score = 0;
    this.onScore(this.score);
    this.matched = [];
    this.flipped = [];
    this.lock = false;

    // Create pair array
    const deck = [...this.icons, ...this.icons].sort(() => Math.random() - 0.5);
    this.cards = deck.map((icon, id) => ({ id, icon, isFlipped: false }));

    this.render();
  }

  flipCard(id) {
    if (this.lock) return;
    const card = this.cards[id];
    if (card.isFlipped || this.matched.includes(id)) return;

    card.isFlipped = true;
    this.flipped.push(id);
    window.soundEngine.play('click');
    this.render();

    if (this.flipped.length === 2) {
      this.lock = true;
      const [id1, id2] = this.flipped;
      if (this.cards[id1].icon === this.cards[id2].icon) {
        this.matched.push(id1, id2);
        this.score += 20;
        this.onScore(this.score);
        window.soundEngine.play('score');
        this.flipped = [];
        this.lock = false;

        if (this.matched.length === this.cards.length) {
          window.soundEngine.play('win');
          setTimeout(() => this.onGameOver(this.score + 50), 600);
        }
      } else {
        setTimeout(() => {
          this.cards[id1].isFlipped = false;
          this.cards[id2].isFlipped = false;
          window.soundEngine.play('hit');
          this.flipped = [];
          this.lock = false;
          this.render();
        }, 800);
      }
    }
  }

  render() {
    let html = `<div class="memory-grid">`;
    this.cards.forEach((c) => {
      const isVisible = c.isFlipped || this.matched.includes(c.id);
      html += `
        <div class="memory-card ${isVisible ? 'flipped' : ''}" onclick="window.currentActiveGame.flipCard(${c.id})">
          <div class="card-inner">
            <div class="card-front">?</div>
            <div class="card-back">${c.icon}</div>
          </div>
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

window.MemoryGame = MemoryGame;
