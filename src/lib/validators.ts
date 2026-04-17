// ============================================================
// Zod validation schemas — every user input is validated here
// ============================================================
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    displayName: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(50, 'Name too long')
      .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces'),
    email: z.string().email('Invalid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const shippingAddressSchema = z.object({
  name: z.string().min(2, 'Name required').max(100),
  line1: z.string().min(5, 'Address required').max(200),
  line2: z.string().max(200).optional().default(''),
  city: z.string().min(2, 'City required').max(100),
  state: z.string().min(2, 'State required').max(100),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
});

export const productSchema = z.object({
  name: z.string().min(2, 'Product name required').max(200),
  description: z.string().min(10, 'Description required').max(2000),
  price: z.number().positive('Price must be positive'),
  comparePrice: z.number().positive().nullable().optional(),
  category: z.string().min(1, 'Category required'),
  tags: z.array(z.string()).optional().default([]),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  sku: z.string().min(2, 'SKU required').max(50),
  isActive: z.boolean().default(true),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type ProductInput = z.infer<typeof productSchema>;
