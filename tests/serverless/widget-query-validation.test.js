import { describe, expect, it } from 'vitest';
import { validateWidgetQuery } from '../../tgcloud/lib/widget-query-validation.js';

const validQuery = () => ({
  id: '8123456789012345678',
  from: { id: 123, is_bot: false },
  chat: { id: 123, type: 'private' },
  message_id: 456,
  chat_instance: '901234567890123456',
  data: 'swap:2:3:0',
});

describe('Telegram Widget query validation', () => {
  it('accepts the documented ordinary request shape with no type field', () => {
    expect(validateWidgetQuery(validQuery())).toBeNull();
  });

  it('also accepts an explicit ordinary data type', () => {
    expect(validateWidgetQuery({
      ...validQuery(),
      type: { type: 'data' },
    })).toBeNull();
  });

  it('rejects wallet-card requests because this game does not use wallet features', () => {
    expect(validateWidgetQuery({
      ...validQuery(),
      type: { type: 'data', wallet_card: { address: 'wallet' } },
    })).toBe('UNSUPPORTED_QUERY_TYPE');
  });

  it.each(['sign_data', 'sent_transaction'])('rejects unsupported wallet operation %s', (type) => {
    expect(validateWidgetQuery({
      ...validQuery(),
      type: { type },
    })).toBe('UNSUPPORTED_QUERY_TYPE');
  });

  it('rejects malformed query type values', () => {
    for (const type of [null, 'data', {}, { type: 'unknown' }]) {
      expect(validateWidgetQuery({ ...validQuery(), type })).toBe('UNSUPPORTED_QUERY_TYPE');
    }
  });

  it('rejects group chats and chats not belonging to the authenticated sender', () => {
    expect(validateWidgetQuery({
      ...validQuery(),
      chat: { id: -100, type: 'supergroup' },
    })).toBe('UNSUPPORTED_CONTEXT');
    expect(validateWidgetQuery({
      ...validQuery(),
      chat: { id: 999, type: 'private' },
    })).toBe('UNSUPPORTED_CONTEXT');
  });

  it.each([
    ['missing sender', { from: undefined }],
    ['bot sender', { from: { id: 123, is_bot: true } }],
    ['missing bot flag', { from: { id: 123 } }],
    ['non-positive sender id', { from: { id: 0, is_bot: false } }],
    ['unsafe sender id', { from: { id: Number.MAX_SAFE_INTEGER + 1, is_bot: false } }],
    ['missing chat', { chat: undefined }],
    ['missing message id', { message_id: undefined }],
    ['non-positive message id', { message_id: 0 }],
    ['unsafe message id', { message_id: Number.MAX_SAFE_INTEGER + 1 }],
  ])('rejects %s', (_label, patch) => {
    expect(validateWidgetQuery({ ...validQuery(), ...patch })).toBe('UNSUPPORTED_CONTEXT');
  });
});
