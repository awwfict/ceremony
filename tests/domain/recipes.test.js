import { describe, expect, it } from 'vitest';
import { getRecipeKey, isRecipeDiscovered } from '../../src/game/domain/recipes.js';

const recipe = (overrides = {}) => ({
  baseIngredientId: 'tea-base',
  additionalIngredientIds: ['flower', 'berry'],
  teaType: 'hot',
  ...overrides,
});

describe('recipe identity', () => {
  it('treats additional ingredient order as irrelevant', () => {
    expect(getRecipeKey(recipe()))
      .toBe(getRecipeKey(recipe({ additionalIngredientIds: ['berry', 'flower'] })));
  });

  it('keeps hot and cold versions as separate recipes', () => {
    expect(getRecipeKey(recipe({ teaType: 'hot' })))
      .not.toBe(getRecipeKey(recipe({ teaType: 'cold' })));
  });

  it('preserves ingredient multiplicity and the selected tea base', () => {
    expect(getRecipeKey(recipe({ additionalIngredientIds: ['flower', 'flower', 'berry'] })))
      .not.toBe(getRecipeKey(recipe()));
    expect(getRecipeKey(recipe({ baseIngredientId: 'different-base' })))
      .not.toBe(getRecipeKey(recipe()));
  });

  it('does not include processing method or ingredient quality in recipe identity', () => {
    const first = recipe({ processingMethod: 'dry', ingredientQuality: ['common', 'rare'] });
    const second = recipe({ processingMethod: 'ferment', ingredientQuality: ['rare', 'rare'] });
    expect(getRecipeKey(first)).toBe(getRecipeKey(second));
  });

  it('checks only the already-discovered recipe keys', () => {
    const key = getRecipeKey(recipe());
    expect(isRecipeDiscovered(recipe(), [key])).toBe(true);
    expect(isRecipeDiscovered(recipe({ teaType: 'cold' }), [key])).toBe(false);
  });

  it('rejects incomplete or invalid recipe descriptors', () => {
    expect(() => getRecipeKey(recipe({ teaType: 'iced' }))).toThrow(TypeError);
    expect(() => getRecipeKey(recipe({ additionalIngredientIds: [''] }))).toThrow(TypeError);
    expect(() => isRecipeDiscovered(recipe(), null)).toThrow(TypeError);
  });
});
