// API Helper for Leaderboards, Scores & Achievements
const ArcadeAPI = {
  getPlayerName() {
    return localStorage.getItem('arcade_player_name') || 'CyberPlayer';
  },

  setPlayerName(name) {
    const clean = name.slice(0, 15).trim() || 'CyberPlayer';
    localStorage.setItem('arcade_player_name', clean);
    return clean;
  },

  getHighScoreLocal(gameId) {
    return parseInt(localStorage.getItem(`arcade_hs_${gameId}`) || '0', 10);
  },

  setHighScoreLocal(gameId, score) {
    const current = this.getHighScoreLocal(gameId);
    if (score > current) {
      localStorage.setItem(`arcade_hs_${gameId}`, score.toString());
      return true;
    }
    return false;
  },

  async submitScore(gameId, score, metadata = '') {
    // Save locally first
    const isNewLocalHigh = this.setHighScoreLocal(gameId, score);
    const playerName = this.getPlayerName();

    try {
      const res = await fetch('./api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId, playerName, score, metadata })
      });
      if (res.ok) {
        const data = await res.json();
        return { ...data, isNewLocalHigh };
      }
    } catch (e) {
      console.warn('API submit score offline fallback:', e);
    }
    return { success: true, isNewLocalHigh, rank: null };
  },

  async getLeaderboard(gameId) {
    try {
      const res = await fetch(`./api/scores/${gameId}`);
      if (res.ok) {
        const data = await res.json();
        return data.scores || [];
      }
    } catch (e) {
      console.warn('API get leaderboard offline fallback:', e);
    }
    return [];
  },

  async getGlobalLeaderboards() {
    try {
      const res = await fetch('./api/leaderboards');
      if (res.ok) {
        const data = await res.json();
        return data.leaderboards || [];
      }
    } catch (e) {
      console.warn('API global leaderboards fallback:', e);
    }
    return [];
  },

  async getStats() {
    try {
      const res = await fetch('./api/stats');
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('API stats fallback:', e);
    }
    return { stats: [], totalPlays: 0 };
  },

  async unlockAchievement(achievementId) {
    let unlocked = JSON.parse(localStorage.getItem('arcade_achievements') || '[]');
    if (!unlocked.includes(achievementId)) {
      unlocked.push(achievementId);
      localStorage.setItem('arcade_achievements', JSON.stringify(unlocked));
      
      try {
        await fetch('./api/achievements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ achievementId })
        });
      } catch (e) {
        // ignore offline
      }
      return true; // Newly unlocked
    }
    return false;
  },

  getUnlockedAchievementsLocal() {
    return JSON.parse(localStorage.getItem('arcade_achievements') || '[]');
  }
};

window.ArcadeAPI = ArcadeAPI;
