"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const rateLimit_1 = require("../middleware/rateLimit");
const map_1 = __importDefault(require("./v1/map"));
const rankings_1 = __importDefault(require("./v1/rankings"));
const ops_1 = __importDefault(require("./v1/ops"));
const reporting_1 = __importDefault(require("./v1/reporting"));
const router = (0, express_1.Router)();
router.use(rateLimit_1.rateLimit);
router.use(auth_1.authMiddleware);
router.use('/map', map_1.default);
router.use('/rankings', rankings_1.default);
router.use('/ops', ops_1.default);
router.use('/reporting', reporting_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map