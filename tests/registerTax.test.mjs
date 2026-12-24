import test from 'node:test'
import assert from 'node:assert/strict'
import { taxBreakdown } from '../lib/registerTax.js'
import {
  SHOPS,
  makeRng,
  makeOrder,
  makeTaxOrder,
  orderBreakdown,
  taxRateFor,
  bestKey,
} from '../lib/registerPractice.js'

// 税と割引の計算（2026-12-24 v2 Task 3）。値段は税込み。割引のあとで率ごとに内消費税を出し、1 円未満は切り捨て

const mixed = [
  { price: 480, qty: 1, rate: 8 }, // 0
  { price: 280, qty: 1, rate: 8 }, // 1
  { price: 1650, qty: 1, rate: 10 }, // 2
]

test('8% と 10% が混ざる会計：率ごとの合計と内消費税（切り捨て）', () => {
  const r = taxBreakdown(mixed)
  assert.equal(r.total, 2410)
  assert.deepEqual(r.byRate[8], { subtotal: 760, tax: 56 }) // 760×8/108 = 56.29
  assert.deepEqual(r.byRate[10], { subtotal: 1650, tax: 150 })
  assert.equal(r.discountYen, 0)
})

test('10%オフ：率ごとに 1 円未満を切り捨てて引き、そのあとで税を出す', () => {
  const r = taxBreakdown(mixed, { type: 'percent', value: 10 })
  assert.equal(r.discountYen, 76 + 165)
  assert.deepEqual(r.byRate[8], { subtotal: 684, tax: 50 }) // 684×8/108 = 50.67
  assert.deepEqual(r.byRate[10], { subtotal: 1485, tax: 135 })
  assert.equal(r.total, 2169)
})

test('10%オフの端数：1 円未満は切り捨て', () => {
  const r = taxBreakdown([{ price: 455, qty: 1, rate: 10 }], { type: 'percent', value: 10 })
  assert.equal(r.discountYen, 45) // 45.5 → 45
  assert.equal(r.total, 410)
})

test('50 円引き：指定した 1 品から引く（その品の率の合計が減る）', () => {
  const r = taxBreakdown(mixed, { type: 'yen', value: 50, lineIndex: 0 })
  assert.equal(r.discountYen, 50)
  assert.deepEqual(r.byRate[8], { subtotal: 710, tax: 52 }) // 710×8/108 = 52.59
  assert.deepEqual(r.byRate[10], { subtotal: 1650, tax: 150 })
  assert.equal(r.total, 2360)
  const r2 = taxBreakdown(mixed, { type: 'yen', value: 50, lineIndex: 2 })
  assert.deepEqual(r2.byRate[10], { subtotal: 1600, tax: 145 })
})

test('割引が品より大きいときは、その品の額まで', () => {
  const r = taxBreakdown(mixed, { type: 'yen', value: 9999, lineIndex: 1 })
  assert.equal(r.discountYen, 280)
  assert.equal(r.total, 2410 - 280)
})

test('割引で合計が 0 円にならない（1 円は残す）', () => {
  const one = [{ price: 220, qty: 1, rate: 10 }]
  const a = taxBreakdown(one, { type: 'yen', value: 5000, lineIndex: 0 })
  assert.equal(a.total, 1)
  assert.equal(a.discountYen, 219)
  const b = taxBreakdown(one, { type: 'percent', value: 100 })
  assert.equal(b.total, 1)
  const c = taxBreakdown(mixed, { type: 'percent', value: 500 }) // 100% までに丸める
  assert.ok(c.total >= 1)
  assert.equal(c.total, c.byRate[8].subtotal + c.byRate[10].subtotal)
})

test('割引の前の合計 subtotalBefore：total + discountYen と等しい', () => {
  assert.equal(taxBreakdown(mixed).subtotalBefore, 2410)
  const r = taxBreakdown(mixed, { type: 'percent', value: 10 })
  assert.equal(r.subtotalBefore, 2410)
  assert.equal(r.subtotalBefore, r.total + r.discountYen)
  assert.equal(taxBreakdown([]).subtotalBefore, 0)
})

test('割引なし・品なし・指定のまちがいでも落ちない', () => {
  assert.equal(taxBreakdown([]).total, 0)
  assert.equal(taxBreakdown([], { type: 'percent', value: 10 }).discountYen, 0)
  assert.equal(taxBreakdown(mixed, { type: 'yen', value: 50, lineIndex: 9 }).discountYen, 0)
  assert.throws(() => taxBreakdown([{ price: 100, qty: 1, rate: 5 }]))
  assert.throws(() => taxBreakdown([{ price: 100.5, qty: 1, rate: 8 }]))
})

test('数が 2 つの品は、値段×数が 1 品の額', () => {
  const r = taxBreakdown([{ price: 450, qty: 2, rate: 8 }], { type: 'yen', value: 50, lineIndex: 0 })
  assert.equal(r.total, 850)
  assert.equal(r.byRate[8].tax, 62) // 850×8/108 = 62.96
})

test('税率：持ち帰り 8%・店内 10%、キッチンカーは持ち帰りだけ（8%）、雑貨・美容院・アパレルはいつも 10%', () => {
  assert.equal(taxRateFor('cafe', 'takeout'), 8)
  assert.equal(taxRateFor('cafe', 'eat'), 10)
  assert.equal(taxRateFor('kitchencar', null), 8)
  assert.equal(taxRateFor('kitchencar', 'eat'), 8)
  assert.equal(taxRateFor('zakka', null), 10)
  assert.equal(taxRateFor('zakka', 'takeout'), 10)
  assert.equal(taxRateFor('salon', null), 10)
  assert.equal(taxRateFor('salon', 'takeout'), 10)
  assert.equal(taxRateFor('apparel', null), 10)
  assert.equal(taxRateFor('apparel', 'eat'), 10)
})

test('税率と割引モードの注文：合計は割引のあと・預かりは合計以上・クーポンはときどき', () => {
  let withCoupon = 0
  let cafeEat = 0
  let cafeTakeout = 0
  const N = 600
  for (const shopId of Object.keys(SHOPS)) {
    const rng = makeRng(7)
    for (let i = 0; i < N; i++) {
      const o = makeTaxOrder(shopId, rng, i % 2 ? 'cash' : 'cashless')
      const bd = orderBreakdown(shopId, o)
      assert.equal(o.total, bd.total)
      assert.ok(o.total >= 1 && o.total <= bd.subtotalBefore)
      assert.equal(bd.discountYen, bd.subtotalBefore - o.total)
      if (o.pay.method === 'cash') assert.ok(o.pay.tendered >= o.total)
      if (SHOPS[shopId].services.length === 0) assert.equal(o.service, null)
      if (shopId === 'kitchencar') assert.equal(o.service, 'takeout')
      if (shopId === 'cafe') o.service === 'eat' ? cafeEat++ : cafeTakeout++
      if (o.coupon) {
        withCoupon++
        if (o.coupon.type === 'yen') {
          assert.ok(o.items.some((it) => it.id === o.coupon.id))
          assert.ok(bd.discountYen > 0 && bd.discountYen <= 50)
        } else {
          assert.ok(bd.discountYen > 0)
        }
      }
    }
  }
  const ratio = withCoupon / (N * Object.keys(SHOPS).length)
  assert.ok(ratio > 0.25 && ratio < 0.42, `クーポンの割合 ${ratio}`)
  assert.ok(cafeEat > 200 && cafeTakeout > 200)
})

test('同じ種からは同じ税率と割引の注文が出る', () => {
  const a = makeTaxOrder('cafe', makeRng(11), 'cash')
  const b = makeTaxOrder('cafe', makeRng(11), 'cash')
  assert.deepEqual(a, b)
})

test('現金の預かりは、合計が 1 万円を超えても必ず合計以上', () => {
  // 雑貨は 3 品で数が 2 つのものがあると 1 万円を超える（最大 10,900 円）。たくさん作って、超えた注文も含めて確かめる
  let over = 0
  const rng = makeRng(3)
  for (let i = 0; i < 20000; i++) {
    const o = makeOrder('zakka', rng, 'cash')
    if (o.total > 10000) over++
    assert.ok(o.pay.tendered >= o.total, `${o.total} / ${o.pay.tendered}`)
  }
  assert.ok(over > 0, '1 万円を超える注文が出ていない')
})

test('自己ベストの鍵は基本と税率と割引で別', () => {
  assert.notEqual(bestKey('cafe', 'basic'), bestKey('cafe', 'tax'))
})
