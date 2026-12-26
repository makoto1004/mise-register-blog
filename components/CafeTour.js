'use client';

import { useEffect, useRef, useState } from 'react';
import { sendGAEvent } from '@next/third-parties/google';
import { TOUR as CAFE_TOUR } from '@/lib/cafeTour';
import { clampSceneIn, isLastSceneIn } from '@/lib/tours';
import { isRegisterScene, registerPracticeHref } from '@/lib/stampRally';
import { pressStamp } from '@/components/StampCard';

// 絵本のように歩くカフェ（/cafe-tour・2026-12-23）。
// 場面の絵を「すすむ」「もどる」でめくり、絵の中の印を押すと案内のカードが出る。
// 12/24 から、最後の場面まで見るとスタンプラリー（components/StampCard.js）のスタンプを押す。保存するのはスタンプだけ。
// 12/24 から美容院・キッチンカー・アパレルの編でも使う。お店のデータ（lib/salonTour.js などの TOUR）を tour で受け取り、渡さないときはカフェ編。

// キーボードの ← → を、文字の入力中は横取りしない
function isTypingTarget(target) {
  if (!target || !target.tagName) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export default function CafeTour({ tour = CAFE_TOUR }) {
  const { slug, shopName, scenes, eventPrefix } = tour;
  const registerHref = registerPracticeHref(slug);
  const clampScene = (i) => clampSceneIn(scenes, i);
  const isLastScene = (i) => isLastSceneIn(scenes, i);
  const [index, setIndex] = useState(0);
  const [openSpotId, setOpenSpotId] = useState(null);
  const startedRef = useRef(false);
  const finishedRef = useRef(false);
  const nextButtonRef = useRef(null);
  const againButtonRef = useRef(null);
  const focusNextRef = useRef(false);
  const nextHadFocusRef = useRef(false);
  const closeButtonRef = useRef(null);
  const spotButtonRefs = useRef({});
  const returnFocusIdRef = useRef(null);
  const rootRef = useRef(null);
  const stepRef = useRef(null);
  const lastFocusRef = useRef(null);

  const scene = scenes[index];
  const isLast = isLastScene(index);
  const openSpot = scene.spots.find((sp) => sp.id === openSpotId) || null;

  // 場面を変える前に、フォーカスがこの部品の中のどこにあったかを覚えておく
  const rememberFocus = () => {
    const active = document.activeElement;
    lastFocusRef.current = rootRef.current && rootRef.current.contains(active) ? active : null;
    nextHadFocusRef.current = active === nextButtonRef.current;
  };

  const changeScene = (updater) => {
    rememberFocus();
    setOpenSpotId(null);
    returnFocusIdRef.current = null;
    setIndex(updater);
  };

  const goNext = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      sendGAEvent('event', `${eventPrefix}_start`, {});
    }
    changeScene((i) => clampScene(i + 1));
  };

  const goPrev = () => changeScene((i) => clampScene(i - 1));

  // 最後の場面に着いたら 1 回だけ送る（「もう一度見る」でまた送れる）
  useEffect(() => {
    if (isLastScene(index) && !finishedRef.current) {
      finishedRef.current = true;
      sendGAEvent('event', `${eventPrefix}_finish`, {});
    }
    // 最後の場面まで見たら、スタンプラリーのこのお店のスタンプを押す（同じスタンプは 1 回だけ）
    if (isLastScene(index)) pressStamp(slug);
  }, [index]);

  // 場面が変わったとき、フォーカスが body に落ちないようにする
  // （押したボタンが押せなくなった・印が消えた、などのとき）
  useEffect(() => {
    const last = lastFocusRef.current;
    lastFocusRef.current = null;
    if (focusNextRef.current) {
      focusNextRef.current = false;
      nextButtonRef.current?.focus();
    } else if (isLastScene(index) && nextHadFocusRef.current) {
      againButtonRef.current?.focus();
    } else if (last && (last.disabled || !last.isConnected)) {
      stepRef.current?.focus();
    }
    nextHadFocusRef.current = false;
  }, [index]);

  // 次の場面の絵を先に読みこんでおく
  useEffect(() => {
    const next = scenes[index + 1];
    if (!next) return;
    const img = new Image();
    img.src = next.image;
  }, [index]);

  // カードが開いたら閉じるボタンへ、閉じたら押した印へ、フォーカスを移す
  useEffect(() => {
    if (openSpotId) {
      closeButtonRef.current?.focus();
    } else if (returnFocusIdRef.current) {
      spotButtonRefs.current[returnFocusIdRef.current]?.focus();
      returnFocusIdRef.current = null;
    }
  }, [openSpotId]);

  const openCard = (spot) => {
    setOpenSpotId(spot.id);
    sendGAEvent('event', `${eventPrefix}_spot`, { spot: spot.id });
  };

  const closeCard = () => {
    if (!openSpotId) return;
    returnFocusIdRef.current = openSpotId;
    setOpenSpotId(null);
  };

  // ← → で場面を動かす。この部品の中にフォーカスがあるときだけ受け取り、ページ全体のキー操作は止めない。
  // カードが開いているときは Esc で閉じるだけにする
  const onKeyDown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (isTypingTarget(e.target)) return;
    if (openSpotId) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeCard();
      }
      return;
    }
    if (e.key === 'ArrowRight' && !isLastScene(index)) {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      goPrev();
    }
  };

  // レジ練習ゲームへ進んだ数を数える
  const goRegister = () => sendGAEvent('event', `${eventPrefix}_to_register`, {});

  const restart = () => {
    startedRef.current = false;
    finishedRef.current = false;
    focusNextRef.current = true;
    changeScene(0);
  };

  return (
    <section className="ct" aria-label={`${shopName} の店内を見て回る`} ref={rootRef} onKeyDown={onKeyDown}>
      <div className="ct-head">
        <p className="ct-shop">{shopName}</p>
        <ol className="ct-dots" aria-label="場面">
          {scenes.map((s, i) => (
            <li
              key={s.id}
              className={i === index ? 'ct-dot current' : i < index ? 'ct-dot seen' : 'ct-dot'}
              aria-current={i === index ? 'step' : undefined}
            >
              <span className="sr-only">
                場面 {i + 1}：{s.title}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <p className="ct-step" ref={stepRef} tabIndex={-1}>
        場面 {index + 1} / {scenes.length}・{scene.title}
      </p>

      {/* 読み上げ用：場面が変わったら、場面の名前と店員さんのひとことを知らせる */}
      <p className="sr-only" aria-live="polite">
        場面 {index + 1}、{scene.title}。店員さん「{scene.line}」
      </p>

      <div className="ct-stage" key={scene.id}>
        <div className="ct-picture">
          <img
            className="ct-image"
            src={scene.image}
            alt={scene.alt}
            width={1200}
            height={675}
            loading="eager"
            decoding="async"
          />
          {scene.spots.map((spot) => (
            <button
              key={spot.id}
              type="button"
              className={openSpotId === spot.id ? 'ct-spot open' : 'ct-spot'}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              aria-label={spot.label}
              aria-expanded={openSpotId === spot.id}
              aria-controls={openSpotId === spot.id ? 'ct-card' : undefined}
              ref={(el) => {
                spotButtonRefs.current[spot.id] = el;
              }}
              onClick={() => (openSpotId === spot.id ? closeCard() : openCard(spot))}
            >
              <span className="ct-spot-mark" aria-hidden="true">＋</span>
            </button>
          ))}
        </div>
        <p
          className="ct-bubble"
          style={{ '--bx': `${scene.bubble.x}%`, '--by': `${scene.bubble.y}%` }}
          aria-hidden="true"
        >
          {scene.line}
        </p>
      </div>

      {openSpot && (
        <div className="ct-card" id="ct-card" role="group" aria-labelledby="ct-card-title">
          <p className="ct-card-title" id="ct-card-title">
            {openSpot.title}
          </p>
          <p className="ct-card-text">{openSpot.text}</p>
          <div className="ct-card-actions">
            <a className="ct-card-link" href={openSpot.href}>
              {openSpot.linkText}
            </a>
            <button type="button" className="ct-card-close" ref={closeButtonRef} onClick={closeCard}>
              閉じる
            </button>
          </div>
        </div>
      )}

      {isRegisterScene(slug, scene.id) && (
        <a className="ct-register-link" href={registerHref} onClick={goRegister}>
          このお店のレジを練習する →
        </a>
      )}

      <div className="ct-nav">
        <button type="button" className="ct-prev" onClick={goPrev} disabled={index === 0}>
          ← もどる
        </button>
        <button type="button" className="ct-next" onClick={goNext} disabled={isLast} ref={nextButtonRef}>
          すすむ →
        </button>
      </div>

      {isLast && (
        <div className="ct-end">
          <p className="ct-end-title">最後まで見てくださって、ありがとうございました。</p>
          <div className="ct-end-actions">
            <button type="button" className="ct-again" onClick={restart} ref={againButtonRef}>
              もう一度見る
            </button>
            <a className="ct-end-link" href={registerHref} onClick={goRegister}>
              このお店のレジを練習する
            </a>
            <a className="ct-end-link" href="/">
              ブログのトップへ
            </a>
            <a className="ct-end-link" href="/posts/hitofude-note-features">
              アプリの紹介を読む
            </a>
          </div>
        </div>
      )}

      <p className="ct-note">キーボードの ← → でも場面を動かせます。絵の中の ＋ の印を押すと、関係する記事を案内します。</p>
    </section>
  );
}
