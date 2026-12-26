// レジ練習ゲームの税と割引の計算（2026-12-24 v2 Task 3）。
// 画面や店の品ぞろえに頼らない純粋な関数だけにしてある（あとで別のアプリに取り出して使えるように）。
// 金額はすべて整数の円。値段は税込み。
//
// 決まり：
// - 割引は税込みの額から引く。割引のあとの額から、率ごとに内消費税を出す
// - 内消費税 = floor(率ごとの税込合計 × 率 ÷ (100 + 率))（1 円未満は切り捨て）
// - percent（○%オフ）は、率ごとの税込合計に割合をかけて 1 円未満を切り捨て、その合計が割引額
// - yen（○円引き）は、lineIndex の 1 品の額（値段×数）を上限に引く
// - 練習では合計が 0 円になる会計を作らない：割引は合計より 1 円少ないところで止める

export const TAX_RATES = [8, 10];

function assertInt(v, name) {
  if (!Number.isInteger(v) || v < 0) throw new Error(`${name} は 0 以上の整数にしてください: ${v}`);
}

/**
 * @param {{id?:string, price:number, qty:number, rate:8|10}[]} lines 税込みの値段・数・税率（id は呼び出し側の目印。計算には使わない）
 * @param {{type:'percent', value:number} | {type:'yen', value:number, lineIndex:number}} [discount]
 * @returns {{ total:number, byRate:{8:{subtotal:number, tax:number}, 10:{subtotal:number, tax:number}}, discountYen:number, subtotalBefore:number }}
 *   subtotal は割引のあとの税込み合計、tax はその内消費税、subtotalBefore は割引の前の税込み合計
 */
export function taxBreakdown(lines, discount) {
  const sub = { 8: 0, 10: 0 };
  const amounts = lines.map((l) => {
    if (!TAX_RATES.includes(l.rate)) throw new Error(`税率は 8 か 10 です: ${l.rate}`);
    assertInt(l.price, 'price');
    assertInt(l.qty, 'qty');
    const amount = l.price * l.qty;
    sub[l.rate] += amount;
    return amount;
  });
  const before = sub[8] + sub[10];

  // 率ごとの割引額
  const cut = { 8: 0, 10: 0 };
  if (discount?.type === 'percent') {
    const v = Math.min(100, Math.max(0, Math.floor(discount.value) || 0));
    for (const r of TAX_RATES) cut[r] = Math.floor((sub[r] * v) / 100);
  } else if (discount?.type === 'yen') {
    const line = lines[discount.lineIndex];
    if (line) {
      const v = Math.max(0, Math.floor(discount.value) || 0);
      cut[line.rate] = Math.min(v, amounts[discount.lineIndex]);
    }
  }

  // 合計が 0 円にならないよう、引きすぎたぶんを戻す（10% の分から先に戻す）
  let excess = cut[8] + cut[10] - Math.max(0, before - 1);
  for (const r of [10, 8]) {
    if (excess <= 0) break;
    const back = Math.min(cut[r], excess);
    cut[r] -= back;
    excess -= back;
  }

  const byRate = {};
  let total = 0;
  for (const r of TAX_RATES) {
    const subtotal = sub[r] - cut[r];
    byRate[r] = { subtotal, tax: Math.floor((subtotal * r) / (100 + r)) };
    total += subtotal;
  }
  return { total, byRate, discountYen: cut[8] + cut[10], subtotalBefore: before };
}
