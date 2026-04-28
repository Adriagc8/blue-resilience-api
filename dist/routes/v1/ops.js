"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const opsService = __importStar(require("../../services/opsService"));
const errorHandler_1 = require("../../middleware/errorHandler");
const router = (0, express_1.Router)();
router.get('/campaigns', async (req, res, next) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const list = await opsService.listCampaigns(user);
        res.json(list);
    }
    catch (err) {
        next(err);
    }
});
router.get('/campaigns/:id', async (req, res, next) => {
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
    }
    catch (err) {
        next(err);
    }
});
router.post('/campaigns', async (req, res, next) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const body = req.body;
        const created = await opsService.createCampaign(user, body);
        res.status(201).json(created);
    }
    catch (err) {
        next(err);
    }
});
router.patch('/campaigns/:id', async (req, res, next) => {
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
    }
    catch (err) {
        next(err);
    }
});
router.get('/interventions', async (req, res, next) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const campaign_id = req.query.campaign_id;
        const status = req.query.status;
        const list = await opsService.listInterventions(user, { campaign_id, status });
        res.json(list);
    }
    catch (err) {
        next(err);
    }
});
router.get('/interventions/:id', async (req, res, next) => {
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
    }
    catch (err) {
        next(err);
    }
});
router.post('/interventions', async (req, res, next) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const body = req.body;
        if (!body.campaign_id || !body.type || !Array.isArray(body.h3_ids)) {
            throw new errorHandler_1.AppError(400, 'campaign_id, type, and h3_ids (array) are required');
        }
        const created = await opsService.createIntervention(user, body);
        res.status(201).json(created);
    }
    catch (err) {
        if (err instanceof Error && err.message.includes('not found')) {
            next(new errorHandler_1.AppError(404, err.message));
            return;
        }
        next(err);
    }
});
router.patch('/interventions/:id', async (req, res, next) => {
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
    }
    catch (err) {
        next(err);
    }
});
router.get('/assignments', async (req, res, next) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const intervention_id = req.query.intervention_id;
        const list = await opsService.listAssignments(user, { intervention_id });
        res.json(list);
    }
    catch (err) {
        next(err);
    }
});
router.get('/assignments/:id', async (req, res, next) => {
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
    }
    catch (err) {
        next(err);
    }
});
router.post('/assignments', async (req, res, next) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const body = req.body;
        if (!body.intervention_id) {
            throw new errorHandler_1.AppError(400, 'intervention_id is required');
        }
        const created = await opsService.createAssignment(user, body);
        res.status(201).json(created);
    }
    catch (err) {
        if (err instanceof Error && err.message.includes('not found')) {
            next(new errorHandler_1.AppError(404, err.message));
            return;
        }
        next(err);
    }
});
router.patch('/assignments/:id', async (req, res, next) => {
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
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=ops.js.map