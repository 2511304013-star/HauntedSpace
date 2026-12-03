import { Router } from 'express';
import { z } from 'zod';
import {
  createMovie,
  deleteMovie,
  getHomeFeed,
  getMovieById,
  getMovieSubtitles,
  getMovies,
  getNewReleases,
  getTopRatedMovies,
  getTrendingMovies,
  searchMovies,
  updateMovie,
} from '../controllers/movieController.js';
import { createReview, getMovieReviews } from '../controllers/reviewController.js';
import { protect, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const movieBodySchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(160),
  overview: z.string().trim().min(10, 'Synopsis must be at least 10 characters').max(2500),
  tagline: z.string().trim().max(240).optional(),
  posterUrl: z.string().trim().optional().default(''),
  backdropUrl: z.string().trim().optional().default(''),
  releaseYear: z.coerce.number().int().min(1895).max(2100),
  runtime: z.coerce.number().int().min(1).max(600).optional().default(90),
  language: z.string().trim().min(2).max(10).optional().default('en'),
  genres: z.array(z.string().trim()).min(1).optional().default(['Supernatural']),
  scareRating: z.coerce.number().int().min(1).max(5).optional().default(3),
  jumpScareWarning: z.boolean().optional().default(false),
  isScariestPick: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  tmdbRating: z.coerce.number().min(0).max(10).optional().default(7.2),
  trailerKey: z.string().trim().optional().default(''),
  videoUrl: z.string().trim().optional().default(''),
  director: z.string().trim().optional().default('Unknown'),
  sourceType: z.enum(['public_domain', 'custom', 'tmdb']).optional().default('custom'),
  categoryTags: z
    .array(z.enum(['trending', 'new', 'top_rated', 'classic', 'hidden_gem']))
    .optional()
    .default(['hidden_gem']),
});

const reviewBodySchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  scareLevel: z.coerce.number().int().min(1).max(5).optional(),
  title: z.string().trim().max(100).optional().default(''),
  comment: z.string().trim().min(3, 'Comment must be at least 3 characters').max(1500),
});

// Static movie endpoints MUST precede /:id
router.get('/home', getHomeFeed);
router.get('/trending', getTrendingMovies);
router.get('/top-rated', getTopRatedMovies);
router.get('/new', getNewReleases);
router.get('/search', searchMovies);

router.get('/', getMovies);
router.post('/', protect, requireRole('admin'), validate({ body: movieBodySchema }), createMovie);

router.get('/:id/subtitles.vtt', getMovieSubtitles);
router.get('/:id/reviews', getMovieReviews);
router.post('/:id/reviews', protect, validate({ body: reviewBodySchema }), createReview);

router.get('/:id', getMovieById);
router.put(
  '/:id',
  protect,
  requireRole('admin'),
  validate({ body: movieBodySchema.partial() }),
  updateMovie
);
router.delete('/:id', protect, requireRole('admin'), deleteMovie);

export default router;
