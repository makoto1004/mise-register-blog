import Link from 'next/link';
import { Cormorant_Garamond } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import Logo from '@/components/Logo';
import { InstagramHeaderLink } from '@/components/XLinks';
import XHeaderTimeline from '@/components/XHeaderTimeline';
import SiteMotion from '@/components/SiteMotion';
import AffiliateClickTracker from '@/components/AffiliateClickTracker';
import OwnLinkClickTracker from '@/components/OwnLinkClickTracker';
import { SITE, CATEGORIES, OG_IMAGE, CONSULT_AVAILABLE } from '@/lib/site';
import { JOURNEY_STEPS } from '@/lib/journey';
import './globals.css';

// ロゴの「mise」「&」に使うセリフ体（ビルド時に取り込まれ、サイト内から配信される）
const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

// 日本語の見出しの書体は、使うページだけで読む（components/MinchoScope.js・DisplayScope.js。2026-11-25 に layout から移した）

// ヘッダーのメニューに出す短い名前（道のりの 4 ステップ。パスは JOURNEY_STEPS から取る）
const MENU_LABELS = { find: 'レジの選び方', devices: '周辺機器', setup: '導入ガイド', after: '開業後・代行' };

// ヘッダーの虫めがね（記事を探す）のアイコン。文字は aria-label で伝える
function SearchIcon() {
  return (
    <svg className="x-logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}｜${SITE.catchphrase}`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { siteName: SITE.name, locale: 'ja_JP', type: 'website', images: [OG_IMAGE] },
  twitter: {
    card: 'summary_large_image',
    site: `@${SITE.xAccount}`,
    creator: `@${SITE.xAccount}`,
    images: [OG_IMAGE.url],
  },
  alternates: { canonical: '/' },
  // Google Search Console の所有権確認（HTML タグ方式）。確認用の値が複数あれば、タグを複数出す
  verification: { google: googleVerifications() },
  // Google AdSense のサイト確認（メタタグ方式）
  other: { 'google-adsense-account': SITE.adsenseClient },
};

// Google アナリティクスの測定 ID（G-XXXXXXXXXX）。未設定なら読み込まない
// 測定用のタグをまるごと貼った場合や、前後に空白・引用符がある場合も、G- で始まる部分だけを取り出す
const GA_ID = ((process.env.NEXT_PUBLIC_GA_ID ?? '').toUpperCase().match(/G-[A-Z0-9]+/) ?? [''])[0];

// 確認用の値の一覧。環境変数の値（以前のプロパティ用）と、下の値を合わせる
// 環境変数に <meta … content="…"> のタグをまるごと入れた場合も、content の中身だけを使う
function googleVerifications() {
  // Search Console の確認用の値（公開してよい値）。https://www.mise-register.com/ の URL プレフィックスのプロパティ用
  const SEARCH_CONSOLE_VERIFICATIONS = ['ZpSSIAZb_QGa0d7C_FxX60zmsYlSj-JNrSx3PEPOGiE'];
  const raw = (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? process.env.GOOGLE_SITE_VERIFICATION ?? '').trim();
  const match = raw.match(/content\s*=\s*["']([^"']+)["']/i);
  const fromEnv = match ? match[1].trim() : raw;
  return [...new Set([fromEnv, ...SEARCH_CONSOLE_VERIFICATIONS].filter(Boolean))];
}

export default function RootLayout({ children }) {
  return (
    <html lang="ja" className={serif.variable}>
      <head>
        {/* Impact（Shopify のアフィリエイト）のサイト確認用のタグ。Impact は content ではなく value で読むため、そのまま書く */}
        <meta name="impact-site-verification" value="0a53640a-dc73-49f8-9b75-7d581548b146" />
        {/* Google AdSense の広告コード（審査と広告の表示に使う） */}
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}`}
          crossOrigin="anonymous"
        />
      </head>
      <body id="top">
        {/* キーボードで使う人が、メニューを飛ばして本文へ移れるリンク（フォーカスしたときだけ見える） */}
        <a href="#main" className="skip-link">
          本文へ移動
        </a>
        <header className="site-header">
          <div className="header-top">
            <div className="header-brand">
              <Link href="/" className="logo-link" aria-label={`${SITE.name} トップページ`}>
                <Logo />
              </Link>
              {/* 名前だけでは何のサイトか分からないので、ロゴの下に一言を添える */}
              <p className="site-tagline">{SITE.catchphrase}</p>
            </div>
            <div className="header-social">
              <Link href="/search" className="x-header-link header-search-link">
                <SearchIcon />
                <span className="header-search-label">記事を探す</span>
              </Link>
              {/* スマホではヘッダーを低くするため隠す（フッターに X・Instagram のリンクがある） */}
              <span className="header-sns">
                <InstagramHeaderLink />
                <XHeaderTimeline account={SITE.xAccount} />
              </span>
            </div>
          </div>
          <nav className="menu-bar" aria-label="メインメニュー">
            <ul>
              {JOURNEY_STEPS.map((step) => (
                <li key={step.id}>
                  <Link href={step.path} className="underline-link">
                    {MENU_LABELS[step.id]}
                  </Link>
                </li>
              ))}
              {/* AIレジ診断は受付を始めるまでメニューに出さない（押しても「準備中」だと迷うため） */}
              {CONSULT_AVAILABLE && (
                <li>
                  <Link href="/consult" className="underline-link menu-services">
                    AIレジ診断
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </header>

        <main id="main" className="container" tabIndex={-1}>
          {children}
        </main>
        {/* スクロールでふわっと出す動き・記事の読んだ位置のバー */}
        <SiteMotion />
        {/* 広告リンクが押された回数を、記事・広告ごとに Google アナリティクスで数える */}
        <AffiliateClickTracker />
        {/* 運営者の販売ページ（BOOTH・ココナラなど）へのリンクが押された回数を、記事ごとに数える */}
        <OwnLinkClickTracker />

        <footer id="footer" className="site-footer">
          <div className="footer-inner">
            <Link href="/" className="footer-logo" aria-label={`${SITE.name} トップページ`}>
              <Logo />
            </Link>
            <div className="footer-groups">
              <section className="footer-group" aria-labelledby="footer-journey-heading">
                <p id="footer-journey-heading" className="footer-heading">道のり</p>
                <ul>
                  {JOURNEY_STEPS.map((step) => (
                    <li key={step.id}>
                      <Link href={step.path} className="underline-link">
                        {step.number}. {step.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
              <section id="footer-categories" className="footer-group footer-categories" aria-labelledby="footer-categories-heading">
                <p id="footer-categories-heading" className="footer-heading">カテゴリ</p>
                <ul>
                  {Object.entries(CATEGORIES).map(([slug, name]) => (
                    <li key={slug}>
                      <Link href={`/category/${slug}`} className="underline-link">
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="footer-group" aria-labelledby="footer-about-heading">
                <p id="footer-about-heading" className="footer-heading">運営者・規約</p>
                <ul>
                  <li>
                    <Link href="/about" className="underline-link">
                      運営者情報・プライバシーポリシー
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="underline-link">
                      お問い合わせ
                    </Link>
                  </li>
                  <li>
                    <Link href="/question-box" className="underline-link">
                      開業の質問箱
                    </Link>
                  </li>
                  {/* AI無料POSレジ診断は受付を始めるまで出さない（押しても「準備中」だと行き止まりになるため） */}
                  {CONSULT_AVAILABLE && (
                    <li>
                      <Link href="/consult" className="underline-link">
                        AI無料POSレジ診断
                      </Link>
                    </li>
                  )}
                  {/* 作業代行は、受付の前も「できること・できないこと」として見られる */}
                  <li>
                    <Link href="/services" className="underline-link">
                      作業代行（できること・できないこと）
                    </Link>
                  </li>
                  {/* 運営者が BOOTH で販売しているテンプレートの紹介ページ */}
                  <li>
                    <Link href="/templates" className="underline-link">
                      お店のテンプレート
                    </Link>
                  </li>
                  {/* 運営者のアプリ（2026-12-17）：名前で探す人を増やすため、全ページからたどれるようにする */}
                  <li>
                    <a
                      href="https://hitokoto.mise-register.com"
                      className="underline-link"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      お店の文章アプリ「ひとふでノート」
                    </a>
                  </li>
                  <li>
                    <Link href="/site-map" className="underline-link">
                      サイトマップ
                    </Link>
                  </li>
                  {/* 特定商取引法に基づく表記は、ブログで直接受けるときだけ必要（ココナラ経由はココナラの仕組みで取引する） */}
                  {SITE.orderFormUrl && !SITE.coconalaUrl && (
                    <li>
                      <Link href="/legal" className="underline-link">
                        特定商取引法に基づく表記
                      </Link>
                    </li>
                  )}
                  <li>
                    <a
                      href={`https://x.com/${SITE.xAccount}`}
                      className="underline-link"
                      target="_blank"
                      rel="noopener noreferrer me"
                    >
                      X（@{SITE.xAccount}）
                    </a>
                  </li>
                  <li>
                    <a
                      href={`https://www.instagram.com/${SITE.instagramAccount}/`}
                      className="underline-link"
                      target="_blank"
                      rel="noopener noreferrer me"
                    >
                      Instagram（@{SITE.instagramAccount}）
                    </a>
                  </li>
                </ul>
              </section>
            </div>
            {/* Amazon アソシエイト・プログラムの規約で求められる表示 */}
            <p className="footer-note">Amazonのアソシエイトとして、当サイトは適格販売により収入を得ています。</p>
            <p className="footer-note">© {SITE.name}</p>
          </div>
        </footer>

        {/* 右下の「ページの先頭へ」。記事を探すはヘッダーの虫めがね、サイトマップはフッターにある */}
        <a href="#top" className="to-top" aria-label="ページの先頭へ">
          ↑
        </a>
      </body>
      {/^G-[A-Z0-9]+$/.test(GA_ID) && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
