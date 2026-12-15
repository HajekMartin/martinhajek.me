import test from 'node:test';
import assert from 'node:assert/strict';
import { renderBlogMarkdown } from '../src/lib/blog-markdown.mjs';

test('renders GitHub-flavored Markdown and linked images', async () => {
  const html = await renderBlogMarkdown('## Heading\n\n- [x] Done\n\n| A | B |\n| - | - |\n| 1 | 2 |\n\n![Sunset](https://example.com/sunset.jpg)\n\n```js\nconst x = 1;\n```');
  assert.match(html, /<h2>Heading<\/h2>/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, /<table>/);
  assert.match(html, /<img src="https:\/\/example.com\/sunset.jpg" alt="Sunset">/);
  assert.match(html, /<code class="language-js">/);
});

test('allows safe HTML but strips executable content and unsafe URLs', async () => {
  const html = await renderBlogMarkdown('<details><summary>More</summary><p onclick="alert(1)">Hello</p></details>\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1))\n\n<img src="javascript:alert(1)" onerror="alert(1)">');
  assert.match(html, /<details><summary>More<\/summary><p>Hello<\/p><\/details>/);
  assert.doesNotMatch(html, /<script|onclick|onerror|javascript:/i);
});

test('renders plain text as paragraphs', async () => {
  const html = await renderBlogMarkdown('First paragraph.\n\nSecond paragraph.');
  assert.match(html, /<p>First paragraph\.<\/p>/);
  assert.match(html, /<p>Second paragraph\.<\/p>/);
});
