const { ZodError } = require('zod');
const ApiResponse = require('../utils/apiResponse');
const HTTP_STATUS = require('../utils/httpStatusCodes');

/**
 * Middleware to validate incoming request data using Zod schemas
 * @param {Object} schema - Zod schema to validate against
 */
const validate = (schema) => async (req, res, next) => {
    try {
        const parsed = await schema.parseAsync({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        
        // Update request properties with validated and transformed data
        req.body = parsed.body;
        req.query = parsed.query;
        req.params = parsed.params;
        
        next();
    } catch (error) {
        if (error instanceof ZodError) {
            const issues = error.issues.map(issue => ({
                // Remove top-level 'body.', 'query.', or 'params.' from the field path
                field: issue.path.join('.').replace(/^(body|query|params)\./, ''),
                message: issue.message
            }));
            
            return ApiResponse.error(res, HTTP_STATUS.BAD_REQUEST, 'Validation Error', issues);
        }
        next(error);
    }
};

module.exports = validate;
