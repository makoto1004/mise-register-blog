// 開業の質問箱（2026-12-12）：フォームの埋め込み URL と「答えた記事」の選び方
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTION_TAG, answeredPosts, formEmbedUrl } from '../lib/questionBox.js';

test('Google フォームの URL に embedded=true を付ける', () => {
  assert.equal(
    formEmbedUrl('https://docs.google.com/forms/d/e/abc/viewform'),
    'https://docs.google.com/forms/d/e/abc/viewform?embedded=true',
  );
});

test('google.com 以外・空・こわれた URL は空にする（準備中と出す）', () => {
  assert.equal(formEmbedUrl('https://example.com/form'), '');
  assert.equal(formEmbedUrl(''), '');
  assert.equal(formEmbedUrl('not a url'), '');
  assert.equal(formEmbedUrl('https://google.com.evil.example/form'), '');
});

test('答えた記事は「質問箱」のタグが付いた記事だけ・新しい順', () => {
  const posts = [
    { slug: 'a', date: '2026-12-01', tags: ['質問箱'] },
    { slug: 'b', date: '2026-12-10', tags: ['レジ'] },
    { slug: 'c', date: '2026-12-11', tags: ['開業', QUESTION_TAG] },
  ];
  assert.deepEqual(answeredPosts(posts).map((p) => p.slug), ['c', 'a']);
  assert.deepEqual(answeredPosts([]), []);
});
