// レジ練習ゲームの計算と注文づくり（2026-11-30 設計メモ docs/superpowers/specs/2026-11-30-register-practice-design.md）。
// 画面（components/RegisterPractice.js）と分けておき、あとでレジアプリの練習モードにも取り出せるようにする。
// 値段は架空の税込の総額。AI は使わない。

export const SHOPS = {
  cafe: {
    label: 'カフェ',
    items: [
      { id: 'blend', name: 'ブレンド', price: 450 },
      { id: 'latte', name: 'カフェラテ', price: 520 },
      { id: 'tea', name: '紅茶', price: 480 },
      { id: 'croissant', name: 'クロワッサン', price: 280 },
      { id: 'scone', name: 'スコーン', price: 320 },
      { id: 'cheesecake', name: 'チーズケーキ', price: 560 },
    ],
  },
  kitchencar: {
    label: 'キッチンカー',
    items: [
      { id: 'karaagedon', name: 'からあげ丼', price: 750 },
      { id: 'tacorice', name: 'タコライス', price: 800 },
      { id: 'potato', name: 'ポテト', price: 350 },
      { id: 'karaage', name: 'からあげ 5 こ', price: 500 },
      { id: 'lemonade', name: 'レモネード', price: 400 },
      { id: 'coffee', name: 'ホットコーヒー', price: 300 },
    ],
  },
  zakka: {
    label: '雑貨店',
    items: [
      { id: 'mug', name: 'マグカップ', price: 1650 },
      { id: 'handkerchief', name: 'ハンカチ', price: 880 },
      { id: 'candle', name: 'キャンドル', price: 1320 },
      { id: 'postcard', name: 'ポストカード', price: 220 },
      { id: 'tote', name: 'トートバッグ', price: 2480 },
      { id: 'soap', name: '石けん', price: 660 },
    ],
  },
};

// 商品ボタンの絵（public/images/practice/item-<店>-<番号>.webp）。番号は SHOPS の items の並び順で 1 から（2026-12-24）
export function itemImagePath(shopId, id) {
  const i = SHOPS[shopId].items.findIndex((x) => x.id === id);
  if (i < 0) throw new Error(`unknown item: ${id}`);
  return `/images/practice/item-${shopId}-${i + 1}.webp`;
}

// お札と小銭（大きい順）
export const DENOMS = [10000, 5000, 1000, 500, 100, 50, 10, 5, 1];

// お客さん役の絵（public/images/practice/<名前>-smile.webp・-think.webp）。
// 私服で買い物に来た 6 人を Canva で描いた（2026-11-30 まことさん OK。年配に見える人は使わない）
export const CUSTOMERS = ['eco', 'phone', 'basket', 'card', 'student', 'glasses'];

// 持ち物に合わせた払い方（2026-12-01 まことさんの指示）。スマホの phone とカードの card はカード・QR、ほかは現金。
// 6 人中 2 人がカード・QR なので、1 回 5 人のうち平均 1〜2 人（設計メモの「現金 7 割・カード 3 割くらい」に近い）
export const CUSTOMER_PAY = { eco: 'cash', phone: 'cashless', basket: 'cash', card: 'cashless', student: 'cash', glasses: 'cash' };

// カード・QR で払うお客さんの言い方。スマホを持った phone は「スマホで払います」（QR コード払いのつもり）
export function cashlessWord(customer) {
  return customer === 'phone' ? 'スマホ' : 'カード';
}

// 1 回のお客さん役を選ぶ（6 人をまぜて先頭から count 人。同じ人は 2 回出さない）
export function pickCustomers(rng, count) {
  const list = [...CUSTOMERS];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, Math.min(count, list.length));
}

// 決まった種から同じ順の数を出す（テストと「同じ注文でもう 1 回」のため）
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function priceOf(shopId, id) {
  const it = SHOPS[shopId].items.find((x) => x.id === id);
  if (!it) throw new Error(`unknown item: ${id}`);
  return it.price;
}

export function orderTotal(shopId, items) {
  return items.reduce((sum, it) => sum + priceOf(shopId, it.id) * it.qty, 0);
}

// 現金で払う金額。ちょうど・お札で・端数を足して（お釣りの小銭を減らす出し方）の 3 通り
function tenderFor(total, rng) {
  const r = rng();
  if (r < 0.2) return total; // ちょうど
  const bill = Math.ceil(total / 1000) * 1000;
  const fraction = total % 100;
  if (r < 0.45 && fraction > 0) return bill + fraction; // 例：520 円に 1,020 円 → お釣り 500 円
  if (r < 0.6) return total < 5000 ? 5000 : 10000; // 大きいお札
  return bill === total ? bill + 1000 : bill;
}

// payMethod（'cash' か 'cashless'）を渡すと、その払い方にする。渡さないときは現金 7 割・カード 3 割
export function makeOrder(shopId, rng, payMethod) {
  const list = SHOPS[shopId].items;
  const kinds = 1 + Math.floor(rng() * 3);
  const pool = [...list];
  const items = [];
  for (let i = 0; i < kinds; i++) {
    const [it] = pool.splice(Math.floor(rng() * pool.length), 1);
    items.push({ id: it.id, qty: rng() < 0.2 ? 2 : 1 });
  }
  const total = orderTotal(shopId, items);
  const r = rng(); // 払い方を渡されても同じ数だけ rng を進める（同じ種から同じ品が出るように）
  const cash = payMethod ? payMethod === 'cash' : r < 0.7;
  if (cash) return { items, total, pay: { method: 'cash', tendered: tenderFor(total, rng) } };
  return { items, total, pay: { method: 'cashless' } };
}

// お釣り。預かりが足りないときは null
export function changeFor(total, tendered) {
  return tendered >= total ? tendered - total : null;
}

// 引き出しから選んだお金の合計。counts は {金額: 枚数}
export function drawerSum(counts) {
  return Object.entries(counts).reduce((sum, [d, n]) => sum + Number(d) * n, 0);
}

// 打った商品が注文と合っているか。rung は {商品の id: 数}
export function checkItems(order, rung) {
  const want = Object.fromEntries(order.items.map((it) => [it.id, it.qty]));
  const missing = [];
  const extra = [];
  for (const [id, qty] of Object.entries(want)) {
    const got = rung[id] ?? 0;
    if (got < qty) missing.push({ id, qty: qty - got });
  }
  for (const [id, got] of Object.entries(rung)) {
    const qty = want[id] ?? 0;
    if (got > qty) extra.push({ id, qty: got - qty });
  }
  return { ok: missing.length === 0 && extra.length === 0, missing, extra };
}

// 渡したお釣りが合っているか。diff はプラスが多すぎ、マイナスが足りない
export function checkChange(change, counts) {
  const diff = drawerSum(counts) - change;
  return { ok: diff === 0, diff };
}

// ---- ゲームらしさ（2026-12-24 v2）：星・ランク・自己ベスト ----

// 1 人ぶんの星。まちがいなく 20 秒以内＝3、まちがい 1 回か 40 秒以内＝2、それ以外＝1（会計できなかったときも 1）
export function starsFor({ correct, seconds, mistakes }) {
  if (!correct) return 1;
  if (mistakes === 0 && seconds <= 20) return 3;
  if (mistakes <= 1 || seconds <= 40) return 2;
  return 1;
}

// 星の合計（5 人で最大 15）からのランク。13 以上ベテラン・8 以上一人前
export function rankFor(totalStars) {
  if (totalStars >= 13) return 'ベテラン';
  if (totalStars >= 8) return '一人前';
  return '見習い';
}

// 自己ベストの保存先の名前（店ごと・モードごと。モードは今は 'basic' だけ）
export function bestKey(shopId, mode = 'basic') {
  return `register-practice-best:${shopId}:${mode}`;
}

// 自己ベストを更新するか。星の合計が多いほうが上、同じなら秒数が短いほうが上。prev が無い・壊れているときは更新する
export function isValidBest(b) {
  return !!b && Number.isFinite(b.stars) && Number.isFinite(b.seconds);
}

// 経過秒数。タブが隠れていた時間（hiddenMs）は引く。ミリ秒を渡す
export function activeSeconds(startMs, endMs, hiddenMs = 0) {
  return Math.max(0, Math.round((endMs - startMs - hiddenMs) / 1000));
}

export function isNewBest(prev, next) {
  if (!isValidBest(next)) return false; // 壊れた記録は新記録にしない
  if (!isValidBest(prev)) return true; // 前の記録が無い・壊れているときは、今回を記録する
  if (next.stars !== prev.stars) return next.stars > prev.stars;
  return next.seconds < prev.seconds;
}
