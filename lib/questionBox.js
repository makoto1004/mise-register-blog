// 開業の質問箱（2026-12-12 まことさん OK）
// 名前なしで開業前のレジやお店の悩みを集め、答えを記事にする。フォームは Google フォーム。

// この印（タグ）が付いた記事を「答えた記事」として質問箱のページに出す
export const QUESTION_TAG = '質問箱';

// Google フォームの URL から、埋め込み用の URL を作る（?embedded=true を付ける）。google.com 以外は空
export function formEmbedUrl(url) {
  try {
    const u = new URL(url);
    if (u.hostname !== 'google.com' && !u.hostname.endsWith('.google.com')) return '';
    u.searchParams.set('embedded', 'true');
    return u.toString();
  } catch {
    return '';
  }
}

// 答えた記事（「質問箱」のタグ付き）を新しい順に
export function answeredPosts(posts) {
  return posts
    .filter((p) => (p.tags ?? []).includes(QUESTION_TAG))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
