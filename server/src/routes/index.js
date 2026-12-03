import { Router } from 'express';
import authRoutes from './authRoutes.js';
import historyRoutes from './historyRoutes.js';
import movieRoutes from './movieRoutes.js';
import myListRoutes from './myListRoutes.js';
import reviewRoutes from './reviewRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'haunted-space-api',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/movies', movieRoutes);
router.use('/mylist', myListRoutes);
router.use('/history', historyRoutes);
router.use('/reviews', reviewRoutes);

export default router;
