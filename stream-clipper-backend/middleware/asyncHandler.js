/**
 * Wrapper for asynchronous Express route handlers to automatically catch exceptions
 * and pass them to the global error handler middleware.
 * 
 * @param {Function} fn - The asynchronous route handler
 * @returns {Function} Express middleware function
 */
const asyncHandler = fn => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
