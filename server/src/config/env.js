import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first, then allow server/.env overrides if present
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/haunted-space',
  jwtSecret: process.env.JWT_SECRET || 'fallback_dev_secret_do_not_use_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'haunted_token',
  tmdbApiKey: process.env.TMDB_API_KEY || '',
  tmdbBaseUrl: process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3',
  tmdbImageBaseUrl: process.env.TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@hauntedspace.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'change_me',
};

export const isTmdbConfigured = () =>
  Boolean(
    env.tmdbApiKey &&
      env.tmdbApiKey !== 'your_tmdb_api_key_here' &&
      env.tmdbApiKey.trim().length > 10
  );

export default env;
