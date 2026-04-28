"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const rankingsService_1 = require("../../services/rankingsService");
const router = (0, express_1.Router)();
const TYPES = ['cells', 'regions', 'portfolio'];
router.get('/', async (req, res) => {
    const user = req.user;
    if (!user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    const region = req.query.region;
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : 10;
    const type = req.query.type ?? 'cells';
    const validType = TYPES.includes(type) ? type : 'cells';
    const items = await (0, rankingsService_1.getRankings)(user, {
        region,
        limit: Math.min(limit, 500),
        type: validType,
    });
    res.json(items);
});
exports.default = router;
//# sourceMappingURL=rankings.js.map