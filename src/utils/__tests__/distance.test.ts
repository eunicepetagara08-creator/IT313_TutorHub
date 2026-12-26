
import { describe, expect, test } from '@jest/globals';
import { distanceM } from '../distance';

describe('distanceM', () => {
  test('returns zero for identical coordinates', () => {
    expect(distanceM(8.5, 124.5, 8.5, 124.5)).toBe(0);
  });

  test('calculates a positive distance between two locations', () => {
    const distance = distanceM(
      8.5,
      124.5,
      8.51,
      124.51
    );

    expect(distance).toBeGreaterThan(0);
  });

  test('returns the same distance in reverse order', () => {
    const forward = distanceM(
      8.5,
      124.5,
      8.51,
      124.51
    );

    const backward = distanceM(
      8.51,
      124.51,
      8.5,
      124.5
    );

    expect(forward).toBeCloseTo(backward, 5);
  });

  test('calculates approximately 111 km for one degree of latitude', () => {
    const distance = distanceM(0, 0, 1, 0);

    expect(distance).toBeGreaterThan(110000);
    expect(distance).toBeLessThan(112000);
  });
});
