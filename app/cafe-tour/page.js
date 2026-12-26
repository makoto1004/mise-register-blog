import Link from 'next/link';
import CafeTour from '@/components/CafeTour';
import TourNav from '@/components/TourNav';
import StampCard from '@/components/StampCard';

// お店の中を見てまわろう｜カフェ編（旧名 絵本のように歩くカフェ・2026-12-23。12/24 に名前を変更）。ブラウザの中だけで動き、何も保存しない
export const metadata = {
  title: 'お店の中を見てまわろう｜カフェ編　入口からお見送りまで 5 つの場面',
  description:
    '架空のカフェ「SAMPLE CAFE」の入口から注文・レジ・席・お見送りまでを、絵本をめくるように見て回れるページです。お店の中の物を押すと、開業の準備に役立つ記事やページを案内します。登録なしで見られます。',
  alternates: { canonical: '/cafe-tour' },
};

export default function CafeTourPage() {
  return (
    <article className="article">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <Link href="/">ホーム</Link> › <span>お店の中を見てまわろう（カフェ編）</span>
      </nav>
      <h1 className="page-title">お店の中を見てまわろう｜カフェ編</h1>
      <p className="category-description">
        お客さんになったつもりで、カフェの入口からお見送りまでを 5 つの場面で見て回れます。絵の中の丸い印を押すと、開業の準備に役立つ記事を案内します。サンプル用の架空のお店です。
      </p>
      <CafeTour />
      <StampCard current="cafe-tour" />
      <TourNav current="cafe-tour" />
    </article>
  );
}
