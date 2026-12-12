import AMAZON_MY_LINKS from './amazonMyLinks.json';

// Amazon の普通の URL を作る。ASIN があれば商品ページ、なければ検索結果ページへ
export function buildPlainAmazonUrl({ asin, keyword }) {
  const url = asin
    ? new URL(`https://www.amazon.co.jp/dp/${asin}/`)
    : new URL('https://www.amazon.co.jp/s');
  if (!asin) url.searchParams.set('k', keyword);
  return url.toString();
}

// Amazon の広告リンク。バリューコマース（NAINS AFFILIATE）の MyLink を使う（2026-12-11 に Amazon 直接のタグから切り替えた）。
// MyLink は「必ず管理画面から作る」決まりなので、コードで組み立てず、管理画面の一括変換の結果を lib/amazonMyLinks.json に置く。
// 新しい商品を足したら、管理画面の「ツール → MyLink一括変換」で変換して足す。まだ無いものは、広告ではない普通のリンクになる
export function buildAmazonUrl(product) {
  const plain = buildPlainAmazonUrl(product);
  return AMAZON_MY_LINKS[plain] ?? plain;
}

// MyLink の表示の計測用の画像（1×1）。管理画面で発行されたコードに付いているもの
export const AMAZON_PIXEL = 'https://ad.jp.ap.valuecommerce.com/servlet/gifbanner?sid=3786346&pid=892772980';

export function hasAmazonMyLink(product) {
  return buildPlainAmazonUrl(product) in AMAZON_MY_LINKS;
}
