import Link from 'next/link';
import CafeTour from '@/components/CafeTour';
import TourNav from '@/components/TourNav';
import StampCard from '@/components/StampCard';
import { TOUR } from '@/lib/salonTour';

// お店の中を見てまわろう｜美容院編（2026-12-24）。カフェ編と同じ部品を、お店のデータを渡して使う。ブラウザの中だけで動き、何も保存しない
export const metadata = {
  title: 'お店の中を見てまわろう｜美容院編　入口からお見送りまで 5 つの場面',
  description:
    '架空の美容院「SAMPLE SALON」の入口から受付・セット面・シャンプー台・お会計とお見送りまでを、絵本をめくるように見て回れるページです。お店の中の物を押すと、開業の準備に役立つ記事を案内します。登録なしで見られます。',
  alternates: { canonical: '/salon-tour' },
};

export default function SalonTourPage() {
  return (
    <article className="article">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <Link href="/">ホーム</Link> › <span>お店の中を見てまわろう（美容院編）</span>
      </nav>
      <h1 className="page-title">お店の中を見てまわろう｜美容院編</h1>
      <p className="category-description">
        お客さんになったつもりで、美容院の入口からお見送りまでを 5 つの場面で見て回れます。絵の中の丸い印を押すと、開業の準備に役立つ記事を案内します。サンプル用の架空のお店です。
      </p>
      <CafeTour tour={TOUR} />
      <StampCard current="salon-tour" />
      <TourNav current="salon-tour" />
    </article>
  );
}