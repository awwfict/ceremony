const LOCATIONS = Object.freeze([
  { id: 'garden', unlock: () => true, requirement: 'Available from the beginning' },
  { id: 'workshop', unlock: () => true, requirement: 'Available from the beginning' },
  { id: 'meadow', unlock: ({ completedOrderCount }) => completedOrderCount >= 1, requirement: 'Complete the first order' },
  { id: 'forest', unlock: ({ level }) => level >= 10, requirement: 'Reach level 10' },
  { id: 'plantation', unlock: ({ level }) => level >= 20, requirement: 'Reach level 20' },
]);

/** Derive location access only from the progression milestones defined in the game spec. */
export function getLocationAccess({ completedOrderCount, level }) {
  if (
    !Number.isSafeInteger(completedOrderCount) || completedOrderCount < 0 ||
    !Number.isSafeInteger(level) || level < 0
  ) {
    throw new TypeError('Invalid progression state');
  }

  const progression = { completedOrderCount, level };
  return LOCATIONS.map((location) => ({
    id: location.id,
    unlocked: location.unlock(progression),
    requirement: location.requirement,
  }));
}

export function isLocationUnlocked(locationId, progression) {
  if (typeof locationId !== 'string') throw new TypeError('Invalid location ID');
  const location = LOCATIONS.find((entry) => entry.id === locationId);
  if (!location) return false;
  return getLocationAccess(progression).find((entry) => entry.id === locationId).unlocked;
}
