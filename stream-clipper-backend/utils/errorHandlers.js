const ErrorResponse = require('./errorResponse');
const HTTP_STATUS = require('./httpStatusCodes');

/**
 * Handle specific MongoDB/Mongoose and standard errors.
 * Makes it extremely easy to add new error handlers here without cluttering the main error middleware.
 */
const specificErrorHandlers = {
    // Mongoose bad ObjectId
    handleCastError: (err) => {
        const message = `Resource not found with id of ${err.value}`;
        return new ErrorResponse(message, HTTP_STATUS.NOT_FOUND);
    },
    
    // Mongoose Validation Error
    handleValidationError: (err) => {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        return new ErrorResponse(message, HTTP_STATUS.BAD_REQUEST);
    },
    
    // JWT Token Invalid
    handleJWTError: () => new ErrorResponse('Token is invalid', HTTP_STATUS.UNAUTHORIZED),
    
    // JWT Token Expired
    handleJWTExpiredError: () => new ErrorResponse('Token has expired', HTTP_STATUS.UNAUTHORIZED),
    
    // Mongoose Duplicate Key Error
    handleDuplicateKeyError: (err) => {
        const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'unknown';
        const message = `Duplicate field value entered for ${field}`;
        return new ErrorResponse(message, HTTP_STATUS.BAD_REQUEST);
    }
};

module.exports = specificErrorHandlers;
