const { z } = require('zod');

// --- Reusable Base Schemas ---
const emailSchema = z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email({ message: 'Please provide a valid email address' });

const passwordSchema = z
    .string({ required_error: 'Password is required' })
    .min(6, { message: 'Password must be at least 6 characters long' })
    .max(128, { message: 'Password must not exceed 128 characters' });

// --- Auth Route Validation Schemas ---

const registerSchema = z.object({
    body: z.object({
        name: z.string({ required_error: 'Name is required' }).min(2, { message: 'Name must be at least 2 characters' }),
        email: emailSchema,
        password: passwordSchema,
        confirmPassword: z.string({
            required_error: 'Please confirm your password',
        })
    })
    .strict() // Rejects any extra fields that aren't defined above
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    })
});

const loginSchema = z.object({
    body: z.object({
        email: emailSchema,
        password: z
            .string({ required_error: 'Password is required' })
            .min(1, { message: 'Password cannot be empty' })
    })
    .strict()
});

module.exports = {
    registerSchema,
    loginSchema
};
