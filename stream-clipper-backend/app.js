const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/authRoutes.js');
const errorHandler = require('./middleware/error.js');

const app = express();

// ==========================================
// 1. GLOBAL MIDDLEWARES
// ==========================================

const env = require('./config/env');

// Security headers
app.use(helmet());

// Request logging (dev environment)
if (env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Enable CORS
app.use(cors({
    origin: true, // Replace with your frontend URL in production
    credentials: true
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// ==========================================
// 2. ROUTES
// ==========================================

// Base Check Route
app.get('/', (req, res) => {
    res.send('🚀 Stream Clipper SaaS Backend Live...');
});

// Mount routers
app.use('/api/auth', authRoutes);

// ==========================================
// 3. ERROR HANDLING
// ==========================================

// Handle 404 routes
app.use((req, res, next) => {
    res.status(404).json({ success: false, error: 'Route not found' });
});

// Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
