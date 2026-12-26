'use client';

import { useEffect, useRef, useState } from 'react';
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
  itemImagePath,
  starsFor,
  rankFor,
  bestKey,
  isNewBest,
  isValidBest,
  activeSeconds,
  SERVICE_LABEL,
  makeTaxOrder,
  orderBreakdown,
  taxLines,
  taxRateFor,
} from '@/lib/registerPractice';
import { taxBreakdown } from '@/lib/registerTax';
import { parseShopParam } from '@/lib/stampRally';
import StampCard, { pressStamp } from '@/components/StampCard';

// レジ練習ゲーム（2026-11-30 設計メモ docs/superpowers/specs/2026-11-30-register-practice-design.md）。
// 見た目は 2026-12-24 の設計メモ（docs/superpowers/specs/2026-12-24-register-game-v2-design.md）で新しくした：
// 店ごとのレジの場面の絵の上にお客さんを重ね、その下にタブレット風のレジ（架空の画面）を置く。
// ブラウザの中だけで動き、自己ベストと効果音の設定だけをブラウザに保存する。Google アナリティクスには「始めた・終わった」だけを送る
const ROUND = 5;
const yen = (n) => `${n.toLocaleString('ja-JP')}円`;
const MODES = { basic: '基本', tax: '税率と割引' };
const MISTAKE_LABEL = { items: '商品の打ち方', service: '店内・持ち帰り', discount: '割引', method: '支払い方法', tender: '預かりの金額', change: 'お釣りの渡し方' };
const STEP_LABEL = { ring: '商品を打つ', tender: '預かりを入れる', change: 'お釣りを渡す', cashless: 'カード・QR', done: 'お会計完了' };

// 場面の絵でカウンター（手前）が始まる高さ（上からの %）。お客さんの下半身をカウンターでかくすのに使う
const COUNTER_TOP = { cafe: 73, kitchencar: 71, zakka: 71.5, salon: 72, apparel: 72 };

// お金の絵の色と大きさ（架空の図柄。実物のお札・硬貨の模様や色はまねず、金額の字・色・大きさで見分ける）
const BILL_STYLE = { 10000: '#c9b2d9', 5000: '#f1b58a', 1000: '#9fd0b0' };
const COIN_STYLE = {
  500: { fill: '#e7c867', size: 50 },
  100: { fill: '#d5dbe0', size: 46 },
  50: { fill: '#eef0f2', size: 42 },
  10: { fill: '#cf9468', size: 44 },
  5: { fill: '#f0da8c', size: 40 },
  1: { fill: '#f7f7f7', size: 36 },
};

// ---- 保存（localStorage）と効果音（Web Audio）。どちらも使えないときは何もしない ----
const SOUND_KEY = 'register-practice-sound';

function readStore(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    /* 保存できないブラウザでは何もしない */
    return false;
  }
}
function readBest(shopId, mode) {
  try {
    const b = JSON.parse(readStore(bestKey(shopId, mode)) ?? 'null');
    return isValidBest(b) ? b : null; // 壊れた値は無いものとして扱う
  } catch {
    return null;
  }
}

// 外のファイルは使わず、短い音をその場で作る（[高さHz, 長さ秒] を順に鳴らす）
const SOUNDS = {
  tap: [[660, 0.06]],
  done: [[523, 0.09], [659, 0.09], [784, 0.16]],
  miss: [[220, 0.18]],
};
let audioCtx = null;
function playSound(name) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx || new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    let t = audioCtx.currentTime;
    for (const [freq, len] of SOUNDS[name]) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = name === 'miss' ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + len + 0.02);
      t += len;
    }
  } catch {
    /* 音が出せないときは何もしない */
  }
}

function Stars({ count, label }) {
  return (
    <span className="rp-stars" role="img" aria-label={`${label}星 ${count} つ`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`rp-star${i <= count ? ' on' : ''}`} style={{ '--i': i }} aria-hidden="true">
          ★
        </span>
      ))}
    </span>
  );
}

function nameOf(shopId, id) {
  return SHOPS[shopId].items.find((x) => x.id === id)?.name ?? id;
}

function couponWords(shopId, coupon) {
  if (!coupon) return '';
  return coupon.type === 'percent' ? '10%オフのクーポンを使います。' : `50円引きの券を${nameOf(shopId, coupon.id)}に使います。`;
}

function orderWords(shopId, order, customer, mode) {
  // 税率と割引モードでは、店内か持ち帰りと、クーポンも言う（キッチンカーは持ち帰りだけ・雑貨・美容院・アパレルはどちらもない）
  const where = mode === 'tax' && SHOPS[shopId].services.length > 1 ? `${SERVICE_LABEL[order.service]}で、` : '';
  const list = order.items.map((it) => `${nameOf(shopId, it.id)}${it.qty > 1 ? `を ${it.qty} つ` : ''}`).join('と');
  const last = order.items[order.items.length - 1];
  const pay = order.pay.method === 'cash' ? (order.pay.tendered === order.total ? 'ちょうどで払います' : `${yen(order.pay.tendered)}で`) : `${cashlessWord(customer)}で払います`;
  // 最後の品が 1 つのときは「〜をください」（2 つ以上は「〜を 2 つください」）
  return `${where}${list}${last.qty > 1 ? '' : 'を'}ください。${mode === 'tax' ? couponWords(shopId, order.coupon) : ''}${pay}`;
}

// お札・小銭の絵（SVG）。「練習用」の字を入れ、本物に見えないようにする
function Money({ value }) {
  if (value >= 1000) {
    return (
      <svg className="rp-bill-svg" viewBox="0 0 120 60" aria-hidden="true">
        <rect x="1" y="1" width="118" height="58" rx="5" fill={BILL_STYLE[value]} stroke="#5b4a3f" strokeWidth="1.5" />
        <rect x="7" y="7" width="106" height="46" rx="3" fill="#fffdf6" opacity="0.55" />
        <text x="60" y="37" textAnchor="middle" fontSize="22" fontWeight="800" fill="#3d2f27">
          {value.toLocaleString('ja-JP')}
        </text>
        <text x="60" y="50" textAnchor="middle" fontSize="9" fill="#3d2f27">
          円・練習用
        </text>
      </svg>
    );
  }
  const c = COIN_STYLE[value];
  const r = c.size / 2;
  return (
    <svg className="rp-coin-svg" viewBox="0 0 52 52" width={c.size} height={c.size} aria-hidden="true">
      <circle cx="26" cy="26" r={r - 1} fill={c.fill} stroke="#6b5a4c" strokeWidth="1.5" />
      <circle cx="26" cy="26" r={r - 5} fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" />
      <text x="26" y="30" textAnchor="middle" fontSize={value >= 100 ? 13 : 14} fontWeight="800" fill="#3d2f27">
        {value}
      </text>
    </svg>
  );
}

// 率ごとの合計（税込）と内消費税。品のない率は出さない
function TaxRows({ bd }) {
  return [8, 10]
    .filter((r) => bd.byRate[r].subtotal > 0)
    .map((r) => (
      <p key={r} className="rp-receipt-line rp-tax-row">
        <span>{r}%対象 {yen(bd.byRate[r].subtotal)}</span>
        <span>（内消費税 {yen(bd.byRate[r].tax)}）</span>
      </p>
    ));
}

// 会計のあとに出てくるレシート
function Receipt({ shopId, order, customer, mode }) {
  const bd = mode === 'tax' ? orderBreakdown(shopId, order) : null;
  const reduced = bd && bd.lines.some((l) => l.rate === 8); // ※ は軽減税率（8%）の品
  return (
    <div className="rp-receipt-slot">
      <div className="rp-receipt" aria-label="レシート">
        <p className="rp-receipt-shop">SAMPLE {SHOPS[shopId].label}</p>
        {bd && <p className="rp-receipt-practice">練習用のレシート</p>}
        <ul>
          {order.items.map((it) => (
            <li key={it.id}>
              <span>
                {nameOf(shopId, it.id)}
                {it.qty > 1 ? ` ×${it.qty}` : ''}
                {bd && taxRateFor(shopId, order.service) === 8 ? ' ※' : ''}
              </span>
              <span>{yen(SHOPS[shopId].items.find((x) => x.id === it.id).price * it.qty)}</span>
            </li>
          ))}
        </ul>
        {bd && bd.discountYen > 0 && (
          <>
            <p className="rp-receipt-line">
              <span>小計</span>
              <span>{yen(bd.subtotalBefore)}</span>
            </p>
            <p className="rp-receipt-line">
              <span>{order.coupon.type === 'percent' ? '10%オフクーポン' : '50円引き券'}</span>
              <span>−{yen(bd.discountYen)}</span>
            </p>
          </>
        )}
        <p className="rp-receipt-total">
          <span>合計</span>
          <span>{yen(order.total)}</span>
        </p>
        {bd && <TaxRows bd={bd} />}
        {reduced && <p className="rp-receipt-mark">※ は軽減税率（8%）の対象です</p>}
        {order.pay.method === 'cash' ? (
          <>
            <p className="rp-receipt-line">
              <span>お預かり</span>
              <span>{yen(order.pay.tendered)}</span>
            </p>
            <p className="rp-receipt-line">
              <span>お釣り</span>
              <span>{yen(order.pay.tendered - order.total)}</span>
            </p>
          </>
        ) : (
          <p className="rp-receipt-line">
            <span>{cashlessWord(customer)}払い</span>
            <span>{yen(order.total)}</span>
          </p>
        )}
        <p className="rp-receipt-thanks">ありがとうございました</p>
      </div>
    </div>
  );
}

export default function RegisterPractice() {
  const [mode, setMode] = useState(null); // 'basic'（基本）か 'tax'（税率と割引）。最初に選ぶ
  const [shopId, setShopId] = useState(null);
  const [service, setService] = useState(null); // 税率と割引モード：レジで選んだ 'eat' か 'takeout'
  const [discount, setDiscount] = useState(null); // 税率と割引モード：{type:'percent'} か {type:'yen', id}（50 円引きを使う品）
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
  const [stars, setStars] = useState([]); // 1 人ごとの星（会計が終わった人から）
  const [soundOn, setSoundOn] = useState(false); // 最初は消音。切りかえは覚えておく
  const started = useRef(0);
  const customerStart = useRef(0); // お客さんが来た時刻
  const missCount = useRef(0); // この人でのまちがいの回数
  const totalMiss = useRef(0); // この回ぜんぶのまちがいの回数
  // タブが隠れていた時間（ミリ秒）。秒数から引く
  const hiddenTotal = useRef(0);
  const hiddenSince = useRef(0);
  const startHidden = useRef(0);
  const customerHidden = useRef(0);
  const [bestShown, setBestShown] = useState(false); // 自己ベストの知らせは、画面が出てから入れて読み上げさせる

  const [bests, setBests] = useState({}); // お店ごとの自己ベスト（お店選びの画面に出す）
  const [presetShop, setPresetShop] = useState(null); // お店の編から ?shop=... で来たときのお店

  useEffect(() => {
    if (readStore(SOUND_KEY) === '1') setSoundOn(true);
    setPresetShop(parseShopParam(window.location.search));
    function onVisibility() {
      if (document.hidden) hiddenSince.current = Date.now();
      else if (hiddenSince.current) {
        hiddenTotal.current += Date.now() - hiddenSince.current;
        hiddenSince.current = 0;
      }
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    setBestShown(!!finished);
  }, [finished]);

  useEffect(() => {
    if (mode && !shopId) setBests(Object.fromEntries(Object.keys(SHOPS).map((id) => [id, readBest(id, mode)])));
  }, [shopId, mode]);

  const soundButton = (
    <button type="button" className="rp-sound" onClick={toggleSound} aria-pressed={soundOn}>
      効果音
      <span aria-hidden="true">：{soundOn ? 'あり' : 'なし'}</span>
    </button>
  );

  function sfx(name) {
    if (soundOn) playSound(name);
  }

  function toggleSound() {
    const next = !soundOn;
    setSoundOn(next);
    writeStore(SOUND_KEY, next ? '1' : '0');
    if (next) playSound('tap'); // 押した本人にだけ、鳴ることを知らせる
  }

  const order = orders[n];
  const customer = customers[n];
  const taxMode = mode === 'tax';
  // 店が持ち帰りだけなら、選ばなくても持ち帰り。雑貨・美容院・アパレルは店内・持ち帰りがない
  const services = shopId ? SHOPS[shopId].services : [];
  const effService = services.length === 1 ? services[0] : service;
  const ringTotal = shopId ? Object.entries(rung).reduce((s, [id, q]) => s + SHOPS[shopId].items.find((x) => x.id === id).price * q, 0) : 0;
  // 税率と割引モード：今打っている品と選んだ割引から出す（率は割引の額に関係しないので、店内か持ち帰りが未選択でも合計は出る）
  const ringTax = (() => {
    if (!taxMode || !shopId) return null;
    const ls = taxLines(shopId, Object.entries(rung).map(([id, qty]) => ({ id, qty })), effService);
    const d = discount?.type === 'percent' ? { type: 'percent', value: 10 } : discount?.type === 'yen' ? { type: 'yen', value: 50, lineIndex: ls.findIndex((l) => l.id === discount.id) } : undefined;
    return taxBreakdown(ls, d);
  })();
  const change = order && step !== 'ring' && tenderText ? changeFor(order.total, Number(tenderText)) : null;

  function start(id, m = mode) {
    const rng = makeRng(Date.now() % 2147483647);
    setShopId(id);
    // 先にお客さん役を選び、その人の持ち物に合った払い方で注文を作る
    const people = pickCustomers(rng, ROUND);
    setCustomers(people);
    setOrders(people.map((c) => (m === 'tax' ? makeTaxOrder(id, rng, CUSTOMER_PAY[c]) : makeOrder(id, rng, CUSTOMER_PAY[c]))));
    setN(0);
    setMistakes([]);
    setFinished(null);
    setStars([]);
    totalMiss.current = 0;
    resetCustomer();
    started.current = Date.now();
    startHidden.current = hiddenTotal.current;
    sendGAEvent('event', 'practice_start', { shop: id, mode: m });
  }

  function resetCustomer() {
    customerStart.current = Date.now();
    customerHidden.current = hiddenTotal.current;
    missCount.current = 0;
    setStep('ring');
    setRung({});
    setTenderText('');
    setCounts({});
    setService(null);
    setDiscount(null);
    setFeedback('');
    setFace('smile');
  }

  function miss(kind, message) {
    setMistakes((m) => (m.some((x) => x.n === n && x.kind === kind) ? m : [...m, { n, kind }]));
    missCount.current += 1;
    totalMiss.current += 1;
    sfx('miss');
    setFace('think');
    setFeedback(message);
  }

  function addItem(id, delta) {
    if (delta > 0) sfx('tap');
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
    if (taxMode) {
      if (services.length > 1 && effService !== order.service) {
        if (effService) {
          miss('service', `お客さんは${SERVICE_LABEL[order.service]}と言っていました（${SERVICE_LABEL[order.service]}は ${taxRateFor(shopId, order.service)}%）`);
        } else {
          // 選び忘れはまちがいに数えない
          setFeedback('店内か持ち帰りを選んでください');
        }
        return;
      }
      const msg = discountMistake(order.coupon, discount);
      if (msg) {
        miss('discount', msg);
        return;
      }
    }
    if (method !== order.pay.method) {
      miss('method', order.pay.method === 'cash' ? 'お客さんは現金で払うと言っています' : `お客さんは${cashlessWord(customer)}で払うと言っています`);
      return;
    }
    setFeedback('');
    setFace('smile');
    setStep(method === 'cash' ? 'tender' : 'cashless');
  }

  // 選んだ割引が、お客さんの出したクーポンと合っているか。合っていれば null、違えば短い説明
  function discountMistake(coupon, picked) {
    if (!coupon) return picked ? 'お客さんは割引券を出していません' : null;
    const word = coupon.type === 'percent' ? '10%オフのクーポン' : `50円引きの券（${nameOf(shopId, coupon.id)}に使います）`;
    if (!picked) return `お客さんは${word}を出しています`;
    if (picked.type !== coupon.type) return `お客さんが出したのは${word}です`;
    if (coupon.type === 'yen') {
      if (!picked.id) return '50円引きの券を、どの品に使うか選んでください';
      if (picked.id !== coupon.id) return `50円引きの券は${nameOf(shopId, coupon.id)}に使います`;
    }
    return null;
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
    const seconds = activeSeconds(customerStart.current, Date.now(), hiddenTotal.current - customerHidden.current);
    const got = starsFor({ correct: true, seconds, mistakes: missCount.current });
    setStars((s) => {
      const c = [...s];
      c[n] = got;
      return c;
    });
    sfx('done');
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
    const seconds = activeSeconds(started.current, Date.now(), hiddenTotal.current - startHidden.current);
    const correct = ROUND - new Set(mistakes.map((m) => m.n)).size;
    const total = stars.reduce((s, x) => s + (x ?? 0), 0);
    const prev = readBest(shopId, mode);
    const record = { stars: total, seconds };
    const newBest = isNewBest(prev, record);
    // 保存できなかったときは「更新しました」と言わない
    const saved = newBest && writeStore(bestKey(shopId, mode), JSON.stringify(record));
    setFinished({ seconds, correct, total, saved, prev: newBest ? null : prev, misses: totalMiss.current });
    sendGAEvent('event', 'practice_finish', { shop: shopId, mode, correct, seconds });
    // 5 人の会計を最後まで終えたら、スタンプラリーのレジ練習のスタンプを押す（同じスタンプは 1 回だけ）
    pressStamp('register-practice');
  }

  // 遊び方を選ぶ。お店の編から ?shop=... で来たときは、そのお店でそのまま始める（1 回だけ。あとはお店を選び直せる）
  function chooseMode(m) {
    setMode(m);
    if (presetShop) {
      setPresetShop(null);
      start(presetShop, m);
    }
  }

  // 遊び方（モード）を選ぶ
  if (!mode) {
    return (
      <section className="rp" aria-label="レジ練習">
        <h2 className="rp-heading">
          遊び方を選んでください{presetShop && `（${SHOPS[presetShop].label}のレジ）`}
        </h2>
        <div className="rp-modes">
          <button type="button" className="rp-mode" onClick={() => chooseMode('basic')}>
            <span className="rp-mode-name">基本</span>
            <span className="rp-mode-desc">商品を打って、現金のお釣り・カード・QR の会計をします。</span>
          </button>
          <button type="button" className="rp-mode" onClick={() => chooseMode('tax')}>
            <span className="rp-mode-name">税率と割引</span>
            <span className="rp-mode-desc">店内か持ち帰りで税率が変わります。クーポンなどの割引も入ります。</span>
          </button>
        </div>
        <div className="rp-actions">{soundButton}</div>
        <p className="rp-note">※ サンプル用の架空の画面です。実際のレジの画面とは違います。</p>
      </section>
    );
  }

  // お店を選ぶ
  if (!shopId) {
    return (
      <section className="rp" aria-label="レジ練習">
        <h2 className="rp-heading">お店を選んでください（{MODES[mode]}）</h2>
        <div className="rp-shops">
          {Object.entries(SHOPS).map(([id, s]) => (
            <button key={id} type="button" className="rp-shop" onClick={() => start(id)}>
              <span className="rp-shop-pic" style={{ backgroundImage: `url(/images/practice/bg-${id}.webp)` }} aria-hidden="true" />
              <span className="rp-shop-name">{s.label}</span>
              {bests[id] && (
                <span className="rp-shop-best">
                  自己ベスト ★{bests[id].stars}（{bests[id].seconds} 秒）
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="rp-actions">
          <button type="button" className="rp-secondary" onClick={() => setMode(null)}>
            遊び方を選び直す
          </button>
          {soundButton}
        </div>
        {taxMode && (
          <p className="rp-note">
            ※ 練習のため、税込みの値段は店内でも持ち帰りでも同じにしています。食べ物・飲み物（お酒を除く）は持ち帰りが 8%（軽減税率）、店内が 10%、雑貨・美容院・アパレルは 10% です。
          </p>
        )}
        <p className="rp-note">※ サンプル用の架空の画面です。実際のレジの画面とは違います。</p>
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
        <div className="rp-result-card" style={{ backgroundImage: `url(/images/practice/bg-${shopId}.webp)` }}>
          <div className="rp-result-inner">
            <h2 className="rp-heading">おつかれさまでした</h2>
            <p className="rp-rank">
              <span className="rp-rank-label">ランク</span>
              <strong className="rp-rank-name">{rankFor(finished.total)}</strong>
              <span className="rp-rank-stars">★ {finished.total} / {ROUND * 3}</span>
            </p>
            <ul className="rp-star-list" aria-label="1 人ごとの星">
              {customers.map((c, i) => (
                <li key={c}>
                  <span>{i + 1} 人目</span>
                  <Stars count={stars[i] ?? 1} label={`${i + 1} 人目の`} />
                </li>
              ))}
            </ul>
            <p className="rp-best" role="status">
              {bestShown && finished.saved && '自己ベストを更新しました！'}
              {bestShown && !finished.saved && finished.prev && `自己ベスト：★${finished.prev.stars}（${finished.prev.seconds} 秒）`}
            </p>
            <p className="rp-result">
              {ROUND} 人中 <strong>{finished.correct} 人</strong>を、まちがえずに会計できました（{finished.seconds} 秒・まちがい {finished.misses} 回）
            </p>
            {byKind.length > 0 ? (
              <p>
                見直すとよいところ：{byKind.map(([k, c]) => `${MISTAKE_LABEL[k]}（${c} 回）`).join('、')}
              </p>
            ) : (
              <p>まちがいはありませんでした。次は時間を縮めてみましょう。</p>
            )}
          </div>
        </div>
        <div className="rp-actions">
          <button type="button" className="rp-primary" onClick={() => start(shopId)}>
            もう 1 回
          </button>
          <button type="button" className="rp-secondary" onClick={() => setShopId(null)}>
            お店を変える
          </button>
          {soundButton}
        </div>
        <p className="rp-note">※ サンプル用の架空の画面です。実際のレジの画面とは違います。</p>
        <StampCard current="register-practice" />
      </section>
    );
  }

  const items = SHOPS[shopId].items;
  const counterTop = COUNTER_TOP[shopId];
  const lines = step === 'ring' ? Object.entries(rung).map(([id, qty]) => ({ id, qty })) : order.items;
  // 税率と割引モードの表示用の内訳（打っている最中は選んだ割引から、そのあとはお客さんの注文から）
  const shownBd = taxMode ? (step === 'ring' ? ringTax : orderBreakdown(shopId, order)) : null;
  const shownTotal = step === 'ring' ? (ringTax ? ringTax.total : ringTotal) : order.total;
  const given = drawerSum(counts);

  return (
    <section className="rp rp-game" aria-label="レジ練習">
      <div className="rp-progress">
        <span>
          {SHOPS[shopId].label}・お客さん {n + 1} / {ROUND}
        </span>
        <ol className="rp-dots" aria-label="進み具合">
          {customers.map((c, i) => (
            <li key={c} className={i < n || (i === n && step === 'done') ? 'is-done' : i === n ? 'is-now' : ''} aria-current={i === n ? 'step' : undefined} aria-label={`${i + 1} 人目${stars[i] ? `・星 ${stars[i]} つ` : ''}`}>
              {stars[i] ? `★${stars[i]}` : i + 1}
            </li>
          ))}
        </ol>
        {soundButton}
      </div>

      {/* 場面：背景 → お客さん → 手前のカウンター（同じ絵の下の部分を前に重ねる） */}
      <div className="rp-stage">
        <div className="rp-scene" style={{ backgroundImage: `url(/images/practice/bg-${shopId}.webp)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- 小さな静止画のため */}
          <img
            key={customer}
            src={`/images/practice/${customer}-${face}.webp`}
            alt={face === 'smile' ? 'お客さん（にっこり）' : 'お客さん（考えている顔）'}
            className="rp-scene-customer"
          />
          <div
            className="rp-scene-front"
            style={{ backgroundImage: `url(/images/practice/bg-${shopId}.webp)`, clipPath: `inset(${counterTop}% 0 0 0)` }}
            aria-hidden="true"
          />
        </div>
        <p className="rp-bubble">{orderWords(shopId, order, customer, mode)}</p>
      </div>

      <p className={`rp-feedback${face === 'think' ? ' is-miss' : ''}${feedback ? '' : ' is-empty'}`} role="status" aria-live="polite">
        {feedback}
      </p>

      {/* タブレット風のレジ（架空の画面） */}
      <div className="rp-pos">
        <div className="rp-pos-screen">
          <div className="rp-pos-bar">
            <span>SAMPLE レジ</span>
            <span className="rp-pos-step">{STEP_LABEL[step]}</span>
          </div>
          <div className="rp-pos-body">
            <div className="rp-pos-main">
              {step === 'ring' && taxMode && (
                <div className="rp-options">
                  {services.length > 1 && (
                    <div className="rp-option-group" role="group" aria-label="店内か持ち帰りか">
                      <span className="rp-option-label">お召し上がり</span>
                      {services.map((s) => (
                        <button key={s} type="button" className="rp-option" aria-pressed={service === s} onClick={() => setService(s)}>
                          {SERVICE_LABEL[s]}
                        </button>
                      ))}
                    </div>
                  )}
                  {services.length === 1 && <p className="rp-option-fixed">この店は持ち帰りだけです（税率 {taxRateFor(shopId, null)}%）</p>}
                  {services.length === 0 && <p className="rp-option-fixed">この店の税率はいつも {taxRateFor(shopId, null)}% です</p>}
                  <div className="rp-option-group" role="group" aria-label="割引">
                    <span className="rp-option-label">割引</span>
                    <button type="button" className="rp-option" aria-pressed={!discount} onClick={() => setDiscount(null)}>
                      なし
                    </button>
                    <button type="button" className="rp-option" aria-pressed={discount?.type === 'percent'} onClick={() => setDiscount({ type: 'percent' })}>
                      10%オフのクーポン
                    </button>
                    <button type="button" className="rp-option" aria-pressed={discount?.type === 'yen'} onClick={() => setDiscount({ type: 'yen', id: null })}>
                      50円引きの券
                    </button>
                  </div>
                  {discount?.type === 'yen' && <p className="rp-option-fixed">右の「打った商品」で、50円引きにする品の「50円引き」を押します</p>}
                </div>
              )}

              {step === 'ring' && (
                <div className="rp-items">
                  {items.map((it) => (
                    <button key={it.id} type="button" className="rp-item" onClick={() => addItem(it.id, 1)}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- 小さな静止画のため */}
                      <img src={itemImagePath(shopId, it.id)} alt="" className="rp-item-pic" width="128" height="128" />
                      <span className="rp-item-name">{it.name}</span>
                      <span className="rp-price">{yen(it.price)}</span>
                    </button>
                  ))}
                </div>
              )}

              {step === 'tender' && (
                <>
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
                </>
              )}

              {step === 'cashless' && (
                <>
                  <p className="rp-screen">合計 {yen(order.total)}・カード・QR</p>
                  <div className="rp-terminal" aria-hidden="true">
                    <span className="rp-terminal-screen">{yen(order.total)}</span>
                    <span className="rp-terminal-wave" />
                  </div>
                  <p className="rp-hint">お客さんが、カードやスマホを決済の端末にかざしています</p>
                  <div className="rp-actions">
                    <button type="button" className="rp-primary" onClick={finishCustomer}>
                      支払いが終わったのを確かめた
                    </button>
                  </div>
                </>
              )}

              {step === 'done' && (
                <>
                  <p className="rp-got-stars">
                    <Stars count={stars[n] ?? 1} label="この人の" />
                  </p>
                  <Receipt shopId={shopId} order={order} customer={customer} mode={mode} />
                </>
              )}
            </div>

            <div className="rp-pos-side">
              <ul className="rp-rung" aria-label="打った商品">
                {lines.length === 0 && <li className="rp-rung-empty">商品のボタンを押して打ちましょう</li>}
                {lines.map(({ id, qty }) => (
                  <li key={id}>
                    <span>
                      {nameOf(shopId, id)} × {qty}
                    </span>
                    {step === 'ring' ? (
                      <span className="rp-rung-ops">
                        {taxMode && discount?.type === 'yen' && (
                          <button type="button" className="rp-yen-pick" aria-pressed={discount.id === id} onClick={() => setDiscount({ type: 'yen', id })}>
                            50円引き
                          </button>
                        )}
                        <button type="button" className="rp-minus" onClick={() => addItem(id, -1)} aria-label={`${nameOf(shopId, id)}を 1 つ減らす`}>
                          −
                        </button>
                      </span>
                    ) : (
                      <span className="rp-rung-yen">{yen(SHOPS[shopId].items.find((x) => x.id === id).price * qty)}</span>
                    )}
                  </li>
                ))}
              </ul>
              {taxMode && shownBd.discountYen > 0 && (
                <p className="rp-subtotal">
                  <span>小計 {yen(shownBd.subtotalBefore)}</span>
                  <span>割引 −{yen(shownBd.discountYen)}</span>
                </p>
              )}
              <p className="rp-total">
                <span>合計</span>
                <span>{yen(shownTotal)}</span>
              </p>
              {taxMode && step !== 'ring' && <div className="rp-tax-box"><TaxRows bd={shownBd} /></div>}
              {step === 'ring' && (
                <div className="rp-actions">
                  <button type="button" className="rp-primary" disabled={ringTotal === 0} onClick={() => choose('cash')}>
                    現金
                  </button>
                  <button type="button" className="rp-primary" disabled={ringTotal === 0} onClick={() => choose('cashless')}>
                    カード・QR
                  </button>
                </div>
              )}
              {step === 'done' && (
                <div className="rp-actions">
                  <button type="button" className="rp-primary" onClick={next}>
                    {n + 1 < ROUND ? '次のお客さん' : '結果を見る'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 現金のお釣り：レジの引き出し */}
      {step === 'change' && (
        <div className="rp-drawer-wrap">
          <div className="rp-drawer" aria-label="レジの引き出し">
            <div className="rp-drawer-bills">
              {DENOMS.filter((d) => d >= 1000 && d < 10000).map((d) => (
                <button key={d} type="button" className="rp-money bill" onClick={() => setCounts((c) => ({ ...c, [d]: (c[d] ?? 0) + 1 }))} aria-label={`${yen(d)}札を 1 枚`}>
                  <Money value={d} />
                </button>
              ))}
            </div>
            <div className="rp-drawer-coins">
              {DENOMS.filter((d) => d < 1000).map((d) => (
                <button key={d} type="button" className="rp-money coin" onClick={() => setCounts((c) => ({ ...c, [d]: (c[d] ?? 0) + 1 }))} aria-label={`${yen(d)}玉を 1 枚`}>
                  <Money value={d} />
                </button>
              ))}
            </div>
          </div>
          <div className="rp-tray" aria-label="渡すお金">
            <p className="rp-tray-sum" aria-live="polite">渡すお金：{given ? yen(given) : 'まだありません'}</p>
            <div className="rp-tray-money">
              {Object.entries(counts)
                .sort((a, b) => Number(b[0]) - Number(a[0]))
                .map(([d, c]) => (
                  <span key={d} className={`rp-tray-chip ${Number(d) >= 1000 ? 'bill' : 'coin'}`}>
                    <Money value={Number(d)} />
                    <span className="rp-tray-count">×{c}</span>
                  </span>
                ))}
            </div>
          </div>
          <div className="rp-actions">
            <button type="button" className="rp-primary" disabled={!given} onClick={handChange}>
              渡す
            </button>
            <button type="button" className="rp-secondary" onClick={() => setCounts({})}>
              選び直す
            </button>
          </div>
        </div>
      )}

      <p className="rp-note">※ サンプル用の架空の画面です。実際のレジの画面とは違います。</p>
    </section>
  );
}
