// 16. Cyber Bug Smasher (Whack-A-Mole)
class WhackAMoleGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.cols = 4;
    this.rows = 3;
    this.canvas.width = 540;
    this.canvas.height = 420;
    this.container.appendChild(this.canvas);

    this.score = 0;
    this.timeLeft = 45;
    this.combo = 0;
    this.maxCombo = 0;
    this.holes = [];
    this.particles = [];
    this.floatingTexts = [];
    this.gameLoop = null;
    this.timerInterval = null;
    this.spawnTimer = null;
    this.isPaused = false;

    this.initHoles();
    this.bindEvents();
  }

  initHoles() {
    this.holes = [];
    const cellW = this.canvas.width / this.cols;
    const cellH = (this.canvas.height - 40) / this.rows;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        this.holes.push({
          x: c * cellW + cellW / 2,
          y: r * cellH + cellH / 2 + 30,
          radius: 40,
          active: false,
          type: null, // 'normal', 'gold', 'bomb', 'glitch'
          timer: 0,
          maxTime: 0,
          popProgress: 0, // 0 to 1
          state: 'empty' // 'pop', 'active', 'hide'
        });
      }
    }
  }

  bindEvents() {
    this.clickHandler = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      this.holes.forEach(hole => {
        if (hole.active && hole.state !== 'hide') {
          const dist = Math.hypot(mx - hole.x, my - (hole.y - hole.popProgress * 30));
          if (dist <= hole.radius + 10) {
            this.smashHole(hole);
          }
        }
      });
    };
    this.canvas.addEventListener('mousedown', this.clickHandler);
  }

  smashHole(hole) {
    hole.active = false;
    hole.state = 'hide';

    if (hole.type === 'bomb') {
      this.score = Math.max(0, this.score - 50);
      this.combo = 0;
      window.soundEngine.play('hit');
      this.addFloatingText('-50 BOOM!', hole.x, hole.y - 40, '#ff3366');
      this.createParticles(hole.x, hole.y - 20, '#ff3366', 20);
    } else if (hole.type === 'gold') {
      this.combo++;
      const pts = 30 * Math.min(5, this.combo);
      this.score += pts;
      this.timeLeft += 2;
      window.soundEngine.play('powerup');
      this.addFloatingText(`+${pts} (+2s)`, hole.x, hole.y - 40, '#ffd700');
      this.createParticles(hole.x, hole.y - 20, '#ffd700', 25);
    } else if (hole.type === 'glitch') {
      this.combo++;
      const pts = 50;
      this.score += pts;
      window.soundEngine.play('score');
      this.addFloatingText(`+${pts} GLITCH!`, hole.x, hole.y - 40, '#ff00ff');
      this.createParticles(hole.x, hole.y - 20, '#ff00ff', 20);
    } else { // normal bug
      this.combo++;
      const pts = 10 * Math.min(5, this.combo);
      this.score += pts;
      window.soundEngine.play('laser');
      this.addFloatingText(`+${pts}`, hole.x, hole.y - 40, '#00ffcc');
      this.createParticles(hole.x, hole.y - 20, '#00ffcc', 15);
    }

    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    this.onScore(this.score);
  }

  addFloatingText(text, x, y, color) {
    this.floatingTexts.push({ text, x, y, color, opacity: 1.0, vy: -1.5 });
  }

  createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        life: 1.0
      });
    }
  }

  start() {
    this.score = 0;
    this.timeLeft = 45;
    this.combo = 0;
    this.maxCombo = 0;
    this.particles = [];
    this.floatingTexts = [];
    this.onScore(this.score);

    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.spawnTimer) clearInterval(this.spawnTimer);

    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      if (this.timeLeft <= 0) {
        this.gameOver();
      }
    }, 1000);

    this.spawnTimer = setInterval(() => {
      this.spawnBug();
    }, 650);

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

  spawnBug() {
    const inactiveHoles = this.holes.filter(h => !h.active);
    if (inactiveHoles.length === 0) return;

    const hole = inactiveHoles[Math.floor(Math.random() * inactiveHoles.length)];
    hole.active = true;
    hole.state = 'pop';
    hole.popProgress = 0;

    const rand = Math.random();
    if (rand < 0.15) {
      hole.type = 'bomb'; // Trap!
      hole.maxTime = 1.4;
    } else if (rand < 0.30) {
      hole.type = 'gold'; // Golden data bug
      hole.maxTime = 0.9;
    } else if (rand < 0.45) {
      hole.type = 'glitch'; // Fast pink glitch
      hole.maxTime = 0.7;
    } else {
      hole.type = 'normal'; // Standard cyber bug
      hole.maxTime = 1.2;
    }
    hole.timer = hole.maxTime;
  }

  tick(dt) {
    this.holes.forEach(hole => {
      if (hole.active) {
        if (hole.state === 'pop') {
          hole.popProgress += dt * 5;
          if (hole.popProgress >= 1) {
            hole.popProgress = 1;
            hole.state = 'active';
          }
        } else if (hole.state === 'active') {
          hole.timer -= dt;
          if (hole.timer <= 0) {
            hole.state = 'hide';
          }
        } else if (hole.state === 'hide') {
          hole.popProgress -= dt * 5;
          if (hole.popProgress <= 0) {
            hole.popProgress = 0;
            hole.active = false;
            hole.state = 'empty';
            if (hole.type !== 'bomb') {
              this.combo = 0; // Missed a bug
            }
          }
        }
      }
    });

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 2.5;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Floating text
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy;
      ft.opacity -= dt * 1.2;
      if (ft.opacity <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  render() {
    // Canvas BG
    this.ctx.fillStyle = '#0a0a1a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Header bar
    this.ctx.fillStyle = 'rgba(255,255,255,0.05)';
    this.ctx.fillRect(0, 0, this.canvas.width, 35);
    
    this.ctx.fillStyle = '#ff007f';
    this.ctx.font = 'bold 16px sans-serif';
    this.ctx.fillText(`TIME: ${this.timeLeft}s`, 15, 24);

    this.ctx.fillStyle = '#00ffcc';
    this.ctx.fillText(`SCORE: ${this.score}`, 180, 24);

    this.ctx.fillStyle = '#ffff00';
    this.ctx.fillText(`COMBO: ${this.combo}x`, 380, 24);

    // Draw Holes & Moles
    this.holes.forEach(hole => {
      // Draw Cyber Portal Hole
      this.ctx.save();
      this.ctx.translate(hole.x, hole.y);

      // Hole ring base
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = '#00e5ff';
      this.ctx.fillStyle = '#0f172a';
      this.ctx.beginPath();
      this.ctx.ellipse(0, 0, hole.radius, hole.radius * 0.4, 0, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.strokeStyle = '#00e5ff';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      this.ctx.shadowBlur = 0;

      // Draw Mole/Bug popping up
      if (hole.active && hole.popProgress > 0) {
        const offset = hole.popProgress * 35;
        this.ctx.save();
        // Clip to top half of hole to make it look like emerging from hole
        this.ctx.beginPath();
        this.ctx.rect(-hole.radius - 10, -80, (hole.radius + 10) * 2, 80);
        this.ctx.clip();

        let bugColor = '#00ffcc';
        let bugEye = '#000';
        let bugLabel = 'BUG';

        if (hole.type === 'bomb') {
          bugColor = '#ff3366';
          bugLabel = '⚠️';
        } else if (hole.type === 'gold') {
          bugColor = '#ffd700';
          bugLabel = '★';
        } else if (hole.type === 'glitch') {
          bugColor = '#ff00ff';
          bugLabel = '👾';
        }

        // Draw Bug Body
        this.ctx.shadowBlur = 12;
        this.ctx.shadowColor = bugColor;
        this.ctx.fillStyle = bugColor;
        this.ctx.beginPath();
        this.ctx.arc(0, -offset + 10, 25, 0, Math.PI * 2);
        this.ctx.fill();

        // Bug Antennae / Ears
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(-10, -offset - 10, 4, 0, Math.PI * 2);
        this.ctx.arc(10, -offset - 10, 4, 0, Math.PI * 2);
        this.ctx.fill();

        // Bug Symbol / Eyes
        this.ctx.fillStyle = '#000';
        this.ctx.font = 'bold 16px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(bugLabel, 0, -offset + 10);

        this.ctx.restore();
      }

      this.ctx.restore();
    });

    // Particles
    this.particles.forEach(p => {
      this.ctx.save();
      this.ctx.globalAlpha = p.life;
      this.ctx.fillStyle = p.color;
      this.ctx.shadowBlur = 8;
      this.ctx.shadowColor = p.color;
      this.ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
      this.ctx.restore();
    });

    // Floating Texts
    this.floatingTexts.forEach(ft => {
      this.ctx.save();
      this.ctx.globalAlpha = ft.opacity;
      this.ctx.fillStyle = ft.color;
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = ft.color;
      this.ctx.font = 'bold 18px monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(ft.text, ft.x, ft.y);
      this.ctx.restore();
    });
  }

  gameOver() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.spawnTimer) clearInterval(this.spawnTimer);
    if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
    this.gameLoop = null;

    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.spawnTimer) clearInterval(this.spawnTimer);
    if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
    this.canvas.removeEventListener('mousedown', this.clickHandler);
    this.canvas.remove();
  }
}

window.WhackAMoleGame = WhackAMoleGame;
