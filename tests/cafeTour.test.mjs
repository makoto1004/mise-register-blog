import test from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { SHOP_NAME, SCENES, SCENE_IDS, clampScene, isLastScene } from '../lib/cafeTour.js'

// 絵本のように歩くカフェ（設計メモ docs/superpowers/specs/2026-12-23-cafe-tour-design.md）

const inRange = (n) => typeof n === 'number' && n >= 5 && n <= 95

test('場面は 5 つで、順番は SCENE_IDS のとおり', () => {
  assert.equal(SHOP_NAME, 'SAMPLE CAFE')
  assert.equal(SCENES.length, 5)
  assert.deepEqual(SCENES.map((s) => s.id), SCENE_IDS)
  SCENES.forEach((s, i) => {
    assert.equal(s.image, `/images/cafe-tour/scene-${i + 1}.webp`)
    assert.ok(s.title && s.alt && s.line)
  })
})

test('押せる所は 1 場面に 1〜2 個で、id は重ならない', () => {
  const ids = []
  for (const s of SCENES) {
    assert.ok(s.spots.length === 1 || s.spots.length === 2, s.id)
    for (const sp of s.spots) {
      ids.push(sp.id)
      assert.ok(sp.label && sp.title && sp.text && sp.linkText, sp.id)
    }
  }
  assert.equal(new Set(ids).size, ids.length)
})

test('位置（%）は 5〜95 の中', () => {
  for (const s of SCENES) {
    assert.ok(inRange(s.bubble.x) && inRange(s.bubble.y), `${s.id} bubble`)
    for (const sp of s.spots) assert.ok(inRange(sp.x) && inRange(sp.y), sp.id)
  }
})

test('案内先の記事・ページがあり、記事は公開日が今日以前', () => {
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

test('clampScene は 0〜4 に収める', () => {
  assert.equal(clampScene(-1), 0)
  assert.equal(clampScene(5), 4)
  assert.equal(clampScene(2.7), 2)
  assert.equal(clampScene(NaN), 0)
  assert.equal(clampScene(3), 3)
})

test('isLastScene は最後の場面だけ true', () => {
  assert.equal(isLastScene(4), true)
  assert.equal(isLastScene(3), false)
})
