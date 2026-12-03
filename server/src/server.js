import app from './app.js';
import { connectDB } from './config/db.js';
import env, { isTmdbConfigured } from './config/env.js';

async function startServer() {
  try {
    await connectDB();

    app.listen(env.port, () => {
      console.log(`[SERVER] Haunted Space API running on http://localhost:${env.port}/api`);
      console.log(
        `[TMDB] ${
          isTmdbConfigured()
            ? 'Live TMDB horror proxy enabled'
            : 'Using seeded Public-Domain & Local Horror Vault (set TMDB_API_KEY in .env for live TMDB catalog)'
        }`
      );
    });
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
