import { transformBasketItem } from './basket.js';

export const INITIAL_STATION_IDS = Object.freeze(['basket', 'washing', 'drying_fermentation']);

const validId = (value) => typeof value === 'string' && value.length > 0 && value.length <= 128;
const PROCESSABLE_STAGES = new Set(['raw', 'processed']);

function invalid(code) {
  return { ok: false, code };
}

/**
 * Process an ingredient only at the next station in its server-owned route.
 * Each ingredient can have a different route; no station order is hard-coded here.
 */
export function processAtStation(basket, {
  currentItemId,
  currentStage,
  route,
  stationId,
  unlockedStationIds,
  quantity,
}) {
  if (
    !validId(currentItemId) || !PROCESSABLE_STAGES.has(currentStage) ||
    !Array.isArray(route) || !validId(stationId) ||
    !Array.isArray(unlockedStationIds) ||
    !unlockedStationIds.every(validId) ||
    !Number.isSafeInteger(quantity) || quantity <= 0
  ) {
    return invalid('INVALID_INPUT');
  }

  const nextSteps = route.filter((step) =>
    step &&
    step.inputItemId === currentItemId &&
    step.inputStage === currentStage
  );
  if (nextSteps.length === 0) return invalid('NO_PROCESSING_STEP');
  if (nextSteps.length > 1) return invalid('AMBIGUOUS_PROCESSING_ROUTE');

  const [step] = nextSteps;
  if (
    !validId(step.stationId) ||
    !validId(step.outputItemId) ||
    !PROCESSABLE_STAGES.has(step.outputStage)
  ) {
    return invalid('INVALID_ROUTE');
  }
  if (!unlockedStationIds.includes(step.stationId)) return invalid('STATION_LOCKED');
  if (stationId !== step.stationId) return invalid('WRONG_STATION');

  return transformBasketItem(basket, {
    fromItemId: currentItemId,
    fromStage: currentStage,
    toItemId: step.outputItemId,
    toStage: step.outputStage,
    quantity,
  });
}
