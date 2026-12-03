import env from '../config/env.js';

const SUBGENRE_KEYWORDS = [
  { genre: 'Zombie', regex: /\b(zombie|undead|living dead|plague|ghoul|infect)\b/i },
  { genre: 'Slasher', regex: /\b(slasher|killer|stalker|masked|massacre|chainsaw|blade)\b/i },
  { genre: 'Found Footage', regex: /\b(found footage|camcorder|tape|vhs|recording|documentary)\b/i },
  { genre: 'Gothic', regex: /\b(vampire|dracula|nosferatu|castle|gothic|phantom|opera|curse|frankenstein)\b/i },
  { genre: 'Paranormal', regex: /\b(ghost|haunt|poltergeist|demon|exorc|entity|ouija|paranormal|spirit)\b/i },
  { genre: 'Psychological', regex: /\b(mind|asylum|madness|delusion|paranoia|insan|psycho|nightmare|hallucinat)\b/i },
  { genre: 'Creature Feature', regex: /\b(monster|creature|beast|alien|mutant|blob|shark|spider|wolf)\b/i },
  { genre: 'Supernatural', regex: /\b(witch|occult|ritual|hell|supernatural|evil|devil|shadow)\b/i },
];

/**
 * Infer horror subgenres from title & overview for TMDB movies.
 */
export function inferHorrorSubgenres(title = '', overview = '') {
  const combined = `${title} ${overview}`;
  const matched = SUBGENRE_KEYWORDS.filter((entry) => entry.regex.test(combined)).map(
    (entry) => entry.genre
  );
  if (matched.length === 0) return ['Supernatural', 'Psychological'];
  return matched.slice(0, 3);
}

/**
 * Derive a 1-5 skull scare rating from TMDB popularity/rating and keywords.
 */
export function deriveScareRating(voteAverage = 6.5, overview = '') {
  const intense = /\b(terrify|brutal|nightmare|relentless|blood|demon|possession|gore|scream)\b/i.test(
    overview
  );
  let score = Math.round((Number(voteAverage) / 10) * 4 + (intense ? 1 : 0));
  return Math.max(1, Math.min(5, score));
}

/**
 * Normalize a MongoDB Movie document into a unified API DTO.
 */
export function normalizeLocalMovie(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: obj._id.toString(),
    slug: obj.slug,
    tmdbId: obj.tmdbId || null,
    sourceType: obj.sourceType || 'public_domain',
    playable: Boolean(obj.videoUrl),
    title: obj.title,
    tagline: obj.tagline || '',
    overview: obj.overview,
    posterUrl: obj.posterUrl || '',
    backdropUrl: obj.backdropUrl || obj.posterUrl || '',
    releaseYear: obj.releaseYear,
    runtime: obj.runtime || 90,
    language: obj.language || 'en',
    genres: obj.genres?.length ? obj.genres : ['Supernatural'],
    scareRating: obj.scareRating || 3,
    jumpScareWarning: Boolean(obj.jumpScareWarning),
    isScariestPick: Boolean(obj.isScariestPick),
    isFeatured: Boolean(obj.isFeatured),
    tmdbRating: Number((obj.tmdbRating || 7.0).toFixed(1)),
    voteCount: obj.voteCount || 0,
    trailerKey: obj.trailerKey || '',
    videoUrl: obj.videoUrl || '',
    videoSources: obj.videoSources || [],
    director: obj.director || 'Unknown',
    cast: obj.cast || [],
    categoryTags: obj.categoryTags || [],
  };
}

/**
 * Normalize a TMDB movie payload into the same unified API DTO.
 */
export function normalizeTmdbMovie(tmdb, details = null) {
  const imgBase = env.tmdbImageBaseUrl;
  const posterPath = tmdb.poster_path ? `${imgBase}/w500${tmdb.poster_path}` : '';
  const backdropPath = tmdb.backdrop_path
    ? `${imgBase}/w1280${tmdb.backdrop_path}`
    : posterPath;

  const year = tmdb.release_date ? Number(tmdb.release_date.slice(0, 4)) : 2024;
  const overview = tmdb.overview || 'A chilling descent into the unknown.';
  const genres = inferHorrorSubgenres(tmdb.title, overview);
  const scareRating = deriveScareRating(tmdb.vote_average, overview);

  let trailerKey = '';
  let cast = [];
  let director = 'Unknown';
  let runtime = 98;

  if (details) {
    runtime = details.runtime || 98;
    const videos = details.videos?.results || [];
    const trailer =
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
      videos.find((v) => v.site === 'YouTube');
    if (trailer) trailerKey = trailer.key;

    const credits = details.credits || {};
    const directorObj = (credits.crew || []).find((c) => c.job === 'Director');
    if (directorObj) director = directorObj.name;

    cast = (credits.cast || []).slice(0, 10).map((c) => ({
      name: c.name,
      character: c.character || 'Cast',
      profileUrl: c.profile_path ? `${imgBase}/w185${c.profile_path}` : '',
    }));
  }

  return {
    id: `tmdb-${tmdb.id}`,
    slug: `tmdb-${tmdb.id}`,
    tmdbId: tmdb.id,
    sourceType: 'tmdb',
    playable: false,
    title: tmdb.title || tmdb.original_title,
    tagline: details?.tagline || '',
    overview,
    posterUrl: posterPath,
    backdropUrl: backdropPath,
    releaseYear: year,
    runtime,
    language: tmdb.original_language || 'en',
    genres,
    scareRating,
    jumpScareWarning: scareRating >= 4 || /\b(conjuring|insidious|sinister|terrifier|smile|evil dead)\b/i.test(tmdb.title || ''),
    isScariestPick: false,
    isFeatured: false,
    tmdbRating: Number((tmdb.vote_average || 6.5).toFixed(1)),
    voteCount: tmdb.vote_count || 0,
    trailerKey,
    videoUrl: '',
    videoSources: [],
    director,
    cast,
    categoryTags: [],
  };
}
