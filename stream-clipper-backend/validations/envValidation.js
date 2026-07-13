const { z } = require('zod');

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.string().default('8000').transform(Number),
    MONGO_URI: z.string({ required_error: 'MONGO_URI is required' }),
    JWT_SECRET: z.string({ required_error: 'JWT_SECRET is required' }),
    GEMINI_API_KEY: z.string().optional(),
    CLOUDINARY_CLOUD_NAME: z.string({ required_error: 'CLOUDINARY_CLOUD_NAME is required' }),
    CLOUDINARY_API_KEY: z.string({ required_error: 'CLOUDINARY_API_KEY is required' }),
    CLOUDINARY_API_SECRET: z.string({ required_error: 'CLOUDINARY_API_SECRET is required' }),
});

module.exports = { envSchema };
