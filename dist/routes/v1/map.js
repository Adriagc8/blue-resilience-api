"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const mapService_1 = require("../../services/mapService");
const errorHandler_1 = require("../../middleware/errorHandler");
const router = (0, express_1.Router)();
const WINDOWS = ['daily', 'weekly', 'monthly'];
function parseBbox(bboxStr) {
    if (!bboxStr)
        return null;
    const parts = bboxStr.split(',').map((s) => parseFloat(s.trim()));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n)))
        return null;
    const [minLon, minLat, maxLon, maxLat] = parts;
    if (minLon >= maxLon || minLat >= maxLat)
        return null;
    return [minLon, minLat, maxLon, maxLat];
}
router.get('/', async (req, res, next) => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const bbox = parseBbox(req.query.bbox);
        if (!bbox) {
            return next(new errorHandler_1.AppError(400, 'Invalid or missing bbox (minLon,minLat,maxLon,maxLat)'));
            return;
        }
        const window = req.query.window ?? 'weekly';
        if (!WINDOWS.includes(window)) {
            return next(new errorHandler_1.AppError(400, 'Invalid window; use daily, weekly, or monthly'));
            return;
        }
        const resolution = req.query.resolution ? parseInt(req.query.resolution, 10) : undefined;
        const layer = req.query.layer;
        const result = await (0, mapService_1.getMapCells)(user, bbox, window, resolution, layer);
        res.json(result);
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=map.js.map