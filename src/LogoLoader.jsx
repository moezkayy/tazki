import { useEffect, useRef, useState } from 'react';
import { sound } from './sound.js';
import './loader.css';

// Zero-lag, 60fps CSS 3D brushed-gold Tazki brand lockup loader:
// - No Three.js WebGL shader stall on cold mobile loads
// - Crisp brushed-gold metallic SVG arch with smooth 3D architectural turn & specular glint sweep
// - Clean spacing between arch and Fraunces wordmark (zero overlap on any screen size)

export default function LogoLoader({ onDone }) {
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState('in'); // 'in' | 'word' | 'out'
  const startedAtRef = useRef(0);
  const startedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let raf1 = 0, raf2 = 0;

    const launch = () => {
      if (cancelled) return;
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          if (cancelled) return;
          startedRef.current = true;
          startedAtRef.current = performance.now();
          setStarted(true);
        });
      });
    };

    const waitFonts = document.fonts?.ready
      ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 300))])
      : Promise.resolve();

    if (document.visibilityState === 'visible') {
      waitFonts.then(launch);
    } else {
      const onVis = () => {
        if (document.visibilityState === 'visible') {
          document.removeEventListener('visibilitychange', onVis);
          waitFonts.then(launch);
        }
      };
      document.addEventListener('visibilitychange', onVis);
    }

    return () => { cancelled = true; cancelAnimationFrame(raf1); cancelAnimationFrame(raf2); };
  }, []);

  useEffect(() => {
    if (!started) return undefined;
    sound.logo();
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const tWord = setTimeout(() => setPhase('word'), reduced ? 100 : 650);
    const tOut = setTimeout(() => setPhase('out'), reduced ? 1600 : 3400);
    const tDone = setTimeout(() => onDone?.(), reduced ? 2000 : 4000);
    return () => { clearTimeout(tWord); clearTimeout(tOut); clearTimeout(tDone); };
  }, [started, onDone]);

  return (
    <div
      className={`tz-loader ${started ? 'tz-started' : ''} tz-phase-${phase}`}
      role="status"
      aria-label="Loading Tazki"
      onClick={() => {
        if (startedRef.current && performance.now() - startedAtRef.current > 400) onDone?.();
      }}
    >
      <div className="tz-loader-ambient" aria-hidden="true" />
      <div className="tz-loader-lockup">
        <div className="tz-loader-arch-stage" aria-hidden="true">
          <svg className="tz-loader-halo" viewBox="0 0 180 120">
            <path className="tz-halo-outer" d="M18 112V78C18 42 52 26 74 15C83 10 88 6 90 2C92 6 97 10 106 15C128 26 162 42 162 78V112" />
            <path className="tz-halo-star" d="M90 -4l1.4 3.2 3.2 1.4-3.2 1.4-1.4 3.2-1.4-3.2-3.2-1.4 3.2-1.4z" />
          </svg>

          <div className="tz-loader-3d">
            <svg className="tz-arch-svg" viewBox="0 0 92 54">
              <defs>
                <linearGradient id="tz-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFE8B0" />
                  <stop offset="35%" stopColor="#F6B75B" />
                  <stop offset="65%" stopColor="#D68826" />
                  <stop offset="100%" stopColor="#FFDC94" />
                </linearGradient>
                <linearGradient id="tz-gold-glint" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="45%" stopColor="#FFF8E1" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
                <clipPath id="tz-arch-clip">
                  <path d="M8 50V38C8 24 26 18 36 12C42 8 45 5 46 3C47 5 50 8 56 12C66 18 84 24 84 38V50" strokeWidth="6" />
                </clipPath>
              </defs>
              {/* Soft depth bevel shadow */}
              <path
                d="M8 50V38C8 24 26 18 36 12C42 8 45 5 46 3C47 5 50 8 56 12C66 18 84 24 84 38V50"
                fill="none" stroke="rgba(166, 94, 16, .28)" strokeWidth="6.4" strokeLinecap="round"
                transform="translate(0, 2.2)"
              />
              {/* Main brushed metallic gold arch */}
              <path
                d="M8 50V38C8 24 26 18 36 12C42 8 45 5 46 3C47 5 50 8 56 12C66 18 84 24 84 38V50"
                fill="none" stroke="url(#tz-gold-grad)" strokeWidth="5.4" strokeLinecap="round"
              />
              {/* Crisp top specular highlight edge */}
              <path
                d="M8 50V38C8 24 26 18 36 12C42 8 45 5 46 3C47 5 50 8 56 12C66 18 84 24 84 38V50"
                fill="none" stroke="rgba(255, 250, 232, .62)" strokeWidth="1.3" strokeLinecap="round"
              />
              {/* Animated sweeping metallic glint */}
              <path
                className="tz-arch-glint"
                d="M8 50V38C8 24 26 18 36 12C42 8 45 5 46 3C47 5 50 8 56 12C66 18 84 24 84 38V50"
                fill="none" stroke="url(#tz-gold-glint)" strokeWidth="5.6" strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div className="tz-loader-word">
          <div className="tz-loader-mask">
            <span className="tz-loader-title">tazki</span>
          </div>
          <div className="tz-loader-rule" aria-hidden="true" />
          <p className="tz-loader-tagline">Somewhere, someone is praying for you.</p>
          <p className="tz-loader-kicker">Ramadan · carried around the world</p>
          <div className="tz-loader-bar" aria-hidden="true"><i /></div>
        </div>
      </div>
    </div>
  );
}
