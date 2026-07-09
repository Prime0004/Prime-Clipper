const { z } = require('zod');

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.string().default('8000').transform(Number),
    MONGO_URI: z.string({ required_error: 'MONGO_URI is required' }),
    JWT_SECRET: z.string({ required_error: 'JWT_SECRET is required' }),
});

module.exports = { envSchema };
