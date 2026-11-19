import { describe, expect, it, vi } from 'vitest';
import { createMessageHandler } from '../../tgcloud/lib/message-handler.js';

const telegramMessage = (text = '/play') => ({
  text,
  chat: { id: 123, type: 'private' },
  from: { id: 123, is_bot: false },
});

const board = () => Array.from({ length: 56 }, (_, index) => index % 6);

function createDependencies(overrides = {}) {
  const api = {
    sendMessage: vi.fn(async () => ({})),
    sendWidget: vi.fn(async () => ({ message_id: 20 })),
    editMessageWidgetData: vi.fn(async () => true),
    deleteMessage: vi.fn(async () => true),
  };
  const dependencies = {
    api,
    ensurePlayer: vi.fn(async () => ({})),
    getActiveSession: vi.fn(async () => null),
    registerSession: vi.fn(async ({ initialState, chatId, messageId }) => ({
      ok: true,
      created: true,
      session: {
        board: initialState.board,
        score: initialState.score,
        moves: initialState.moves,
        version: initialState.version,
        status: 'active',
        chatId,
        messageId,
      },
    })),
    buildWidgetOptions: vi.fn((input) => input),
    widgetHtml: '<html>widget</html>',
    createBoard: vi.fn(board),
    startingMoves: 13,
    now: () => new Date('2026-11-19T08:00:00Z'),
    logger: { error: vi.fn(), warn: vi.fn() },
    ...overrides,
  };
  return dependencies;
}

describe('Telegram message handler orchestration', () => {
  it('ignores unrelated messages and rejects group chats', async () => {
    const deps = createDependencies();
    const handler = createMessageHandler(deps);
    await handler({ ...telegramMessage('hello'), text: 'hello' });
    await handler({
      ...telegramMessage('/play'),
      chat: { id: -123, type: 'group' },
    });

    expect(deps.ensurePlayer).not.toHaveBeenCalled();
    expect(deps.api.sendWidget).not.toHaveBeenCalled();
    expect(deps.api.sendMessage).toHaveBeenCalledOnce();
  });

  it('creates a new session and activates the Widget only after persistence', async () => {
    const deps = createDependencies();
    const handler = createMessageHandler(deps);
    await handler(telegramMessage());

    expect(deps.ensurePlayer).toHaveBeenCalledOnce();
    expect(deps.getActiveSession).toHaveBeenCalledWith(123);
    expect(deps.createBoard).toHaveBeenCalledOnce();
    expect(deps.buildWidgetOptions).toHaveBeenCalledWith(expect.objectContaining({
      state: expect.objectContaining({ status: 'initializing', moves: 13 }),
    }));
    expect(deps.registerSession).toHaveBeenCalledOnce();
    expect(deps.api.sendWidget.mock.invocationCallOrder[0])
      .toBeLessThan(deps.registerSession.mock.invocationCallOrder[0]);
    expect(deps.registerSession.mock.invocationCallOrder[0])
      .toBeLessThan(deps.api.editMessageWidgetData.mock.invocationCallOrder[0]);
    expect(deps.api.editMessageWidgetData).toHaveBeenCalledWith(expect.objectContaining({
      chat_id: 123,
      message_id: 20,
      chat_data: expect.stringContaining('"status":"active"'),
    }));
  });

  it('resumes an active run without creating a new board or resetting moves', async () => {
    const active = {
      sessionKey: '123:10', telegramUserId: 123, chatId: 123, messageId: 10,
      board: board(), score: 55, moves: 4, version: 8, status: 'active',
      lockToken: null, lockUntil: null,
    };
    const deps = createDependencies({
      getActiveSession: vi.fn(async () => active),
      registerSession: vi.fn(async () => ({
        ok: true,
        created: false,
        previous: active,
        session: { ...active, sessionKey: '123:20', messageId: 20 },
      })),
    });
    const handler = createMessageHandler(deps);
    await handler(telegramMessage());

    expect(deps.createBoard).not.toHaveBeenCalled();
    expect(deps.registerSession).toHaveBeenCalledWith(expect.objectContaining({
      activeSession: active,
      initialState: expect.objectContaining({ score: 55, moves: 4, version: 8 }),
    }));
    expect(deps.api.deleteMessage).toHaveBeenCalledWith({ chat_id: 123, message_id: 10 });
    expect(deps.api.editMessageWidgetData.mock.invocationCallOrder[0])
      .toBeLessThan(deps.api.deleteMessage.mock.invocationCallOrder[0]);
  });

  it('does not open a new Widget while a move lease is active', async () => {
    const deps = createDependencies({
      getActiveSession: vi.fn(async () => ({
        lockToken: 'query-1',
        lockUntil: new Date('2026-11-19T08:00:10Z'),
      })),
    });
    const handler = createMessageHandler(deps);
    await handler(telegramMessage());

    expect(deps.api.sendWidget).not.toHaveBeenCalled();
    expect(deps.api.sendMessage).toHaveBeenCalledWith(expect.objectContaining({
      text: expect.stringContaining('A move is still being saved'),
    }));
  });

  it('cleans up the new Widget if session registration fails', async () => {
    const deps = createDependencies({
      registerSession: vi.fn(async () => ({ ok: false, code: 'SESSION_ALREADY_ACTIVE' })),
    });
    const handler = createMessageHandler(deps);
    await handler(telegramMessage());

    expect(deps.api.deleteMessage).toHaveBeenCalledWith({ chat_id: 123, message_id: 20 });
    expect(deps.api.editMessageWidgetData).not.toHaveBeenCalled();
  });

  it('keeps saved state recoverable if Widget activation fails', async () => {
    const deps = createDependencies({
      api: {
        sendMessage: vi.fn(async () => ({})),
        sendWidget: vi.fn(async () => ({ message_id: 20 })),
        editMessageWidgetData: vi.fn(async () => { throw new Error('edit failed'); }),
        deleteMessage: vi.fn(async () => true),
      },
    });
    const handler = createMessageHandler(deps);
    await handler(telegramMessage());

    expect(deps.api.deleteMessage).toHaveBeenCalledWith({ chat_id: 123, message_id: 20 });
    expect(deps.api.sendMessage).toHaveBeenCalledWith(expect.objectContaining({
      text: 'Your run is saved. Send /play again to reopen it.',
    }));
  });

  it('rejects missing runtime dependencies', () => {
    expect(() => createMessageHandler({})).toThrow(TypeError);
  });
});
