const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  phoneNumber: z.string().min(10, 'Phone number must be at least 10 digits').max(15),
  region: z.string().min(1, 'Region is required').max(100).optional().default('Unknown')
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
});

module.exports = { registerSchema, loginSchema, refreshSchema };
