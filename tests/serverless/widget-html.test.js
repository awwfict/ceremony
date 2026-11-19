import { describe, expect, it } from 'vitest';
import { deflateSync } from 'node:zlib';
import { WIDGET_HTML } from '../../tgcloud/lib/widget-html.js';

describe('Telegram Widget document', () => {
  it('stays within Telegram document and compressed-size limits', () => {
    const html = Buffer.from(WIDGET_HTML, 'utf8');
    expect(html.byteLength).toBeLessThanOrEqual(32768);
    expect(deflateSync(html, { level: 9 }).byteLength).toBeLessThan(3800);
  });

  it('uses Telegram requests rather than client-side score updates', () => {
    expect(WIDGET_HTML).toContain('TelegramWidget.request');
    expect(WIDGET_HTML).toContain("TelegramWidget.request('sync')");
    expect(WIDGET_HTML).toContain('chatDataChanged');
    expect(WIDGET_HTML).toContain("state.status==='initializing'");
    expect(WIDGET_HTML).not.toContain('TelegramWidget.ready();requestSync()');
    expect(WIDGET_HTML).not.toContain('function settle()');
    expect(WIDGET_HTML).not.toContain('function fresh()');
    expect(WIDGET_HTML).not.toContain('.closest(');
    expect(WIDGET_HTML).not.toContain('querySelectorAll(');
    expect(WIDGET_HTML).not.toContain('Georgia');
    expect(WIDGET_HTML).toContain('next.version>=state.version');
    expect(WIDGET_HTML).toContain("if(state&&state.status==='active')say('Board ready.')");
  });
  it('resolves horizontal swipes from pointer movement, not the pointerup target', () => {
    expect(WIDGET_HTML).toContain('startX=e.clientX');
    expect(WIDGET_HTML).toContain('deltaX=e.clientX-startX');
    expect(WIDGET_HTML).toContain('const to=old+(deltaX>0?1:-1)');
    expect(WIDGET_HTML).not.toContain("const tile=e.target;clearSelection();if(from<0)return;const to=tile");
  });
  it('does not expose the internal session version as a run number', () => {
    expect(WIDGET_HTML).not.toContain('id="version"');
    expect(WIDGET_HTML).not.toContain("Run '+(state.version+1)");
  });

  it('respects Telegram request limits and reduced-motion preferences', () => {
    expect(WIDGET_HTML).toContain('requestTimes.length>=5');
    expect(WIDGET_HTML).toContain('now-t<5000');
    expect(WIDGET_HTML).toContain('prefers-reduced-motion:reduce');
  });

  it('keeps horizontal drag controls outside Telegram’s 20px back-gesture edge zone', () => {
    expect(WIDGET_HTML).toContain('padding:10px 22px');
    expect(WIDGET_HTML).toContain('touch-action:pan-y');
  });

  it('captures the active pointer so pointerup is received even outside the board', () => {
    expect(WIDGET_HTML).toContain('board.setPointerCapture(e.pointerId)');
    expect(WIDGET_HTML).toContain("board.addEventListener('pointercancel'");
  });

});
