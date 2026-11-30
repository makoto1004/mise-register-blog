# レジ練習ゲーム 実装計画

> 進め方：この計画を、Claude が 1 つずつ実装する（Native）。

**目的：** 開業前のお店の人が、基本の会計（商品→合計→支払い→預かり→お釣りを手で渡す）を練習できるページを、ブログの /register-practice に作る。

**作り：** 計算と注文づくりは画面と分けた純粋な関数（lib/registerPractice.js）。画面はブラウザだけで動く部品（components/RegisterPractice.js）。保存しない。

**使うもの：** Next.js（Static Export）・React・JavaScript・node:test

**設計メモ：** docs/superpowers/specs/2026-11-30-register-practice-design.md

## 全体の決まり
- 画面はオリジナル。実在のレジの名前・見た目にしない。「サンプル用の架空の画面です」と書く
- 人物画は public/images/sns-people/ の、表情が 2 つ（smile・think）そろった若い人だけ。お客さん役は、店員に見えにくい人（gym・golf・farm・park・pet）を使う（Claude の判断）
- 怒った顔・怖い顔は出さない。責めない言い方
- 値段は税込の総額だけ。AI は使わない。保存しない
- 幅 390px で横にはみ出さない。ボタンは押しやすく、キーボードでも使える

## 気をつける入力（テストで確かめる）
- お客さんが合計ちょうどを出したとき：お釣り 0 円。引き出しを開かずに渡せる
- 預かりが合計より少ないとき：先へ進めない（「預かりが足りません」）
- お釣りを多く・少なく渡したとき：違いの金額を出して、やり直せる
- 1,020 円のような、お釣りを減らす出し方（端数を出す）
- 同じ種から同じ注文が出る（テストで決まった注文を使うため）

---

### Task 1：計算と注文づくり（lib/registerPractice.js）
- 作る：`SHOPS`（cafe・kitchencar・zakka。各 6 品 {id,name,price}）、`DENOMS`（10000…1）、`CUSTOMERS`（絵の名前）
- 作る：`makeRng(seed)`、`makeOrder(shopId, rng)` → {items:[{id,qty}], total, pay:{method:'cash'|'cashless', tendered?}}
- 作る：`orderTotal(shopId, items)`、`changeFor(total, tendered)`、`drawerSum(counts)`、`checkItems(order, rung)`、`checkChange(change, counts)` → {ok, diff}
- テスト：tests/registerPractice.test.mjs（上の「気をつける入力」をすべて）

### Task 2：画面（components/RegisterPractice.js・app/register-practice/page.js・CSS）
- お店を選ぶ → お客さん 5 人 → 結果。流れは設計メモのとおり
- テスト：ページのファイルに「サンプル用の架空の画面」があること、ビルドが通ること。スマホ幅の画面で確かめる

### Task 3：計測と仕上げ
- `sendGAEvent('event','practice_start'|'practice_finish', {shop, correct, seconds})`
- サイトマップに出ることを確かめる。ビルドを通す
