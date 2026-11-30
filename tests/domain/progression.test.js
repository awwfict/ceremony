import { describe, expect, it } from 'vitest';
import { getLocationAccess, isLocationUnlocked } from '../../src/game/domain/progression.js';

describe('location progression', () => {
  it('keeps the garden and workshop available from the beginning', () => {
    const access = getLocationAccess({ completedOrderCount: 0, level: 0 });
    expect(access.filter((location) => location.unlocked).map((location) => location.id))
      .toEqual(['garden', 'workshop']);
  });

  it('unlocks Meadow after the first completed order', () => {
    expect(isLocationUnlocked('meadow', { completedOrderCount: 0, level: 0 })).toBe(false);
    expect(isLocationUnlocked('meadow', { completedOrderCount: 1, level: 0 })).toBe(true);
  });

  it('unlocks Forest at level 10 and Plantation at level 20', () => {
    expect(isLocationUnlocked('forest', { completedOrderCount: 1, level: 9 })).toBe(false);
    expect(isLocationUnlocked('forest', { completedOrderCount: 1, level: 10 })).toBe(true);
    expect(isLocationUnlocked('plantation', { completedOrderCount: 1, level: 19 })).toBe(false);
    expect(isLocationUnlocked('plantation', { completedOrderCount: 1, level: 20 })).toBe(true);
  });

  it('keeps all earlier locations unlocked after progression', () => {
    expect(getLocationAccess({ completedOrderCount: 10, level: 20 })
      .every((location) => location.unlocked)).toBe(true);
  });

  it('rejects invalid progression values and unknown locations stay locked', () => {
    expect(() => getLocationAccess({ completedOrderCount: -1, level: 1 })).toThrow(TypeError);
    expect(() => getLocationAccess({ completedOrderCount: 0, level: -1 })).toThrow(TypeError);
    expect(isLocationUnlocked('mountain', { completedOrderCount: 0, level: 0 })).toBe(false);
  });
});
