import { describe, expect, it } from 'vitest';
import { createInitialGarden, harvestCrop, plantCrop, waterCrop } from '../../src/game/domain/garden.js';

const crop = { id: 'crop-a', seedItemId: 'seed-a', unlocked: true, growDurationMs: 60_000 };
const garden = () => ({
  beds: [{ id: 'bed-a', crop: null }],
  seeds: { 'seed-a': 2 },
});

describe('garden crop lifecycle', () => {
  it('creates exactly one starting bed from explicit seed catalog data', () => {
    const result = createInitialGarden({
      bedId: 'bed-1',
      seedCounts: { 'seed-a': 2, 'seed-b': 3 },
    });
    expect(result).toMatchObject({
      ok: true,
      garden: {
        beds: [{ id: 'bed-1', crop: null }],
        seeds: { 'seed-a': 2, 'seed-b': 3 },
      },
    });
  });

  it('rejects an empty or invalid initial seed inventory', () => {
    expect(createInitialGarden({ bedId: 'bed-1', seedCounts: {} }))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    expect(createInitialGarden({ bedId: 'bed-1', seedCounts: { 'seed-a': -1 } }))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
  });

  it('plants an unlocked crop and consumes one seed', () => {
    const result = plantCrop(garden(), { bedId: 'bed-a', crop, now: 1_000 });
    expect(result).toMatchObject({
      ok: true,
      garden: {
        seeds: { 'seed-a': 1 },
        beds: [{ crop: { cropId: 'crop-a', plantedAt: 1_000, wateredAt: null, readyAt: null } }],
      },
    });
  });

  it('does not plant locked crops, without seeds, or into occupied beds', () => {
    expect(plantCrop(garden(), {
      bedId: 'bed-a', crop: { ...crop, unlocked: false }, now: 1_000,
    })).toMatchObject({ ok: false, code: 'INVALID_INPUT' });

    expect(plantCrop({ ...garden(), seeds: { 'seed-a': 0 } }, {
      bedId: 'bed-a', crop, now: 1_000,
    })).toMatchObject({ ok: false, code: 'NO_SEEDS' });

    const planted = plantCrop(garden(), { bedId: 'bed-a', crop, now: 1_000 });
    expect(plantCrop(planted.garden, { bedId: 'bed-a', crop, now: 2_000 }))
      .toMatchObject({ ok: false, code: 'BED_OCCUPIED' });
  });

  it('waters once and derives readiness only from supplied crop duration', () => {
    const planted = plantCrop(garden(), { bedId: 'bed-a', crop, now: 1_000 });
    const watered = waterCrop(planted.garden, { bedId: 'bed-a', crop, now: 5_000 });
    expect(watered.garden.beds[0].crop).toMatchObject({
      wateredAt: 5_000,
      readyAt: 65_000,
    });
    expect(waterCrop(watered.garden, { bedId: 'bed-a', crop, now: 6_000 }))
      .toMatchObject({ ok: false, code: 'ALREADY_WATERED' });
  });

  it('refuses early harvest and returns the crop only when ready', () => {
    const planted = plantCrop(garden(), { bedId: 'bed-a', crop, now: 1_000 });
    const watered = waterCrop(planted.garden, { bedId: 'bed-a', crop, now: 5_000 });
    expect(harvestCrop(watered.garden, { bedId: 'bed-a', now: 64_999 }))
      .toMatchObject({ ok: false, code: 'NOT_READY' });

    const harvested = harvestCrop(watered.garden, { bedId: 'bed-a', now: 65_000 });
    expect(harvested).toMatchObject({
      ok: true,
      harvestedCropId: 'crop-a',
      garden: { beds: [{ id: 'bed-a', crop: null }] },
    });
    expect(harvestCrop(harvested.garden, { bedId: 'bed-a', now: 70_000 }))
      .toMatchObject({ ok: false, code: 'BED_EMPTY' });
  });

  it('rejects inconsistent persisted crop timestamps', () => {
    const inconsistent = {
      beds: [{
        id: 'bed-a',
        crop: { cropId: 'crop-a', plantedAt: 10, wateredAt: 20, readyAt: null },
      }],
      seeds: { 'seed-a': 1 },
    };
    expect(harvestCrop(inconsistent, { bedId: 'bed-a', now: 100_000 }))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
  });

  it('rejects invalid timestamps and crop definitions', () => {
    expect(plantCrop(garden(), { bedId: 'bed-a', crop, now: -1 }))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    expect(waterCrop(garden(), {
      bedId: 'bed-a', crop: { ...crop, growDurationMs: 0 }, now: 1,
    })).toMatchObject({ ok: false, code: 'INVALID_INPUT' });

    const planted = plantCrop(garden(), { bedId: 'bed-a', crop, now: 10 });
    expect(waterCrop(planted.garden, { bedId: 'bed-a', crop, now: 9 }))
      .toMatchObject({ ok: false, code: 'INVALID_INPUT' });
  });
});
