import { SITE } from '@/lib/site';

// Google AdSense の広告コード。本文のあるページ（記事・トップ・カテゴリー）だけに置く（2026-12-24）。
// 2026-11-12 の審査で「有用性の低いコンテンツ」になったため、ゲーム・道具・お問い合わせなど文字の少ないページでは読み込まない。
// React 19 は async の script を <head> にまとめて出し、同じものは 1 つにする。
// サイト確認のタグ（google-adsense-account）は layout.js の metadata にあり、全ページに出る
export default function AdSenseScript() {
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}`}
      crossOrigin="anonymous"
    />
  );
}
