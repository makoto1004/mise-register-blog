import Link from 'next/link';
import { SITE } from '@/lib/site';
import { getAllPosts } from '@/lib/posts';
import { answeredPosts, formEmbedUrl } from '@/lib/questionBox';

export const metadata = {
  title: '開業の質問箱',
  description:
    '開業前のレジ選びや、お店の準備で困っていることを、名前なしで送れる質問箱です。いただいた質問への答えは、記事にして公開します。',
  alternates: { canonical: '/question-box' },
};

// 開業の質問箱（2026-12-12）：名前なしで質問を集め、答えを記事にする
export default function QuestionBoxPage() {
  const src = SITE.questionFormUrl ? formEmbedUrl(SITE.questionFormUrl) : '';
  const answered = answeredPosts(getAllPosts());

  return (
    <article className="article">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <Link href="/">ホーム</Link> › <span>開業の質問箱</span>
      </nav>
      <h1 className="page-title">開業の質問箱</h1>
      <div className="post-body">
        <p>
          「どのレジにすればいい？」「開店前に何を決めておけばいい？」など、開業前のレジやお店の準備で困っていることを、名前なしで送れます。いただいた質問には、記事でお答えします。
        </p>
        <ul>
          <li>名前・お店の名前・電話番号・メールアドレスなど、あなたやお店が分かることは書かないでください。</li>
          <li>答えは記事にして公開します。一人ひとりへの返信はしていません。</li>
          <li>すべての質問にはお答えできません。似た質問はまとめてお答えすることがあります。</li>
          <li>税金・許可・個別のお店の経営判断にはお答えできません。</li>
          <li>
            送っていただいた内容の扱いは、<Link href="/about">プライバシーポリシー</Link>に書いています。
          </li>
        </ul>
      </div>

      {src ? (
        <iframe className="contact-frame" src={src} title="開業の質問箱のフォーム" loading="lazy">
          読み込んでいます…
        </iframe>
      ) : (
        <p className="feedback-box">質問箱のフォームは準備中です。</p>
      )}

      <section className="post-body" aria-labelledby="answered-heading">
        <h2 id="answered-heading">これまでにお答えした質問</h2>
        {answered.length > 0 ? (
          <ul>
            {answered.map((post) => (
              <li key={post.slug}>
                <Link href={`/posts/${post.slug}`}>{post.title}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>まだありません。最初の質問をお待ちしています。</p>
        )}
      </section>
    </article>
  );
}
