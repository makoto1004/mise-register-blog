import Link from 'next/link';
import CafeTour from '@/components/CafeTour';
import TourNav from '@/components/TourNav';
import StampCard from '@/components/StampCard';
import { TOUR } from '@/lib/apparelTour';

// お店の中を見てまわろう｜アパレル編（2026-12-24）。カフェ編と同じ部品を、お店のデータを渡して使う。ブラウザの中だけで動き、何も保存しない
export const metadata = {
  title: 'お店の中を見てまわろう｜アパレル編　入口からお見送りまで 5 つの場面',
  description:
    '架空の洋服屋「SAMPLE APPAREL」の入口から売り場・試着室・レジ・お見送りまでを、絵本をめくるように見て回れるページです。お店の中の物を押すと、開業の準備に役立つ記事を案内します。登録なしで見られます。',
  alternates: { canonical: '/apparel-tour' },
};

export default function ApparelTourPage() {
  return (
    <article className="article">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <Link href="/">ホーム</Link> › <span>お店の中を見てまわろう（アパレル編）</span>
      </nav>
      <h1 className="page-title">お店の中を見てまわろう｜アパレル編</h1>
      <p className="category-description">
        お客さんになったつもりで、洋服屋の入口からお見送りまでを 5 つの場面で見て回れます。絵の中の丸い印を押すと、開業の準備に役立つ記事を案内します。サンプル用の架空のお店です。
      </p>
      <CafeTour tour={TOUR} />
      <StampCard current="apparel-tour" />
      <TourNav current="apparel-tour" />
    </article>
  );
}