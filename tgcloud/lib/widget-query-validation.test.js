import { describe, expect, it } from 'vitest';
import { validateWidgetQuery } from './widget-query-validation.js';

const validQuery = () => ({
  type: { type: 'data' },
  from: { id: 123 },
  chat: { id: 123, type: 'private' },
  message_id: 456,
});

describe('Widget query validation', () => {
  it('accepts ordinary data queries from the owner in a private chat', () => {
    expect(validateWidgetQuery(validQuery())).toBeNull();
  });

  it('rejects wallet signing and transaction query types', () => {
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

  it('rejects unsafe or missing Telegram identifiers', () => {
    expect(validateWidgetQuery({ ...validQuery(), from: { id: Number.MAX_SAFE_INTEGER + 1 } }))
      .toBe('UNSUPPORTED_CONTEXT');
    expect(validateWidgetQuery({ ...validQuery(), message_id: undefined }))
      .toBe('UNSUPPORTED_CONTEXT');
  });
});
