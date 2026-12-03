import axios from 'axios';
import env, { isTmdbConfigured } from '../config/env.js';
import { tmdbCache } from '../utils/cache.js';
import { normalizeTmdbMovie } from '../utils/movieNormalizer.js';

const HORROR_GENRE_ID = 27;

const tmdbClient = axios.create({
  baseURL: env.tmdbBaseUrl,
  timeout: 7000,
});

async function fetchFromTmdb(endpoint, params = {}, cacheTtlMs = 15 * 60 * 1000) {
  if (!isTmdbConfigured()) return null;

  const cacheKey = `${endpoint}:${JSON.stringify(params)}`;
  const cached = tmdbCache.get(cacheKey);
  if (cached) return cached;

  try {
    const response = await tmdbClient.get(endpoint, {
      params: {
        api_key: env.tmdbApiKey,
        include_adult: false,
        ...params,
      },
    });
    tmdbCache.set(cacheKey, response.data, cacheTtlMs);
    return response.data;
  } catch (error) {
    console.warn(`[TMDB] Request failed (${endpoint}):`, error.message);
    return null;
  }
}

function onlyHorrorMovies(results = []) {
  return results.filter(
    (m) => Array.isArray(m.genre_ids) && m.genre_ids.includes(HORROR_GENRE_ID)
  );
}

/**
 * Discover horror movies (genre 27) with optional filters.
 */
export async function discoverHorror({
  page = 1,
  year,
  rating,
  language,
  sort = 'trending',
} = {}) {
  const sortMap = {
    trending: 'popularity.desc',
    top_rated: 'vote_average.desc',
    newest: 'primary_release_date.desc',
    scariest: 'popularity.desc',
    title: 'original_title.asc',
  };

  const params = {
    with_genres: HORROR_GENRE_ID,
    page,
    sort_by: sortMap[sort] || 'popularity.desc',
    'vote_count.gte': sort === 'top_rated' ? 150 : 25,
  };

  if (year) params.primary_release_year = Number(year);
  if (rating) params['vote_average.gte'] = Number(rating);
  if (language) params.with_original_language = language;

  const data = await fetchFromTmdb('/discover/movie', params);
  if (!data?.results) return { results: [], totalPages: 0, totalResults: 0 };

  return {
    results: data.results.map((m) => normalizeTmdbMovie(m)),
    totalPages: Math.min(data.total_pages || 1, 20),
    totalResults: data.total_results || 0,
  };
}

/**
 * Trending horror movies this week.
 */
export async function getTrendingHorror() {
  const data = await fetchFromTmdb('/trending/movie/week', { page: 1 });
  const horrorOnly = onlyHorrorMovies(data?.results || []);
  if (horrorOnly.length >= 6) {
    return horrorOnly.map((m) => normalizeTmdbMovie(m));
  }
  const fallback = await discoverHorror({ sort: 'trending', page: 1 });
  return fallback.results;
}

/**
 * Top rated horror movies.
 */
export async function getTopRatedHorror() {
  const res = await discoverHorror({ sort: 'top_rated', rating: 6.8, page: 1 });
  return res.results;
}

/**
 * New horror releases.
 */
export async function getNewHorror() {
  const currentYear = new Date().getFullYear();
  const data = await fetchFromTmdb('/discover/movie', {
    with_genres: HORROR_GENRE_ID,
    sort_by: 'primary_release_date.desc',
    'primary_release_date.lte': `${currentYear}-12-31`,
    'vote_count.gte': 20,
    page: 1,
  });
  return (data?.results || []).map((m) => normalizeTmdbMovie(m));
}

/**
 * Search TMDB movies filtered to horror genre 27.
 */
export async function searchHorror(query, page = 1) {
  if (!query || !query.trim()) return [];
  const data = await fetchFromTmdb('/search/movie', { query: query.trim(), page });
  if (!data?.results) return [];
  return onlyHorrorMovies(data.results).map((m) => normalizeTmdbMovie(m));
}

/**
 * Get full TMDB movie details including YouTube trailer, cast, and similar horror movies.
 */
export async function getTmdbMovieDetails(tmdbId) {
  const data = await fetchFromTmdb(
    `/movie/${tmdbId}`,
    { append_to_response: 'videos,credits,similar' },
    30 * 60 * 1000
  );
  if (!data) return null;

  const movie = normalizeTmdbMovie(data, data);
  const similar = onlyHorrorMovies(data.similar?.results || [])
    .slice(0, 10)
    .map((m) => normalizeTmdbMovie(m));

  return { movie, similar };
}
