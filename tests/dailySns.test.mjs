// 毎日の SNS 投稿づくり（scripts/daily-sns.mjs）のテスト：タイトルの収め方・claude -p に渡す環境変数・投稿文の形
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fitTitle, claudeEnv, buildXText, buildCaption, buildReelCaption, templateTalk, normalizeTalk, readTalkFromFiles, buildPrompt, xLength, personFor, PERSON_RULES, PERSON_BY_SLUG, PERSON_VARIANTS, personNames } from '../scripts/daily-sns.mjs';

// ---- SNS の画像の人物（2026-11-28 にマスコットから差し替え） ----
const p = (slug, category, tags = [], title = '') => personFor({ slug, data: { category, tags, title } });

test('記事の業種に合う人物を選ぶ', () => {
  assert.equal(p('kitchen-car-cashless', 'kitchen-car', ['キッチンカー']).genre, 'kitchen-car');
  assert.equal(p('salon-pos', 'salon', ['美容院']).genre, 'salon');
  assert.equal(p('apparel-fitting-room', 'apparel', ['アパレル']).genre, 'apparel');
  assert.equal(p('small-hotel-pos', 'industries', ['ホテル']).genre, 'hotel');
  // 居酒屋はダイニング（ワインの店員）ではなく、居酒屋の店員（2026-12-02）
  assert.equal(p('izakaya-pos', 'industries', ['飲食店'], '居酒屋のPOSレジ').genre, 'izakaya');
  assert.equal(p('restaurant-pos', 'industries', ['レストラン']).genre, 'dining');
});

test('業種が決まらない記事はカフェの人。「バー」を含むだけの言葉では居酒屋・バーの人にしない', () => {
  assert.equal(p('pos-benefits-overview', 'industries', ['POSレジ']).genre, 'cafe');
  assert.equal(p('barcode-reader', 'devices', ['バーコードリーダー'], 'バーコードリーダーの選び方').genre, 'register');
  assert.equal(p('pos-printer-driver', 'devices', ['周辺機器'], 'プリンターのドライバーとサーバー').genre, 'register');
  assert.equal(p('cafe-bar-for-adults', 'cafe', ['カフェ', 'バー']).genre, 'cafe');
  assert.equal(p('bar-pos', 'industries', ['バー']).genre, 'dining');
});

test('POS・周辺機器の記事はレジ担当、トラブルの記事はレジ担当の困った顔', () => {
  assert.deepEqual([p('airregi-daily-workflow', 'devices', ['Airレジ']).genre, p('airregi-daily-workflow', 'devices', ['Airレジ']).mood], ['register', 'smile']);
  const t = p('cash-drawer-not-opening', 'devices', ['キャッシュドロア', 'トラブル対応']);
  assert.deepEqual([t.genre, t.mood], ['register', 'think']);
  assert.match(t.file, /register-think\.webp$/);
});

test('レジ締め・Excel・補助金・売上の記事（management）は店主の事務の人', () => {
  assert.equal(p('register-closing-checklist', 'management', ['レジ締め']).genre, 'office');
  assert.equal(p('excel-sales-report', 'management', ['Excel', '売上']).genre, 'office');
});

test('業種のカテゴリが付いた周辺機器の記事は、その業種の人のまま', () => {
  assert.equal(p('oracle-simphony-pos', 'devices', ['ホテル']).genre, 'hotel');
});

test('ジム・ペットショップ・直売所・ゴルフ練習場・リサイクルショップ・歯科医院は、その業種の人', () => {
  assert.equal(p('gym-pos', 'industries', ['ジム']).genre, 'gym');
  assert.equal(p('pet-shop-pos', 'industries', ['ペットショップ', 'ペットホテル']).genre, 'pet');
  assert.equal(p('farm-stand-pos', 'industries', ['農産物直売所']).genre, 'farm');
  assert.equal(p('golf-range-pos', 'industries', ['ゴルフ練習場']).genre, 'golf');
  assert.equal(p('recycle-shop-pos', 'industries', ['リサイクルショップ']).genre, 'recycle');
  assert.equal(p('simple-shop-repair-buyback', 'industries', ['修理', '買取']).genre, 'recycle');
  assert.equal(p('dental-clinic-pos', 'industries', ['歯科医院']).genre, 'dental');
});

test('トラブル・防犯の記事は考える顔、ほかは笑顔', () => {
  assert.equal(p('cash-drawer-not-opening', 'devices', ['トラブル対応']).mood, 'think');
  assert.equal(p('store-crime-prevention', 'management', ['防犯']).mood, 'think');
  assert.equal(p('cafe-cashless', 'cafe', ['カフェ']).mood, 'smile');
});

test('対応表のどの業種・表情にも、人物画のファイルがある', () => {
  for (const genre of new Set(['cafe', ...PERSON_RULES.map(([g]) => g), ...Object.values(PERSON_BY_SLUG)]))
    for (const mood of ['smile', 'think'])
      assert.ok(fs.existsSync(path.join('public', 'images', 'sns-people', `${genre}-${mood}.webp`)), `${genre}-${mood}`);
});

test('入れ替えの候補の人物画は、ファイルが全部ある', () => {
  for (const [genre, moods] of Object.entries(PERSON_VARIANTS))
    for (const [mood, names] of Object.entries(moods))
      for (const name of names)
        assert.ok(fs.existsSync(path.join('public', 'images', 'sns-people', `${name}-${mood}.webp`)), `${genre}: ${name}-${mood}`);
});

test('同じ記事なら、毎回同じ人になる', () => {
  for (const slug of ['cafe-cashless', 'bakery-pos', 'salon-nail-pos', 'register-closing'])
    for (const cat of ['cafe', 'bakery', 'salon', 'devices']) {
      const a = p(slug, cat), b = p(slug, cat);
      assert.equal(a.file, b.file);
      assert.equal(a.name, b.name);
    }
});

test('業種の中で、記事ごとに人が入れ替わる（候補の全員が出る）', () => {
  const cases = [['cafe', 'cafe', 'smile'], ['cafe', 'cafe', 'think', ['トラブル対応']], ['bakery', 'bakery', 'smile'], ['salon', 'salon', 'smile'], ['register', 'devices', 'smile']];
  for (const [genre, cat, mood, tags = []] of cases) {
    const seen = new Set();
    for (let i = 0; i < 200; i++) {
      const r = p(`${cat}-article-${i}`, cat, tags);
      assert.equal(r.genre, genre);
      assert.equal(r.mood, mood);
      seen.add(r.name);
    }
    assert.deepEqual([...seen].sort(), [...personNames(genre, mood)].sort(), `${genre}-${mood}`);
  }
});

test('人物の候補は、業種ごとに 2 人以上（笑顔）。古い初期の絵は入れない', () => {
  for (const genre of ['cafe', 'bakery', 'florist', 'salon', 'izakaya', 'relax', 'kitchen-car', 'farm', 'sweets', 'register'])
    assert.ok(personNames(genre, 'smile').length >= 2, genre);
  for (const moods of Object.values(PERSON_VARIANTS))
    for (const names of Object.values(moods)) assert.ok(!names.includes('cafe-old'), '古い版の cafe-old は使わない');
  // 候補が 1 人の業種は、今までどおり <業種>-<表情>.webp
  assert.deepEqual(personNames('hotel', 'smile'), ['hotel']);
});

test('「役立つ」カルーセルの短い見出しは、X に多めに入れられる（280 以内）', () => {
  const t = { hook: 'キャッシュドロアが開かない、まず鍵の位置から', hook_deco: '', caption_points: ['鍵の位置', 'レシート用紙', 'ケーブル', 'POSアプリの設定', 'それでもだめなら再起動', '開かない間の会計'], hashtags: ['#キャッシュドロア', '#POSレジ'] };
  const text = buildXText({ slug: 'cash-drawer-not-opening', data: {} }, t, true, 6);
  assert.ok(xLength(text) <= 280);
  assert.match(text, /^・ケーブル$/m);
});

const joined = (lines) => lines.join('');

test('長い副題も、2 行の X 画像にタイトルが全部入る（2026-11-15 に「見やすくする」が切れた例）', () => {
  const title = 'スマレジの商品登録｜品番とグループコードで商品を分けて、売上を見やすくする';
  const { lines, cut } = fitTitle(title, 800, 40, 30, 2);
  assert.equal(cut, false);
  assert.ok(lines.length <= 2);
  assert.equal(joined(lines), title.replace('｜', ''));
});

test('短いタイトルは大きい文字のまま', () => {
  const { lines, size } = fitTitle('キッチンカーの出店あるある6選｜行列の日に限って起きることと対策', 800, 40, 30, 2);
  assert.equal(lines.length, 2);
  assert.ok(size >= 30);
});

test('どうしても入らないときは、黙って切らずに「…」を付ける', () => {
  const { lines, cut } = fitTitle(`長い題｜${'あいうえおかきくけこ'.repeat(12)}`, 800, 40, 30, 2);
  assert.equal(cut, true);
  assert.equal(lines.length, 2);
  assert.ok(lines[1].endsWith('…'));
});

test('claude -p には有料の API キーを渡さない', () => {
  const env = claudeEnv({ PATH: 'x', ANTHROPIC_API_KEY: 'dummy', ANTHROPIC_AUTH_TOKEN: 'dummy', FFMPEG_PATH: 'y' });
  assert.equal(env.ANTHROPIC_API_KEY, undefined);
  assert.equal(env.ANTHROPIC_AUTH_TOKEN, undefined);
  assert.equal(env.PATH, 'x');
  assert.equal(env.FFMPEG_PATH, 'y');
});

// ---- 投稿文の形（2026-11-28 にマスコットの会話をやめ、ふつうの文にした） ----
const post = {
  slug: 'amazon-cheap-pos-register',
  data: { title: 'Amazonの4万円台のPOSレジは買っていい？｜買う前に確かめる5つのこと' },
  content: '## 買う前に確かめる5つのこと\n本文\n## 使えるPOSアプリ\n本文\n## よくある質問\n本文\n',
};
const talk = {
  hook: '4万円台のPOSレジ、買う前に確かめたい5つ',
  hook_deco: '🧾',
  caption_points: ['使いたいPOSアプリに対応しているか', 'レシートプリンターの紙の幅', 'ドロアが一緒に開くか', '保証と問い合わせ先'],
  hashtags: ['#POSレジ', '#開業準備'],
};

test('X の文はセリフの形にせず、1 行目に困りごと・得すること、本文に要点を 2 個入れる', () => {
  const text = buildXText(post, talk, true);
  const lines = text.split('\n');
  assert.equal(lines[0], '4万円台のPOSレジ、買う前に確かめたい5つ🧾');
  assert.doesNotMatch(text, /レジまる|ポスタ|「/);
  assert.match(text, /^・使いたいPOSアプリに対応しているか$/m);
  assert.match(text, /^・レシートプリンターの紙の幅$/m);
  assert.doesNotMatch(text, /ドロアが一緒に開くか/);
  assert.match(text, /https:\/\/\S+\/posts\/amazon-cheap-pos-register/);
  assert.equal(lines.at(-1), '#POSレジ #開業準備 #PR');
});

test('X の文は 280 を超えないように要点を減らす', () => {
  const long = { ...talk, caption_points: ['あ'.repeat(55), 'い'.repeat(55)], hook: 'う'.repeat(35) };
  const text = buildXText(post, long, true);
  assert.ok(xLength(text) <= 280);
  assert.match(text, /^・あ+$/m);
  assert.doesNotMatch(text, /^・い+$/m);
});

test('広告のない記事には #PR を付けない', () => {
  assert.doesNotMatch(buildXText(post, talk, false), /#PR/);
  assert.doesNotMatch(buildCaption(post, talk, false), /#PR/);
});

test('Instagram の投稿文は 1 行目が困りごとの文で、要点と記事のタイトルが入る', () => {
  const cap = buildCaption(post, talk, true);
  assert.equal(cap.split('\n')[0], '4万円台のPOSレジ、買う前に確かめたい5つ🧾');
  assert.doesNotMatch(cap, /レジまる|ポスタ/);
  assert.equal([...cap.matchAll(/^・/gm)].length, 4);
  assert.match(cap, /記事「Amazonの4万円台のPOSレジは買っていい？」/);
  assert.match(cap, /#PR/);
  const reel = buildReelCaption(post, talk, true);
  assert.doesNotMatch(reel, /レジまる|ポスタ/);
  assert.equal([...reel.matchAll(/^・/gm)].length, 2);
});

test('Claude Code が使えないときのひな形も、セリフの形にしない', () => {
  const t = templateTalk(post);
  assert.equal(t.hook, 'Amazonの4万円台のPOSレジは買っていい？');
  assert.deepEqual(t.caption_points, ['買う前に確かめる5つのこと', '使えるPOSアプリ']);
  assert.doesNotMatch(buildXText(post, t, true), /レジまる|ポスタ|記事にまとめました/);
});

test('claude -p の返事を確かめる：絵文字・セリフの形・#PR を受け付けない', () => {
  const ok = normalizeTalk({ hook: ' 開店前に試したい3つ ', hook_deco: '🧾🧾', points: ['a', 'b', 'c'], hashtags: ['POSレジ', '#PR'] });
  assert.equal(ok.hook, '開店前に試したい3つ');
  assert.equal(ok.hook_deco, '');
  assert.deepEqual(ok.caption_points, ['a', 'b', 'c']);
  assert.deepEqual(ok.hashtags, ['#POSレジ']);
  assert.throws(() => normalizeTalk({ hook: 'レジまる「こんにちは」', points: ['a'], hashtags: [] }));
  assert.throws(() => normalizeTalk({ hook: '開店前に🧾', points: ['a'], hashtags: [] }));
  assert.throws(() => normalizeTalk({ hook: '開店前に', points: [], hashtags: [] }));
});

test('claude -p への指示文は、会話ではなくふつうの文を頼む', () => {
  const prompt = buildPrompt(post);
  assert.match(prompt, /"hook"/);
  assert.doesNotMatch(prompt, /"rejimaru"|"posuta"/);
  assert.match(prompt, /記事の本文/);
});

test('リールの作り直しは、前の会話の形のファイルも新しい形のファイルも読める', () => {
  const cap = '▼要点\n・a\n・b\n';
  assert.equal(readTalkFromFiles('レジまる「レジ締めで焦りますよね。」💦\nポスタ「…」\nhttps://x', cap).hook, 'レジ締めで焦りますよね。');
  const now = readTalkFromFiles('開店前に試したい3つ🧾\n\n・a\nhttps://x', cap);
  assert.equal(now.hook, '開店前に試したい3つ');
  assert.deepEqual(now.caption_points, ['a', 'b']);
});
