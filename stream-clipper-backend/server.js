const env = require('./config/env.js');
const connectDB = require('./config/db.js');
const mongoose = require('mongoose');

// Connect to Database
connectDB();

// Import the configured Express app
const app = require('./app.js');

const server = app.listen(env.PORT, () => {
    console.log(`🔥 Server overdrive active on port: ${env.PORT} in ${env.NODE_ENV} mode`);
});

// Handle graceful shutdown
const shutdown = async () => {
    console.log('🛑 Shutting down server gracefully...');
    server.close(async () => {
        console.log('✅ HTTP server closed.');
        try {
            await mongoose.disconnect();
            console.log('🔌 MongoDB disconnected.');
            process.exit(0);
        } catch (err) {
            console.error('❌ Error during MongoDB disconnection:', err.message);
            process.exit(1);
        }
    });
};

// Handle unhandled promise rejections globally
process.on('unhandledRejection', (err) => {
    console.error(`❌ Unhandled Rejection: ${err.message}`);
    shutdown();
});

// Handle uncaught exceptions gracefully
process.on('uncaughtException', (err) => {
    console.error(`❌ Uncaught Exception: ${err.message}`);
    shutdown();
});

// Catch termination signals
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);