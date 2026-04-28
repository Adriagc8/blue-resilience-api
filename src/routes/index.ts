import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { rateLimit } from '../middleware/rateLimit';
import mapRoutes from './v1/map';
import rankingsRoutes from './v1/rankings';
import opsRoutes from './v1/ops';
import reportingRoutes from './v1/reporting';

const router = Router();

router.use(rateLimit);
router.use(authMiddleware);

router.use('/map', mapRoutes);
router.use('/rankings', rankingsRoutes);
router.use('/ops', opsRoutes);
router.use('/reporting', reportingRoutes);

export default router;
