import Link from 'next/link';
import RegisterPractice from '@/components/RegisterPractice';

// レジ練習ゲームのページ（2026-11-30）。ブラウザの中だけで動き、自己ベストと効果音の設定だけをブラウザに保存する
export const metadata = {
  title: 'レジ練習ゲーム｜開業前にお会計とお釣りの渡し方に慣れる',
  description:
    '開業前のお店の人向けの、レジのお会計の練習ページです。絵のお客さんの注文を聞いて、商品を打ち、預かった金額を入れて、引き出しからお釣りを選んで渡します。登録なしで、何度でも練習できます。',
  alternates: { canonical: '/register-practice' },
};

export default function RegisterPracticePage() {
  return (
    <article className="article">
      <nav className="breadcrumb" aria-label="パンくずリスト">
        <Link href="/">ホーム</Link> › <span>レジ練習ゲーム</span>
      </nav>
      <h1 className="page-title">レジ練習ゲーム</h1>
      <p className="category-description">
        開業してすぐは、お会計とお釣りの渡し方で慌てやすいものです。絵のお客さん 5 人を相手に、商品を打つ・預かりを入れる・お釣りを数えて渡す、を練習してみましょう。登録はいりません。
      </p>
      <RegisterPractice />
    </article>
  );
}
