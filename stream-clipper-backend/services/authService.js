const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const HTTP_STATUS = require('../utils/httpStatusCodes');

/**
 * Register a new user
 * @param {Object} userData - { email, password }
 * @returns {Promise<Object>} user document
 */
exports.register = async (userData) => {
    const { name, email, password } = userData;
    
    const userExists = await User.findOne({ email });
    if (userExists) {
        throw new ErrorResponse('Email is already registered', HTTP_STATUS.BAD_REQUEST);
    }
    
    const user = await User.create({ name, email, password });
    return user;
};

/**
 * Login a user
 * @param {Object} credentials - { email, password }
 * @returns {Promise<Object>} user document
 */
exports.login = async (credentials) => {
    const { email, password } = credentials;
    
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
        throw new ErrorResponse('Invalid email or password', HTTP_STATUS.UNAUTHORIZED);
    }
    
    return user;
};
