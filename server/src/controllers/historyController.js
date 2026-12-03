import mongoose from 'mongoose';
import Movie from '../models/Movie.js';
import WatchHistory from '../models/WatchHistory.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function resolveSnapshot(movieId, providedSnapshot) {
  if (providedSnapshot && providedSnapshot.title) {
    return providedSnapshot;
  }
  if (mongoose.Types.ObjectId.isValid(movieId)) {
    const doc = await Movie.findById(movieId);
    if (doc) {
      return {
        title: doc.title,
        posterUrl: doc.posterUrl,
        backdropUrl: doc.backdropUrl,
        releaseYear: doc.releaseYear,
        runtime: doc.runtime,
        genres: doc.genres,
        scareRating: doc.scareRating,
        tmdbRating: doc.tmdbRating,
        jumpScareWarning: doc.jumpScareWarning,
        sourceType: doc.sourceType,
      };
    }
  }
  return null;
}

export const saveWatchProgress = asyncHandler(async (req, res) => {
  const { movieId, progressSeconds = 0, durationSeconds = 0, movieSnapshot } = req.body;
  const snapshot = await resolveSnapshot(movieId, movieSnapshot);

  if (!snapshot) {
    throw new AppError('Movie details are required to record watch history.', 400);
  }

  const safeProgress = Math.max(0, Number(progressSeconds) || 0);
  const safeDuration = Math.max(0, Number(durationSeconds) || 0);
  const percentage =
    safeDuration > 0
      ? Math.min(100, Math.round((safeProgress / safeDuration) * 100))
      : 0;
  const completed = percentage >= 92;

  const record = await WatchHistory.findOneAndUpdate(
    { user: req.user._id, movieId },
    {
      user: req.user._id,
      movieId,
      movieSnapshot: snapshot,
      progressSeconds: safeProgress,
      durationSeconds: safeDuration,
      percentage,
      completed,
      lastWatchedAt: new Date(),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  res.status(200).json({
    success: true,
    history: record,
  });
});

export const getWatchHistory = asyncHandler(async (req, res) => {
  const items = await WatchHistory.find({ user: req.user._id })
    .sort({ lastWatchedAt: -1 })
    .limit(30);

  res.status(200).json({
    success: true,
    history: items,
  });
});

export const getMovieWatchProgress = asyncHandler(async (req, res) => {
  const { movieId } = req.params;
  const record = await WatchHistory.findOne({ user: req.user._id, movieId });

  res.status(200).json({
    success: true,
    history: record || null,
  });
});
