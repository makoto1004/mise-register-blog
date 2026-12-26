# レジ練習ゲーム v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

**Goal:** /register-practice を、絵のあるレジの場面・ゲームらしさ・税率と割引のモードで完成度を上げる。
**Architecture:** 計算は lib/registerPractice.js（税と割引は lib/registerTax.js に分ける）でテスト。画面は components/RegisterPractice.js と小さな部品。絵は public/images/practice/。
**Tech Stack:** Next.js Static Export・React・node:test・sharp（C:\dev\wt-mark\node_modules）・Canva
**Spec:** C:\dev\wt-blog-regi2\docs\superpowers\specs\2026-12-24-register-game-v2-design.md

## Global Constraints
- 作業は C:\dev\wt-blog-regi2（枝 feat/register-game-v2）だけ。main には送らない。`git add -A` は使わない
- 実在のレジ・機種・会社・お札や硬貨の図柄に似せない。「サンプル用の架空の画面です」は残す
- 絵の頼む文：`clean continuous solid line art, smooth uninterrupted outlines, crisp solid edges`・`isolated on a solid white background, clean separation between character and background`。dotted, dashed, stitched, cutout, perforated, sketchy broken lines, sticker border は入れない。ネガティブ欄に `dotted outline, dashed lines, broken lines, stitched border, cutout line`。手は指 5 本・年配にしない・点の目にしない・怖くしない
- スマホ 390px とパソコン 1280px。キーボードで操作できる。prefers-reduced-motion で動きをなくす
- 保存は localStorage の自己ベストだけ。GA は今のイベント（practice_start・practice_finish）を残す
- 今あるテスト（npm test 64 本＋registerPractice）を壊さない。文言・コメントは日本語

## Review Focus
- 税：8%・10% が混ざる会計で、割引のあとに税を出し、率ごとに 1 円未満切り捨て（テストで固定）
- 割引が合計より大きい・0 円以下にならない（テスト）
- 「基本」を選んだら今までと同じ遊び方（税と割引が出ない）
- 効果音は押すまで鳴らない。localStorage が使えないブラウザでも落ちない
- お札・小銭の絵が実物の図柄に見えない

---

### Task 1: 見た目
**Files:** Modify `components/RegisterPractice.js`・`app/globals.css`（レジ練習の区切り）。Create `public/images/practice/bg-cafe.webp`・`bg-kitchencar.webp`・`bg-zakka.webp`・商品の絵 `item-<shop>-<n>.webp`。お金の絵は SVG か CSS で描く（AI の絵にしない）
- [ ] 背景 3 枚（人なし・1200×675）：カフェは C:\dev\_cafe-tour-art の v3（なければ v2）のレジの場面の背景層を使う。キッチンカー（車の販売口の内側から見たカウンター）・雑貨店（レジカウンター）は同じタッチで Canva で描く
- [ ] 商品の絵 18 個（店ごとに lib の SHOPS の 6 品）。Canva でまとめて描いて切り出してよい。1 個 256px 四方くらい・透過か白地
- [ ] 画面：場面の絵の上にお客さん（今の絵）を重ね、吹き出し。その下にタブレット風のレジ（商品ボタンに絵）。現金のときは引き出しの絵からお札・小銭を選ぶ。会計後にレシートが出る動き
- [ ] npm test・`npx next build --webpack` を通し、390/1280 で店 3 つ・現金・カードの場面を撮って見る（.superpowers/shots/t1/）
- [ ] コミット「レジ練習ゲームの見た目を新しくする」→ `git push origin feat/register-game-v2`

### Task 2: ゲームらしさ
**Files:** `components/RegisterPractice.js`・`lib/registerPractice.js`・`tests/registerPractice.test.mjs`
- [ ] lib に `starsFor({ correct: boolean, seconds: number, mistakes: number }) -> 1|2|3` と `rankFor(totalStars: number) -> '見習い'|'一人前'|'ベテラン'` を足し、境目をテストで固定（目安：まちがいなく 20 秒以内＝3、まちがい 1 回か 40 秒以内＝2、それ以外＝1。合計 13 以上ベテラン・8 以上一人前）
- [ ] 進み具合の表示・1 人ごとの星・結果画面のランク
- [ ] 効果音（Web Audio で作る短い音：商品を押す・会計完了・まちがい）。最初は消音、ボタンで切りかえ
- [ ] 自己ベスト（店ごと・モードごと）を localStorage に。使えないときは何もしない
- [ ] テスト・ビルド・撮影 → コミット「レジ練習ゲームに星・ランク・効果音・自己ベストを足す」→ push

### Task 3: 税率と割引
**Files:** Create `lib/registerTax.js`・`tests/registerTax.test.mjs`。Modify lib・component
- [ ] `taxBreakdown(lines: {price:number, qty:number, rate:8|10}[], discount?: {type:'percent', value:number}|{type:'yen', value:number, lineIndex:number}) -> { total, byRate: { 8:{ subtotal, tax }, 10:{ subtotal, tax } }, discountYen }`。値段は税込み。割引は税込み額から引き、率ごとの内税は floor(subtotal*rate/(100+rate))。percent は合計から（率ごとに按分し 1 円未満切り捨て）、yen は指定の 1 品から（その品の額を超えない）
- [ ] テスト：8% と 10% が混ざる例・10%オフ・50 円引き・割引が品より大きい・合計 0 円にならない
- [ ] 注文づくり：モード「税率と割引」で、店内／持ち帰りの言葉（キッチンカーは持ち帰りだけ・雑貨はいつも 10%）と、ときどきクーポン（3 人に 1 人くらい）
- [ ] 画面：最初にモード選択。店内／持ち帰りのボタン・割引ボタン。レシートに率ごとの合計と内消費税。まちがいの短い説明
- [ ] テスト・ビルド・撮影 → コミット「レジ練習ゲームに税率と割引のモードを足す」→ push
