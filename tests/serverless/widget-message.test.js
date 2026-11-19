import { describe, expect, it } from 'vitest';
import { buildWidgetOptions } from '../../tgcloud/lib/widget-message.js';

describe('Telegram Widget message options', () => {
  it('enables queries and leaves width and height automatic', () => {
    const state = { board: Array(56).fill(0), score: 0, moves: 20, version: 0, status: 'active' };
    const options = buildWidgetOptions({ chatId: 42, html: '<!doctype html>', state });

    expect(options).toMatchObject({
      chat_id: 42,
      html: '<!doctype html>',
      allow_queries: true,
      chat_data: JSON.stringify(state),
    });
    expect(options).not.toHaveProperty('width');
    expect(options).not.toHaveProperty('height');
  });

  it('rejects invalid chat ids, empty HTML, and invalid state', () => {
    expect(() => buildWidgetOptions({ chatId: NaN, html: '<html/>', state: {} })).toThrow();
    expect(() => buildWidgetOptions({ chatId: 42, html: '', state: {} })).toThrow();
    expect(() => buildWidgetOptions({ chatId: 42, html: '<html/>', state: null })).toThrow();
  });
});
