import test from 'node:test'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

// AdSense の広告コードは、本文のあるページ（記事・トップ・カテゴリー）だけで読み込む。
// 2026-11-12 の審査で「有用性の低いコンテンツ」になったため、ゲーム・道具・お問い合わせなど文字の少ないページからは外した（2026-12-24）
const AD_PAGES = ['app/page.js', 'app/posts/[slug]/page.js', 'app/category/[category]/page.js']

function pageFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name)
    return statSync(p).isDirectory() ? pageFiles(p) : name === 'page.js' ? [p.replace(/\\/g, '/')] : []
  })
}

test('全ページ共通の layout.js には広告コードを置かない（サイト確認のタグは残す）', () => {
  const layout = readFileSync('app/layout.js', 'utf8')
  assert.ok(!layout.includes('adsbygoogle.js'), 'layout.js に広告コードが残っている')
  assert.ok(layout.includes('google-adsense-account'), 'サイト確認のタグは全ページに要る')
})

test('広告コードを読み込むのは、記事・トップ・カテゴリーのページだけ', () => {
  const withAds = pageFiles('app').filter((p) => readFileSync(p, 'utf8').includes('<AdSenseScript'))
  assert.deepEqual(withAds.sort(), [...AD_PAGES].sort())
})

test('広告コードの部品は、サイト運営者 ID の入った公式の読み込み先を使う', () => {
  const src = readFileSync('components/AdSenseScript.js', 'utf8')
  assert.ok(src.includes('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='))
  assert.ok(src.includes('SITE.adsenseClient'))
})
