// お店の中を見てまわろう｜キッチンカー編 /kitchen-car-tour の場面データ（2026-12-24・形は lib/cafeTour.js と同じ）。
// お店は架空。押せる所・吹き出しの位置（%）は絵（public/images/kitchen-car-tour/scene-*.webp）に合わせた値。

import { clampSceneIn, isLastSceneIn } from './tours.js'

export const SHOP_NAME = 'SAMPLE KITCHEN CAR'

export const SCENE_IDS = ['line', 'order', 'kitchen', 'pickup', 'goodbye']

export const SCENES = [
  {
    id: 'line',
    title: '車と列',
    image: '/images/kitchen-car-tour/scene-1.webp',
    alt: '公園の石だたみにとまったクリーム色のキッチンカー。開いた販売窓口から店員さんが手をふり、窓の前に 2 人のお客さんが並ぶ。車の横に黒板の A 型の看板と鉢植え',
    line: 'いらっしゃいませ。メニューは看板を見てくださいね。',
    bubble: { x: 45, y: 8 },
    spots: [
      {
        id: 'kitchen-car-line-board',
        label: 'A 型の看板',
        x: 24,
        y: 76,
        title: '出店場所の選び方',
        text: '人が集まる出店場所と、仕込みや駐車の場所の決め方です。',
        href: '/posts/kitchen-car-location-guide',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'order',
    title: '注文の窓口',
    image: '/images/kitchen-car-tour/scene-2.webp',
    alt: '上に開いた窓のふたの下に電球が並ぶ販売窓口。窓の右寄りで店員さんがメモとペンで注文を聞く。左に食べ物の絵のカードを付けたメニュー板、窓の台に呼び鈴とナプキン',
    line: 'ご注文をどうぞ。パンケーキが焼きたてですよ。',
    bubble: { x: 21, y: 9 },
    spots: [
      {
        id: 'kitchen-car-order-menu',
        label: 'メニュー板',
        x: 23,
        y: 42,
        title: '看板とメニューボード',
        text: '遠くから目に入って、注文が決めやすくなる看板とメニュー板の選び方です。',
        href: '/posts/kitchen-car-signboard',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'kitchen',
    title: '車の中の調理',
    image: '/images/kitchen-car-tour/scene-3.webp',
    alt: '車の後ろから運転席に向かって見た車内。左に公園が見える販売窓口とステンレスの作業台、右に鉄板で焼けるパンケーキ・フライヤー・シンク・手洗い。奥に運転席。通路の左寄りで店員さんがヘラを持つ',
    line: '車の中はせまいので、道具の置き場所を決めています。',
    bubble: { x: 19, y: 9 },
    spots: [
      {
        id: 'kitchen-car-kitchen-griddle',
        label: '鉄板',
        x: 62,
        y: 44,
        title: '車内の設備と清掃',
        text: 'せまい車の中を清潔に保つ、内装・照明・清掃道具の選び方です。',
        href: '/posts/kitchen-car-interior-lighting-cleaning',
        linkText: '記事を読む',
      },
      {
        id: 'kitchen-car-kitchen-sink',
        label: '手洗いのシンク',
        x: 88,
        y: 75,
        title: 'キッチンカーの開業チェックリスト',
        text: '営業許可や給排水タンクなど、開業前に確かめることの一覧です。',
        href: '/posts/opening-checklist-kitchen-car',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'pickup',
    title: '受け取り口',
    image: '/images/kitchen-car-tour/scene-4.webp',
    alt: '販売窓口の右の端の受け取り口。店員さんができたての揚げ物の入った器を差し出す。台の左にソースのボトルと紙ナプキンの箱、丸い札。右に車の後ろの角と尾灯、ごみ箱',
    line: 'お待たせしました。熱いので気をつけてくださいね。',
    bubble: { x: 85, y: 12 },
    spots: [
      {
        id: 'kitchen-car-pickup-sign',
        label: '受け取りの札',
        x: 17,
        y: 55,
        title: '待ち時間と受け渡しの接客',
        text: '注文から受け渡しまでを、気持ちよく待ってもらうためのコツです。',
        href: '/posts/kitchen-car-customer-service',
        linkText: '記事を読む',
      },
    ],
  },
  {
    id: 'goodbye',
    title: '会計と見送り',
    image: '/images/kitchen-car-tour/scene-5.webp',
    alt: '夕方の光が入る販売窓口。電球が並ぶ下で店員さんが手をふって見送る。窓の台の左にカードの端末と小さな鉢植え、右にタブレットのレジ',
    line: 'ありがとうございました。またこの場所で会いましょう。',
    bubble: { x: 25, y: 38 },
    spots: [
      {
        id: 'kitchen-car-goodbye-terminal',
        label: 'カードの端末',
        x: 24,
        y: 68,
        title: 'キッチンカーのキャッシュレス',
        text: '電源や電波が気になる場所でも使える端末と、行列の対策です。',
        href: '/posts/kitchen-car-cashless',
        linkText: '記事を読む',
      },
      {
        id: 'kitchen-car-goodbye-tablet',
        label: 'レジの画面',
        x: 79,
        y: 64,
        title: '電波が弱い場所での会計',
        text: 'イベント会場で会計を止めないための、オフライン決済と通信の対策です。',
        href: '/posts/kitchen-car-offline-payment',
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
export const TOUR = { slug: 'kitchen-car-tour', shopName: SHOP_NAME, eventPrefix: 'kitchen_car_tour', scenes: SCENES }
