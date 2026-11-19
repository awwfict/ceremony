import { deflateSync } from 'node:zlib';
import { WIDGET_HTML } from '../tgcloud/lib/widget-html.js';

const html = Buffer.from(WIDGET_HTML, 'utf8');
const compressed = deflateSync(html, { level: 9 });
const failures = [];

if (html.byteLength > 32 * 1024) {
  failures.push(`HTML is ${html.byteLength} bytes; Telegram allows at most 32768.`);
}
if (compressed.byteLength > 4 * 1024) {
  failures.push(`Compressed HTML is ${compressed.byteLength} bytes; Telegram allows at most 4096.`);
}
if (/<script\b[^>]*\bsrc\s*=|<link\b[^>]*\bhref\s*=|<img\b[^>]*\bsrc\s*=|@import\s/i.test(WIDGET_HTML)) {
  failures.push('Widget HTML must not load external scripts, stylesheets, or images.');
}
if (/\b(?:fetch|XMLHttpRequest|WebSocket)\s*(?:\(|\b)/.test(WIDGET_HTML)) {
  failures.push('Widget code must not use network APIs.');
}
if (!WIDGET_HTML.includes('TelegramWidget.request(')) {
  failures.push('Widget must use TelegramWidget.request() for bot communication.');
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`✗ ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Widget validated: ${html.byteLength}/32768 HTML bytes, ${compressed.byteLength}/4096 compressed bytes.`);
}
