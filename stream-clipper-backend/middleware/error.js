const ApiResponse = require('../utils/apiResponse');
const HTTP_STATUS = require('../utils/httpStatusCodes');
const specificErrorHandlers = require('../utils/errorHandlers');
const env = require('../config/env');

/**
 * Global Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;
    error.name = err.name; // Retain original name

    // Log to console for dev
    console.error(`❌ Error: ${err.message}`);

    // Map common error names to their external specific handler functions
    if (err.name === 'CastError') error = specificErrorHandlers.handleCastError(error);
    if (err.name === 'ValidationError') error = specificErrorHandlers.handleValidationError(error);
    if (err.name === 'JsonWebTokenError') error = specificErrorHandlers.handleJWTError();
    if (err.name === 'TokenExpiredError') error = specificErrorHandlers.handleJWTExpiredError();

    // Check specific error code (e.g. Mongoose duplicate key)
    if (err.code === 11000) error = specificErrorHandlers.handleDuplicateKeyError(error);

    // Prepare response using standard ApiResponse
    const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    const message = error.message || 'Server Error';

    // Add stack trace only in development
    const responsePayload = env.NODE_ENV === 'development' ? { stack: err.stack } : null;

    if (responsePayload) {
        return res.status(statusCode).json({
            status: 'error',
            message,
            stack: responsePayload.stack
        });
    }

    ApiResponse.error(res, statusCode, message);
};

module.exports = errorHandler;
