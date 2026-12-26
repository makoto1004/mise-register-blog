'use client';

import { useEffect, useState } from 'react';
import { sendGAEvent } from '@next/third-parties/google';
import { STAMPS, STAMP_KEY, STAMP_EVENT, parseStamps, addStamp, isComplete } from '@/lib/stampRally';

// お店のメタバースのスタンプカード（2026-12-24）。4 店とレジ練習の 5 枠。
// 記録はこのブラウザーの localStorage にだけ残す。名前やメールは聞かない。

function readStamps() {
  try {
    return parseStamps(window.localStorage.getItem(STAMP_KEY));
  } catch {
    return [];
  }
}

function writeStamps(list) {
  try {
    if (list.length === 0) window.localStorage.removeItem(STAMP_KEY);
    else window.localStorage.setItem(STAMP_KEY, JSON.stringify(list));
  } catch {
    // 保存できないブラウザー（プライベートモードなど）では、このページの間だけ表示する
  }
  window.dispatchEvent(new CustomEvent(STAMP_EVENT, { detail: list }));
}

// スタンプを押す。新しく押せたときだけ GA4 に送る（同じスタンプを何度も数えない）
export function pressStamp(id) {
  const before = readStamps();
  const after = addStamp(before, id);
  if (after.length === before.length) return;
  writeStamps(after);
  sendGAEvent('event', 'tour_stamp', { stamp: id });
  if (isComplete(after)) sendGAEvent('event', 'tour_stamp_complete', {});
}

export default function StampCard({ current }) {
  const [stamps, setStamps] = useState([]);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setStamps(readStamps());
    const onChange = (e) => setStamps(Array.isArray(e.detail) ? e.detail : readStamps());
    const onStorage = (e) => {
      if (e.key === null || e.key === STAMP_KEY) setStamps(readStamps());
    };
    window.addEventListener(STAMP_EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(STAMP_EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const complete = isComplete(stamps);

  const clearStamps = () => {
    writeStamps([]);
    setConfirming(false);
  };

  return (
    <section className={complete ? 'stamp-card complete' : 'stamp-card'} aria-labelledby="stamp-card-title">
      <div className="stamp-card-head">
        <h2 className="stamp-card-title" id="stamp-card-title">
          お店めぐりスタンプラリー
        </h2>
        <p className="stamp-card-count" aria-live="polite">
          {stamps.length} / {STAMPS.length}
        </p>
      </div>
      <p className="stamp-card-lead">
        4 つのお店を最後の場面まで見ると、スタンプが押されます。レジ練習ゲームは、1 回のお会計を最後まで終えると押されます。
      </p>
      <ul className="stamp-list">
        {STAMPS.map((s) => {
          const got = stamps.includes(s.id);
          const here = s.id === current;
          const body = (
            <>
              <span className="stamp-mark">
                <img src={s.icon} alt="" width={64} height={64} loading="lazy" decoding="async" />
                {got && (
                  <span className="stamp-done" aria-hidden="true">
                    済
                  </span>
                )}
              </span>
              <span className="stamp-label">{s.label}</span>
              <span className="sr-only">{got ? '（スタンプあり）' : '（まだ）'}</span>
            </>
          );
          const cls = `stamp${got ? ' got' : ''}${here ? ' here' : ''}`;
          return (
            <li key={s.id}>
              {got || here ? (
                <span className={cls} aria-current={here ? 'page' : undefined}>
                  {body}
                </span>
              ) : (
                <a className={cls} href={s.href}>
                  {body}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      {complete && (
        <div className="stamp-complete" role="status">
          <p className="stamp-complete-title">コンプリート！ 5 つのスタンプがそろいました。</p>
          <p className="stamp-complete-text">
            お店めぐり、おつかれさまでした。開店の準備は、チェックリストで順番に確かめられます。
          </p>
          <div className="stamp-complete-actions">
            <a className="stamp-complete-link" href="/opening-checklist">
              開店前のチェックを見る
            </a>
            <a className="stamp-complete-link sub" href="/posts/hitofude-note-features">
              アプリの紹介を読む
            </a>
          </div>
        </div>
      )}
      {stamps.length > 0 && (
        <div className="stamp-reset">
          {confirming ? (
            <>
              <span>スタンプを全部消しますか？</span>
              <button type="button" className="stamp-reset-button" onClick={clearStamps}>
                消す
              </button>
              <button type="button" className="stamp-reset-button" onClick={() => setConfirming(false)}>
                やめる
              </button>
            </>
          ) : (
            <button type="button" className="stamp-reset-button" onClick={() => setConfirming(true)}>
              スタンプを消す
            </button>
          )}
        </div>
      )}
      <p className="stamp-note">※ スタンプは、このブラウザーの中にだけ残ります。</p>
    </section>
  );
}
