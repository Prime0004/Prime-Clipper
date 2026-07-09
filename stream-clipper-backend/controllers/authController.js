const asyncHandler = require('../middleware/asyncHandler');
const sendTokenResponse = require('../utils/sendTokenResponse');
const authService = require('../services/authService');
const HTTP_STATUS = require('../utils/httpStatusCodes');

// 🔑 Register User (Signup)
exports.registerUser = asyncHandler(async (req, res, next) => {
    const user = await authService.register(req.body);
    sendTokenResponse(user, HTTP_STATUS.CREATED, res, 'User registered successfully!');
});

// 🔓 Login User
exports.loginUser = asyncHandler(async (req, res, next) => {
    const user = await authService.login(req.body);
    sendTokenResponse(user, HTTP_STATUS.OK, res, 'Welcome back!');
});