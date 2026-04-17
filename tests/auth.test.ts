import { describe, it, expect } from 'vitest';
import { loginSchema, registerSchema, shippingAddressSchema, productSchema } from '../src/lib/validators';

describe('loginSchema', () => {
  it('passes with valid credentials', () => {
    const result = loginSchema.safeParse({ email: 'test@example.com', password: 'password123' });
    expect(result.success).toBe(true);
  });

  it('fails with invalid email', () => {
    const result = loginSchema.safeParse({ email: 'not-an-email', password: 'password123' });
    expect(result.success).toBe(false);
  });

  it('fails with short password', () => {
    const result = loginSchema.safeParse({ email: 'test@example.com', password: '12345' });
    expect(result.success).toBe(false);
  });
});

describe('registerSchema', () => {
  const valid = {
    displayName: 'John Doe',
    email: 'john@example.com',
    password: 'SecurePass1',
    confirmPassword: 'SecurePass1',
  };

  it('passes with valid data', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('fails when passwords do not match', () => {
    const result = registerSchema.safeParse({ ...valid, confirmPassword: 'Different1' });
    expect(result.success).toBe(false);
  });

  it('fails without uppercase in password', () => {
    const result = registerSchema.safeParse({ ...valid, password: 'securepass1', confirmPassword: 'securepass1' });
    expect(result.success).toBe(false);
  });

  it('fails without number in password', () => {
    const result = registerSchema.safeParse({ ...valid, password: 'SecurePass', confirmPassword: 'SecurePass' });
    expect(result.success).toBe(false);
  });

  it('fails with numeric characters in name', () => {
    const result = registerSchema.safeParse({ ...valid, displayName: 'John123' });
    expect(result.success).toBe(false);
  });
});

describe('shippingAddressSchema', () => {
  const validAddr = {
    name: 'Jane Doe',
    line1: '42 Park Street',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    phone: '9876543210',
  };

  it('passes with valid address', () => {
    expect(shippingAddressSchema.safeParse(validAddr).success).toBe(true);
  });

  it('fails with 5-digit pincode', () => {
    const result = shippingAddressSchema.safeParse({ ...validAddr, pincode: '40001' });
    expect(result.success).toBe(false);
  });

  it('fails with invalid phone number', () => {
    const result = shippingAddressSchema.safeParse({ ...validAddr, phone: '1234567890' });
    expect(result.success).toBe(false);
  });
});

describe('productSchema', () => {
  const validProduct = {
    name: 'Test Widget',
    description: 'A very good widget for testing purposes.',
    price: 999,
    category: 'electronics',
    stock: 50,
    sku: 'SKU-001',
    isActive: true,
  };

  it('passes with valid product data', () => {
    expect(productSchema.safeParse(validProduct).success).toBe(true);
  });

  it('fails with negative price', () => {
    const result = productSchema.safeParse({ ...validProduct, price: -10 });
    expect(result.success).toBe(false);
  });

  it('fails with negative stock', () => {
    const result = productSchema.safeParse({ ...validProduct, stock: -1 });
    expect(result.success).toBe(false);
  });

  it('fails with short description', () => {
    const result = productSchema.safeParse({ ...validProduct, description: 'Too short' });
    expect(result.success).toBe(false);
  });
});
