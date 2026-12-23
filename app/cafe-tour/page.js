import Link from 'next/link';
import CafeTour from '@/components/CafeTour';

// 絵本のように歩くカフェのページ（2026-12-23）。ブラウザの中だけで動き、何も保存しない
export const metadata = {
  title: '絵本のように歩くカフェ｜お店の中を見て回り、開業の準備を知る',
  description:
    '架空のカフェ「SAMPLE CAFE」の入口から注文・レジ・席・お見送りまでを、絵本をめくるように見て回れるページです。お店の中の物を押すと、開業の準備に役立つ記事やページを案内します。登録なしで見られます。',
  alternates: { canonical: '/cafe-tour' },
};

export default function CafeTourPage() {
  return (
    <article className="article">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <Link href="/">ホーム</Link> › <span>歩くカフェ</span>
      </nav>
      <h1 className="page-title">絵本のように歩くカフェ</h1>
      <p className="category-description">
        お客さんになったつもりで、カフェの入口からお見送りまでを 5 つの場面で見て回れます。絵の中の丸い印を押すと、開業の準備に役立つ記事を案内します。サンプル用の架空のお店です。
      </p>
      <CafeTour />
    </article>
  );
}
