import { AMAZON_PIXEL, buildAmazonUrl, hasAmazonMyLink } from '@/lib/amazonLinks';

// Amazon への商品リンクボタン（アフィリエイトリンクなので rel="sponsored" を付ける）
export default function AmazonButton({ product, small = false }) {
  return (
    <a
      href={buildAmazonUrl(product)}
      className={small ? 'amazon-button small' : 'amazon-button'}
      target="_blank"
      rel="sponsored nofollow noopener"
    >
      {/* 広告リンクであることを読者に分かるように表示する（PR 表記のルール） */}
      <span className="ad-tag">PR</span>
      {hasAmazonMyLink(product) && (
        // eslint-disable-next-line @next/next/no-img-element -- MyLink の計測用画像（1×1）
        <img src={AMAZON_PIXEL} width="1" height="1" alt="" className="service-pixel" loading="lazy" />
      )}
      {small ? 'Amazonで見る' : 'Amazonで価格を見る'}
    </a>
  );
}
