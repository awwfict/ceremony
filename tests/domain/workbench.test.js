import { describe, expect, it } from 'vitest';
import { INITIAL_STATION_IDS, processAtStation } from '../../src/game/domain/workbench.js';

const basket = () => ({
  stacks: [
    { itemId: 'fruit', stage: 'raw', quantity: 2 },
    { itemId: 'tea-leaf', stage: 'raw', quantity: 3 },
  ],
});

describe('ingredient-specific processing routes', () => {
  it('starts with only the agreed workbench stations', () => {
    expect(INITIAL_STATION_IDS).toEqual(['basket', 'washing', 'drying_fermentation']);
  });

  it('follows the next configured station for a fruit route', () => {
    const route = [
      {
        inputItemId: 'fruit', inputStage: 'raw',
        stationId: 'washing', outputItemId: 'washed-fruit', outputStage: 'processed',
      },
      {
        inputItemId: 'washed-fruit', inputStage: 'processed',
        stationId: 'cutting', outputItemId: 'cut-fruit', outputStage: 'processed',
      },
    ];

    const washed = processAtStation(basket(), {
      currentItemId: 'fruit', currentStage: 'raw', route,
      stationId: 'washing', unlockedStationIds: ['washing', 'cutting'], quantity: 1,
    });
    expect(washed).toMatchObject({
      ok: true,
      basket: {
        stacks: [
          { itemId: 'fruit', stage: 'raw', quantity: 1 },
          { itemId: 'tea-leaf', stage: 'raw', quantity: 3 },
          { itemId: 'washed-fruit', stage: 'processed', quantity: 1 },
        ],
      },
    });

    const cut = processAtStation(washed.basket, {
      currentItemId: 'washed-fruit', currentStage: 'processed', route,
      stationId: 'cutting', unlockedStationIds: ['washing', 'cutting'], quantity: 1,
    });
    expect(cut.basket.stacks.at(-1)).toEqual({
      itemId: 'cut-fruit', stage: 'processed', quantity: 1,
    });
  });

  it('allows a different processing route for tea leaves', () => {
    const route = [{
      inputItemId: 'tea-leaf', inputStage: 'raw',
      stationId: 'drying_fermentation',
      outputItemId: 'processed-tea-leaf', outputStage: 'processed',
    }];
    const result = processAtStation(basket(), {
      currentItemId: 'tea-leaf', currentStage: 'raw', route,
      stationId: 'drying_fermentation',
      unlockedStationIds: ['drying_fermentation'], quantity: 2,
    });
    expect(result).toMatchObject({
      ok: true,
      basket: {
        stacks: [
          { itemId: 'fruit', stage: 'raw', quantity: 2 },
          { itemId: 'tea-leaf', stage: 'raw', quantity: 1 },
          { itemId: 'processed-tea-leaf', stage: 'processed', quantity: 2 },
        ],
      },
    });
  });

  it('rejects locked stations, wrong stations, and missing route steps', () => {
    const route = [{
      inputItemId: 'fruit', inputStage: 'raw',
      stationId: 'washing', outputItemId: 'washed-fruit', outputStage: 'processed',
    }];
    const input = {
      currentItemId: 'fruit', currentStage: 'raw', route,
      unlockedStationIds: [], quantity: 1,
    };
    expect(processAtStation(basket(), { ...input, stationId: 'washing' }))
      .toMatchObject({ ok: false, code: 'STATION_LOCKED' });
    expect(processAtStation(basket(), {
      ...input, stationId: 'cutting', unlockedStationIds: ['washing'],
    })).toMatchObject({ ok: false, code: 'WRONG_STATION' });
    expect(processAtStation(basket(), {
      ...input, currentItemId: 'unknown', stationId: 'washing', unlockedStationIds: ['washing'],
    })).toMatchObject({ ok: false, code: 'NO_PROCESSING_STEP' });
  });

  it('does not let a workstation turn ingredients directly into finished tea', () => {
    const route = [{
      inputItemId: 'fruit', inputStage: 'raw',
      stationId: 'washing', outputItemId: 'finished-tea', outputStage: 'finished_tea',
    }];
    expect(processAtStation(basket(), {
      currentItemId: 'fruit', currentStage: 'raw', route,
      stationId: 'washing', unlockedStationIds: ['washing'], quantity: 1,
    })).toMatchObject({ ok: false, code: 'INVALID_ROUTE' });
    expect(processAtStation(basket(), {
      currentItemId: 'finished-tea', currentStage: 'finished_tea', route: [],
      stationId: 'washing', unlockedStationIds: ['washing'], quantity: 1,
    })).toMatchObject({ ok: false, code: 'INVALID_INPUT' });
  });

  it('rejects ambiguous catalog routes rather than choosing one silently', () => {
    const route = [
      { inputItemId: 'fruit', inputStage: 'raw', stationId: 'washing', outputItemId: 'a', outputStage: 'processed' },
      { inputItemId: 'fruit', inputStage: 'raw', stationId: 'cutting', outputItemId: 'b', outputStage: 'processed' },
    ];
    expect(processAtStation(basket(), {
      currentItemId: 'fruit', currentStage: 'raw', route,
      stationId: 'washing', unlockedStationIds: ['washing', 'cutting'], quantity: 1,
    })).toMatchObject({ ok: false, code: 'AMBIGUOUS_PROCESSING_ROUTE' });
  });
});
