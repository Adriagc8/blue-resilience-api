"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
exports.errorHandler = errorHandler;
class AppError extends Error {
    statusCode;
    code;
    constructor(statusCode, message, code) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = 'AppError';
    }
}
exports.AppError = AppError;
function errorHandler(err, _req, res, _next) {
    const statusCode = err instanceof AppError ? err.statusCode : 500;
    const message = err instanceof AppError ? err.message : 'Internal Server Error';
    const code = err instanceof AppError ? err.code : undefined;
    if (statusCode >= 500) {
        console.error(err);
    }
    res.status(statusCode).json({
        error: message,
        ...(code && { code }),
    });
}
//# sourceMappingURL=errorHandler.js.map