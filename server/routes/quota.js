import { Router } from 'express';
import { getQuotaStatus } from '../middleware/quotaGuard.js';

const router = Router();

// GET /api/quota — get current quota usage for all providers
router.get('/', (req, res) => {
  res.json(getQuotaStatus());
});

export default router;
