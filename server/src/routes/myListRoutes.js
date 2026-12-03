import { Router } from 'express';
import { z } from 'zod';
import {
  addToMyList,
  getMyList,
  removeFromMyList,
} from '../controllers/myListController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const addListSchema = z.object({
  movieId: z.string().min(1, 'movieId is required'),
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
router.get('/', getMyList);
router.post('/', validate({ body: addListSchema }), addToMyList);
router.delete('/', removeFromMyList);
router.delete('/:movieId', removeFromMyList);

export default router;
