import { z } from 'zod';
import { BLOOD_GROUPS } from '../types/app';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,20}$/, 'Use 3–20 lowercase letters, numbers or _');

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s-]{6,18}$/, 'Enter a valid phone number');

export const bloodGroupSchema = z.enum(BLOOD_GROUPS);

export const signUpSchema = z.object({
  displayName: z.string().trim().min(2, 'Enter your display name'),
  username: usernameSchema,
  email: emailSchema,
  password: passwordSchema,
  phoneNumber: phoneSchema,
  bloodGroup: bloodGroupSchema,
  currentMode: z.enum(['donor', 'recipient']),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const profileSetupSchema = z.object({
  displayName: z.string().trim().min(2, 'Enter your display name'),
  username: usernameSchema,
  phoneNumber: phoneSchema,
});

export const geocodeQuerySchema = z
  .string()
  .trim()
  .min(2, 'Enter at least 2 characters')
  .max(120, 'Search text is too long');

export const createRequestSchema = z.object({
  bloodGroup: bloodGroupSchema,
  urgency: z.enum(['routine', 'urgent', 'emergency']),
  destinationArea: z.string().trim().min(2, 'Enter an area or hospital'),
  note: z.string().trim().max(280, 'Keep the note under 280 characters').optional(),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(280).optional(),
});

export type SignUpForm = z.infer<typeof signUpSchema>;
export type LoginForm = z.infer<typeof loginSchema>;
export type CreateRequestForm = z.infer<typeof createRequestSchema>;
