# 引き継ぎ：レジ練習ゲームの絵を Canva で作る（2026-11-30）

まことさん（運営者）の指示で、レジ練習ゲーム（ブログの /register-practice）の絵づくりを、別のセッションに引き継ぐ。
回答は日本語、運営者は「まことさん」と呼ぶ。場所は C:\ から始まる全体のパスで伝える。サイトは Chrome で開く。

## 今の状態
- 作業場所：C:\dev\blog-register-practice（ブログ markdown-blog の worktree、ブランチ register-practice、コミット 8b71512）。**未プッシュ・未公開**。ブログは別のセッションと同時に動くので、元の C:\Users\makoto0492\OneDrive\ドキュメント\markdown-blog では作業しない。コミットの前に `git rev-parse --abbrev-ref HEAD` が register-practice か確かめる
- 設計メモ：docs/superpowers/specs/2026-11-30-register-practice-design.md（必ず読む）
- ゲームの中身：lib/registerPractice.js（`CUSTOMERS` にお客さん役の絵の名前）・components/RegisterPractice.js（絵は `/images/sns-people/${customer}-${face}.webp`、face は smile か think）
- 今のお客さん役は、ブログの SNS 用の人物画 public/images/sns-people の gym・golf・farm・park・pet。**どれもお店の人の絵なので、エプロン姿などでお客さんに見えない**。これを直すのが今回の仕事

## 作るもの
1. **お客さん役の人物 6 人**（若い人〜30 代くらい。男女・服・持ち物を変える。**年配に見える人は使わない**＝ブログの決まり）
   - お客さんらしさ：私服、買い物かご・エコバッグ・財布・スマホ（カード・QR で払う人）・ベビーカーなし（手や物が多いと崩れやすい）。レジの前に立って、正面〜少し斜めを向く上半身
   - 1 人につき表情 2 つ：**にっこり（smile）**と**考える（think）**。怒った顔・困りすぎた顔・怖い顔はなし
   - 目は**白目と黒目のある目**（点だけの目にしない。2026-11-30 まことさんの決定）
   - 表情の決まり（まことさんの指示を元に）
     - にっこり：ふんわりしたアーチ眉を少し上げる、目尻を下げて目を細めた笑顔（弧の閉じ目でもよい）、口角を上げて少し口を開ける、頬のピンクを少しだけ
     - 考える：眉頭を少し寄せ、視線を少し上に向け、口を小さく結ぶ。困った顔・怖い顔にしない。頬の赤みは控えめ
2. （あれば）ページの上に置く横長の絵 1 枚：お店のカウンターでお会計をしている場面（お店の人は線画の人物、レジはタブレット型で**実在の会社・機種に似せない**、画面の文字は描かない）。ブログの挿絵の決まり（CLAUDE.md の「挿絵」）を守る：植物を台に置かない・キャッシュドロアの上にレシートプリンターを置かない・虫めがねなし

## 描いてはいけないもの
- **本物のお札・硬貨に似せた絵**（お金のボタンは文字のままにする）
- 実在のレジ・決済端末・会社のロゴや画面
- 文字（絵の中に文字を入れない）

## 絵柄
- 今のお客さん役（sns-people）や「mise & ひとふでノート」の POP 用の人物と同じ絵柄：細い手描きの茶色の線、淡い水彩・色鉛筆の塗り、白い背景
- 見本（Canva の media ID。imageReferences に入れる）：構図ちがいの人物の元の絵 MAHcWmy5qmY（セラピスト・タオル）、MAHcWthNIL0（クレープを焼く人）。どちらも「同じ絵柄で、別の人・別の場面」と頼み、人物や持ち物はまねさせない
- 表情ちがいは、**元にする 1 枚（にっこり）を見本にして、顔だけ変える**。頼む文に「構図・人の大きさ・画面の切れ方・顔立ち・年齢・髪型・服・ポーズ・持ち物・線と紙の質感・色はすべて参考の絵と同じ。変えるのは眉・目・口・頬だけ」と入れ、**aspectRatio は指定しない**（指定すると構図が描き直されて、顔立ちも変わった。2026-11-30）
- 描けたら、必ず大きくして確かめる：指の数（5 本を超えない・形が崩れていない）、体の向き、持ち物が浮いていないか、目が白目と黒目になっているか

## Canva の使い方とつまずき
- generate-image → get-generate-image-job（PENDING のあいだは少し待って、もう一度）
- **quota_cooldown（待ち時間）がすぐ来る**。1 枚描くと 10〜30 分待つことが多く、2026-11-30 の夜は 1 日の枠を使い切ったようで 30 分待っても描けなかった。待つときは、バックグラウンドで `Start-Sleep` を走らせて終わりの通知を待つ（同じ呼び出しを何度も試さない）
- 大きな画像がほしいとき：作業用デザイン DAHb6PjhcPM（POP の人物の書き出し用。今は 83 ページ）に add_page → insert_fill → commit → export-design（png）→ ダウンロード。get-generate-image-job の画像は 161×200 くらいの小さな見本なので、顔の確かめには書き出しを使う
- 作った絵の media ID は、作るたびに記録する（例：C:\dev\_pop-people\practice-customers-1130.tsv。列は 名前・にっこり・考える・メモ）

## ブログに入れる
- 切り抜き：外側の白だけを透明にする（囲まれた白まで消すと、白いシャツに穴があく）。前に使ったスクリプト C:\dev\_pop-people\scripts\snspeople-cut.cjs・snspeople3-cut36.cjs を参考にする
- 置き場所：public/images/practice/<名前>-smile.webp・<名前>-think.webp（幅 480px くらい、1 枚 60KB くらいまで）
- lib/registerPractice.js の `CUSTOMERS` を新しい名前に替え、components/RegisterPractice.js の絵のパスを `/images/practice/` に替える。tests/registerPractice.test.mjs に「CUSTOMERS の名前ごとに、smile と think の両方のファイルがある」テストを足す
- `npm test` と `npm run build` を通す。スマホの幅（390px）で遊んで確かめる（前のセッションの確かめのスクリプト：C:\Users\makoto0492\AppData\Local\Temp\claude\8723fb49cfc15f90\1f5cf550-1f1a-4865-b11b-face284fdabe\scratchpad\rp-e2e.cjs。開発サーバーは `npx next dev -p 3463`）
- 入れる前に、6 人 × 2 表情の一覧をまことさんに見せて OK をもらう。プッシュ（＝公開）は「公開OK」のあと

## 決まっていないこと（まことさんに聞く）
- ページの上の横長の絵を作るか
- 公開するとき、どの記事・ページからリンクするか（候補：開業準備チェックリストの「レジと決済」の段階）

## 進み具合（2026-11-30 夜・2 つ目のセッション）
- 6 人の案：eco（20代女性・ニット・エコバッグ・財布）、phone（30代男性・紺のパーカー・スマホ）、basket（20代男性・デニムシャツ・買い物かご）、card（30代女性・ボブ・カーディガン・カード）、student（大学生の女性・ポニーテール・リュック）、glasses（30代男性・眼鏡・ジャケット・紙袋）
- できたもの：eco のにっこり（MAHcY7HseFk）だけ。作業用デザイン DAHb6PjhcPM の 84 ページに置いて書き出し済み（C:\dev\_pop-people\export-practice-1130\eco-smile.png）。顔・指・白目と黒目は OK。右下にレジ、下に台が描き込まれたので、切り抜きで右端と下を切った（右ひじがまっすぐ切れる。描き直すかはまことさんに確かめる）
- 記録：C:\dev\_pop-people\practice-customers-1130.tsv
- 切り抜き：C:\dev\_pop-people\scripts\practice-cut.cjs（export-practice-1130 の <名前>-<smile|think>.png を全部切り抜いて cut-practice-1130 に webp と点検用の check.jpg を出す。レジなどがはみ出した絵は CROP に割合を書く）
- 頼む文には「背景は真っ白で何も描かない（レジ・台・机・お店の物は描かない）」を入れる（eco はこれがなくてレジが入った）
- 1 枚描いたあと、15 分＋20 分待っても quota_cooldown のまま。次は日をあけてから phone のにっこりを作る
- 21:30 ごろ Canva の待ち時間が終わり、12 枚（6 人 × にっこり・考える）を作った。media ID は practice-customers-1130.tsv。eco はレジと台を消した MAHcZPwyPZg に替えた
- 12 枚を DAHb6PjhcPM の 85 ページ（6 列 2 段・1 マス 1000×1240）に並べて書き出し、export-practice-1130 に分けた。切り抜きは cut-practice-1130（1 枚 31〜37KB）
- 切り抜きで下の端から白を消すと、下の端に触れた白いシャツ（basket・glasses）に穴があいた。practice-cut.cjs は上と左右からだけ消すように直した
- 一覧：C:\dev\_pop-people\practice-list-1130.html。まことさんの OK を待っている（OK のあと public/images/practice/ に入れてコードを替える）
- 考える顔が「みんな同じ」とまことさんに言われ、人ごとに描き直した：eco 財布を見下ろす・phone スマホを見て「あれ？」・basket 口が「お」・card 苦笑い・student 横目で頬をふくらませる・glasses 目を細めてまじめに。頼む文に「顔だけ変える」と、その人の場面に合った表情を書く。前の版は export/cut-practice-1130\old
- card の考える顔は紙がクリーム色だったので、practice-cut.cjs は上の端の色を紙の色として測って消すようにした（線＝暗い所だけを壁にする）

## まとめ（2026-12-01・公開まで）
- 終わったこと
  - お客さん役 6 人 × 2 表情の 12 枚を public/images/practice/ に入れ、まことさんの OK をもらった（7fe8c36）
  - 1 回ごとに 6 人から 5 人をまぜて選ぶ（pickCustomers）
  - 持ち物に合わせて払い方を決める：phone は「スマホで払います」、card は「カードで払います」、ほかの 4 人は現金（CUSTOMER_PAY・cashlessWord。f9bc560）
  - 「公開OK」をもらい、最新の main を取り込んで register-practice を main にプッシュ（b220db3）。本番 https://www.mise-register.com/register-practice で 12 枚が読めて、390px で最後まで遊べるのを確認。テスト 61 個・ビルドとも OK
- 決まったこと
  - 絵の決まり：私服・年配に見えない・白目と黒目のある目・考える顔は人ごとに違う表情（同じ表情にしない）
  - 頼む文に「背景は真っ白で何も描かない（レジ・台・机は描かない）」を入れる
- 次にやること（まことさんに聞く）
  - どの記事・ページからリンクするか（候補：開業準備チェックリストの「レジと決済」の段階）。今はどこからもリンクしていない（サイトマップには入っている）
  - ページの上の横長の絵を作るか
- 未公開・未コミットのもの
  - このまとめの追記だけ、register-practice にコミットして未プッシュ（docs だけなので、次に main へ出すときに一緒でよい）
  - リポジトリの外：C:\dev\_pop-people の practice-customers-1130.tsv（media ID）・export-practice-1130・cut-practice-1130（old に前の版）・scripts\practice-cut.cjs・practice-list-1130.html（一覧）。Canva の作業用デザイン DAHb6PjhcPM の 84・85 ページ
