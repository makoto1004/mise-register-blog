// お店の中を見てまわろう｜美容院編 /salon-tour の場面データ（2026-12-24・形は lib/cafeTour.js と同じ）。
// お店は架空。押せる所・吹き出しの位置（%）は絵（public/images/salon-tour/scene-*.webp）に合わせた値。

import { clampSceneIn, isLastSceneIn } from './tours.js'

export const SHOP_NAME = 'SAMPLE SALON'

export const SCENE_IDS = ['entrance', 'reception', 'styling', 'shampoo', 'goodbye']

export const SCENES = [
  {
    id: 'entrance',
    title: '入口',
    image: '/images/salon-tour/scene-1.webp',
    alt: 'ひさしのある美容院を歩道から見た入口。右の開いた木の扉の前で店員さんが手を重ねて出迎える。左の大きな窓の中に鏡と椅子、歩道に小さな A 型の看板',
    line: 'いらっしゃいませ。ご予約のお名前をうかがいますね。',
    bubble: { x: 40, y: 10 },
    spots: [
      {
        id: 'salon-entrance-board',
        label: 'A 型の看板',
        x: 8,
        y: 75,
        title: '美容室の開業チェックリスト',
        text: '美容所の届出や設備の基準など、開ける前に確かめることの一覧です。',
        href: '/posts/opening-checklist-salon',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'reception',
    title: '受付とカウンセリング',
    image: '/images/salon-tour/scene-2.webp',
    alt: '右に立つ店員さんがヘアカタログを抱え、手のひらで受付カウンターのほうを案内する。左にカウンセリングの丸いテーブルと緑の椅子、右はしに表のガラスの扉',
    line: 'どんな髪型にしましょう。写真を見ながら決めましょうね。',
    bubble: { x: 30, y: 12 },
    spots: [
      {
        id: 'salon-reception-catalog',
        label: 'ヘアカタログ',
        x: 19,
        y: 64,
        title: '予約と顧客の記録',
        text: '前回の髪型やカラーを残して、次の予約につなげる仕組みです。',
        href: '/posts/salon-reservation-crm',
        linkText: '記事を読む',
      },
      {
        id: 'salon-reception-tablet',
        label: '受付のタブレット',
        x: 51,
        y: 56,
        title: '美容院のレジの選び方',
        text: '予約や顧客の管理と一緒に選ぶ、美容院向けのレジの比べ方です。',
        href: '/posts/salon-pos-comparison',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'styling',
    title: 'セット面',
    image: '/images/salon-tour/scene-3.webp',
    alt: '壁の鏡の前に黒いスタイリングチェアが並ぶセット面。店員さんがはさみとくしを持って立つ。鏡の下の棚にドライヤー、奥にシャンプー室の入口のカーテン',
    line: 'こちらの席へどうぞ。椅子の高さを合わせますね。',
    bubble: { x: 30, y: 10 },
    spots: [
      {
        id: 'salon-styling-chair',
        label: 'スタイリングチェア',
        x: 50,
        y: 64,
        title: 'セット面の椅子と鏡の選び方',
        text: '椅子と鏡の大きさ、席どうしの間かくなど、セット面をつくるときの確認です。',
        href: '/posts/salon-styling-chair-mirror',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'shampoo',
    title: 'シャンプー台',
    image: '/images/salon-tour/scene-4.webp',
    alt: 'カーテンで仕切った奥のシャンプー室。倒せる椅子と白いシャンプーボウルが 2 台並び、店員さんがたたんだタオルを持って待つ。棚に巻いたタオルとボトル',
    line: 'お湯の温度は熱くないですか。ゆっくりしてくださいね。',
    bubble: { x: 45, y: 10 },
    spots: [
      {
        id: 'salon-shampoo-bowl',
        label: 'シャンプーボウル',
        x: 47,
        y: 56,
        title: '受付と会計のあるある',
        text: '手が泡だらけのときに電話が鳴る、など美容室の受付で困る場面と対策です。',
        href: '/posts/salon-reception-aruaru',
        linkText: '記事を読む',
      },
      {
        id: 'salon-shampoo-towel',
        label: 'タオル',
        x: 23,
        y: 52,
        title: '美容室の仕入れ',
        text: 'タオルや薬剤を、美容ディーラーとネットでどう分けて買うかのまとめです。',
        href: '/posts/salon-purchasing',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'goodbye',
    title: 'お会計と見送り',
    image: '/images/salon-tour/scene-5.webp',
    alt: '夕方の光が入る店の中から、開いた扉と窓を見る。左手前の受付カウンターにカードの端末と花、右にセット面の椅子と鏡。店員さんが手をふって見送る',
    line: 'ありがとうございました。次のご予約もお待ちしています。',
    bubble: { x: 20, y: 8 },
    spots: [
      {
        id: 'salon-goodbye-terminal',
        label: 'カードの端末',
        x: 5,
        y: 53,
        title: '美容室のキャッシュレス',
        text: '会計の金額が大きい美容室で、回数券や事前の支払いも考えた決済の選び方です。',
        href: '/posts/salon-cashless',
        linkText: '記事を読む',
      },
    ],
  },
]

export function clampScene(index) {
  return clampSceneIn(SCENES, index)
}

export function isLastScene(index) {
  return isLastSceneIn(SCENES, index)
}

// 画面の部品（components/CafeTour.js）に渡すひとまとめ
export const TOUR = { slug: 'salon-tour', shopName: SHOP_NAME, eventPrefix: 'salon_tour', scenes: SCENES }
