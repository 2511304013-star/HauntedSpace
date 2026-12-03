import mongoose from 'mongoose';
import Movie from '../models/Movie.js';
import MyList from '../models/MyList.js';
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

export const getMyList = asyncHandler(async (req, res) => {
  const items = await MyList.find({ user: req.user._id }).sort({ addedAt: -1 });
  res.status(200).json({
    success: true,
    items,
  });
});

export const addToMyList = asyncHandler(async (req, res) => {
  const { movieId, movieSnapshot } = req.body;
  const snapshot = await resolveSnapshot(movieId, movieSnapshot);

  if (!snapshot) {
    throw new AppError('Movie details snapshot is required to save this title.', 400);
  }

  const item = await MyList.findOneAndUpdate(
    { user: req.user._id, movieId },
    {
      user: req.user._id,
      movieId,
      movieSnapshot: snapshot,
      addedAt: new Date(),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  res.status(201).json({
    success: true,
    item,
  });
});

export const removeFromMyList = asyncHandler(async (req, res) => {
  const movieId = req.params.movieId || req.body?.movieId || req.query?.movieId;
  if (!movieId) {
    throw new AppError('movieId is required.', 400);
  }

  await MyList.findOneAndDelete({ user: req.user._id, movieId });

  res.status(200).json({
    success: true,
    message: 'Removed from My List.',
    movieId,
  });
});
