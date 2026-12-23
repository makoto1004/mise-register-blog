// 絵本のように歩くカフェ /cafe-tour の場面データと進み方（2026-12-23 設計メモ docs/superpowers/specs/2026-12-23-cafe-tour-design.md）。
// 画面と分けておく。お店は架空。押せる所・吹き出しの位置（%）は絵（public/images/cafe-tour/scene-*.webp）に合わせた値。

export const SHOP_NAME = 'SAMPLE CAFE'

export const SCENE_IDS = ['entrance', 'counter', 'register', 'table', 'goodbye']

export const SCENES = [
  {
    id: 'entrance',
    title: '入口',
    image: '/images/cafe-tour/scene-1.webp',
    alt: '木の扉と小さな黒板の前で、店員さんがおじぎをして出迎えるカフェの入口',
    line: 'いらっしゃいませ。ゆっくり見ていってくださいね。',
    bubble: { x: 19, y: 18 },
    spots: [
      {
        id: 'entrance-board',
        label: '黒板',
        x: 10,
        y: 59,
        title: '開店前のチェック',
        text: '看板や黒板を出す前に、開けるときの確認を一覧にしました。',
        href: '/opening-checklist',
        linkText: '開店前のチェックを見る',
      },
    ],
  },
  {
    id: 'counter',
    title: '注文',
    image: '/images/cafe-tour/scene-2.webp',
    alt: 'ケーキと焼き菓子、メニューが並ぶ注文カウンターで、店員さんがメモを持って注文を聞く',
    line: 'おすすめは、今日のケーキです。決まったら声をかけてください。',
    bubble: { x: 57, y: 18 },
    spots: [
      {
        id: 'counter-menu',
        label: 'メニュー',
        x: 91,
        y: 67,
        title: 'お店の強みの伝え方',
        text: 'メニューの一言や POP に、お店の良さを短く載せるコツです。',
        href: '/posts/hitofude-note-features',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'register',
    title: 'レジ',
    image: '/images/cafe-tour/scene-3.webp',
    alt: '店員さんがレジの画面にふれる会計の場所。カウンターにおつりのトレーとカードの端末が置かれている',
    line: 'お会計はこちらです。はじめてでも、ひとつずつで大丈夫ですよ。',
    bubble: { x: 37, y: 22 },
    spots: [
      {
        id: 'register-select',
        label: 'レジ',
        x: 78,
        y: 56,
        title: '開業前のレジ選び',
        text: '自分のお店に合うレジを、順番に選べるページです。',
        href: '/start',
        linkText: 'レジ選びをはじめる',
      },
      {
        id: 'register-practice',
        label: 'おつり',
        x: 15,
        y: 85,
        title: 'レジの練習ゲーム',
        text: 'お客さん役の注文で、会計とおつりを練習できます。',
        href: '/register-practice',
        linkText: '練習してみる',
      },
    ],
  },
  {
    id: 'table',
    title: '席',
    image: '/images/cafe-tour/scene-4.webp',
    alt: '窓ぎわの丸いテーブルと椅子の席へ、店員さんが手で案内している',
    line: 'お好きな席へどうぞ。窓ぎわは日があたって気持ちいいですよ。',
    bubble: { x: 42, y: 16 },
    spots: [
      {
        id: 'table-set',
        label: 'テーブルと椅子',
        x: 32,
        y: 78,
        title: 'テーブルと椅子の選び方',
        text: 'お店の広さと雰囲気に合う、テーブルと椅子の選び方です。',
        href: '/posts/cafe-table-set',
        linkText: '記事を読む',
      },
      {
        id: 'table-sns',
        label: 'テーブルの上の札',
        x: 34,
        y: 48,
        title: 'SNS の言葉づくり',
        text: 'お店の紹介文を、短くつくるアプリの機能をまとめました。',
        href: '/posts/hitofude-note-features',
        linkText: '機能を見る',
      },
    ],
  },
  {
    id: 'goodbye',
    title: 'お見送り',
    image: '/images/cafe-tour/scene-5.webp',
    alt: '夕方の空が見える開いた扉の前で、店員さんが手をふって見送る。扉の横の台にカードが置かれている',
    line: 'ありがとうございました。またお待ちしています。',
    bubble: { x: 42, y: 18 },
    spots: [
      {
        id: 'goodbye-card',
        label: '口コミのお願いカード',
        x: 45,
        y: 49,
        title: '口コミへの返信づくり',
        text: 'いただいた口コミへのお礼の返信を、★の数と口コミを貼るだけで下書きできるアプリの紹介です。',
        href: '/posts/hitofude-note-release',
        linkText: '記事を読む',
      },
    ],
  },
]

// 場面の番号を 0〜4 に収める。小数は切り捨て、数でないときは 0。
export function clampScene(index) {
  const n = Math.trunc(Number(index))
  if (!Number.isFinite(n)) return 0
  return Math.min(SCENES.length - 1, Math.max(0, n))
}

export function isLastScene(index) {
  return clampScene(index) === SCENES.length - 1
}
