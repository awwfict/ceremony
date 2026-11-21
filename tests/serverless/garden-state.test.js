import { describe, expect, it } from 'vitest';
import { applyGardenAction } from '../../tgcloud/lib/garden-state.js';

const crops = [
  { id: 'mint', seedItemId: 'mint-seed', harvestItemId: 'mint-leaf', unlocked: true, growDurationMs: 60_000 },
  { id: 'locked-flower', seedItemId: 'flower-seed', harvestItemId: 'flower', unlocked: false, growDurationMs: 90_000 },
];
const initialState = () => ({
  garden: { beds: [{ id: 'bed-1', crop: null }], seeds: { 'mint-seed': 2, 'flower-seed': 1 } },
  basket: { stacks: [] }, coins: 0, xp: 0,
});

describe('canonical garden state transitions', () => {
  it('plants an unlocked crop and consumes exactly one seed', () => {
    const result = applyGardenAction(initialState(), {
      type: 'plant', bedId: 'bed-1', cropId: 'mint', now: 1_000,
    }, crops);
    expect(result.ok).toBe(true);
    expect(result.state.garden.seeds['mint-seed']).toBe(1);
    expect(result.state.garden.beds[0].crop).toMatchObject({
      cropId: 'mint', plantedAt: 1_000, wateredAt: null, readyAt: null,
    });
    expect(result.state.basket.stacks).toEqual([]);
  });

  it('uses only the server catalog definition, not a client-supplied crop object', () => {
    const result = applyGardenAction(initialState(), {
      type: 'plant', bedId: 'bed-1', cropId: 'mint',
      crop: { id: 'mint', growDurationMs: 1 }, now: 1_000,
    }, crops);
    expect(result.ok).toBe(true);
    expect(result.state.garden.beds[0].crop.readyAt).toBeNull();
  });

  it('rejects locked and unknown crops without changing the input state', () => {
    const state = initialState();
    expect(applyGardenAction(state, {
      type: 'plant', bedId: 'bed-1', cropId: 'locked-flower', now: 1_000,
    }, crops)).toMatchObject({ ok: false, code: 'CROP_LOCKED' });
    expect(applyGardenAction(state, {
      type: 'plant', bedId: 'bed-1', cropId: 'unknown', now: 1_000,
    }, crops)).toMatchObject({ ok: false, code: 'CROP_NOT_FOUND' });
    expect(state.garden.seeds['flower-seed']).toBe(1);
    expect(state.garden.beds[0].crop).toBeNull();
  });

  it('waters once using the server-owned growing duration', () => {
    const planted = applyGardenAction(initialState(), {
      type: 'plant', bedId: 'bed-1', cropId: 'mint', now: 1_000,
    }, crops);
    const watered = applyGardenAction(planted.state, {
      type: 'water', bedId: 'bed-1', now: 5_000,
    }, crops);
    expect(watered.state.garden.beds[0].crop).toMatchObject({
      wateredAt: 5_000, readyAt: 65_000,
    });
    expect(applyGardenAction(watered.state, {
      type: 'water', bedId: 'bed-1', now: 6_000,
    }, crops)).toMatchObject({ ok: false, code: 'ALREADY_WATERED' });
  });

  it('credits a harvested crop to the shared basket as a raw ingredient', () => {
    const planted = applyGardenAction(initialState(), {
      type: 'plant', bedId: 'bed-1', cropId: 'mint', now: 1_000,
    }, crops);
    const watered = applyGardenAction(planted.state, {
      type: 'water', bedId: 'bed-1', now: 5_000,
    }, crops);
    const harvested = applyGardenAction(watered.state, {
      type: 'harvest', bedId: 'bed-1', now: 65_000,
    }, crops);
    expect(harvested).toMatchObject({
      ok: true, harvestedItemId: 'mint-leaf',
      state: {
        garden: { beds: [{ id: 'bed-1', crop: null }] },
        basket: { stacks: [{ itemId: 'mint-leaf', stage: 'raw', quantity: 1 }] },
      },
    });
  });

  it('does not harvest early or place raw harvest in finished-tea inventory', () => {
    const planted = applyGardenAction(initialState(), {
      type: 'plant', bedId: 'bed-1', cropId: 'mint', now: 1_000,
    }, crops);
    const watered = applyGardenAction(planted.state, {
      type: 'water', bedId: 'bed-1', now: 5_000,
    }, crops);
    const early = applyGardenAction(watered.state, {
      type: 'harvest', bedId: 'bed-1', now: 64_999,
    }, crops);
    expect(early).toMatchObject({ ok: false, code: 'NOT_READY' });
    expect(watered.state.basket.stacks).toEqual([]);
    expect(watered.state.garden.beds[0].crop.readyAt).toBe(65_000);
  });

  it('rejects malformed catalogs, invalid timestamps, and unsupported actions', () => {
    expect(applyGardenAction(initialState(), {
      type: 'plant', bedId: 'bed-1', cropId: 'mint', now: -1,
    }, crops)).toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    expect(applyGardenAction(initialState(), {
      type: 'plant', bedId: 'bed-1', cropId: 'mint', now: 1,
    }, [{ ...crops[0], id: 'duplicate' }, { ...crops[0] }]))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    expect(applyGardenAction(initialState(), {
      type: 'unknown', bedId: 'bed-1', now: 1,
    }, crops)).toMatchObject({ ok: false, code: 'UNSUPPORTED_ACTION' });
  });
});
