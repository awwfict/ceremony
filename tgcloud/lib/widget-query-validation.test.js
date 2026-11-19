import { describe, expect, it } from 'vitest';
import { validateWidgetQuery } from './widget-query-validation.js';

const validQuery = () => ({
  type: { type: 'data' },
  from: { id: 123 },
  chat: { id: 123, type: 'private' },
  message_id: 456,
});

describe('Widget query validation', () => {
  it('accepts ordinary data queries from the authenticated user in a private chat', () => {
    expect(validateWidgetQuery(validQuery())).toBeNull();
  });

  it('rejects wallet-enabled, signing, and transaction query types', () => {
    expect(validateWidgetQuery({ ...validQuery(), type: { type: 'data', wallet_card: {} } }))
      .toBe('UNSUPPORTED_QUERY_TYPE');
    expect(validateWidgetQuery({ ...validQuery(), type: { type: 'sign_data' } }))
      .toBe('UNSUPPORTED_QUERY_TYPE');
    expect(validateWidgetQuery({ ...validQuery(), type: { type: 'sent_transaction' } }))
      .toBe('UNSUPPORTED_QUERY_TYPE');
  });

  it('rejects inline and group queries', () => {
    expect(validateWidgetQuery({ ...validQuery(), chat: undefined }))
      .toBe('UNSUPPORTED_CONTEXT');
    expect(validateWidgetQuery({ ...validQuery(), chat: { id: -10, type: 'group' } }))
      .toBe('UNSUPPORTED_CONTEXT');
  });

  it('requires the private chat id to match the authenticated Telegram user', () => {
    expect(validateWidgetQuery({ ...validQuery(), chat: { id: 999, type: 'private' } }))
      .toBe('UNSUPPORTED_CONTEXT');
  });

  it('rejects unsafe, non-positive, or missing Telegram identifiers', () => {
    expect(validateWidgetQuery({ ...validQuery(), from: { id: Number.MAX_SAFE_INTEGER + 1 } }))
      .toBe('UNSUPPORTED_CONTEXT');
    expect(validateWidgetQuery({ ...validQuery(), from: { id: 0 } }))
      .toBe('UNSUPPORTED_CONTEXT');
    expect(validateWidgetQuery({ ...validQuery(), message_id: -1 }))
      .toBe('UNSUPPORTED_CONTEXT');
    expect(validateWidgetQuery({ ...validQuery(), message_id: undefined }))
      .toBe('UNSUPPORTED_CONTEXT');
  });
});
