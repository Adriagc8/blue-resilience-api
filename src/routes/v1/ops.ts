import { Router, Request, Response, NextFunction } from 'express';
import * as opsService from '../../services/opsService';
import { AppError } from '../../middleware/errorHandler';

const router = Router();

router.get('/campaigns', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const list = await opsService.listCampaigns(user);
    res.json(list);
  } catch (err) {
    next(err);
  }
});

router.get('/campaigns/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const item = await opsService.getCampaignById(user, req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.post('/campaigns', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const body = req.body as opsService.CreateCampaignInput;
    const created = await opsService.createCampaign(user, body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch('/campaigns/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const updated = await opsService.updateCampaign(user, req.params.id, req.body);
    if (!updated) {
      res.status(404).json({ error: 'Campaign not found' });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.get('/interventions', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const campaign_id = req.query.campaign_id as string | undefined;
    const status = req.query.status as string | undefined;
    const list = await opsService.listInterventions(user, { campaign_id, status });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

router.get('/interventions/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const item = await opsService.getInterventionById(user, req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Intervention not found' });
      return;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.post('/interventions', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const body = req.body as opsService.CreateInterventionInput;
    if (!body.campaign_id || !body.type || !Array.isArray(body.h3_ids)) {
      throw new AppError(400, 'campaign_id, type, and h3_ids (array) are required');
    }
    const created = await opsService.createIntervention(user, body);
    res.status(201).json(created);
  } catch (err) {
    if (err instanceof Error && err.message.includes('not found')) {
      next(new AppError(404, err.message));
      return;
    }
    next(err);
  }
});

router.patch('/interventions/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const updated = await opsService.updateIntervention(user, req.params.id, req.body);
    if (!updated) {
      res.status(404).json({ error: 'Intervention not found' });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.get('/assignments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const intervention_id = req.query.intervention_id as string | undefined;
    const list = await opsService.listAssignments(user, { intervention_id });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

router.get('/assignments/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const item = await opsService.getAssignmentById(user, req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

router.post('/assignments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const body = req.body as opsService.CreateAssignmentInput;
    if (!body.intervention_id) {
      throw new AppError(400, 'intervention_id is required');
    }
    const created = await opsService.createAssignment(user, body);
    res.status(201).json(created);
  } catch (err) {
    if (err instanceof Error && err.message.includes('not found')) {
      next(new AppError(404, err.message));
      return;
    }
    next(err);
  }
});

router.patch('/assignments/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const updated = await opsService.updateAssignment(user, req.params.id, req.body);
    if (!updated) {
      res.status(404).json({ error: 'Assignment not found' });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
