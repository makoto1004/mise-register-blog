// 「お店の中を見てまわろう」の 4 つの編の一覧と、どの編でも使う場面の進み方（2026-12-24）。
// 場面のデータはお店ごとのファイル（cafeTour.js・salonTour.js・kitchenCarTour.js・apparelTour.js）に分けてある。
// ここではお店のデータを読みこまない（読みこむと、お店のファイルとの間でぐるぐる参照になるため）。

export const TOURS = [
  { slug: 'cafe-tour', name: 'カフェ編' },
  { slug: 'salon-tour', name: '美容院編' },
  { slug: 'kitchen-car-tour', name: 'キッチンカー編' },
  { slug: 'apparel-tour', name: 'アパレル編' },
]

// 場面の番号を 0〜(場面の数 - 1) に収める。小数は切り捨て、数でないときは 0。
export function clampSceneIn(scenes, index) {
  const n = Math.trunc(Number(index))
  if (!Number.isFinite(n)) return 0
  return Math.min(scenes.length - 1, Math.max(0, n))
}

export function isLastSceneIn(scenes, index) {
  return clampSceneIn(scenes, index) === scenes.length - 1
}
