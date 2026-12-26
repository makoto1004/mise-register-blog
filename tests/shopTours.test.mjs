import test from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { TOURS, clampSceneIn, isLastSceneIn } from '../lib/tours.js'
import * as cafe from '../lib/cafeTour.js'
import * as salon from '../lib/salonTour.js'
import * as kitchenCar from '../lib/kitchenCarTour.js'
import * as apparel from '../lib/apparelTour.js'

// お店の中を見てまわろう 美容院編・キッチンカー編・アパレル編（2026-12-24）。カフェ編のテスト（cafeTour.test.mjs）と同じ確かめ方

const inRange = (n) => typeof n === 'number' && n >= 5 && n <= 95

const SHOPS = [
  { mod: salon, slug: 'salon-tour', name: 'SAMPLE SALON' },
  { mod: kitchenCar, slug: 'kitchen-car-tour', name: 'SAMPLE KITCHEN CAR' },
  { mod: apparel, slug: 'apparel-tour', name: 'SAMPLE APPAREL' },
]

test('4 つの編の一覧はカフェ・美容院・キッチンカー・アパレルの順で、どれもページがある', () => {
  assert.deepEqual(TOURS.map((t) => t.slug), ['cafe-tour', 'salon-tour', 'kitchen-car-tour', 'apparel-tour'])
  for (const t of TOURS) {
    assert.ok(t.name.endsWith('編'), t.slug)
    assert.ok(existsSync(`app/${t.slug}/page.js`), t.slug)
  }
})

test('カフェ編の TOUR は今までのデータのまま', () => {
  assert.equal(cafe.TOUR.slug, 'cafe-tour')
  assert.equal(cafe.TOUR.shopName, 'SAMPLE CAFE')
  assert.equal(cafe.TOUR.eventPrefix, 'cafe_tour')
  assert.equal(cafe.TOUR.scenes, cafe.SCENES)
})

for (const { mod, slug, name } of SHOPS) {
  const { SHOP_NAME, SCENES, SCENE_IDS, TOUR, clampScene, isLastScene } = mod

  test(`${slug}: 場面は 5 つで、絵は public/images/${slug}/ にある`, () => {
    assert.equal(SHOP_NAME, name)
    assert.equal(TOUR.slug, slug)
    assert.equal(TOUR.shopName, name)
    assert.match(TOUR.eventPrefix, /^[a-z_]+_tour$/)
    assert.equal(TOUR.scenes, SCENES)
    assert.equal(SCENES.length, 5)
    assert.deepEqual(SCENES.map((s) => s.id), SCENE_IDS)
    SCENES.forEach((s, i) => {
      assert.equal(s.image, `/images/${slug}/scene-${i + 1}.webp`)
      assert.ok(existsSync(`public${s.image}`), s.image)
      assert.ok(s.title && s.alt && s.line, s.id)
    })
  })

  test(`${slug}: 押せる所は 1 場面に 1〜2 個で、説明の文がそろっている`, () => {
    for (const s of SCENES) {
      assert.ok(s.spots.length === 1 || s.spots.length === 2, s.id)
      for (const sp of s.spots) assert.ok(sp.label && sp.title && sp.text && sp.linkText, sp.id)
    }
  })

  test(`${slug}: 位置（%）は 5〜95 の中`, () => {
    for (const s of SCENES) {
      assert.ok(inRange(s.bubble.x) && inRange(s.bubble.y), `${s.id} bubble`)
      for (const sp of s.spots) assert.ok(inRange(sp.x) && inRange(sp.y), sp.id)
    }
  })

  test(`${slug}: 案内先の記事・ページがあり、記事は公開日が今日以前`, () => {
    const now = new Date()
    for (const s of SCENES) {
      for (const sp of s.spots) {
        const m = sp.href.match(/^\/posts\/([a-z0-9-]+)$/)
        if (m) {
          const file = `content/posts/${m[1]}.md`
          assert.ok(existsSync(file), file)
          const head = readFileSync(file, 'utf8').split(/\r?\n---/)[0]
          const pub = head.match(/^publishedAt:\s*(\S+)/m) || head.match(/^date:\s*(\S+)/m)
          assert.ok(pub, `${file} に公開日がない`)
          assert.ok(new Date(pub[1]) <= now, `${file} はまだ公開前 ${pub[1]}`)
        } else {
          assert.ok(existsSync(`app${sp.href}/page.js`), sp.href)
        }
      }
    }
  })

  test(`${slug}: clampScene・isLastScene は 0〜4 に収める`, () => {
    assert.equal(clampScene(-1), 0)
    assert.equal(clampScene(9), 4)
    assert.equal(clampScene(2.7), 2)
    assert.equal(clampScene(NaN), 0)
    assert.equal(isLastScene(4), true)
    assert.equal(isLastScene(3), false)
  })
}

test('押せる所の id は 4 つの編で重ならない（GA4 のイベントで見分けるため）', () => {
  const ids = [cafe, ...SHOPS.map((s) => s.mod)].flatMap((m) => m.SCENES.flatMap((s) => s.spots.map((sp) => sp.id)))
  assert.equal(new Set(ids).size, ids.length)
})

test('clampSceneIn は渡した場面の数に合わせる', () => {
  const three = [{}, {}, {}]
  assert.equal(clampSceneIn(three, 5), 2)
  assert.equal(isLastSceneIn(three, 2), true)
  assert.equal(isLastSceneIn(three, 1), false)
})