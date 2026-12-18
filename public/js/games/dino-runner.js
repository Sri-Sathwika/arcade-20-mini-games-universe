// 18. Pixel Dino Dash
class DinoRunnerGame {
  constructor(container, onScore, onGameOver) {
    this.container = container;
    this.onScore = onScore;
    this.onGameOver = onGameOver;

    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = 600;
    this.canvas.height = 320;
    this.container.appendChild(this.canvas);

    this.score = 0;
    this.speed = 6;
    this.groundY = 240;

    this.player = {
      x: 60,
      y: this.groundY - 40,
      w: 32,
      h: 40,
      vy: 0,
      gravity: 0.7,
      jumpForce: -13,
      isGrounded: true,
      isDucking: false,
      legFrame: 0
    };

    this.obstacles = [];
    this.coins = [];
    this.particles = [];
    this.stars = [];
    this.spawnTimer = 0;
    this.coinTimer = 0;
    this.gameLoop = null;

    this.initStars();
    this.bindControls();
  }

  initStars() {
    this.stars = [];
    for (let i = 0; i < 30; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * (this.groundY - 50),
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.5 + 0.2
      });
    }
  }

  bindControls() {
    this.keyHandler = (e) => {
      if ((e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w' || e.key === 'W')) {
        e.preventDefault();
        this.jump();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.duck(true);
      }
    };

    this.keyUpHandler = (e) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.duck(false);
      }
    };

    this.clickHandler = () => {
      this.jump();
    };

    window.addEventListener('keydown', this.keyHandler);
    window.addEventListener('keyup', this.keyUpHandler);
    this.canvas.addEventListener('touchstart', this.clickHandler);
  }

  jump() {
    if (this.player.isGrounded) {
      this.player.vy = this.player.jumpForce;
      this.player.isGrounded = false;
      this.player.isDucking = false;
      this.player.h = 40;
      window.soundEngine.play('jump');
      this.createParticles(this.player.x + 16, this.groundY, '#00ffcc', 8);
    }
  }

  duck(isDucking) {
    if (!this.player.isGrounded) return;
    this.player.isDucking = isDucking;
    if (isDucking) {
      this.player.h = 24;
      this.player.y = this.groundY - 24;
    } else {
      this.player.h = 40;
      this.player.y = this.groundY - 40;
    }
  }

  start() {
    this.score = 0;
    this.speed = 6;
    this.obstacles = [];
    this.coins = [];
    this.particles = [];
    this.player.y = this.groundY - 40;
    this.player.vy = 0;
    this.player.isGrounded = true;
    this.player.isDucking = false;
    this.onScore(this.score);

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

  tick(dt) {
    // Increase speed & score distance
    this.speed += dt * 0.15;
    this.score += Math.floor(dt * 15 * (this.speed / 6));
    this.onScore(this.score);

    // Player Physics
    this.player.vy += this.player.gravity;
    this.player.y += this.player.vy;

    const currentH = this.player.isDucking ? 24 : 40;
    if (this.player.y >= this.groundY - currentH) {
      this.player.y = this.groundY - currentH;
      this.player.vy = 0;
      this.player.isGrounded = true;
    }

    this.player.legFrame += dt * 15;

    // Stars parallax
    this.stars.forEach(star => {
      star.x -= star.speed * (this.speed / 6);
      if (star.x < 0) star.x = this.canvas.width;
    });

    // Spawn Obstacles
    this.spawnTimer += dt;
    if (this.spawnTimer > Math.max(0.9, 2.2 - (this.speed * 0.08))) {
      this.spawnTimer = 0;
      const isFlying = Math.random() < 0.35 && this.score > 200;
      if (isFlying) {
        // Drone obstacle (requires ducking or low jump)
        this.obstacles.push({
          x: this.canvas.width + 20,
          y: this.groundY - 55,
          w: 30,
          h: 22,
          type: 'drone'
        });
      } else {
        // Ground spike barrier
        this.obstacles.push({
          x: this.canvas.width + 20,
          y: this.groundY - 35,
          w: 24,
          h: 35,
          type: 'barrier'
        });
      }
    }

    // Spawn Coins
    this.coinTimer += dt;
    if (this.coinTimer > 1.8) {
      this.coinTimer = 0;
      if (Math.random() < 0.6) {
        this.coins.push({
          x: this.canvas.width + 20,
          y: this.groundY - 70 - Math.random() * 40,
          radius: 10,
          collected: false
        });
      }
    }

    // Move & collide Obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.x -= this.speed;

      // Hitbox check
      const pw = this.player.w - 6;
      const ph = this.player.h - 4;
      const px = this.player.x + 3;
      const py = this.player.y + 2;

      if (
        px < obs.x + obs.w &&
        px + pw > obs.x &&
        py < obs.y + obs.h &&
        py + ph > obs.y
      ) {
        this.gameOver();
        return;
      }

      if (obs.x + obs.w < 0) {
        this.obstacles.splice(i, 1);
      }
    }

    // Move & collect Coins
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      c.x -= this.speed;

      const px = this.player.x + this.player.w / 2;
      const py = this.player.y + this.player.h / 2;
      const dist = Math.hypot(px - c.x, py - c.y);

      if (dist < c.radius + 15) {
        this.score += 50;
        this.onScore(this.score);
        window.soundEngine.play('score');
        this.createParticles(c.x, c.y, '#ffd700', 10);
        this.coins.splice(i, 1);
        continue;
      }

      if (c.x + c.radius < 0) {
        this.coins.splice(i, 1);
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 3;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        color,
        life: 1.0
      });
    }
  }

  render() {
    this.ctx.fillStyle = '#080816';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Stars
    this.stars.forEach(star => {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.fillRect(star.x, star.y, star.size, star.size);
    });

    // Ground line & synthwave lines
    this.ctx.strokeStyle = '#00ffcc';
    this.ctx.lineWidth = 2;
    this.ctx.shadowBlur = 8;
    this.ctx.shadowColor = '#00ffcc';
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.groundY);
    this.ctx.lineTo(this.canvas.width, this.groundY);
    this.ctx.stroke();

    // Ground detail grid
    this.ctx.strokeStyle = 'rgba(0, 255, 204, 0.15)';
    this.ctx.lineWidth = 1;
    for (let x = (this.score * 5) % 30; x < this.canvas.width; x += 30) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.canvas.width - x, this.groundY);
      this.ctx.lineTo(this.canvas.width - x - 40, this.canvas.height);
      this.ctx.stroke();
    }
    this.ctx.shadowBlur = 0;

    // Draw Player (Cyber Dino / Runner)
    this.ctx.save();
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#ff00ff';
    this.ctx.fillStyle = '#ff00ff';

    const p = this.player;
    if (p.isDucking) {
      // Ducking shape
      this.ctx.fillRect(p.x, p.y, p.w + 10, p.h);
      // Eye
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillRect(p.x + p.w + 4, p.y + 4, 4, 4);
    } else {
      // Standing / Running Dino
      this.ctx.fillRect(p.x + 4, p.y, p.w - 8, p.h); // torso
      this.ctx.fillRect(p.x + 14, p.y - 8, 16, 12); // head
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillRect(p.x + 24, p.y - 4, 4, 4); // eye visor

      // Animated running legs
      this.ctx.fillStyle = '#ff00ff';
      const legOffset = Math.sin(p.legFrame) * 8;
      if (p.isGrounded) {
        this.ctx.fillRect(p.x + 6, p.y + p.h, 6, 8 + legOffset);
        this.ctx.fillRect(p.x + p.w - 12, p.y + p.h, 6, 8 - legOffset);
      } else {
        this.ctx.fillRect(p.x + 6, p.y + p.h - 4, 6, 6);
        this.ctx.fillRect(p.x + p.w - 12, p.y + p.h - 8, 6, 6);
      }
    }
    this.ctx.restore();

    // Draw Obstacles
    this.obstacles.forEach(obs => {
      this.ctx.save();
      if (obs.type === 'drone') {
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#ff3366';
        this.ctx.fillStyle = '#ff3366';
        this.ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        // Drone wing neon glow
        this.ctx.fillStyle = '#ffff00';
        this.ctx.fillRect(obs.x - 4, obs.y + 8, obs.w + 8, 4);
      } else {
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = '#00e5ff';
        this.ctx.fillStyle = '#00e5ff';
        // Draw triangular laser spike
        this.ctx.beginPath();
        this.ctx.moveTo(obs.x + obs.w / 2, obs.y);
        this.ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
        this.ctx.lineTo(obs.x, obs.y + obs.h);
        this.ctx.closePath();
        this.ctx.fill();
      }
      this.ctx.restore();
    });

    // Draw Coins
    this.coins.forEach(c => {
      this.ctx.save();
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = '#ffd700';
      this.ctx.fillStyle = '#ffd700';
      this.ctx.beginPath();
      this.ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    });

    // Draw Particles
    this.particles.forEach(pt => {
      this.ctx.save();
      this.ctx.globalAlpha = pt.life;
      this.ctx.fillStyle = pt.color;
      this.ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4);
      this.ctx.restore();
    });
  }

  gameOver() {
    if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
    this.gameLoop = null;
    window.soundEngine.play('hit');
    window.soundEngine.play('gameover');
    this.onGameOver(this.score);
  }

  destroy() {
    if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
    window.removeEventListener('keydown', this.keyHandler);
    window.removeEventListener('keyup', this.keyUpHandler);
    this.canvas.removeEventListener('touchstart', this.clickHandler);
    this.canvas.remove();
  }
}

window.DinoRunnerGame = DinoRunnerGame;
