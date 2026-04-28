import { Router, Request, Response, NextFunction } from 'express';
import { getMapCells, TimeWindow } from '../../services/mapService';
import { AppError } from '../../middleware/errorHandler';

const router = Router();

const WINDOWS: TimeWindow[] = ['daily', 'weekly', 'monthly'];

function parseBbox(bboxStr: string | undefined): [number, number, number, number] | null {
  if (!bboxStr) return null;
  const parts = bboxStr.split(',').map((s) => parseFloat(s.trim()));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return null;
  const [minLon, minLat, maxLon, maxLat] = parts;
  if (minLon >= maxLon || minLat >= maxLat) return null;
  return [minLon, minLat, maxLon, maxLat];
}

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const bbox = parseBbox(req.query.bbox as string);
    if (!bbox) {
      return next(new AppError(400, 'Invalid or missing bbox (minLon,minLat,maxLon,maxLat)'));
      return;
    }
    const window = (req.query.window as TimeWindow) ?? 'weekly';
    if (!WINDOWS.includes(window)) {
      return next(new AppError(400, 'Invalid window; use daily, weekly, or monthly'));
      return;
    }
    const resolution = req.query.resolution ? parseInt(req.query.resolution as string, 10) : undefined;
    const layer = req.query.layer as string | undefined;

    const result = await getMapCells(user, bbox, window, resolution, layer);
    res.json(result);
  } catch (err) {
    next(err as Error);
  }
});

export default router;
