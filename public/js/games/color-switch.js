// 5. Color Catcher
class ColorSwitchGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 400;
    this.canvas.height = 540;
    this.container.appendChild(this.canvas);

    this.colors = ['#ff0055', '#00ffaa', '#00aeff', '#ffff00'];
    this.wheelRotation = 0; // 0, 1, 2, 3 quarter positions
    this.wheelRadius = 60;
    this.items = [];
    this.particles = [];
    this.score = 0;
    this.lives = 3;
    this.spawnTimer = 0;
    this.isRunning = false;

    this.bindControls();
  }

  bindControls() {
    this.clickHandler = () => this.rotateWheel();
    this.keyHandler = (e) => {
      if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.rotateWheel(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.rotateWheel(-1);
      }
    };
    this.canvas.addEventListener('click', this.clickHandler);
    window.addEventListener('keydown', this.keyHandler);
  }

  rotateWheel(dir = 1) {
    if (!this.isRunning) return;
    this.wheelRotation = (this.wheelRotation + dir + 4) % 4;
    window.soundEngine.play('click');
  }

  start() {
    this.wheelRotation = 0;
    this.items = [];
    this.particles = [];
    this.score = 0;
    this.lives = 3;
    this.spawnTimer = 0;
    this.isRunning = true;
    this.onScore(this.score);

    this.loop();
  }

  loop() {
    if (!this.isRunning) return;
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }

  update() {
    this.spawnTimer++;
    if (this.spawnTimer % 60 === 0) {
      const randomColorIndex = Math.floor(Math.random() * this.colors.length);
      this.items.push({
        y: -20,
        colorIndex: randomColorIndex,
        speed: 3 + Math.min(5, this.score / 50)
      });
    }

    const wheelY = this.canvas.height - 100;
    const wheelX = this.canvas.width / 2;

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.y += item.speed;

      // Check collision with wheel top
      if (item.y >= wheelY - this.wheelRadius && item.y <= wheelY - this.wheelRadius + 20) {
        // Top segment of wheel corresponds to top arc (wheelRotation)
        const activeColorIndex = (4 - this.wheelRotation) % 4;
        
        if (item.colorIndex === activeColorIndex) {
          this.score += 10;
          this.onScore(this.score);
          window.soundEngine.play('score');
          this.addExplosion(wheelX, wheelY - this.wheelRadius, this.colors[item.colorIndex]);
        } else {
          this.lives--;
          window.soundEngine.play('hit');
          if (this.lives <= 0) {
            this.gameOver();
            return;
          }
        }
        this.items.splice(i, 1);
      }
    }
  }

  addExplosion(x, y, color) {
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        color,
        life: 1.0
      });
    }
  }

  render() {
    this.ctx.fillStyle = '#0a081a';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cx = this.canvas.width / 2;
    const cy = this.canvas.height - 100;

    // Draw Wheel Segments
    for (let i = 0; i < 4; i++) {
      const colorIdx = (i + this.wheelRotation) % 4;
      const startAngle = (i * Math.PI / 2) - Math.PI / 2;
      const endAngle = startAngle + Math.PI / 2;

      this.ctx.beginPath();
      this.ctx.moveTo(cx, cy);
      this.ctx.arc(cx, cy, this.wheelRadius, startAngle, endAngle);
      this.ctx.closePath();
      this.ctx.fillStyle = this.colors[colorIdx];
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = this.colors[colorIdx];
      this.ctx.fill();
    }
    this.ctx.shadowBlur = 0;

    // Center cap of wheel
    this.ctx.fillStyle = '#0a081a';
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, this.wheelRadius * 0.4, 0, Math.PI * 2);
    this.ctx.fill();

    // Draw Falling Items
    this.items.forEach(item => {
      this.ctx.fillStyle = this.colors[item.colorIndex];
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = this.colors[item.colorIndex];
      this.ctx.beginPath();
      this.ctx.arc(cx, item.y, 14, 0, Math.PI * 2);
      this.ctx.fill();
    });
    this.ctx.shadowBlur = 0;

    // Draw Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.life;
      this.ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      this.ctx.globalAlpha = 1.0;
    }

    // Draw Lives
    for (let l = 0; l < this.lives; l++) {
      this.ctx.fillStyle = '#ff0055';
      this.ctx.beginPath();
      this.ctx.arc(20 + l * 25, 20, 8, 0, Math.PI * 2);
      this.ctx.fill();
    }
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

window.ColorSwitchGame = ColorSwitchGame;
