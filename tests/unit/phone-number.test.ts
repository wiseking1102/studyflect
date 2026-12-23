import { describe, expect, it } from "vitest";
import { normalizePhoneNumber } from "@/lib/validation/phone";

describe('normalizePhoneNumber', () => {
  it('normalizes Nigerian local numbers to E.164', () => {
    expect(normalizePhoneNumber('08012345678')).toBe('+2348012345678');
  });
  it('accepts Nigerian numbers with country code', () => {
    expect(normalizePhoneNumber('2348012345678')).toBe('+2348012345678');
    expect(normalizePhoneNumber('+234 801 234 5678')).toBe('+2348012345678');
  });
  it('rejects malformed numbers', () => {
    expect(normalizePhoneNumber('123')).toBeNull();
    expect(normalizePhoneNumber('080123')).toBeNull();
  });
});