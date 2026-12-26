import test from 'node:test'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import {
  STAMPS,
  STAMP_KEY,
  parseStamps,
  addStamp,
  isComplete,
  registerShopFor,
  registerPracticeHref,
  isRegisterScene,
  parseShopParam,
} from '../lib/stampRally.js'
import { TOURS } from '../lib/tours.js'
import * as cafe from '../lib/cafeTour.js'
import * as salon from '../lib/salonTour.js'
import * as kitchenCar from '../lib/kitchenCarTour.js'
import * as apparel from '../lib/apparelTour.js'
import { SHOPS } from '../lib/registerPractice.js'

// お店のメタバースのスタンプラリーとレジ練習のつなぎ（2026-12-24・docs/superpowers/specs/2026-12-24-tour-stamp-rally-design.md）

test('スタンプは 4 店とレジ練習の 5 枠で、絵のファイルがある', () => {
  assert.deepEqual(STAMPS.map((s) => s.id), [...TOURS.map((t) => t.slug), 'register-practice'])
  for (const s of STAMPS) {
    assert.ok(s.label && s.href.startsWith('/'), s.id)
    assert.ok(existsSync(`public${s.icon}`), s.icon)
  }
  assert.equal(STAMP_KEY, 'tour-stamps')
})

test('記録の読み取りは、こわれた値や知らない名前を捨て、枠の順にそろえる', () => {
  assert.deepEqual(parseStamps(null), [])
  assert.deepEqual(parseStamps(''), [])
  assert.deepEqual(parseStamps('こわれた'), [])
  assert.deepEqual(parseStamps('{"a":1}'), [])
  assert.deepEqual(parseStamps('[1,null,"x"]'), [])
  assert.deepEqual(parseStamps('["register-practice","cafe-tour","cafe-tour","nope"]'), ['cafe-tour', 'register-practice'])
})

test('スタンプを押すと増え、同じものは 2 回入らない。知らない名前は入らない', () => {
  assert.deepEqual(addStamp([], 'salon-tour'), ['salon-tour'])
  assert.deepEqual(addStamp(['salon-tour'], 'cafe-tour'), ['cafe-tour', 'salon-tour'])
  assert.deepEqual(addStamp(['salon-tour'], 'salon-tour'), ['salon-tour'])
  assert.deepEqual(addStamp(['salon-tour'], 'nope'), ['salon-tour'])
})

test('5 つそろったらコンプリート', () => {
  assert.equal(isComplete([]), false)
  assert.equal(isComplete(STAMPS.slice(0, 4).map((s) => s.id)), false)
  assert.equal(isComplete(STAMPS.map((s) => s.id)), true)
})

test('どのお店からも、レジ練習のそのお店へ行ける', () => {
  for (const t of TOURS) {
    const shop = registerShopFor(t.slug)
    assert.ok(SHOPS[shop], t.slug)
    assert.equal(registerPracticeHref(t.slug), `/register-practice?shop=${shop}`)
  }
  assert.equal(registerShopFor('nope'), null)
  assert.equal(registerPracticeHref('nope'), '/register-practice')
})

test('レジの場面は各お店に 1 つずつあり、その場面だけがレジの場面', () => {
  for (const mod of [cafe, salon, kitchenCar, apparel]) {
    const hits = mod.TOUR.scenes.filter((s) => isRegisterScene(mod.TOUR.slug, s.id))
    assert.equal(hits.length, 1, mod.TOUR.slug)
  }
})

test('?shop は知っているお店だけ受け取る', () => {
  assert.equal(parseShopParam('?shop=salon'), 'salon')
  assert.equal(parseShopParam('?x=1&shop=kitchencar'), 'kitchencar')
  assert.equal(parseShopParam('?shop=zakka'), 'zakka')
  assert.equal(parseShopParam('?shop=nope'), null)
  assert.equal(parseShopParam('?shop=__proto__'), null)
  assert.equal(parseShopParam(''), null)
  assert.equal(parseShopParam(undefined), null)
})
