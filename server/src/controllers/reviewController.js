import mongoose from 'mongoose';
import Review from '../models/Review.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMovieReviews = asyncHandler(async (req, res) => {
  const { id: movieId } = req.params;

  const reviews = await Review.find({ movieId })
    .populate('user', 'name avatar role')
    .sort({ createdAt: -1 });

  const totalReviews = reviews.length;
  const averageRating = totalReviews
    ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
    : 0;

  res.status(200).json({
    success: true,
    totalReviews,
    averageRating,
    reviews,
  });
});

export const createReview = asyncHandler(async (req, res) => {
  const { id: movieId } = req.params;
  const { rating, scareLevel, title, comment } = req.body;

  const review = await Review.create({
    movieId,
    user: req.user._id,
    rating,
    scareLevel: scareLevel || rating,
    title: title || '',
    comment,
  });

  await review.populate('user', 'name avatar role');

  res.status(201).json({
    success: true,
    review,
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid review ID.', 400);
  }

  const review = await Review.findById(id);
  if (!review) {
    throw new AppError('Review not found.', 404);
  }

  const isOwner = review.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You can only delete your own reviews.', 403);
  }

  await review.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Review deleted.',
    reviewId: id,
  });
});
