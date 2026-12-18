// Arcade 20 Master Application Launcher
const MINI_GAMES = [
  {
    id: 'snake',
    title: 'Neon Snake Arcade',
    category: 'arcade',
    icon: '🐍',
    badge: 'arcade',
    desc: 'Classic snake with speed-ups, multiplier food, & glowing synth paths.',
    controls: 'WASD / Arrow Keys',
    className: 'SnakeGame'
  },
  {
    id: 'space-invaders',
    title: 'Space Defender',
    category: 'action',
    icon: '👾',
    badge: 'action',
    desc: 'Shoot down alien fleet waves before they reach Earth defense base.',
    controls: 'Left/Right Arrow, Space to Shoot',
    className: 'SpaceInvadersGame'
  },
  {
    id: 'flappy',
    title: 'Cyber Bird',
    category: 'action',
    icon: '🐦',
    badge: 'action',
    desc: 'Fly through high-voltage neon energy pillars without crashing.',
    controls: 'Space / Click / Tap to Fly',
    className: 'FlappyGame'
  },
  {
    id: 'brick-breaker',
    title: 'Neon Breakout',
    category: 'arcade',
    icon: '🧱',
    badge: 'arcade',
    desc: 'Smash laser bricks with multi-ball & paddle expansion powerups.',
    controls: 'Mouse / Arrow Keys',
    className: 'BrickBreakerGame'
  },
  {
    id: 'color-switch',
    title: 'Color Catcher',
    category: 'reflex',
    icon: '🎨',
    badge: 'reflex',
    desc: 'Rotate the 4-color shield wheel to match falling energy orbs.',
    controls: 'Left/Right Arrows or Click Sides',
    className: 'ColorSwitchGame'
  },
  {
    id: 'game-2048',
    title: '2048 Fusion',
    category: 'puzzle',
    icon: '🔢',
    badge: 'puzzle',
    desc: 'Slide and combine matching energy tiles to craft the 2048 core.',
    controls: 'Arrow Keys / WASD',
    className: 'Game2048'
  },
  {
    id: 'memory',
    title: 'Memory Matrix',
    category: 'puzzle',
    icon: '🧠',
    badge: 'puzzle',
    desc: 'Flip tech icon pairs and test your neural memory speed.',
    controls: 'Click / Tap Cards',
    className: 'MemoryGame'
  },
  {
    id: 'lane-dash',
    title: '3D Lane Dash',
    category: 'action',
    icon: '🏎️',
    badge: 'action',
    desc: 'High-speed 3-lane sci-fi highway obstacle runner with coins.',
    controls: 'A/D or Left/Right Arrow',
    className: 'LaneDashGame'
  },
  {
    id: 'tower-stack',
    title: 'Tower Bloxx Stacker',
    category: 'arcade',
    icon: '🏢',
    badge: 'arcade',
    desc: 'Drop swinging building blocks with perfect precision timing.',
    controls: 'Space / Click to Drop',
    className: 'TowerStackGame'
  },
  {
    id: 'tictactoe',
    title: 'Tic-Tac-Toe Royale',
    category: 'strategy',
    icon: '❌',
    badge: 'strategy',
    desc: 'Battle against AI algorithm or local player in neon grid.',
    controls: 'Click Grid',
    className: 'TicTacToeGame'
  },
  {
    id: 'minesweeper',
    title: 'Cyber Minesweeper',
    category: 'puzzle',
    icon: '💣',
    badge: 'puzzle',
    desc: 'Uncover safe grid sectors and flag hidden malware mines.',
    controls: 'Left Click reveal, Right Click flag',
    className: 'MinesweeperGame'
  },
  {
    id: 'simon',
    title: 'Simon Synth Memory',
    category: 'reflex',
    icon: '🎵',
    badge: 'reflex',
    desc: 'Listen and repeat expanding synth sound sequence patterns.',
    controls: 'Click Colored Synth Pads',
    className: 'SimonGame'
  },
  {
    id: 'laser-reflex',
    title: 'Laser Reflex Target',
    category: 'reflex',
    icon: '🎯',
    badge: 'reflex',
    desc: 'Shoot fast-moving targets while dodging trap bombs.',
    controls: 'Click / Tap Targets',
    className: 'LaserReflexGame'
  },
  {
    id: 'word-scramble',
    title: 'Cipher Master',
    category: 'puzzle',
    icon: '🔤',
    badge: 'puzzle',
    desc: 'Unscramble encrypted tech & arcade terms before time expires.',
    controls: 'Keyboard input & Submit',
    className: 'WordScrambleGame'
  },
  {
    id: 'pinball',
    title: 'Mini Arcade Pinball',
    category: 'arcade',
    icon: '🕹️',
    badge: 'arcade',
    desc: 'Physics-based flipper action with glowing multipliers & bumpers.',
    controls: 'Z / Left Arrow (Left), / or Right Arrow (Right)',
    className: 'PinballGame'
  },
  {
    id: 'whack-a-mole',
    title: 'Cyber Bug Smasher',
    category: 'reflex',
    icon: '💥',
    badge: 'reflex',
    desc: 'Smash emerging malware glitches and collect gold data bugs.',
    controls: 'Click / Tap emerging bugs',
    className: 'WhackAMoleGame'
  },
  {
    id: 'tetris',
    title: 'Tetris Block Master',
    category: 'puzzle',
    icon: '🧩',
    badge: 'puzzle',
    desc: 'Fit falling tetromino blocks, clear lines, and trigger Tetris combos.',
    controls: 'Arrow Keys, Space (Hard drop), C (Hold)',
    className: 'TetrisGame'
  },
  {
    id: 'dino-runner',
    title: 'Pixel Dino Dash',
    category: 'action',
    icon: '🦖',
    badge: 'action',
    desc: 'Endless runner with jumping and ducking over laser barriers.',
    controls: 'Space / Up (Jump), Down (Duck)',
    className: 'DinoRunnerGame'
  },
  {
    id: 'maze',
    title: 'Procedural Maze Runner',
    category: 'strategy',
    icon: '🌀',
    badge: 'strategy',
    desc: 'Navigate randomized cyber mazes, collect data, dodge sentries.',
    controls: 'WASD / Arrow Keys',
    className: 'MazeRunnerGame'
  },
  {
    id: 'fruit-slicer',
    title: 'Laser Ninja Blade',
    category: 'action',
    icon: '⚔️',
    badge: 'action',
    desc: 'Slice airborne cyber fruit with laser swipe blade and avoid bombs.',
    controls: 'Drag Mouse / Touch Swipe',
    className: 'FruitSlicerGame'
  }
];

const ACHIEVEMENTS_LIST = [
  { id: 'first_play', title: 'First Credit', desc: 'Play your first mini game', icon: '🪙' },
  { id: 'score_100', title: 'Centurion', desc: 'Reach 100 points in any game', icon: '💯' },
  { id: 'score_500', title: 'High Roller', desc: 'Reach 500 points in any game', icon: '⭐' },
  { id: 'score_1000', title: 'Arcade Legend', desc: 'Reach 1000 points in any game', icon: '👑' },
  { id: 'played_5', title: 'Game Explorer', desc: 'Play 5 different mini games', icon: '🗺️' },
  { id: 'played_20', title: 'Master Gamer', desc: 'Play all 20 mini games', icon: '🏆' }
];

class ArcadeApp {
  constructor() {
    this.currentGame = null;
    this.activeGameMeta = null;
    this.currentScore = 0;
    this.playedGames = new Set(JSON.parse(localStorage.getItem('arcade_played_games') || '[]'));
    this.currentCategory = 'all';
    this.searchQuery = '';

    this.initDOM();
    this.bindEvents();
    this.renderGamesGrid();
    this.updateStats();
  }

  initDOM() {
    this.gamesGrid = document.getElementById('games-grid');
    this.gameModal = document.getElementById('game-modal');
    this.gameViewport = document.getElementById('game-viewport');
    this.modalTitle = document.getElementById('modal-title');
    this.modalIcon = document.getElementById('modal-icon');
    this.modalControls = document.getElementById('modal-controls');
    this.hudScore = document.getElementById('hud-score');
    this.hudHigh = document.getElementById('hud-high');
    this.playerNameEl = document.getElementById('player-name-display');

    this.leaderboardModal = document.getElementById('leaderboard-modal');
    this.achievementsModal = document.getElementById('achievements-modal');

    // Set initial player name display
    if (this.playerNameEl) {
      this.playerNameEl.textContent = ArcadeAPI.getPlayerName();
    }
  }

  bindEvents() {
    // Category Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.currentCategory = e.target.dataset.category;
        this.renderGamesGrid();
      });
    });

    // Search Input
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderGamesGrid();
      });
    }

    // Sound / Music Toggles
    const soundToggle = document.getElementById('sound-toggle');
    if (soundToggle) {
      soundToggle.addEventListener('click', () => {
        window.soundEngine.muted = !window.soundEngine.muted;
        soundToggle.textContent = window.soundEngine.muted ? '🔇 Sound OFF' : '🔊 Sound ON';
        this.showToast(window.soundEngine.muted ? 'Audio Muted' : 'Audio Enabled');
      });
    }

    // Player Profile Name Edit
    const playerProfileBtn = document.getElementById('player-profile-btn');
    if (playerProfileBtn) {
      playerProfileBtn.addEventListener('click', () => {
        const current = ArcadeAPI.getPlayerName();
        const input = prompt('Enter your Cyberpunk Arcade handle:', current);
        if (input !== null && input.trim() !== '') {
          const updated = ArcadeAPI.setPlayerName(input);
          this.playerNameEl.textContent = updated;
          this.showToast(`Handle updated to ${updated}`);
        }
      });
    }

    // Leaderboards Button
    const leaderboardsBtn = document.getElementById('leaderboards-btn');
    if (leaderboardsBtn) {
      leaderboardsBtn.addEventListener('click', () => this.openGlobalLeaderboard());
    }

    // Achievements Button
    const achievementsBtn = document.getElementById('achievements-btn');
    if (achievementsBtn) {
      achievementsBtn.addEventListener('click', () => this.openAchievements());
    }

    // Close Game Modal Button
    const closeGameBtn = document.getElementById('close-game-btn');
    if (closeGameBtn) {
      closeGameBtn.addEventListener('click', () => this.closeGameModal());
    }

    // Restart Game Button
    const restartGameBtn = document.getElementById('restart-game-btn');
    if (restartGameBtn) {
      restartGameBtn.addEventListener('click', () => {
        if (this.activeGameMeta) {
          this.launchGame(this.activeGameMeta.id);
        }
      });
    }
  }

  renderGamesGrid() {
    this.gamesGrid.innerHTML = '';

    const filtered = MINI_GAMES.filter(g => {
      const matchCat = this.currentCategory === 'all' || g.category === this.currentCategory;
      const matchSearch = g.title.toLowerCase().includes(this.searchQuery) || g.desc.toLowerCase().includes(this.searchQuery);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      this.gamesGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align:center; padding: 3rem; color: var(--text-muted);">
          <h3>No games found matching "${this.searchQuery}"</h3>
        </div>
      `;
      return;
    }

    filtered.forEach(game => {
      const card = document.createElement('div');
      card.className = 'game-card';

      const localHigh = ArcadeAPI.getHighScoreLocal(game.id);

      card.innerHTML = `
        <div>
          <div class="game-card-header">
            <div class="game-icon">${game.icon}</div>
            <span class="game-badge badge-${game.badge}">${game.category}</span>
          </div>
          <div class="game-title">${game.title}</div>
          <div class="game-desc">${game.desc}</div>
        </div>
        <div class="game-card-footer">
          <div class="high-score">BEST: <span>${localHigh}</span></div>
          <button class="btn-play">PLAY NOW</button>
        </div>
      `;

      card.addEventListener('click', () => {
        this.launchGame(game.id);
      });

      this.gamesGrid.appendChild(card);
    });
  }

  launchGame(gameId) {
    const gameMeta = MINI_GAMES.find(g => g.id === gameId);
    if (!gameMeta) return;

    if (this.currentGame && typeof this.currentGame.destroy === 'function') {
      this.currentGame.destroy();
    }

    this.activeGameMeta = gameMeta;
    this.gameViewport.innerHTML = '';
    this.modalTitle.textContent = gameMeta.title;
    this.modalIcon.textContent = gameMeta.icon;
    this.modalControls.textContent = `Controls: ${gameMeta.controls}`;

    const localHigh = ArcadeAPI.getHighScoreLocal(gameId);
    this.hudScore.textContent = '0';
    this.hudHigh.textContent = localHigh.toString();

    const GameClass = window[gameMeta.className];
    if (!GameClass) {
      this.showToast(`Error: ${gameMeta.className} not loaded`);
      return;
    }

    this.gameModal.classList.add('active');

    // Track played games achievement
    this.playedGames.add(gameId);
    localStorage.setItem('arcade_played_games', JSON.stringify(Array.from(this.playedGames)));
    ArcadeAPI.unlockAchievement('first_play');
    if (this.playedGames.size >= 5) ArcadeAPI.unlockAchievement('played_5');
    if (this.playedGames.size >= 20) ArcadeAPI.unlockAchievement('played_20');

    // Instantiate game
    this.currentGame = new GameClass(
      this.gameViewport,
      (score) => this.onScoreUpdate(score),
      (finalScore) => this.onGameOver(finalScore)
    );

    if (typeof this.currentGame.start === 'function') {
      this.currentGame.start();
    }
  }

  onScoreUpdate(score) {
    this.currentScore = score;
    this.hudScore.textContent = score.toString();

    const currentHigh = ArcadeAPI.getHighScoreLocal(this.activeGameMeta.id);
    if (score > currentHigh) {
      this.hudHigh.textContent = score.toString();
    }

    // Achievements check
    if (score >= 100) ArcadeAPI.unlockAchievement('score_100');
    if (score >= 500) ArcadeAPI.unlockAchievement('score_500');
    if (score >= 1000) ArcadeAPI.unlockAchievement('score_1000');
  }

  async onGameOver(finalScore) {
    const result = await ArcadeAPI.submitScore(this.activeGameMeta.id, finalScore);
    this.renderGamesGrid();
    this.updateStats();

    if (result.isNewLocalHigh) {
      this.showToast(`🎉 NEW HIGH SCORE: ${finalScore}!`);
    }
  }

  closeGameModal() {
    if (this.currentGame && typeof this.currentGame.destroy === 'function') {
      this.currentGame.destroy();
      this.currentGame = null;
    }
    this.gameModal.classList.remove('active');
  }

  async openGlobalLeaderboard() {
    const leaderboards = await ArcadeAPI.getGlobalLeaderboards();
    const content = document.getElementById('leaderboard-content');

    if (!leaderboards || leaderboards.length === 0) {
      content.innerHTML = `
        <div style="text-align:center; color: var(--text-muted); padding:2rem;">
          No global scores recorded yet. Be the first to play!
        </div>
      `;
    } else {
      let html = '<table class="leaderboard-table"><thead><tr><th>Rank</th><th>Player</th><th>Game</th><th>Score</th></tr></thead><tbody>';
      leaderboards.forEach((item, idx) => {
        const gameMeta = MINI_GAMES.find(g => g.id === item.game_id);
        const gameName = gameMeta ? gameMeta.title : item.game_id;
        const rankClass = idx === 0 ? 'rank-1' : idx === 1 ? 'rank-2' : idx === 2 ? 'rank-3' : '';
        html += `
          <tr class="${rankClass}">
            <td>#${idx + 1}</td>
            <td>${item.player_name}</td>
            <td>${gameName}</td>
            <td style="font-family:monospace; color:var(--yellow);">${item.score}</td>
          </tr>
        `;
      });
      html += '</tbody></table>';
      content.innerHTML = html;
    }

    this.leaderboardModal.classList.add('active');
  }

  openAchievements() {
    const unlocked = JSON.parse(localStorage.getItem('arcade_achievements') || '[]');
    const content = document.getElementById('achievements-content');

    let html = '<div class="achievement-list">';
    ACHIEVEMENTS_LIST.forEach(ach => {
      const isUnlocked = unlocked.includes(ach.id);
      html += `
        <div class="achievement-card ${isUnlocked ? 'unlocked' : ''}">
          <div class="achievement-icon">${ach.icon}</div>
          <div>
            <div class="achievement-title">${ach.title} ${isUnlocked ? '✅' : '🔒'}</div>
            <div class="achievement-desc">${ach.desc}</div>
          </div>
        </div>
      `;
    });
    html += '</div>';

    content.innerHTML = html;
    this.achievementsModal.classList.add('active');
  }

  showToast(msg) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `⚡ ${msg}`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  updateStats() {
    const totalPlayedEl = document.getElementById('stat-total-played');
    if (totalPlayedEl) {
      totalPlayedEl.textContent = `${this.playedGames.size} / 20`;
    }
  }
}

// Global modal close handlers
window.closeModal = function(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('active');
};

document.addEventListener('DOMContentLoaded', () => {
  window.soundEngine = new SoundEngine();
  window.arcadeApp = new ArcadeApp();
});
