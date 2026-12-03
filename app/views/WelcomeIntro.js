"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import OgiLogo from "./OgiLogo";

const WELCOME_HOLD_MS = 3800;
const WELCOME_EXIT_MS = 320;

export default function WelcomeIntro({ onComplete, onLeaveStart }) {
  const [phase, setPhase] = useState("hidden");
  const dialog = useRef(null),
    completed = useRef(false),
    leaveStarted = useRef(false);
  const visible = phase !== "hidden";

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frame = requestAnimationFrame(() => {
      let pending = false;
      try {
        pending = Boolean(localStorage.getItem("ogi_waiting_payment"));
      } catch {}
      if (pending || motion.matches) {
        if (!completed.current) {
          completed.current = true;
          onComplete();
        }
        return;
      }
      setPhase("open");
    });
    const reduceMotion = () => {
      if (!motion.matches) return;
      setPhase("hidden");
      if (!completed.current) {
        completed.current = true;
        onComplete();
      }
    };
    motion.addEventListener("change", reduceMotion);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", reduceMotion);
    };
  }, [onComplete]);

  useEffect(() => {
    if (phase === "hidden") return;
    if (phase === "leaving" && !leaveStarted.current) {
      leaveStarted.current = true;
      onLeaveStart?.();
    }
    const timer = setTimeout(
      () => {
        if (phase === "open") setPhase("leaving");
        else {
          setPhase("hidden");
          if (!completed.current) {
            completed.current = true;
            onComplete();
          }
        }
      },
      phase === "open" ? WELCOME_HOLD_MS : WELCOME_EXIT_MS,
    );
    return () => clearTimeout(timer);
  }, [phase, onComplete, onLeaveStart]);

  useEffect(() => {
    if (!visible) return;
    const page = document.querySelector(".app-wrapper");
    const previousInert = page?.inert,
      previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    if (page) page.inert = true;
    document.body.style.overflow = "hidden";
    dialog.current?.focus({ preventScroll: true });
    return () => {
      if (page) page.inert = previousInert;
      document.body.style.overflow = previousOverflow;
      if (previousFocus !== document.body && previousFocus?.isConnected)
        previousFocus.focus?.({ preventScroll: true });
    };
  }, [visible]);

  function dismiss() {
    if (phase === "open") setPhase("leaving");
  }

  function handlePointerMove(event) {
    const el = dialog.current;
    if (!el || event.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--wi-px", `${(nx * 14).toFixed(2)}px`);
    el.style.setProperty("--wi-py", `${(ny * 10).toFixed(2)}px`);
  }

  function handlePointerLeave() {
    const el = dialog.current;
    if (!el) return;
    el.style.setProperty("--wi-px", "0px");
    el.style.setProperty("--wi-py", "0px");
  }

  function handleKeys(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    }
    if (event.key !== "Tab") return;
    const buttons = [...dialog.current.querySelectorAll("button")];
    const first = buttons[0],
      last = buttons[buttons.length - 1];
    if (!first) return;
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (!visible) return null;
  return createPortal(
    <section
      ref={dialog}
      tabIndex={-1}
      className={
        "welcome-intro" + (phase === "leaving" ? " welcome-intro-leaving" : "")
      }
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-intro-title"
      aria-describedby="welcome-intro-description"
      onKeyDown={handleKeys}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Top antique-gold foil shimmer ribbon */}
      <div className="welcome-intro-ribbon" aria-hidden="true" />
      {/* Subtle Indonesian kawung heritage watermark + warm parchment texture */}
      <div className="welcome-intro-kawung" aria-hidden="true" />
      <div className="welcome-intro-grain" aria-hidden="true" />
      {/* Architectural editorial hairline frame with gold corner ornaments */}
      <div className="welcome-intro-frame" aria-hidden="true">
        <span className="wi-corner wi-corner-tl" />
        <span className="wi-corner wi-corner-tr" />
        <span className="wi-corner wi-corner-bl" />
        <span className="wi-corner wi-corner-br" />
      </div>
      {/* Ambient floating golden aroma motes */}
      <div className="welcome-intro-motes" aria-hidden="true">
        <span className="wi-mote wi-mote-1" />
        <span className="wi-mote wi-mote-2" />
        <span className="wi-mote wi-mote-3" />
        <span className="wi-mote wi-mote-4" />
        <span className="wi-mote wi-mote-5" />
      </div>

      <header className="welcome-intro-topbar">
        <div className="welcome-intro-brand">
          <span className="welcome-intro-crest ogi-logo-host" aria-hidden="true">
            <OgiLogo />
          </span>
          <span className="welcome-intro-wordmark">
            OGI<span>RESTO &bull; DAPUR HARIAN</span>
          </span>
        </div>
        <button type="button" className="welcome-intro-skip" onClick={dismiss}>
          <span>Lewati</span>
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14m-5-5 5 5-5 5" />
          </svg>
        </button>
      </header>

      <div className="welcome-intro-content">
        <div className="welcome-intro-copy">
          <p className="welcome-intro-eyebrow">
            <span className="wi-eyebrow-rule" />
            <span className="wi-eyebrow-diamond" aria-hidden="true" />
            Selamat datang di
          </p>
          <h1 id="welcome-intro-title">
            Ogi <span className="wi-brand-accent">Resto.</span>
          </h1>
          <div className="welcome-intro-ornament" aria-hidden="true">
            <span className="wi-orn-line" />
            <span className="wi-orn-gem" />
            <span className="wi-orn-line wi-orn-line-short" />
          </div>
          <p className="welcome-intro-tagline">
            Rasa rumahan.
            <br />
            Momen yang istimewa.
          </p>
          <p id="welcome-intro-description">
            Hidangan hangat pilihan yang dimasak segar setiap pagi
            <br className="welcome-intro-linebreak" /> untuk menemani jeda makan siang Anda.
          </p>

          <ul className="welcome-intro-pillars" aria-label="Keunggulan Ogi Resto">
            <li>
              <span className="wi-pillar-dot" aria-hidden="true" />
              Dimasak Segar Tiap Pagi
            </li>
            <li>
              <span className="wi-pillar-dot" aria-hidden="true" />
              Menu Berganti Harian
            </li>
            <li>
              <span className="wi-pillar-dot" aria-hidden="true" />
              Antar Langsung ke Kantor
            </li>
          </ul>

          <div className="welcome-intro-cta-row">
            <button
              type="button"
              className="welcome-intro-enter"
              onClick={dismiss}
            >
              <span className="wi-enter-sheen" aria-hidden="true" />
              <span className="wi-enter-label">Lihat Menu Hari Ini</span>
              <span className="wi-enter-arrow" aria-hidden="true">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14m-6-6 6 6-6 6" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        <div className="welcome-intro-art" aria-hidden="true">
          <div className="welcome-intro-halo" />
          <div className="welcome-intro-orbit" />
          <div className="welcome-intro-orbit-inner" />
          <span className="welcome-intro-spark welcome-intro-spark-one">✦</span>
          <span className="welcome-intro-spark welcome-intro-spark-two">✦</span>
          <span className="welcome-intro-spark welcome-intro-spark-three">·</span>

          <svg
            className="welcome-intro-plate"
            viewBox="0 0 420 420"
            fill="none"
          >
            <defs>
              <radialGradient id="wi-plate-outer" cx="38%" cy="32%" r="70%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="68%" stopColor="#fcf7ed" />
                <stop offset="100%" stopColor="#efe4d1" />
              </radialGradient>
              <radialGradient id="wi-plate-well" cx="44%" cy="36%" r="65%">
                <stop offset="0%" stopColor="#fdf9f1" />
                <stop offset="70%" stopColor="#f6ecdc" />
                <stop offset="100%" stopColor="#e8d8be" />
              </radialGradient>
              <linearGradient id="wi-brass" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d8b272" />
                <stop offset="48%" stopColor="#b08546" />
                <stop offset="100%" stopColor="#8b6530" />
              </linearGradient>
              <linearGradient id="wi-bowl-body" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#a43953" />
                <stop offset="52%" stopColor="#81263c" />
                <stop offset="100%" stopColor="#561626" />
              </linearGradient>
              <linearGradient id="wi-bowl-rim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#c59956" />
                <stop offset="50%" stopColor="#f0d39a" />
                <stop offset="100%" stopColor="#a87c3e" />
              </linearGradient>
              <radialGradient id="wi-broth" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#fff4de" />
                <stop offset="65%" stopColor="#f3d9ae" />
                <stop offset="100%" stopColor="#d9b27a" />
              </radialGradient>
              <linearGradient id="wi-leaf-dark" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#4f8266" />
                <stop offset="100%" stopColor="#26543e" />
              </linearGradient>
              <linearGradient id="wi-leaf-light" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#7ca786" />
                <stop offset="100%" stopColor="#3d6e55" />
              </linearGradient>
              <linearGradient id="wi-steam-grad" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#c59753" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#e5c68b" stopOpacity="0.15" />
              </linearGradient>
              <filter id="wi-bowl-shadow" x="-20%" y="-20%" width="140%" height="150%">
                <feDropShadow dx="0" dy="12" stdDeviation="9" floodColor="#4a281d" floodOpacity="0.18" />
              </filter>
            </defs>

            {/* Fine bone-china porcelain plate */}
            <circle cx="210" cy="210" r="160" fill="url(#wi-plate-outer)" stroke="#dfc9a6" strokeWidth="1.6" />
            <circle cx="210" cy="210" r="147" stroke="url(#wi-bowl-rim)" strokeWidth="1.25" strokeOpacity="0.7" />
            <circle cx="210" cy="210" r="142" stroke="#f0e4d0" strokeWidth="0.8" />
            <circle cx="210" cy="210" r="113" fill="url(#wi-plate-well)" stroke="#e1cfa9" strokeWidth="1" />

            {/* Subtle porcelain inner rim sheen */}
            <path d="M126 154a98 98 0 0 1 134-34" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />

            {/* Brushed antique-gold fork (left) */}
            <g stroke="url(#wi-brass)" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M56 132v52" />
              <path d="M46 132v30c0 12 20 12 20 0v-30" />
              <path d="M56 184v98" />
              <path d="M53 282h6" strokeWidth="4.5" />
            </g>

            {/* Brushed antique-gold dining knife (right) */}
            <g stroke="url(#wi-brass)" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M364 132c-16 14-18 52-6 64h6" />
              <path d="M364 132v150" />
              <path d="M361 282h6" strokeWidth="4.5" />
            </g>

            {/* Delicate aromatic steam wisps */}
            <path
              className="welcome-intro-steam welcome-intro-steam-one"
              d="M182 164c-13-15 12-23 0-40"
              stroke="url(#wi-steam-grad)"
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <path
              className="welcome-intro-steam welcome-intro-steam-two"
              d="M210 155c-13-16 12-25 0-42"
              stroke="url(#wi-steam-grad)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              className="welcome-intro-steam welcome-intro-steam-three"
              d="M238 164c-13-15 12-23 0-40"
              stroke="url(#wi-steam-grad)"
              strokeWidth="3.6"
              strokeLinecap="round"
            />

            {/* Glazed burgundy artisan ceramic bowl */}
            <g filter="url(#wi-bowl-shadow)">
              <path
                d="M140 202h140c-6 48-30 70-70 70s-64-22-70-70Z"
                fill="url(#wi-bowl-body)"
              />
              {/* Specular ceramic glaze highlight */}
              <path
                d="M156 218c4 22 14 36 28 43"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.22"
              />
              {/* Gold decorative band around bowl */}
              <path
                d="M144 214c28 8 104 8 132 0"
                stroke="url(#wi-bowl-rim)"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.72"
              />
              {/* Bowl rim & warm dish interior */}
              <ellipse cx="210" cy="202" rx="71" ry="12" fill="#9b354e" stroke="url(#wi-bowl-rim)" strokeWidth="1.8" />
              <ellipse cx="210" cy="201" rx="58" ry="7.5" fill="url(#wi-broth)" />
              {/* Tiny golden garnish flecks inside */}
              <circle cx="195" cy="201" r="2.2" fill="#507d60" opacity="0.85" />
              <circle cx="222" cy="199.5" r="1.8" fill="#c9853b" opacity="0.75" />
              <ellipse cx="210" cy="274" rx="26" ry="4" fill="#631b2c" />
            </g>

            {/* Ceramic resting reflection */}
            <path
              d="M164 302c22 11 70 11 92 0"
              stroke="#d5bc93"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.75"
            />

            {/* Botanical pandan & herb sprig */}
            <g>
              <path d="M294 96c23-14 34-11 34-11s-1 25-28 31" fill="url(#wi-leaf-dark)" />
              <path d="M311 118c22-2 32 6 32 6s-13 19-38 10" fill="url(#wi-leaf-light)" />
              <path d="m293 132 26-43" stroke="#2f5640" strokeWidth="1.8" strokeLinecap="round" />
              <path d="m305 123 23 1" stroke="#36624a" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
            </g>
          </svg>

          {/* Top-right floating artisanal freshness badge */}
          <div className="welcome-intro-badge-top">
            <span className="wi-live-dot" />
            <span>Masakan Segar Harian</span>
          </div>

          {/* Bottom-left frosted heritage seal */}
          <div className="welcome-intro-seal">
            <span className="welcome-intro-seal-icon">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m5 12 4.5 4.5L19 7" />
              </svg>
            </span>
            <span>
              Dibuat dengan
              <br />
              <strong>sepenuh hati.</strong>
            </span>
          </div>
        </div>
      </div>

      <footer className="welcome-intro-footer">
        <span className="wi-foot-rule" />
        <span className="wi-foot-diamond" aria-hidden="true" />
        <span className="wi-foot-caption">Katering harian, selalu dekat di hati</span>
        <span className="wi-foot-diamond" aria-hidden="true" />
        <span className="wi-foot-rule" />
      </footer>

      <div className="welcome-intro-progress" aria-hidden="true">
        <div className="welcome-intro-progress-fill" />
      </div>
    </section>,
    document.body,
  );
}
