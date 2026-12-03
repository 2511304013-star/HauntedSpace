import mongoose from 'mongoose';
import Movie from '../models/Movie.js';
import {
  discoverHorror,
  getNewHorror,
  getTmdbMovieDetails,
  getTopRatedHorror,
  getTrendingHorror,
  searchHorror,
} from '../services/tmdbService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { normalizeLocalMovie } from '../utils/movieNormalizer.js';

function deduplicateMovies(movies) {
  const seen = new Set();
  return movies.filter((movie) => {
    const key = `${movie.title.toLowerCase().trim()}-${movie.releaseYear}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function applyInMemoryFilters(movies, { genre, year, rating, language, sort }) {
  let filtered = [...movies];

  if (genre && genre !== 'All') {
    const gLower = genre.toLowerCase();
    filtered = filtered.filter((m) =>
      (m.genres || []).some((g) => g.toLowerCase() === gLower)
    );
  }

  if (year) {
    const y = Number(year);
    if (!Number.isNaN(y)) {
      filtered = filtered.filter((m) => Number(m.releaseYear) === y);
    }
  }

  if (rating) {
    const minRating = Number(rating);
    if (!Number.isNaN(minRating)) {
      filtered = filtered.filter((m) => Number(m.tmdbRating) >= minRating);
    }
  }

  if (language && language !== 'all') {
    const langLower = language.toLowerCase();
    filtered = filtered.filter((m) => (m.language || 'en').toLowerCase() === langLower);
  }

  switch (sort) {
    case 'top_rated':
      filtered.sort((a, b) => b.tmdbRating - a.tmdbRating);
      break;
    case 'newest':
      filtered.sort((a, b) => b.releaseYear - a.releaseYear);
      break;
    case 'scariest':
      filtered.sort((a, b) => b.scareRating - a.scareRating || b.tmdbRating - a.tmdbRating);
      break;
    case 'title':
      filtered.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'trending':
    default:
      filtered.sort((a, b) => (b.playable ? 1 : 0) - (a.playable ? 1 : 0) || b.voteCount - a.voteCount);
      break;
  }

  return filtered;
}

export const getMovies = asyncHandler(async (req, res) => {
  const {
    genre,
    year,
    rating,
    language,
    sort = 'trending',
    page = 1,
    limit = 18,
  } = req.query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(40, Math.max(1, Number(limit) || 18));

  const localDocs = await Movie.find({}).sort({ createdAt: -1 });
  const localNormalized = localDocs.map(normalizeLocalMovie);

  const tmdbData = await discoverHorror({
    page: pageNum,
    year,
    rating,
    language,
    sort,
  });

  const merged = deduplicateMovies([...localNormalized, ...tmdbData.results]);
  const filtered = applyInMemoryFilters(merged, { genre, year, rating, language, sort });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limitNum), tmdbData.totalPages || 1);
  const start = (pageNum - 1) * limitNum;
  const paginated =
    start < filtered.length
      ? filtered.slice(start, start + limitNum)
      : tmdbData.results.slice(0, limitNum);

  res.status(200).json({
    success: true,
    page: pageNum,
    totalPages,
    totalResults: Math.max(totalItems, tmdbData.totalResults || 0),
    movies: paginated,
  });
});

export const getHomeFeed = asyncHandler(async (_req, res) => {
  const localDocs = await Movie.find({}).sort({ createdAt: -1 });
  const local = localDocs.map(normalizeLocalMovie);

  const [tmdbTrending, tmdbTopRated, tmdbNew] = await Promise.all([
    getTrendingHorror(),
    getTopRatedHorror(),
    getNewHorror(),
  ]);

  const featured =
    local.find((m) => m.isFeatured) ||
    local.find((m) => m.playable) ||
    local[0] ||
    tmdbTrending[0] ||
    null;

  const scariestPick =
    local.find((m) => m.isScariestPick) ||
    local.find((m) => m.scareRating === 5) ||
    local[1] ||
    featured;

  const trending = deduplicateMovies([
    ...local.filter((m) => m.categoryTags.includes('trending')),
    ...tmdbTrending,
    ...local,
  ]).slice(0, 14);

  const newReleases = deduplicateMovies([
    ...local.filter((m) => m.categoryTags.includes('new')),
    ...tmdbNew,
    ...[...local].sort((a, b) => b.releaseYear - a.releaseYear),
  ]).slice(0, 14);

  const topRated = deduplicateMovies([
    ...local.filter((m) => m.categoryTags.includes('top_rated')),
    ...tmdbTopRated,
    ...[...local].sort((a, b) => b.tmdbRating - a.tmdbRating),
  ]).slice(0, 14);

  const classicHorror = deduplicateMovies(
    local.filter((m) => m.categoryTags.includes('classic') || m.releaseYear < 1985)
  ).slice(0, 14);

  const hiddenGems = deduplicateMovies(
    local.filter((m) => m.categoryTags.includes('hidden_gem') || m.scareRating >= 4)
  ).slice(0, 14);

  res.status(200).json({
    success: true,
    featured,
    scariestPick,
    carousels: {
      trending,
      newReleases,
      topRated,
      classicHorror,
      hiddenGems,
    },
  });
});

export const getTrendingMovies = asyncHandler(async (_req, res) => {
  const [localDocs, tmdbTrending] = await Promise.all([
    Movie.find({ categoryTags: 'trending' }).limit(12),
    getTrendingHorror(),
  ]);
  const movies = deduplicateMovies([
    ...localDocs.map(normalizeLocalMovie),
    ...tmdbTrending,
  ]).slice(0, 20);

  res.status(200).json({ success: true, movies });
});

export const getTopRatedMovies = asyncHandler(async (_req, res) => {
  const [localDocs, tmdbTop] = await Promise.all([
    Movie.find({}).sort({ tmdbRating: -1 }).limit(12),
    getTopRatedHorror(),
  ]);
  const movies = deduplicateMovies([
    ...localDocs.map(normalizeLocalMovie),
    ...tmdbTop,
  ])
    .sort((a, b) => b.tmdbRating - a.tmdbRating)
    .slice(0, 20);

  res.status(200).json({ success: true, movies });
});

export const getNewReleases = asyncHandler(async (_req, res) => {
  const [localDocs, tmdbNew] = await Promise.all([
    Movie.find({}).sort({ releaseYear: -1 }).limit(12),
    getNewHorror(),
  ]);
  const movies = deduplicateMovies([
    ...tmdbNew,
    ...localDocs.map(normalizeLocalMovie),
  ]).slice(0, 20);

  res.status(200).json({ success: true, movies });
});

export const searchMovies = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    return res.status(200).json({ success: true, movies: [] });
  }

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const [localDocs, tmdbResults] = await Promise.all([
    Movie.find({
      $or: [{ title: regex }, { overview: regex }, { genres: regex }, { director: regex }],
    }).limit(20),
    searchHorror(q),
  ]);

  const movies = deduplicateMovies([
    ...localDocs.map(normalizeLocalMovie),
    ...tmdbResults,
  ]);

  res.status(200).json({ success: true, movies });
});

export const getMovieById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (id.startsWith('tmdb-')) {
    const tmdbId = id.replace('tmdb-', '');
    const localMatch = await Movie.findOne({ tmdbId: Number(tmdbId) });
    if (localMatch) {
      const normalized = normalizeLocalMovie(localMatch);
      const similarDocs = await Movie.find({
        _id: { $ne: localMatch._id },
        genres: { $in: localMatch.genres },
      }).limit(8);
      return res.status(200).json({
        success: true,
        movie: normalized,
        similar: similarDocs.map(normalizeLocalMovie),
      });
    }

    const tmdbDetails = await getTmdbMovieDetails(tmdbId);
    if (!tmdbDetails) {
      throw new AppError('Movie not found in TMDB or local vault.', 404);
    }

    let similar = tmdbDetails.similar;
    if (!similar.length) {
      const fallbackDocs = await Movie.find({}).limit(6);
      similar = fallbackDocs.map(normalizeLocalMovie);
    }

    const publicDomainNext = await Movie.find({
      videoUrl: { $ne: '' },
    }).limit(4);

    return res.status(200).json({
      success: true,
      movie: tmdbDetails.movie,
      similar,
      nextUp: publicDomainNext.map(normalizeLocalMovie),
    });
  }

  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id.toLowerCase() };
  const doc = await Movie.findOne(query);

  if (!doc) {
    throw new AppError('Movie not found.', 404);
  }

  const movie = normalizeLocalMovie(doc);
  const similarDocs = await Movie.find({
    _id: { $ne: doc._id },
    genres: { $in: doc.genres },
  })
    .sort({ tmdbRating: -1 })
    .limit(8);

  const publicDomainNext = await Movie.find({
    _id: { $ne: doc._id },
    videoUrl: { $ne: '' },
  }).limit(4);

  res.status(200).json({
    success: true,
    movie,
    similar: similarDocs.map(normalizeLocalMovie),
    nextUp: publicDomainNext.map(normalizeLocalMovie),
  });
});

export const getMovieSubtitles = asyncHandler(async (req, res) => {
  const { id } = req.params;
  let title = 'Haunted Space Feature';
  let tagline = 'Enter if you dare.';

  if (mongoose.Types.ObjectId.isValid(id)) {
    const doc = await Movie.findById(id).select('title tagline director releaseYear');
    if (doc) {
      title = doc.title;
      tagline = doc.tagline || `Directed by ${doc.director} (${doc.releaseYear})`;
    }
  }

  const vtt = [
    'WEBVTT',
    '',
    '00:00:01.000 --> 00:00:06.000',
    `[HAUNTED SPACE VAULT — ${title.toUpperCase()}]`,
    '',
    '00:00:06.500 --> 00:00:12.000',
    tagline,
    '',
    '00:00:12.500 --> 00:00:18.000',
    '[Eerie wind echoes through the dark void...]',
    '',
    '00:00:20.000 --> 00:00:26.000',
    '[Restored Public-Domain Archive Presentation]',
    '',
  ].join('\n');

  res.setHeader('Content-Type', 'text/vtt; charset=utf-8');
  res.status(200).send(vtt);
});

export const createMovie = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    createdBy: req.user._id,
  };

  if (payload.videoUrl && (!payload.videoSources || payload.videoSources.length === 0)) {
    payload.videoSources = [{ label: 'Auto (Archive MP4)', url: payload.videoUrl }];
  }

  const movie = await Movie.create(payload);
  res.status(201).json({
    success: true,
    movie: normalizeLocalMovie(movie),
  });
});

export const updateMovie = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Only custom or local vault movies can be edited.', 400);
  }

  const movie = await Movie.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!movie) {
    throw new AppError('Movie not found.', 404);
  }

  res.status(200).json({
    success: true,
    movie: normalizeLocalMovie(movie),
  });
});

export const deleteMovie = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid movie ID.', 400);
  }

  const deleted = await Movie.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('Movie not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: `"${deleted.title}" removed from Haunted Space.`,
  });
});
