import { Router, Request, Response, NextFunction } from 'express';
import * as reportingService from '../../services/reportingService';
import { AppError } from '../../middleware/errorHandler';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const list = await reportingService.listReports(user);
  res.json(list);
});

router.get('/:id/download', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const report = await reportingService.getReportById(user, req.params.id);
    if (!report) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }
    if (report.status !== 'completed') {
      res.status(409).json({ error: 'Report not ready for download', status: report.status });
      return;
    }
    const url = await reportingService.getDownloadUrl(user, req.params.id);
    if (!url) {
      res.status(404).json({ error: 'Download URL not available' });
      return;
    }
    res.json({ url });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const report = await reportingService.getReportById(user, req.params.id);
  if (!report) {
    res.status(404).json({ error: 'Report not found' });
    return;
  }
  res.json(report);
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const body = req.body as { type?: string; params?: Record<string, unknown> };
    if (!body?.type || typeof body.type !== 'string') {
      throw new AppError(400, 'type is required');
    }
    const { report_id } = await reportingService.createReport(user, body.type, body.params || {});
    res.status(202).json({ report_id });
  } catch (err) {
    next(err);
  }
});

export default router;
