import { DurableObject } from "cloudflare:workers";
import { Hono } from "hono";

export class App extends DurableObject {
  private app = new Hono();
  private dbInitialized = false;

  private initDb() {
    if (this.dbInitialized) return;

    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS leaderboards (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        game_id TEXT NOT NULL,
        player_name TEXT NOT NULL,
        score INTEGER NOT NULL,
        metadata TEXT,
        created_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_game_score ON leaderboards (game_id, score DESC);

      CREATE TABLE IF NOT EXISTS game_stats (
        game_id TEXT PRIMARY KEY,
        play_count INTEGER DEFAULT 0,
        high_score INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS player_achievements (
        achievement_id TEXT PRIMARY KEY,
        unlocked_at INTEGER NOT NULL
      );
    `);

    this.dbInitialized = true;
  }

  constructor(ctx: DurableObjectState, env: Record<string, unknown>) {
    super(ctx, env);

    this.app.get("/api/health", (c) => c.json({ status: "ok", time: Date.now() }));

    // Get high scores for a game or all games
    this.app.get("/api/scores/:gameId", (c) => {
      this.initDb();
      const gameId = c.req.param("gameId");
      const limit = Number(c.req.query("limit")) || 10;

      const rows = this.ctx.storage.sql
        .exec(
          `SELECT player_name, score, created_at FROM leaderboards WHERE game_id = ? ORDER BY score DESC LIMIT ?`,
          gameId,
          limit
        )
        .toArray();

      return c.json({ gameId, scores: rows });
    });

    // Get global leaderboard summary
    this.app.get("/api/leaderboards", (c) => {
      this.initDb();
      const rows = this.ctx.storage.sql
        .exec(
          `SELECT game_id, player_name, MAX(score) as max_score 
           FROM leaderboards 
           GROUP BY game_id 
           ORDER BY max_score DESC`
        )
        .toArray();

      return c.json({ leaderboards: rows });
    });

    // Submit score
    this.app.post("/api/scores", async (c) => {
      this.initDb();
      try {
        const body = await c.req.json<{
          gameId: string;
          playerName: string;
          score: number;
          metadata?: string;
        }>();

        if (!body.gameId || typeof body.score !== "number") {
          return c.json({ error: "Invalid payload" }, 400);
        }

        const playerName = (body.playerName || "Player One").slice(0, 15).trim() || "Anonymous";
        const score = Math.floor(body.score);
        const now = Date.now();

        // Insert into leaderboard
        this.ctx.storage.sql.exec(
          `INSERT INTO leaderboards (game_id, player_name, score, metadata, created_at) VALUES (?, ?, ?, ?, ?)`,
          body.gameId,
          playerName,
          score,
          body.metadata || "",
          now
        );

        // Update stats
        const existing = this.ctx.storage.sql
          .exec(`SELECT play_count, high_score FROM game_stats WHERE game_id = ?`, body.gameId)
          .toArray();

        let newHighScore = score;
        let newPlayCount = 1;

        if (existing.length > 0) {
          const prevHigh = Number(existing[0].high_score) || 0;
          newHighScore = Math.max(prevHigh, score);
          newPlayCount = (Number(existing[0].play_count) || 0) + 1;
          this.ctx.storage.sql.exec(
            `UPDATE game_stats SET play_count = ?, high_score = ? WHERE game_id = ?`,
            newPlayCount,
            newHighScore,
            body.gameId
          );
        } else {
          this.ctx.storage.sql.exec(
            `INSERT INTO game_stats (game_id, play_count, high_score) VALUES (?, ?, ?)`,
            body.gameId,
            newPlayCount,
            newHighScore
          );
        }

        // Get rank
        const higherScores = this.ctx.storage.sql
          .exec(`SELECT COUNT(*) as rank FROM leaderboards WHERE game_id = ? AND score > ?`, body.gameId, score)
          .one();

        const rank = (Number(higherScores.rank) || 0) + 1;

        return c.json({
          success: true,
          rank,
          highScore: newHighScore,
          playCount: newPlayCount
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        return c.json({ error: message }, 500);
      }
    });

    // Get stats
    this.app.get("/api/stats", (c) => {
      this.initDb();
      const stats = this.ctx.storage.sql.exec(`SELECT * FROM game_stats`).toArray();
      const totalPlays = this.ctx.storage.sql.exec(`SELECT SUM(play_count) as total FROM game_stats`).one();
      return c.json({
        stats,
        totalPlays: totalPlays.total || 0
      });
    });

    // Unlock achievement
    this.app.post("/api/achievements", async (c) => {
      this.initDb();
      const body = await c.req.json<{ achievementId: string }>();
      if (!body.achievementId) return c.json({ error: "Missing achievementId" }, 400);

      this.ctx.storage.sql.exec(
        `INSERT OR IGNORE INTO player_achievements (achievement_id, unlocked_at) VALUES (?, ?)`,
        body.achievementId,
        Date.now()
      );

      const allUnlocked = this.ctx.storage.sql.exec(`SELECT achievement_id FROM player_achievements`).toArray();
      return c.json({ success: true, unlocked: allUnlocked.map(row => row.achievement_id) });
    });

    this.app.get("/api/achievements", (c) => {
      this.initDb();
      const allUnlocked = this.ctx.storage.sql.exec(`SELECT achievement_id FROM player_achievements`).toArray();
      return c.json({ unlocked: allUnlocked.map(row => row.achievement_id) });
    });
  }

  async fetch(request: Request) {
    return this.app.fetch(request);
  }
}


export default {
  async fetch(request: Request, env: { APP: any }): Promise<Response> {
    const id = env.APP.idFromName("arcade-global");
    const app = env.APP.get(id);
    return app.fetch(request);
  }
};

