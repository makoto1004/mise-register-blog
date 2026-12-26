import Link from 'next/link';
import { getAllPosts, getPostsByCategory } from '@/lib/posts';
import { CATEGORIES, PURPOSES } from '@/lib/site';
import { JOURNEY_STEPS } from '@/lib/journey';

export const metadata = {
  title: 'サイトマップ',
  description: 'すべての記事を、開業準備の道のり・業種別・目的別に一覧できるページです。',
  alternates: { canonical: '/site-map' },
};

// サイトマップ（人が読むための全記事一覧）。業種別と目的別の 2 つの入り口を用意する
export default function SiteMapPage() {
  const all = getAllPosts();
  const bySlug = new Map(all.map((post) => [post.slug, post]));

  return (
    <article className="site-map">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <Link href="/">ホーム</Link> › <span>サイトマップ</span>
      </nav>
      <h1 className="page-title">サイトマップ</h1>
      <p className="category-description">
        全{all.length}本の記事を、「開業準備の道のりから探す」「業種から探す」「目的から探す」の3つの方法で一覧にしています。見て回れるカフェやレジの練習など、体験できるページもまとめました。
      </p>

      <nav className="jump-links" aria-label="ページ内の移動">
        <a href="#journey">開業準備の道のりから探す</a>
        <a href="#try">体験できるページ</a>
        <a href="#industry">業種から探す</a>
        <a href="#purpose">目的から探す</a>
        <Link href="/about">運営者情報</Link>
      </nav>

      <section id="journey" className="map-section">
        <h2>開業準備の道のりから探す</h2>
        <ol className="map-journey">
          {JOURNEY_STEPS.map((step) => (
            <li key={step.id}>
              <Link href={step.path} className="underline-link">
                {step.number}. {step.name}
              </Link>
              <span className="map-category">{step.lead}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 体験できるページ（2026-12-23 運営者の OK） */}
      <section id="try" className="map-section">
        <h2>体験できるページ</h2>
        <ul className="map-journey map-try">
          <li>
            <Link href="/cafe-tour" className="underline-link">
              お店の中を見てまわろう｜カフェ編
            </Link>
            <span className="map-category">架空のカフェの中を、5 つの場面で見て回れます</span>
          </li>
          <li>
            <Link href="/salon-tour" className="underline-link">
              お店の中を見てまわろう｜美容院編
            </Link>
            <span className="map-category">架空の美容院の中を、5 つの場面で見て回れます</span>
          </li>
          <li>
            <Link href="/kitchen-car-tour" className="underline-link">
              お店の中を見てまわろう｜キッチンカー編
            </Link>
            <span className="map-category">架空のキッチンカーの列から車の中まで、5 つの場面で見て回れます</span>
          </li>
          <li>
            <Link href="/apparel-tour" className="underline-link">
              お店の中を見てまわろう｜アパレル編
            </Link>
            <span className="map-category">架空の洋服屋の中を、5 つの場面で見て回れます</span>
          </li>
          <li>
            <Link href="/register-practice" className="underline-link">
              レジ練習ゲーム
            </Link>
            <span className="map-category">絵のお客さんを相手に、お会計とお釣りを練習できます</span>
          </li>
        </ul>
      </section>

      <section id="industry" className="map-section">
        <h2>業種から探す</h2>
        <div className="map-grid">
          {Object.entries(CATEGORIES).map(([slug, name]) => {
            const posts = getPostsByCategory(slug);
            return (
              <section key={slug} className="map-group">
                <h3>
                  <Link href={`/category/${slug}`} className="underline-link">
                    {name}
                  </Link>
                  <span className="map-count">{posts.length}本</span>
                </h3>
                <ul>
                  {posts.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/posts/${post.slug}`}>{post.title.split('｜')[0]}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>

      <section id="purpose" className="map-section">
        <h2>目的から探す</h2>
        <div className="map-grid">
          {PURPOSES.map((purpose) => {
            const posts = purpose.slugs.map((s) => bySlug.get(s)).filter(Boolean);
            if (posts.length === 0) return null;
            return (
              <section key={purpose.id} className="map-group">
                <h3>
                  {purpose.name}
                  <span className="map-count">{posts.length}本</span>
                </h3>
                <ul>
                  {posts.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/posts/${post.slug}`}>{post.title.split('｜')[0]}</Link>
                      <span className="map-category">{CATEGORIES[post.category]?.replace('向け', '')}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>

      <section id="others" className="map-section">
        <h2>そのほかのページ</h2>
        <ul>
          <li>
            <Link href="/question-box" className="underline-link">
              開業の質問箱
            </Link>
          </li>
          <li>
            <Link href="/templates" className="underline-link">
              お店のテンプレート
            </Link>
          </li>
          <li>
            <Link href="/services" className="underline-link">
              作業代行のできること・できないこと
            </Link>
          </li>
        </ul>
      </section>
    </article>
  );
}
