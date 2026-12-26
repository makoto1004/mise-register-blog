import test from 'node:test'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import {
  SHOPS,
  DENOMS,
  CUSTOMERS,
  pickCustomers,
  CUSTOMER_PAY,
  cashlessWord,
  makeRng,
  makeOrder,
  itemImagePath,
  orderTotal,
  changeFor,
  drawerSum,
  checkItems,
  checkChange,
  starsFor,
  rankFor,
  bestKey,
  isNewBest,
  isValidBest,
  activeSeconds,
} from '../lib/registerPractice.js'

// レジ練習ゲームの計算（2026-11-30 設計メモ docs/superpowers/specs/2026-11-30-register-practice-design.md）

test('お店は 5 つで、6 品ずつ。値段は 10 円単位の税込', () => {
  assert.deepEqual(Object.keys(SHOPS), ['cafe', 'kitchencar', 'zakka', 'salon', 'apparel'])
  for (const shop of Object.values(SHOPS)) {
    assert.equal(shop.items.length, 6)
    for (const it of shop.items) {
      assert.ok(it.price > 0 && it.price % 10 === 0, `${it.name} ${it.price}`)
    }
  }
})

test('お金の種類は 1 万円から 1 円まで 9 つ', () => {
  assert.deepEqual(DENOMS, [10000, 5000, 1000, 500, 100, 50, 10, 5, 1])
})

test('お客さん役の絵は、表情が 2 つある人だけ', () => {
  assert.ok(CUSTOMERS.length >= 5)
  for (const c of CUSTOMERS) assert.match(c, /^[a-z-]+$/)
})

test('同じ種からは同じ注文が出る', () => {
  const a = makeOrder('cafe', makeRng(42))
  const b = makeOrder('cafe', makeRng(42))
  assert.deepEqual(a, b)
})

test('注文は 1〜3 品。合計は品の値段×数の合計。現金なら預かりは合計以上', () => {
  const rng = makeRng(7)
  for (let i = 0; i < 300; i++) {
    const o = makeOrder('kitchencar', rng)
    const kinds = o.items.length
    assert.ok(kinds >= 1 && kinds <= 3)
    assert.equal(o.total, orderTotal('kitchencar', o.items))
    if (o.pay.method === 'cash') assert.ok(o.pay.tendered >= o.total)
    else assert.equal(o.pay.tendered, undefined)
  }
})

test('現金とキャッシュレスの両方が出る。ちょうど・端数を出す払い方も出る', () => {
  const rng = makeRng(3)
  const orders = Array.from({ length: 400 }, () => makeOrder('zakka', rng))
  assert.ok(orders.some((o) => o.pay.method === 'cash'))
  assert.ok(orders.some((o) => o.pay.method === 'cashless'))
  assert.ok(orders.some((o) => o.pay.method === 'cash' && o.pay.tendered === o.total))
  // 端数を出す（例：合計 520 円に 1,020 円）＝お札の額より端数のぶん多い
  assert.ok(orders.some((o) => o.pay.method === 'cash' && o.pay.tendered % 1000 !== 0 && o.pay.tendered !== o.total))
})

test('お釣り：ちょうどは 0 円。足りないときは null', () => {
  assert.equal(changeFor(700, 1000), 300)
  assert.equal(changeFor(700, 700), 0)
  assert.equal(changeFor(520, 1020), 500)
  assert.equal(changeFor(700, 500), null)
})

test('引き出しから選んだお金の合計', () => {
  assert.equal(drawerSum({}), 0)
  assert.equal(drawerSum({ 1000: 1, 100: 3, 10: 2 }), 1320)
})

test('商品の打ちまちがい：足りない品と多い品を出す', () => {
  const order = { items: [{ id: 'latte', qty: 1 }, { id: 'croissant', qty: 2 }] }
  assert.deepEqual(checkItems(order, { latte: 1, croissant: 2 }), { ok: true, missing: [], extra: [] })
  const r = checkItems(order, { latte: 1, croissant: 1, scone: 1 })
  assert.equal(r.ok, false)
  assert.deepEqual(r.missing, [{ id: 'croissant', qty: 1 }])
  assert.deepEqual(r.extra, [{ id: 'scone', qty: 1 }])
})

test('お釣りの渡しまちがい：多い・少ないを金額で出す', () => {
  assert.deepEqual(checkChange(300, { 100: 3 }), { ok: true, diff: 0 })
  assert.deepEqual(checkChange(300, { 100: 2 }), { ok: false, diff: -100 })
  assert.deepEqual(checkChange(300, { 500: 1 }), { ok: false, diff: 200 })
  assert.deepEqual(checkChange(0, {}), { ok: true, diff: 0 })
})

test('お客さん役の名前ごとに、にっこり（smile）と考える（think）の絵がある', () => {
  for (const c of CUSTOMERS) {
    for (const face of ['smile', 'think']) {
      const file = new URL(`../public/images/practice/${c}-${face}.webp`, import.meta.url)
      assert.ok(existsSync(file), `public/images/practice/${c}-${face}.webp がない`)
    }
  }
})

test('お客さん役は 1 回ごとに、ちがう人をまぜて選ぶ（6 人とも出番がある）', () => {
  const seen = new Set()
  for (let seed = 1; seed <= 30; seed++) {
    const list = pickCustomers(makeRng(seed), 5)
    assert.equal(list.length, 5)
    assert.equal(new Set(list).size, 5, '同じ人が 2 回出ない')
    for (const c of list) assert.ok(CUSTOMERS.includes(c))
    list.forEach((c) => seen.add(c))
  }
  assert.equal(seen.size, CUSTOMERS.length)
  assert.deepEqual(pickCustomers(makeRng(7), 5), pickCustomers(makeRng(7), 5), '同じ種なら同じ順')
})

test('持ち物に合わせて払い方を決める（スマホとカードの人はカード・QR、ほかは現金）', () => {
  for (const c of CUSTOMERS) assert.ok(['cash', 'cashless'].includes(CUSTOMER_PAY[c]), `${c} の払い方がない`)
  assert.equal(CUSTOMER_PAY.phone, 'cashless')
  assert.equal(CUSTOMER_PAY.card, 'cashless')
  assert.equal(CUSTOMER_PAY.eco, 'cash')
  const rng = makeRng(5)
  for (let i = 0; i < 50; i++) {
    const cash = makeOrder('cafe', rng, 'cash')
    assert.equal(cash.pay.method, 'cash')
    assert.ok(cash.pay.tendered >= cash.total)
    assert.equal(makeOrder('cafe', rng, 'cashless').pay.method, 'cashless')
  }
})

test('カード・QR で払う人の言い方：スマホの人は「スマホ」、ほかは「カード」', () => {
  assert.equal(cashlessWord('phone'), 'スマホ')
  assert.equal(cashlessWord('card'), 'カード')
  assert.equal(cashlessWord(undefined), 'カード')
})

test('商品の絵は店ごとに 6 枚（30 枚）あり、ファイル名の番号が SHOPS の並び順と合う', () => {
  let count = 0
  for (const [shopId, shop] of Object.entries(SHOPS)) {
    shop.items.forEach((it, i) => {
      const p = itemImagePath(shopId, it.id)
      assert.equal(p, `/images/practice/item-${shopId}-${i + 1}.webp`)
      assert.ok(existsSync(new URL(`../public${p}`, import.meta.url)), `public${p} がない`)
      count++
    })
    // 余分な番号の絵がない（並びがずれていない）
    assert.ok(!existsSync(new URL(`../public/images/practice/item-${shopId}-${shop.items.length + 1}.webp`, import.meta.url)))
    assert.ok(existsSync(new URL(`../public/images/practice/bg-${shopId}.webp`, import.meta.url)), `bg-${shopId}.webp がない`)
  }
  assert.equal(count, 30)
  assert.throws(() => itemImagePath('cafe', 'nothing'))
})
// ---- 星・ランク・自己ベスト（2026-12-24 v2）----
test('星：まちがいなく 20 秒以内＝3、境目は 20 秒ちょうどまで', () => {
  assert.equal(starsFor({ correct: true, seconds: 20, mistakes: 0 }), 3)
  assert.equal(starsFor({ correct: true, seconds: 0, mistakes: 0 }), 3)
  assert.equal(starsFor({ correct: true, seconds: 21, mistakes: 0 }), 2)
})

test('星：まちがい 1 回か 40 秒以内＝2、それ以外＝1', () => {
  assert.equal(starsFor({ correct: true, seconds: 10, mistakes: 1 }), 2)
  assert.equal(starsFor({ correct: true, seconds: 40, mistakes: 3 }), 2)
  assert.equal(starsFor({ correct: true, seconds: 41, mistakes: 1 }), 2)
  assert.equal(starsFor({ correct: true, seconds: 41, mistakes: 2 }), 1)
  assert.equal(starsFor({ correct: false, seconds: 5, mistakes: 0 }), 1)
})

test('ランク：13 以上ベテラン・8 以上一人前・それ未満は見習い', () => {
  assert.equal(rankFor(15), 'ベテラン')
  assert.equal(rankFor(13), 'ベテラン')
  assert.equal(rankFor(12), '一人前')
  assert.equal(rankFor(8), '一人前')
  assert.equal(rankFor(7), '見習い')
  assert.equal(rankFor(0), '見習い')
})

test('自己ベスト：店ごと・モードごとの名前、星が多いか同じで早ければ更新', () => {
  assert.notEqual(bestKey('cafe'), bestKey('zakka'))
  assert.notEqual(bestKey('cafe', 'basic'), bestKey('cafe', 'tax'))
  assert.equal(isNewBest(null, { stars: 5, seconds: 100 }), true)
  assert.equal(isNewBest({ stars: 10, seconds: 90 }, { stars: 11, seconds: 200 }), true)
  assert.equal(isNewBest({ stars: 10, seconds: 90 }, { stars: 9, seconds: 10 }), false)
  assert.equal(isNewBest({ stars: 10, seconds: 90 }, { stars: 10, seconds: 89 }), true)
  assert.equal(isNewBest({ stars: 10, seconds: 90 }, { stars: 10, seconds: 90 }), false)
  assert.equal(isNewBest({ bad: 1 }, { stars: 1, seconds: 1 }), true)
})

test('星：まちがい 0 回・40 秒＝2、41 秒でも 0 回なら 2（1 回より悪くならない）', () => {
  assert.equal(starsFor({ correct: true, seconds: 40, mistakes: 0 }), 2)
  assert.equal(starsFor({ correct: true, seconds: 41, mistakes: 0 }), 2)
})

test('自己ベストの保存名と、壊れた記録の扱い', () => {
  assert.equal(bestKey('cafe', 'basic'), 'register-practice-best:cafe:basic')
  assert.equal(isValidBest({ stars: 5, seconds: 10 }), true)
  assert.equal(isValidBest({ stars: '5', seconds: 10 }), false)
  assert.equal(isValidBest({ stars: NaN, seconds: 10 }), false)
  assert.equal(isValidBest(null), false)
  assert.equal(isNewBest({ stars: 5, seconds: 10 }, { stars: NaN, seconds: 1 }), false)
  assert.equal(isNewBest({ stars: 5, seconds: 10 }, { stars: 6 }), false)
})

test('秒数：隠れていた時間は引く。マイナスにはならない', () => {
  assert.equal(activeSeconds(0, 30000, 0), 30)
  assert.equal(activeSeconds(0, 30000, 20000), 10)
  assert.equal(activeSeconds(1000, 1400, 0), 0)
  assert.equal(activeSeconds(0, 5000, 9000), 0)
})

// ---- 美容院とアパレル（2026-12-24）----
test('美容院とアパレル：品の名前と並び（絵の番号 item-<店>-1〜6 の順）', () => {
  assert.equal(SHOPS.salon.label, '美容院')
  assert.equal(SHOPS.apparel.label, 'アパレル')
  assert.deepEqual(SHOPS.salon.items.map((it) => it.name), ['カット', 'カラー', 'トリートメント', 'ヘッドスパ', 'シャンプー', 'ヘアオイル'])
  assert.deepEqual(SHOPS.apparel.items.map((it) => it.name), ['Tシャツ', 'シャツ', 'デニムパンツ', 'ワンピース', 'ストール', 'キャップ'])
  assert.deepEqual(SHOPS.salon.services, [])
  assert.deepEqual(SHOPS.apparel.services, [])
})

test('美容院のカットなどのメニューは、注文で 2 つにならない。店販とアパレルは 2 つもある', () => {
  const rng = makeRng(11)
  let salonTwo = 0
  let apparelTwo = 0
  for (let i = 0; i < 600; i++) {
    for (const it of makeOrder('salon', rng).items) {
      const single = SHOPS.salon.items.find((x) => x.id === it.id).single
      if (single) assert.equal(it.qty, 1, it.id)
      else if (it.qty === 2) salonTwo++
    }
    if (makeOrder('apparel', rng).items.some((it) => it.qty === 2)) apparelTwo++
  }
  assert.ok(salonTwo > 0 && apparelTwo > 0)
})

test('美容院とアパレルの現金の預かりは、合計が 1 万円を超えても合計以上', () => {
  const rng = makeRng(5)
  for (let i = 0; i < 400; i++) {
    for (const shopId of ['salon', 'apparel']) {
      const o = makeOrder(shopId, rng, 'cash')
      assert.equal(o.total, orderTotal(shopId, o.items))
      assert.ok(o.pay.tendered >= o.total, `${shopId} ${o.total} ${o.pay.tendered}`)
    }
  }
})

test('自己ベストの名前は美容院とアパレルでも店ごとに別', () => {
  assert.notEqual(bestKey('salon'), bestKey('apparel'))
  assert.notEqual(bestKey('salon', 'tax'), bestKey('salon'))
})