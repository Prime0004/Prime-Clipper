const env = require('../config/env');
const ApiResponse = require('./apiResponse');

/**
 * Send token response in cookie and standardized JSON
 */
const sendTokenResponse = (user, statusCode, res, message) => {
    const token = user.getSignedJwtToken();

    const options = {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        httpOnly: true,
        secure: env.NODE_ENV === 'production'
    };

    res.cookie('token', token, options);
    
    // Use standardized ApiResponse
    ApiResponse.success(res, statusCode, message, {
        user: { id: user._id, name: user.name, email: user.email },
        token: token
    });
};

module.exports = sendTokenResponse;
