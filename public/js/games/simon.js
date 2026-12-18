// 12. Simon Synth Memory
class SimonGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'simon-game-container';
    this.container.appendChild(this.wrapper);

    this.sequence = [];
    this.playerStep = 0;
    this.score = 0;
    this.isPlayingSequence = false;
    this.pads = ['red', 'green', 'blue', 'yellow'];
  }

  start() {
    this.sequence = [];
    this.playerStep = 0;
    this.score = 0;
    this.onScore(this.score);
    this.render();
    setTimeout(() => this.nextRound(), 600);
  }

  nextRound() {
    this.playerStep = 0;
    const nextPad = Math.floor(Math.random() * 4);
    this.sequence.push(nextPad);
    this.playSequence();
  }

  async playSequence() {
    this.isPlayingSequence = true;
    this.render();

    for (let i = 0; i < this.sequence.length; i++) {
      await new Promise(res => setTimeout(res, 350));
      this.flashPad(this.sequence[i]);
      await new Promise(res => setTimeout(res, 400));
    }

    this.isPlayingSequence = false;
    this.render();
  }

  flashPad(index) {
    const padEl = document.getElementById(`simon-pad-${index}`);
    if (padEl) {
      padEl.classList.add('active');
      const soundTypes = ['laser', 'score', 'powerup', 'clear'];
      window.soundEngine.play(soundTypes[index]);
      setTimeout(() => padEl.classList.remove('active'), 300);
    }
  }

  handlePadClick(index) {
    if (this.isPlayingSequence) return;

    this.flashPad(index);

    if (index === this.sequence[this.playerStep]) {
      this.playerStep++;
      if (this.playerStep === this.sequence.length) {
        this.score += 25;
        this.onScore(this.score);
        window.soundEngine.play('score');
        setTimeout(() => this.nextRound(), 800);
      }
    } else {
      window.soundEngine.play('gameover');
      this.onGameOver(this.score);
    }
  }

  render() {
    let html = `
      <div class="simon-status">${this.isPlayingSequence ? 'LISTEN & MEMORIZE...' : 'YOUR TURN! REPEAT SEQUENCE'}</div>
      <div class="simon-board">
    `;
    this.pads.forEach((color, idx) => {
      html += `
        <div id="simon-pad-${idx}" 
             class="simon-pad ${color} ${this.isPlayingSequence ? 'disabled' : ''}" 
             onclick="window.currentActiveGame.handlePadClick(${idx})">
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

window.SimonGame = SimonGame;
