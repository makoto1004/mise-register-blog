'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { sendGAEvent } from '@next/third-parties/google';
import { SHOP_NAME, SCENES, clampScene, isLastScene } from '@/lib/cafeTour';

// 絵本のように歩くカフェ（/cafe-tour・2026-12-23）。
// 場面の絵を「すすむ」「もどる」でめくり、絵の中の印を押すと案内のカードが出る。何も保存しない。

// キーボードの ← → を、文字の入力中は横取りしない
function isTypingTarget(target) {
  if (!target || !target.tagName) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export default function CafeTour() {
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

  const scene = SCENES[index];
  const isLast = isLastScene(index);
  const openSpot = scene.spots.find((sp) => sp.id === openSpotId) || null;

  const goTo = useCallback((next) => {
    setOpenSpotId(null);
    returnFocusIdRef.current = null;
    setIndex(clampScene(next));
  }, []);

  const goNext = useCallback(() => {
    if (!startedRef.current) {
      startedRef.current = true;
      sendGAEvent('event', 'cafe_tour_start', {});
    }
    nextHadFocusRef.current = document.activeElement === nextButtonRef.current;
    setOpenSpotId(null);
    returnFocusIdRef.current = null;
    setIndex((i) => clampScene(i + 1));
  }, []);

  const goPrev = useCallback(() => {
    setOpenSpotId(null);
    returnFocusIdRef.current = null;
    setIndex((i) => clampScene(i - 1));
  }, []);

  // 最後の場面に着いたら 1 回だけ送る（「もう一度見る」でまた送れる）
  useEffect(() => {
    if (isLastScene(index) && !finishedRef.current) {
      finishedRef.current = true;
      sendGAEvent('event', 'cafe_tour_finish', {});
    }
  }, [index]);

  // 「すすむ」が押せなくなったとき・「もう一度見る」のあとに、フォーカスが迷子にならないようにする
  useEffect(() => {
    if (focusNextRef.current) {
      focusNextRef.current = false;
      nextButtonRef.current?.focus();
    } else if (isLastScene(index) && nextHadFocusRef.current) {
      againButtonRef.current?.focus();
    }
    nextHadFocusRef.current = false;
  }, [index]);

  // 次の場面の絵を先に読みこんでおく
  useEffect(() => {
    const next = SCENES[index + 1];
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
    sendGAEvent('event', 'cafe_tour_spot', { spot: spot.id });
  };

  const closeCard = useCallback(() => {
    setOpenSpotId((current) => {
      if (current) returnFocusIdRef.current = current;
      return null;
    });
  }, []);

  // ← → で場面を動かす。カードが開いているときは Esc で閉じるだけにする
  useEffect(() => {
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
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, openSpotId, goNext, goPrev, closeCard]);

  const restart = () => {
    startedRef.current = false;
    finishedRef.current = false;
    focusNextRef.current = true;
    goTo(0);
  };

  return (
    <section className="ct" aria-label={`${SHOP_NAME} の店内を見て回る`}>
      <div className="ct-head">
        <p className="ct-shop">{SHOP_NAME}</p>
        <ol className="ct-dots" aria-label="場面">
          {SCENES.map((s, i) => (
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
      <p className="ct-step">
        場面 {index + 1} / {SCENES.length}・{scene.title}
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
              aria-controls="ct-card"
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
