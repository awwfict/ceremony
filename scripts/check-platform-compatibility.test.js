import { describe, expect, it } from 'vitest';
import {
  parseLatestBotApiVersion,
  parseLatestServerlessChangeDate,
} from './check-platform-compatibility.mjs';

describe('Telegram platform compatibility parsers', () => {
  it('extracts the newest Bot API version from the official changelog', () => {
    const changelog = [
      '#### November 9, 2026',
      '**Bot API 10.4**',
      '#### August 24, 2026',
      '**Bot API 10.3**',
    ].join('\n');

    expect(parseLatestBotApiVersion(changelog)).toBe('10.4');
  });

  it('extracts the latest Serverless documentation update date from HTML', () => {
    const documentation = '<h4>October 6, 2026</h4><h4>Getting started</h4>';
    expect(parseLatestServerlessChangeDate(documentation)).toBe('October 6, 2026');
  });

  it('supports a machine-readable Markdown Serverless document', () => {
    expect(parseLatestServerlessChangeDate('#### October 6, 2026\n\nSome changes.'))
      .toBe('October 6, 2026');
  });

  it('detects a date when the hosted documentation omits heading markup', () => {
    expect(parseLatestServerlessChangeDate('Recent changes October 6, 2026 — CLI version 0.2.0'))
      .toBe('October 6, 2026');
  });

  it('returns null when a source format is not recognized', () => {
    expect(parseLatestBotApiVersion('No version here')).toBeNull();
    expect(parseLatestServerlessChangeDate('<h4>Getting started</h4>')).toBeNull();
  });
});
