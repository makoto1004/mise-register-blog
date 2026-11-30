'use client';

import { useRef, useState } from 'react';
import { sendGAEvent } from '@next/third-parties/google';
import {
  SHOPS,
  DENOMS,
  pickCustomers,
  CUSTOMER_PAY,
  cashlessWord,
  makeRng,
  makeOrder,
  changeFor,
  drawerSum,
  checkItems,
  checkChange,
} from '@/lib/registerPractice';

// レジ練習ゲーム（2026-11-30 設計メモ docs/superpowers/specs/2026-11-30-register-practice-design.md）。
// ブラウザの中だけで動き、何も保存しない。Google アナリティクスには「始めた・終わった」だけを送る
const ROUND = 5;
const yen = (n) => `${n.toLocaleString('ja-JP')}円`;
const MISTAKE_LABEL = { items: '商品の打ち方', method: '支払い方法', tender: '預かりの金額', change: 'お釣りの渡し方' };

function nameOf(shopId, id) {
  return SHOPS[shopId].items.find((x) => x.id === id)?.name ?? id;
}

function orderWords(shopId, order, customer) {
  const list = order.items.map((it) => `${nameOf(shopId, it.id)}${it.qty > 1 ? `を ${it.qty} つ` : ''}`).join('と');
  const last = order.items[order.items.length - 1];
  const pay = order.pay.method === 'cash' ? (order.pay.tendered === order.total ? 'ちょうどで払います' : `${yen(order.pay.tendered)}で`) : `${cashlessWord(customer)}で払います`;
  // 最後の品が 1 つのときは「〜をください」（2 つ以上は「〜を 2 つください」）
  return `${list}${last.qty > 1 ? '' : 'を'}ください。${pay}`;
}

export default function RegisterPractice() {
  const [shopId, setShopId] = useState(null);
  const [n, setN] = useState(0); // 何人目か（0 から）
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]); // この回のお客さん役（6 人から 5 人）
  const [step, setStep] = useState('ring'); // ring → tender → change → cashless → done
  const [rung, setRung] = useState({});
  const [tenderText, setTenderText] = useState('');
  const [counts, setCounts] = useState({});
  const [feedback, setFeedback] = useState('');
  const [face, setFace] = useState('smile');
  const [mistakes, setMistakes] = useState([]); // [{n, kind}]
  const [finished, setFinished] = useState(null); // {seconds}
  const started = useRef(0);

  const order = orders[n];
  const customer = customers[n];
  const ringTotal = shopId ? Object.entries(rung).reduce((s, [id, q]) => s + SHOPS[shopId].items.find((x) => x.id === id).price * q, 0) : 0;
  const change = order && step !== 'ring' && tenderText ? changeFor(order.total, Number(tenderText)) : null;

  function start(id) {
    const rng = makeRng(Date.now() % 2147483647);
    setShopId(id);
    // 先にお客さん役を選び、その人の持ち物に合った払い方で注文を作る
    const people = pickCustomers(rng, ROUND);
    setCustomers(people);
    setOrders(people.map((c) => makeOrder(id, rng, CUSTOMER_PAY[c])));
    setN(0);
    setMistakes([]);
    setFinished(null);
    resetCustomer();
    started.current = Date.now();
    sendGAEvent('event', 'practice_start', { shop: id });
  }

  function resetCustomer() {
    setStep('ring');
    setRung({});
    setTenderText('');
    setCounts({});
    setFeedback('');
    setFace('smile');
  }

  function miss(kind, message) {
    setMistakes((m) => (m.some((x) => x.n === n && x.kind === kind) ? m : [...m, { n, kind }]));
    setFace('think');
    setFeedback(message);
  }

  function addItem(id, delta) {
    setRung((r) => {
      const q = Math.max(0, (r[id] ?? 0) + delta);
      const next = { ...r, [id]: q };
      if (q === 0) delete next[id];
      return next;
    });
  }

  function choose(method) {
    const c = checkItems(order, rung);
    if (!c.ok) {
      const parts = [
        ...c.missing.map((x) => `${nameOf(shopId, x.id)}が ${x.qty} つ足りません`),
        ...c.extra.map((x) => `${nameOf(shopId, x.id)}が ${x.qty} つ多いです`),
      ];
      miss('items', `ここが違いました：${parts.join('。')}。注文をもう一度見てみてください`);
      return;
    }
    if (method !== order.pay.method) {
      miss('method', order.pay.method === 'cash' ? 'お客さんは現金で払うと言っています' : `お客さんは${cashlessWord(customer)}で払うと言っています`);
      return;
    }
    setFeedback('');
    setFace('smile');
    setStep(method === 'cash' ? 'tender' : 'cashless');
  }

  function key(k) {
    setTenderText((t) => (k === 'C' ? '' : (t + k).replace(/^0+/, '').slice(0, 6)));
  }

  function confirmTender() {
    const v = Number(tenderText);
    if (!v || v < order.total) {
      miss('tender', `預かりが足りません。合計は ${yen(order.total)}です`);
      return;
    }
    if (v !== order.pay.tendered) {
      miss('tender', `お客さんから預かったのは ${yen(order.pay.tendered)}です。入れた金額を確かめてみてください`);
      return;
    }
    setFeedback('');
    setFace('smile');
    if (v === order.total) finishCustomer();
    else setStep('change');
  }

  function handChange() {
    const r = checkChange(changeFor(order.total, order.pay.tendered), counts);
    if (!r.ok) {
      miss('change', r.diff > 0 ? `${yen(r.diff)}多く渡そうとしています` : `${yen(-r.diff)}足りません`);
      return;
    }
    finishCustomer();
  }

  function finishCustomer() {
    setStep('done');
    setFace('smile');
    setFeedback('ありがとうございました。正しくできました');
  }

  function next() {
    if (n + 1 < ROUND) {
      setN(n + 1);
      resetCustomer();
      return;
    }
    const seconds = Math.round((Date.now() - started.current) / 1000);
    const correct = ROUND - new Set(mistakes.map((m) => m.n)).size;
    setFinished({ seconds, correct });
    sendGAEvent('event', 'practice_finish', { shop: shopId, correct, seconds });
  }

  // お店を選ぶ
  if (!shopId) {
    return (
      <section className="rp" aria-label="レジ練習">
        <h2 className="rp-heading">お店を選んでください</h2>
        <div className="rp-shops">
          {Object.entries(SHOPS).map(([id, s]) => (
            <button key={id} type="button" className="rp-shop" onClick={() => start(id)}>
              {s.label}
            </button>
          ))}
        </div>
      </section>
    );
  }

  // 結果
  if (finished) {
    const byKind = Object.keys(MISTAKE_LABEL)
      .map((k) => [k, mistakes.filter((m) => m.kind === k).length])
      .filter(([, c]) => c > 0);
    return (
      <section className="rp" aria-label="レジ練習の結果">
        <h2 className="rp-heading">おつかれさまでした</h2>
        <p className="rp-result">
          {ROUND} 人中 <strong>{finished.correct} 人</strong>を、まちがえずに会計できました（{finished.seconds} 秒）
        </p>
        {byKind.length > 0 ? (
          <p>
            見直すとよいところ：{byKind.map(([k, c]) => `${MISTAKE_LABEL[k]}（${c} 回）`).join('、')}
          </p>
        ) : (
          <p>まちがいはありませんでした。次は時間を縮めてみましょう。</p>
        )}
        <div className="rp-actions">
          <button type="button" className="rp-primary" onClick={() => start(shopId)}>
            もう 1 回
          </button>
          <button type="button" className="rp-secondary" onClick={() => setShopId(null)}>
            お店を変える
          </button>
        </div>
      </section>
    );
  }

  const items = SHOPS[shopId].items;
  return (
    <section className="rp" aria-label="レジ練習">
      <p className="rp-progress">
        {SHOPS[shopId].label}・お客さん {n + 1} / {ROUND}
      </p>
      <div className="rp-customer">
        {/* eslint-disable-next-line @next/next/no-img-element -- 小さな静止画のため */}
        <img
          src={`/images/practice/${customer}-${face}.webp`}
          alt={face === 'smile' ? 'お客さん（にっこり）' : 'お客さん（考えている顔）'}
          className="rp-face"
        />
        <p className="rp-bubble">{orderWords(shopId, order, customer)}</p>
      </div>

      <p className="rp-feedback" role="status" aria-live="polite">
        {feedback}
      </p>

      {step === 'ring' && (
        <>
          <div className="rp-items">
            {items.map((it) => (
              <button key={it.id} type="button" className="rp-item" onClick={() => addItem(it.id, 1)}>
                <span>{it.name}</span>
                <span className="rp-price">{yen(it.price)}</span>
              </button>
            ))}
          </div>
          <ul className="rp-rung" aria-label="打った商品">
            {Object.entries(rung).map(([id, q]) => (
              <li key={id}>
                <span>
                  {nameOf(shopId, id)} × {q}
                </span>
                <button type="button" className="rp-minus" onClick={() => addItem(id, -1)} aria-label={`${nameOf(shopId, id)}を 1 つ減らす`}>
                  −
                </button>
              </li>
            ))}
          </ul>
          <p className="rp-total">合計 {yen(ringTotal)}</p>
          <div className="rp-actions">
            <button type="button" className="rp-primary" disabled={ringTotal === 0} onClick={() => choose('cash')}>
              現金
            </button>
            <button type="button" className="rp-primary" disabled={ringTotal === 0} onClick={() => choose('cashless')}>
              カード・QR
            </button>
          </div>
        </>
      )}

      {step === 'tender' && (
        <>
          <p className="rp-total">合計 {yen(order.total)}</p>
          <p className="rp-screen" aria-label="預かりの金額">
            預かり {tenderText ? yen(Number(tenderText)) : '―'}
          </p>
          <div className="rp-keys">
            {['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '00', 'C'].map((k) => (
              <button key={k} type="button" className="rp-key" onClick={() => key(k)} aria-label={k === 'C' ? '消す' : k}>
                {k}
              </button>
            ))}
          </div>
          <div className="rp-actions">
            <button type="button" className="rp-primary" onClick={confirmTender}>
              預かりを確定
            </button>
          </div>
        </>
      )}

      {step === 'change' && (
        <>
          <p className="rp-screen">
            お釣り <strong>{yen(change)}</strong>
          </p>
          <p className="rp-hint">引き出しからお札と小銭を選んで、お釣りを渡しましょう</p>
          <div className="rp-drawer" aria-label="レジの引き出し">
            {DENOMS.filter((d) => d < 10000).map((d) => (
              <button key={d} type="button" className={`rp-money ${d >= 1000 ? 'bill' : 'coin'}`} onClick={() => setCounts((c) => ({ ...c, [d]: (c[d] ?? 0) + 1 }))}>
                {d.toLocaleString('ja-JP')}
              </button>
            ))}
          </div>
          <p className="rp-tray">
            渡すお金：{drawerSum(counts) ? yen(drawerSum(counts)) : 'まだありません'}
            {Object.entries(counts)
              .sort((a, b) => Number(b[0]) - Number(a[0]))
              .map(([d, c]) => ` ${Number(d).toLocaleString('ja-JP')}円×${c}`)
              .join('')}
          </p>
          <div className="rp-actions">
            <button type="button" className="rp-primary" disabled={!drawerSum(counts)} onClick={handChange}>
              渡す
            </button>
            <button type="button" className="rp-secondary" onClick={() => setCounts({})}>
              選び直す
            </button>
          </div>
        </>
      )}

      {step === 'cashless' && (
        <>
          <p className="rp-screen">合計 {yen(order.total)}・カード・QR</p>
          <p className="rp-hint">お客さんが、カードやスマホを決済の端末にかざしています</p>
          <div className="rp-actions">
            <button type="button" className="rp-primary" onClick={finishCustomer}>
              支払いが終わったのを確かめた
            </button>
          </div>
        </>
      )}

      {step === 'done' && (
        <div className="rp-actions">
          <button type="button" className="rp-primary" onClick={next}>
            {n + 1 < ROUND ? '次のお客さん' : '結果を見る'}
          </button>
        </div>
      )}
      <p className="rp-note">※ サンプル用の架空の画面です。実際のレジの画面とは違います。</p>
    </section>
  );
}
