import { describe, it, expect } from 'vitest';
import { formatPrice, discountPercent, truncate, sanitize, slugify, statusColor } from '../src/lib/utils';

describe('formatPrice', () => {
  it('formats a whole number in INR', () => {
    expect(formatPrice(1000)).toContain('1,000');
  });
  it('formats zero', () => {
    expect(formatPrice(0)).toContain('0');
  });
  it('formats large amounts', () => {
    expect(formatPrice(100000)).toContain('1,00,000');
  });
});

describe('discountPercent', () => {
  it('returns correct percentage', () => {
    expect(discountPercent(800, 1000)).toBe(20);
  });
  it('returns null when comparePrice is null', () => {
    expect(discountPercent(800, null)).toBeNull();
  });
  it('returns null when comparePrice <= price', () => {
    expect(discountPercent(1000, 1000)).toBeNull();
    expect(discountPercent(1000, 800)).toBeNull();
  });
});

describe('truncate', () => {
  it('does not truncate short strings', () => {
    expect(truncate('hello', 10)).toBe('hello');
  });
  it('truncates long strings and adds ellipsis', () => {
    const result = truncate('hello world', 5);
    expect(result).toBe('hello…');
    expect(result.length).toBe(6);
  });
});

describe('sanitize', () => {
  it('escapes HTML special characters', () => {
    expect(sanitize('<script>alert("xss")</script>')).not.toContain('<');
    expect(sanitize('<script>alert("xss")</script>')).not.toContain('>');
  });
  it('escapes ampersand', () => {
    expect(sanitize('Tom & Jerry')).toContain('&amp;');
  });
});

describe('slugify', () => {
  it('converts spaces to hyphens', () => {
    expect(slugify('hello world')).toBe('hello-world');
  });
  it('lowercases', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });
  it('removes special characters', () => {
    expect(slugify('hello@world!')).toBe('helloworld');
  });
});

describe('statusColor', () => {
  it('returns correct class for pending', () => {
    expect(statusColor('pending')).toContain('yellow');
  });
  it('returns correct class for delivered', () => {
    expect(statusColor('delivered')).toContain('green');
  });
  it('returns fallback for unknown status', () => {
    expect(statusColor('unknown')).toContain('gray');
  });
});

describe('Order total calculation', () => {
  it('calculates order subtotal correctly', () => {
    const items = [
      { price: 999, quantity: 2 },
      { price: 499, quantity: 1 },
    ];
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    expect(subtotal).toBe(2497);
  });

  it('handles empty order items', () => {
    const items: { price: number; quantity: number }[] = [];
    expect(items.reduce((sum, i) => sum + i.price * i.quantity, 0)).toBe(0);
  });
});
