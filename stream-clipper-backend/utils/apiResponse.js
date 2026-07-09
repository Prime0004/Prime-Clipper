/**
 * Standardize API responses across the application.
 */
class ApiResponse {
    /**
     * Send a successful response
     * @param {Object} res - Express response object
     * @param {number} statusCode - HTTP status code
     * @param {string} message - Success message
     * @param {Object|Array} [data=null] - Payload data
     */
    static success(res, statusCode, message, data = null) {
        return res.status(statusCode).json({
            status: 'success',
            message,
            data
        });
    }

    /**
     * Send an error response
     * @param {Object} res - Express response object
     * @param {number} statusCode - HTTP status code
     * @param {string} message - Error message
     * @param {Array} [issues=[]] - Detailed validation issues
     */
    static error(res, statusCode, message, issues = []) {
        const response = {
            status: 'error',
            message
        };
        
        if (issues.length > 0) {
            response.issues = issues;
        }

        return res.status(statusCode).json(response);
    }
}

module.exports = ApiResponse;
