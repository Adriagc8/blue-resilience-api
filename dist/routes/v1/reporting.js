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
const reportingService = __importStar(require("../../services/reportingService"));
const errorHandler_1 = require("../../middleware/errorHandler");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const user = req.user;
    if (!user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    const list = await reportingService.listReports(user);
    res.json(list);
});
router.get('/:id/download', async (req, res, next) => {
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
    }
    catch (err) {
        next(err);
    }
});
router.get('/:id', async (req, res) => {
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
router.post('/', async (req, res, next) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const body = req.body;
        if (!body?.type || typeof body.type !== 'string') {
            throw new errorHandler_1.AppError(400, 'type is required');
        }
        const { report_id } = await reportingService.createReport(user, body.type, body.params || {});
        res.status(202).json({ report_id });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=reporting.js.map