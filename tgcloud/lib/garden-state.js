import { harvestCrop, plantCrop, waterCrop } from './garden.js';
import { addToBasket } from './basket.js';

const validId = (value) => typeof value === 'string' && value.length > 0 && value.length <= 128;
const validTimestamp = (value) => Number.isSafeInteger(value) && value >= 0;

function invalid(code) {
  return { ok: false, code };
}

function findCrop(crops, cropId) {
  if (!Array.isArray(crops)) return null;
  const matches = crops.filter((crop) => crop && crop.id === cropId);
  return matches.length === 1 ? matches[0] : null;
}

function validateCropCatalog(crops) {
  if (!Array.isArray(crops)) return false;
  const ids = new Set();
  return crops.every((crop) => {
    if (!crop || !validId(crop.id) || ids.has(crop.id) ||
        !validId(crop.seedItemId) || !validId(crop.harvestItemId) ||
        typeof crop.unlocked !== 'boolean' ||
        !Number.isSafeInteger(crop.growDurationMs) || crop.growDurationMs <= 0) return false;
    ids.add(crop.id);
    return true;
  });
}

/**
 * Apply one garden action to a canonical player-state snapshot.
 * Crop definitions are trusted server configuration, never client input.
 * The caller persists the returned state through the versioned CAS repository.
 * Harvested crops enter the shared basket as raw ingredients.
 */
export function applyGardenAction(state, action, crops) {
  if (!state || typeof state !== 'object' || Array.isArray(state) ||
      !state.garden || !state.basket ||
      !action || typeof action !== 'object' || Array.isArray(action) ||
      !validId(action.bedId) || !validTimestamp(action.now) ||
      !validateCropCatalog(crops)) return invalid('INVALID_INPUT');

  if (action.type === 'plant') {
    if (!validId(action.cropId)) return invalid('INVALID_INPUT');
    const crop = findCrop(crops, action.cropId);
    if (!crop) return invalid('CROP_NOT_FOUND');
    if (!crop.unlocked) return invalid('CROP_LOCKED');
    const result = plantCrop(state.garden, { bedId: action.bedId, crop, now: action.now });
    if (!result.ok) return result;
    return { ok: true, state: { ...state, garden: result.garden } };
  }

  if (action.type !== 'water' && action.type !== 'harvest') {
    return invalid('UNSUPPORTED_ACTION');
  }

  const bed = state.garden.beds?.find((entry) => entry.id === action.bedId);
  if (!bed?.crop) return invalid('BED_EMPTY');
  const crop = findCrop(crops, bed.crop.cropId);
  if (!crop) return invalid('CROP_NOT_FOUND');

  if (action.type === 'water') {
    const result = waterCrop(state.garden, { bedId: action.bedId, crop, now: action.now });
    if (!result.ok) return result;
    return { ok: true, state: { ...state, garden: result.garden } };
  }

  const harvested = harvestCrop(state.garden, { bedId: action.bedId, now: action.now });
  if (!harvested.ok) return harvested;
  const basketResult = addToBasket(state.basket, {
    itemId: crop.harvestItemId, stage: 'raw', quantity: 1,
  });
  if (!basketResult.ok) return basketResult;
  return {
    ok: true,
    state: { ...state, garden: harvested.garden, basket: basketResult.basket },
    harvestedItemId: crop.harvestItemId,
  };
}
