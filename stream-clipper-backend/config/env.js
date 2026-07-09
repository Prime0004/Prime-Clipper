const dotenv = require('dotenv');
const { envSchema } = require('../validations/envValidation');

// Load environment variables
dotenv.config();

// Validate the environment variables
const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
    console.error('❌ Invalid environment variables:', parseResult.error.format());
    process.exit(1);
}

// Export the validated environment variables
module.exports = parseResult.data;
