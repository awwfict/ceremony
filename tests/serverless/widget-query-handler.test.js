import { describe, expect, it, vi } from 'vitest';
import { createWidgetQueryHandler } from '../../tgcloud/lib/widget-query-handler.js';

const query = () => ({
  id: 'query-1',
  chat: { id: 123, type: 'private' },
  message_id: 20,
  from: { id: 123, is_bot: false },
  data: 'swap:1:2:0',
});

function dependencies(overrides = {}) {
  return {
    api: { answerWidgetQuery: vi.fn(async () => ({})) },
    validate: vi.fn(() => null),
    processAction: vi.fn(async () => ({
      ok: true,
      code: 'OK',
      session: {
        board: Array.from({ length: 56 }, (_, i) => i % 6),
        score: 30,
        moves: 12,
        version: 1,
        status: 'active',
      },
    })),
    createRepository: vi.fn(() => ({ getSession: vi.fn() })),
    logger: { error: vi.fn() },
    ...overrides,
  };
}

describe('Telegram Widget query handler', () => {
  it('validates, processes and answers an authenticated query with authoritative state', async () => {
    const deps = dependencies();
    const handler = createWidgetQueryHandler(deps);
    await handler(query());

    expect(deps.validate).toHaveBeenCalledOnce();
    expect(deps.processAction).toHaveBeenCalledWith({
      userId: 123,
      chatId: 123,
      messageId: 20,
      data: 'swap:1:2:0',
      queryId: 'query-1',
    }, expect.any(Object));
    expect(deps.api.answerWidgetQuery).toHaveBeenCalledOnce();
    const answer = JSON.parse(deps.api.answerWidgetQuery.mock.calls[0][0].data);
    expect(answer).toMatchObject({
      ok: true,
      code: 'OK',
      state: { score: 30, moves: 12, version: 1, status: 'active' },
    });
  });

  it('answers unsupported contexts without touching game state', async () => {
    const deps = dependencies({
      validate: vi.fn(() => 'UNSUPPORTED_CONTEXT'),
    });
    const handler = createWidgetQueryHandler(deps);
    await handler(query());

    expect(deps.processAction).not.toHaveBeenCalled();
    expect(deps.api.answerWidgetQuery).toHaveBeenCalledWith({
      widget_query_id: 'query-1',
      data: JSON.stringify({ ok: false, code: 'UNSUPPORTED_CONTEXT' }),
    });
  });

  it('answers temporary errors instead of leaving the Widget request pending', async () => {
    const deps = dependencies({
      processAction: vi.fn(async () => { throw new Error('database unavailable'); }),
    });
    const handler = createWidgetQueryHandler(deps);
    await handler(query());

    expect(deps.api.answerWidgetQuery).toHaveBeenCalledWith({
      widget_query_id: 'query-1',
      data: JSON.stringify({ ok: false, code: 'TEMPORARY_ERROR' }),
    });
    expect(deps.logger.error).toHaveBeenCalledOnce();
  });

  it('does not attempt an answer when Telegram supplied no usable query ID', async () => {
    const deps = dependencies();
    const handler = createWidgetQueryHandler(deps);
    await handler({ ...query(), id: null });

    expect(deps.api.answerWidgetQuery).not.toHaveBeenCalled();
    expect(deps.processAction).not.toHaveBeenCalled();
  });

  it('rejects missing runtime dependencies', () => {
    expect(() => createWidgetQueryHandler({})).toThrow(TypeError);
  });
});
