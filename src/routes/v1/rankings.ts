import { Router, Request, Response } from 'express';
import { getRankings, RankingType } from '../../services/rankingsService';

const router = Router();

const TYPES: RankingType[] = ['cells', 'regions', 'portfolio'];

router.get('/', async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const region = req.query.region as string | undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
  const type = (req.query.type as RankingType) ?? 'cells';
  const validType = TYPES.includes(type) ? type : 'cells';

  const items = await getRankings(user, {
    region,
    limit: Math.min(limit, 500),
    type: validType,
  });
  res.json(items);
});

export default router;
