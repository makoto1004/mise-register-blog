// お店のメタバースのスタンプラリーと、レジ練習ゲームへのつなぎ（2026-12-24）。
// 設計メモ：docs/superpowers/specs/2026-12-24-tour-stamp-rally-design.md
// 画面と分けた決まりごとだけを置く。記録はブラウザーの localStorage（STAMP_KEY）にだけ残し、名前などは持たない。

import { TOURS } from './tours.js'
import { SHOPS } from './registerPractice.js'

export const STAMP_KEY = 'tour-stamps'

// スタンプがそろった・増えたことを、同じページのほかの部品に知らせるイベントの名前
export const STAMP_EVENT = 'tour-stamps-change'

// 5 枠。絵は今ある絵を丸く切って使う（新しい絵は描かない）
const ICONS = {
  'cafe-tour': '/images/practice/item-cafe-4.webp',
  'salon-tour': '/images/practice/item-salon-1.webp',
  'kitchen-car-tour': '/images/practice/item-kitchencar-1.webp',
  'apparel-tour': '/images/practice/item-apparel-1.webp',
}

const SHORT = {
  'cafe-tour': 'カフェ',
  'salon-tour': '美容院',
  'kitchen-car-tour': 'キッチンカー',
  'apparel-tour': 'アパレル',
}

export const STAMPS = [
  ...TOURS.map((t) => ({ id: t.slug, label: SHORT[t.slug], icon: ICONS[t.slug], href: `/${t.slug}` })),
  { id: 'register-practice', label: 'レジ練習', icon: '/images/practice/bg-cafe.webp', href: '/register-practice' },
]

const ORDER = STAMPS.map((s) => s.id)

// 枠の順にそろえ、知らない名前と重なりを捨てる
function normalize(list) {
  return ORDER.filter((id) => list.includes(id))
}

// localStorage の文字列から、押してあるスタンプの一覧を読む。こわれた値は「なし」
export function parseStamps(raw) {
  if (typeof raw !== 'string' || raw === '') return []
  try {
    const v = JSON.parse(raw)
    if (!Array.isArray(v)) return []
    return normalize(v.filter((x) => typeof x === 'string'))
  } catch {
    return []
  }
}

export function addStamp(list, id) {
  if (!ORDER.includes(id)) return normalize(list)
  return normalize([...list, id])
}

export function isComplete(list) {
  return ORDER.every((id) => list.includes(id))
}

// お店の編 → レジ練習ゲームのお店
const REGISTER_SHOP = {
  'cafe-tour': 'cafe',
  'salon-tour': 'salon',
  'kitchen-car-tour': 'kitchencar',
  'apparel-tour': 'apparel',
}

// お店の編ごとの「レジの場面」
const REGISTER_SCENE = {
  'cafe-tour': 'register',
  'salon-tour': 'reception',
  'kitchen-car-tour': 'order',
  'apparel-tour': 'register',
}

export function registerShopFor(tourSlug) {
  return Object.hasOwn(REGISTER_SHOP, tourSlug) ? REGISTER_SHOP[tourSlug] : null
}

export function registerPracticeHref(tourSlug) {
  const shop = registerShopFor(tourSlug)
  return shop ? `/register-practice?shop=${shop}` : '/register-practice'
}

export function isRegisterScene(tourSlug, sceneId) {
  return Object.hasOwn(REGISTER_SCENE, tourSlug) && REGISTER_SCENE[tourSlug] === sceneId
}

// アドレスの ?shop=... から、レジ練習ゲームのお店を読む。知らない名前は null
export function parseShopParam(search) {
  if (typeof search !== 'string' || search === '') return null
  const shop = new URLSearchParams(search).get('shop')
  return shop && Object.hasOwn(SHOPS, shop) ? shop : null
}
