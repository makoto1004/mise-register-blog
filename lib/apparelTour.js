// お店の中を見てまわろう｜アパレル編 /apparel-tour の場面データ（2026-12-24・形は lib/cafeTour.js と同じ）。
// お店は架空。押せる所・吹き出しの位置（%）は絵（public/images/apparel-tour/scene-*.webp）に合わせた値。

import { clampSceneIn, isLastSceneIn } from './tours.js'

export const SHOP_NAME = 'SAMPLE APPAREL'

export const SCENE_IDS = ['entrance', 'floor', 'fitting', 'register', 'goodbye']

export const SCENES = [
  {
    id: 'entrance',
    title: '入口',
    image: '/images/apparel-tour/scene-1.webp',
    alt: 'クリーム色のしっくいの洋服屋を歩道から見た入口。左の開いた扉の中で店員さんが手を重ねて出迎える。右の大きなショーウィンドウにワンピースを着たマネキンとハンガーラック、前に木のベンチ、左に鉢植えと下げ看板',
    line: 'いらっしゃいませ。どうぞ手に取って見てくださいね。',
    bubble: { x: 48, y: 7 },
    spots: [
      {
        id: 'apparel-entrance-mannequin',
        label: 'ウィンドウのマネキン',
        x: 56,
        y: 45,
        title: '内装と照明の選び方',
        text: '外から服がきれいに見える、ウィンドウや店内の照明・内装の選び方です。',
        href: '/posts/apparel-interior-lighting-cleaning',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'floor',
    title: '棚とラック',
    image: '/images/apparel-tour/scene-2.webp',
    alt: '店の中を入口から奥へ見る。右の壁にワンピースのハンガーラック、真ん中の台にたたんだ T シャツ、奥にレジカウンターと丸い鏡、左に試着室のカーテンと帽子の棚。店員さんが白い T シャツを広げて見せる',
    line: 'ほかのサイズもありますので、声をかけてくださいね。',
    bubble: { x: 55, y: 9 },
    spots: [
      {
        id: 'apparel-floor-table',
        label: 'たたんだ T シャツの台',
        x: 50,
        y: 58,
        title: '什器の選び方',
        text: 'ラックや台など、服が見やすく手に取りやすい売り場の什器の選び方です。',
        href: '/posts/apparel-display-rack',
        linkText: '記事を読む',
      },
      {
        id: 'apparel-floor-rack',
        label: 'ハンガーラック',
        x: 83,
        y: 46,
        title: 'アパレルの仕入れ',
        text: '展示会・卸のサイト・古着など、服の仕入れ方の違いをまとめました。',
        href: '/posts/apparel-purchasing',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'fitting',
    title: '試着室',
    image: '/images/apparel-tour/scene-3.webp',
    alt: 'カーテンの付いた試着室が 2 つ並ぶ。右の試着室は開いていて、中に鏡と小さな椅子。店員さんが緑のワンピースを持って案内する。右に大きな姿見と緑のベンチ、右はしにデニムの棚、左に観葉植物',
    line: 'よろしければ、こちらで着てみてください。',
    bubble: { x: 85, y: 10 },
    spots: [
      {
        id: 'apparel-fitting-room',
        label: '試着室',
        x: 55,
        y: 47,
        title: '試着室づくり',
        text: '試着室の広さや鏡・照明など、そろえておきたい道具の一覧です。',
        href: '/posts/apparel-fitting-room',
        linkText: '記事を読む',
      },
      {
        id: 'apparel-fitting-mirror',
        label: '姿見',
        x: 74,
        y: 52,
        title: 'レジと試着室のあるある',
        text: 'セールの日の試着待ちなど、アパレルのお店でよく困る場面と対策です。',
        href: '/posts/apparel-shop-aruaru',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'register',
    title: 'レジ',
    image: '/images/apparel-tour/scene-4.webp',
    alt: '木のレジカウンターの向こうで、店員さんが服を紙袋に入れる。カウンターの上にタブレットのレジ・カードの端末・たたんだシャツ・紙袋、後ろの壁に丸い鏡と棚のニット・帽子',
    line: 'お包みしますね。少々お待ちください。',
    bubble: { x: 20, y: 12 },
    spots: [
      {
        id: 'apparel-register-tablet',
        label: 'タブレットのレジ',
        x: 71,
        y: 71,
        title: 'アパレルのレジの選び方',
        text: 'サイズや色ごとの在庫、ネットショップとのつながりで比べるレジの選び方です。',
        href: '/posts/apparel-pos-comparison',
        linkText: '記事を読む',
      },
      {
        id: 'apparel-register-bags',
        label: '紙袋',
        x: 21,
        y: 67,
        title: '開業に必要なもの一覧',
        text: 'レジ・什器・紙袋などの備品を、もれなくそろえるためのチェックリストです。',
        href: '/posts/apparel-opening-checklist',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'goodbye',
    title: '見送り',
    image: '/images/apparel-tour/scene-5.webp',
    alt: '夕方の光が入る店の中から、開いた扉とショーウィンドウを見る。窓ぎわにマネキンの後ろ姿、左の壁にハンガーラックと T シャツの台、右に試着室と観葉植物。店員さんが手をふって見送り、左手前のカウンターに紙袋',
    line: 'ありがとうございました。またのお越しをお待ちしています。',
    bubble: { x: 82, y: 28 },
    spots: [
      {
        id: 'apparel-goodbye-bag',
        label: 'カウンターの紙袋',
        x: 5,
        y: 76,
        title: 'レジの練習ゲーム',
        text: 'お客さん役の注文で、会計とおつりの渡し方を練習できます。',
        href: '/register-practice',
        linkText: '練習してみる',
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
export const TOUR = { slug: 'apparel-tour', shopName: SHOP_NAME, eventPrefix: 'apparel_tour', scenes: SCENES }
