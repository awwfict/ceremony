const validId = (value) => typeof value === 'string' && value.length > 0 && value.length <= 128;
const validTimestamp = (value) => Number.isSafeInteger(value) && value >= 0;

function invalid(code) {
  return { ok: false, code };
}

function validateGarden(garden) {
  if (!garden || typeof garden !== 'object' || !Array.isArray(garden.beds) ||
      !garden.seeds || typeof garden.seeds !== 'object' || Array.isArray(garden.seeds)) {
    return false;
  }
  const bedIds = new Set();
  for (const bed of garden.beds) {
    if (!bed || !validId(bed.id) || bedIds.has(bed.id)) return false;
    bedIds.add(bed.id);
    if (bed.crop !== null && bed.crop !== undefined) {
      if (!bed.crop || !validId(bed.crop.cropId) || !validTimestamp(bed.crop.plantedAt)) return false;
      const hasWateredAt = bed.crop.wateredAt !== null && bed.crop.wateredAt !== undefined;
      const hasReadyAt = bed.crop.readyAt !== null && bed.crop.readyAt !== undefined;
      if (hasWateredAt !== hasReadyAt) return false;
      if (hasWateredAt && (
        !validTimestamp(bed.crop.wateredAt) ||
        !validTimestamp(bed.crop.readyAt) ||
        bed.crop.wateredAt < bed.crop.plantedAt ||
        bed.crop.readyAt < bed.crop.wateredAt
      )) return false;
    }
  }
  for (const [seedItemId, count] of Object.entries(garden.seeds)) {
    if (!validId(seedItemId) || !Number.isSafeInteger(count) || count < 0) return false;
  }
  return true;
}

/**
 * Plant an already-unlocked crop in an empty bed.
 * Growing duration is supplied by the crop definition; this module invents no timings.
 */
/** Create the agreed single starting bed using explicit seed inventory from the game catalog. */
export function createInitialGarden({ bedId, seedCounts }) {
  if (
    !validId(bedId) ||
    !seedCounts || typeof seedCounts !== 'object' || Array.isArray(seedCounts) ||
    Object.keys(seedCounts).length === 0 ||
    Object.entries(seedCounts).some(([seedItemId, count]) =>
      !validId(seedItemId) || !Number.isSafeInteger(count) || count < 0
    ) ||
    Object.values(seedCounts).every((count) => count === 0)
  ) {
    return invalid('INVALID_INPUT');
  }

  return {
    ok: true,
    garden: {
      beds: [{ id: bedId, crop: null }],
      seeds: { ...seedCounts },
    },
  };
}

export function plantCrop(garden, { bedId, crop, now }) {
  if (!validateGarden(garden) || !validId(bedId) || !validTimestamp(now) ||
      !crop || !validId(crop.id) || !validId(crop.seedItemId) || crop.unlocked !== true ||
      !Number.isSafeInteger(crop.growDurationMs) || crop.growDurationMs <= 0) {
    return invalid('INVALID_INPUT');
  }

  const bedIndex = garden.beds.findIndex((bed) => bed.id === bedId);
  if (bedIndex < 0) return invalid('BED_NOT_FOUND');
  if (garden.beds[bedIndex].crop) return invalid('BED_OCCUPIED');

  const seedCount = Object.prototype.hasOwnProperty.call(garden.seeds, crop.seedItemId)
    ? garden.seeds[crop.seedItemId]
    : 0;
  if (!Number.isSafeInteger(seedCount) || seedCount <= 0) return invalid('NO_SEEDS');

  const beds = garden.beds.map((bed, index) => index === bedIndex ? {
    ...bed,
    crop: {
      cropId: crop.id,
      plantedAt: now,
      wateredAt: null,
      readyAt: null,
    },
  } : bed);

  return {
    ok: true,
    garden: {
      beds,
      seeds: { ...garden.seeds, [crop.seedItemId]: seedCount - 1 },
    },
  };
}

/** Water a planted crop exactly once and calculate readiness from supplied crop data. */
export function waterCrop(garden, { bedId, crop, now }) {
  if (!validateGarden(garden) || !validId(bedId) || !validTimestamp(now) ||
      !crop || !validId(crop.id) ||
      !Number.isSafeInteger(crop.growDurationMs) || crop.growDurationMs <= 0) {
    return invalid('INVALID_INPUT');
  }

  const bedIndex = garden.beds.findIndex((bed) => bed.id === bedId);
  if (bedIndex < 0) return invalid('BED_NOT_FOUND');
  const planted = garden.beds[bedIndex].crop;
  if (!planted) return invalid('BED_EMPTY');
  if (now < planted.plantedAt) return invalid('INVALID_INPUT');
  if (planted.cropId !== crop.id) return invalid('CROP_MISMATCH');
  if (planted.wateredAt !== null && planted.wateredAt !== undefined) {
    return invalid('ALREADY_WATERED');
  }

  const readyAt = now + crop.growDurationMs;
  if (!Number.isSafeInteger(readyAt)) return invalid('INVALID_INPUT');

  return {
    ok: true,
    garden: {
      ...garden,
      beds: garden.beds.map((bed, index) => index === bedIndex ? {
        ...bed,
        crop: { ...planted, wateredAt: now, readyAt },
      } : bed),
    },
  };
}

/** Harvest only after the server-side readiness timestamp; return the crop for basket crediting. */
export function harvestCrop(garden, { bedId, now }) {
  if (!validateGarden(garden) || !validId(bedId) || !validTimestamp(now)) {
    return invalid('INVALID_INPUT');
  }

  const bedIndex = garden.beds.findIndex((bed) => bed.id === bedId);
  if (bedIndex < 0) return invalid('BED_NOT_FOUND');
  const planted = garden.beds[bedIndex].crop;
  if (!planted) return invalid('BED_EMPTY');
  if (planted.readyAt === null || planted.readyAt === undefined) {
    return invalid('NOT_WATERED');
  }
  if (now < planted.readyAt) return invalid('NOT_READY');

  return {
    ok: true,
    harvestedCropId: planted.cropId,
    garden: {
      ...garden,
      beds: garden.beds.map((bed, index) => index === bedIndex
        ? { ...bed, crop: null }
        : bed),
    },
  };
}
