import { Router } from 'express';
import { z } from 'zod';
import {
  getMovieWatchProgress,
  getWatchHistory,
  saveWatchProgress,
} from '../controllers/historyController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const progressSchema = z.object({
  movieId: z.string().min(1, 'movieId is required'),
  progressSeconds: z.coerce.number().min(0),
  durationSeconds: z.coerce.number().min(0).optional().default(0),
  movieSnapshot: z
    .object({
      title: z.string().min(1),
      posterUrl: z.string().optional().default(''),
      backdropUrl: z.string().optional().default(''),
      releaseYear: z.number().optional(),
      runtime: z.number().optional(),
      genres: z.array(z.string()).optional(),
      scareRating: z.number().optional(),
      tmdbRating: z.number().optional(),
      jumpScareWarning: z.boolean().optional(),
      sourceType: z.string().optional(),
    })
    .optional(),
});

router.use(protect);
router.get('/', getWatchHistory);
router.get('/:movieId', getMovieWatchProgress);
router.post('/', validate({ body: progressSchema }), saveWatchProgress);

export default router;
