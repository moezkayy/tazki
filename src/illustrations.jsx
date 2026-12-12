// Bespoke warm illustrations for Tazki — matching the carved brass, parchment, and twilight aesthetic.
// Every illustration uses currentColor / CSS variables where appropriate so it adapts cleanly to dark and light modes.

// 1. Home: "Ask for a dua" spot illustration — a parchment note with a crescent wax seal and soft light rays.
export function AskSpotIllus({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      {/* subtle glow rays behind note */}
      <path d="M20 4v3M10.5 7.5l2 2M29.5 7.5l-2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity=".55" />
      {/* folded parchment note */}
      <rect x="8.5" y="10.5" width="21" height="23" rx="3.5" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.6" />
      {/* quiet lines of a dua */}
      <path d="M13 16.5h10M13 20.5h12M13 24.5h7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity=".75" />
      {/* small wax seal with crescent */}
      <circle cx="27.5" cy="27.5" r="6" fill="currentColor" fillOpacity=".22" stroke="currentColor" strokeWidth="1.5" />
      <path d="M28.6 25a2.8 2.8 0 1 0 1.6 4.4 2.2 2.2 0 1 1-1.6-4.4z" fill="currentColor" />
    </svg>
  );
}

// 2. Home: "Carry a dua" spot illustration — a glowing Ramadan lantern with warm radiating stars.
export function CarrySpotIllus({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      {/* hanging ring & cap */}
      <circle cx="20" cy="6.5" r="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M16 11.5c1-1.8 2.4-3 4-3s3 1.2 4 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14.5 12h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {/* lantern body */}
      <path d="M15.5 12l-2 11.5c-.2 1.4.4 2.8 1.6 3.5l2.4 1.5h5l2.4-1.5c1.2-.7 1.8-2.1 1.6-3.5L24.5 12" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      {/* inner pointed arch window + flame */}
      <path d="M17.4 25v-5.5c0-2 1.2-3.4 2.6-4.3 1.4.9 2.6 2.3 2.6 4.3V25" stroke="currentColor" strokeWidth="1.3" opacity=".75" />
      <path d="M20 18.2c.9 1.3 1.3 2.1 1.3 2.9a1.3 1.3 0 0 1-2.6 0c0-.8.4-1.6 1.3-2.9z" fill="currentColor" />
      {/* lantern base */}
      <path d="M16 29.5h8M17.5 32.2h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* gentle stars */}
      <path d="M8.5 17.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="currentColor" opacity=".75" />
      <path d="M31.5 14.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" fill="currentColor" opacity=".6" />
    </svg>
  );
}

// 3. Home: Your Iftar card sky-phase medallion — shifts with daylight, golden hour, iftar twilight, or night.
export function SkyPhaseMedallion({ phase = 'day' }) {
  const palettes = {
    day:    { top: '#4a6b8a', mid: '#89a3b8', hor: '#e6c590', glow: '#ffe7b3', ring: 'rgba(232,190,106,.45)' },
    golden: { top: '#3c3f63', mid: '#9e6867', hor: '#e89855', glow: '#ffc278', ring: 'rgba(240,170,96,.6)' },
    iftar:  { top: '#242342', mid: '#6e3f58', hor: '#d96945', glow: '#ff9d5c', ring: 'rgba(242,190,110,.8)' },
    night:  { top: '#0c1024', mid: '#1b1d3a', hor: '#352842', glow: '#e8d8b0', ring: 'rgba(207,171,131,.45)' },
  };
  const p = palettes[phase] || palettes.day;
  const uid = `sp-${phase}`;
  const isNight = phase === 'night';
  const sunY = phase === 'day' ? 17 : phase === 'golden' ? 24 : 30;
  return (
    <svg className="dh-sky-med" width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.top} />
          <stop offset=".58" stopColor={p.mid} />
          <stop offset="1" stopColor={p.hor} />
        </linearGradient>
        <clipPath id={`${uid}-cl`}><circle cx="24" cy="24" r="20" /></clipPath>
      </defs>
      <circle cx="24" cy="24" r="22.5" stroke={p.ring} strokeWidth="1" />
      <g clipPath={`url(#${uid}-cl)`}>
        <rect x="4" y="4" width="40" height="40" fill={`url(#${uid}-sky)`} />
        {isNight ? (
          <>
            <circle cx="15" cy="14" r="1" fill="#fff4d6" opacity=".85" />
            <circle cx="32" cy="12" r=".8" fill="#fff4d6" opacity=".65" />
            <circle cx="35" cy="20" r="1.1" fill="#fff4d6" opacity=".8" />
            <circle cx="12" cy="22" r=".7" fill="#fff4d6" opacity=".55" />
            <path d="M24.5 13a6 6 0 1 0 5.5 8.5 4.8 4.8 0 1 1-5.5-8.5z" fill="#f7ebd2" />
          </>
        ) : (
          <>
            <circle cx="24" cy={sunY} r="11" fill={p.glow} opacity=".28" />
            <circle cx="24" cy={sunY} r="5.5" fill={p.glow} opacity=".95" />
          </>
        )}
        {/* quiet silhouette horizon + dome */}
        <path d="M4 35h9l1-3.5 1 3.5h3.5c.8-2.8 3-4.6 5.5-5.6 2.5 1 4.7 2.8 5.5 5.6H34l1-4.5 1 4.5h8V44H4z" fill="#131012" />
        {(phase === 'iftar' || phase === 'night') && (
          <path d="M22.8 35v-2.8a1.2 1.2 0 0 1 2.4 0V35z" fill="#f2c879" opacity=".9" />
        )}
      </g>
    </svg>
  );
}

// 4. Carry: Delicate 8-point star emblem for the hold-to-pray button (replaces plain Unicode heart).
export function StarMoteIcon({ size = 24, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.5l2.1 5.4 5.4 2.1-5.4 2.1L12 17.5l-2.1-5.4L4.5 10l5.4-2.1L12 2.5z" fill="currentColor" opacity=".92" />
      <path d="M18.2 15.2l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" fill="currentColor" opacity=".65" />
      <circle cx="6.2" cy="17.2" r="1.1" fill="currentColor" opacity=".5" />
    </svg>
  );
}

// 5. Carry completion: Glowing Ramadan lantern with radiating golden starlight.
export function LanternBlessingIllus({ size = 116 }) {
  return (
    <svg className="illus-lantern" width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="lb-glow" cx="50%" cy="54%" r="48%">
          <stop offset="0" stopColor="#f5c97a" stopOpacity=".38" />
          <stop offset=".55" stopColor="#cfab83" stopOpacity=".12" />
          <stop offset="1" stopColor="#cfab83" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lb-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e5c694" />
          <stop offset="1" stopColor="#a77d4a" />
        </linearGradient>
      </defs>
      {/* ambient halo */}
      <circle cx="60" cy="64" r="52" fill="url(#lb-glow)" />
      {/* thin engraved arch frame behind lantern */}
      <path d="M26 104V58c0-20 15-34 34-44 19 10 34 24 34 44v46" stroke="var(--brass, #CFAB83)" strokeWidth="1" opacity=".24" />
      {/* chain & crown */}
      <path d="M60 12v10" stroke="var(--brass, #CFAB83)" strokeWidth="1.5" strokeLinecap="round" opacity=".7" />
      <circle cx="60" cy="24.5" r="3" stroke="var(--brass, #CFAB83)" strokeWidth="1.5" />
      <path d="M51 34c2-4.5 5-7 9-7s7 2.5 9 7" stroke="var(--brass, #CFAB83)" strokeWidth="1.6" />
      <rect x="46" y="34" width="28" height="3.5" rx="1.75" fill="url(#lb-body)" />
      {/* glass body */}
      <path d="M48 37.5l-4.5 34c-.5 3.6 1 7 4 8.8L53 84h14l5.5-3.7c3-1.8 4.5-5.2 4-8.8l-4.5-34H48z" fill="var(--brass, #CFAB83)" fillOpacity=".11" stroke="var(--brass, #CFAB83)" strokeWidth="1.6" strokeLinejoin="round" />
      {/* inner arch lattice */}
      <path d="M52 78V54c0-5 3.5-8.5 8-11 4.5 2.5 8 6 8 11v24" stroke="var(--brass, #CFAB83)" strokeWidth="1.2" opacity=".55" />
      {/* warm flame */}
      <ellipse cx="60" cy="61" rx="9" ry="12" fill="#f7d38c" opacity=".25" />
      <path d="M60 51c3 4 4.2 6.8 4.2 9.4a4.2 4.2 0 1 1-8.4 0c0-2.6 1.2-5.4 4.2-9.4z" fill="#f7d894" />
      <path d="M60 55.5c1.5 2 2.1 3.4 2.1 4.8a2.1 2.1 0 1 1-4.2 0c0-1.4.6-2.8 2.1-4.8z" fill="#fff6e0" />
      {/* base & tassel */}
      <rect x="49" y="84" width="22" height="3.5" rx="1.75" fill="url(#lb-body)" />
      <path d="M54 87.5l6 6.5 6-6.5" stroke="var(--brass, #CFAB83)" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="60" cy="97" r="2" fill="var(--brass, #CFAB83)" opacity=".8" />
      {/* twinkling stars */}
      <path className="illus-tw" d="M24 44l1.5 3.8 3.8 1.5-3.8 1.5L24 54.6l-1.5-3.8-3.8-1.5 3.8-1.5z" fill="var(--brass, #CFAB83)" opacity=".8" />
      <path className="illus-tw" style={{ animationDelay: '1.1s' }} d="M96 38l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="var(--brass, #CFAB83)" opacity=".75" />
      <circle cx="32" cy="72" r="1.4" fill="var(--brass, #CFAB83)" opacity=".55" />
      <circle cx="91" cy="68" r="1.6" fill="var(--brass, #CFAB83)" opacity=".6" />
    </svg>
  );
}

// 6. Quiet / Empty state: Carved arch overlooking a quiet twilight dome & crescent moon.
export function TwilightHorizonIllus({ size = 136 }) {
  return (
    <svg className="illus-horizon" width={size} height={size} viewBox="0 0 140 132" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="th-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#262544" stopOpacity=".75" />
          <stop offset=".6" stopColor="#72485c" stopOpacity=".55" />
          <stop offset="1" stopColor="#df985c" stopOpacity=".45" />
        </linearGradient>
        <clipPath id="th-arch">
          <path d="M24 114V58c0-20 18-34 46-46 28 12 46 26 46 46v56H24z" />
        </clipPath>
      </defs>
      {/* outer stepped arch */}
      <path d="M18 118V56c0-23 20-38 52-50 32 12 52 27 52 50v62" stroke="var(--brass, #CFAB83)" strokeWidth="1.2" opacity=".32" />
      <path d="M24 114V58c0-20 18-34 46-46 28 12 46 26 46 46v56H24z" fill="url(#th-sky)" stroke="var(--brass, #CFAB83)" strokeWidth="1.4" strokeOpacity=".55" />
      <g clipPath="url(#th-arch)">
        {/* warm horizon glow */}
        <ellipse cx="70" cy="102" rx="44" ry="18" fill="#f2b86b" opacity=".28" />
        {/* crescent moon */}
        <path d="M52 38a9.5 9.5 0 1 0 8.8 13.6 7.6 7.6 0 1 1-8.8-13.6z" fill="#f5e3be" opacity=".9" />
        {/* stars */}
        <path className="illus-tw" d="M88 38l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#f7ebd2" opacity=".85" />
        <circle cx="76" cy="54" r="1.2" fill="#f7ebd2" opacity=".6" />
        <circle cx="96" cy="58" r="1" fill="#f7ebd2" opacity=".5" />
        {/* quiet mosque skyline */}
        <path d="M24 102h18v-14l2.5-6 2.5 6v14h8c2-8 7.5-13.5 15-16.5 7.5 3 13 8.5 15 16.5h8v-14l2.5-6 2.5 6v14h18v14H24z" fill="var(--bg-deep, #0e0c0b)" fillOpacity=".82" />
        <path d="M70 85.5v-5" stroke="var(--brass, #CFAB83)" strokeWidth="1.2" opacity=".7" />
        {/* single warm lit doorway */}
        <path d="M67 102v-6.5a3 3 0 0 1 6 0V102z" fill="#f2c879" opacity=".85" />
      </g>
      {/* sill */}
      <path d="M14 118h112" stroke="var(--brass, #CFAB83)" strokeWidth="1.5" strokeLinecap="round" opacity=".5" />
    </svg>
  );
}

// 7. My Duas empty state: Folded parchment note resting under a pointed arch and crescent.
export function EmptyDuaIllus({ size = 148 }) {
  return (
    <svg className="illus-empty" width={size} height={size * 0.88} viewBox="0 0 160 140" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="ed-glow" cx="50%" cy="55%" r="48%">
          <stop offset="0" stopColor="#cfab83" stopOpacity=".22" />
          <stop offset="1" stopColor="#cfab83" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="80" cy="74" r="62" fill="url(#ed-glow)" />
      {/* faint arch halo */}
      <path d="M30 120V64c0-24 22-40 50-52 28 12 50 28 50 52v56" stroke="var(--brass, #CFAB83)" strokeWidth="1.2" opacity=".28" />
      <path d="M38 118V66c0-20 18-34 42-44 24 10 42 24 42 44v52" stroke="var(--brass, #CFAB83)" strokeWidth=".8" strokeDasharray="3 4" opacity=".28" />
      {/* crescent at apex */}
      <path d="M79 27a6.5 6.5 0 1 0 6 9.3 5.2 5.2 0 1 1-6-9.3z" fill="var(--brass, #CFAB83)" opacity=".85" />
      {/* tilted parchment note card */}
      <g transform="rotate(-3 80 78)">
        <rect x="44" y="48" width="72" height="58" rx="7" fill="var(--card-top, #232220)" stroke="var(--brass, #CFAB83)" strokeWidth="1.4" strokeOpacity=".6" />
        <path d="M55 64h34M55 74h48M55 84h28" stroke="var(--brass, #CFAB83)" strokeWidth="1.6" strokeLinecap="round" opacity=".5" />
        {/* wax seal on note */}
        <circle cx="101" cy="91" r="10.5" fill="var(--brass, #CFAB83)" fillOpacity=".24" stroke="var(--brass, #CFAB83)" strokeWidth="1.4" />
        <circle cx="101" cy="91" r="7" stroke="var(--brass, #CFAB83)" strokeWidth=".9" opacity=".6" />
        <path d="M101 87.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="var(--brass, #CFAB83)" />
      </g>
      {/* gentle botanical sprigs flanking the base */}
      <path d="M24 116c8-1 14-5 19-11M32 113c-2-4-1-8 2-10M136 116c-8-1-14-5-19-11M128 113c2-4 1-8-2-10" stroke="var(--brass, #CFAB83)" strokeWidth="1.2" strokeLinecap="round" opacity=".45" />
      <path d="M26 122h108" stroke="var(--brass, #CFAB83)" strokeWidth="1.2" strokeLinecap="round" opacity=".32" />
    </svg>
  );
}

// 8. Profile: Geometric 8-point rosette brass medallion (replaces generic person silhouette).
export function RosetteEmblem({ size = 46 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      {/* outer beaded ring */}
      <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="1" strokeDasharray="1.8 3.2" opacity=".55" />
      <circle cx="24" cy="24" r="17.5" stroke="currentColor" strokeWidth="1.2" opacity=".7" />
      {/* 8-point Islamic star (two rotated squares) */}
      <rect x="13.5" y="13.5" width="21" height="21" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="13.5" y="13.5" width="21" height="21" rx="1.5" stroke="currentColor" strokeWidth="1.4" transform="rotate(45 24 24)" />
      {/* inner circle + crescent */}
      <circle cx="24" cy="24" r="7.2" fill="currentColor" fillOpacity=".14" stroke="currentColor" strokeWidth="1.1" />
      <path d="M25.2 19.6a4.5 4.5 0 1 0 3.2 7.2 3.6 3.6 0 1 1-3.2-7.2z" fill="currentColor" />
    </svg>
  );
}

// 9. Laylat al-Qadr empty list: Crescent & three delicate stars.
export function QadrCrescentIllus({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="26" fill="var(--brass, #CFAB83)" fillOpacity=".08" />
      <path d="M31 15a16 16 0 1 0 14.5 22.8 12.8 12.8 0 1 1-14.5-22.8z" fill="var(--brass, #CFAB83)" opacity=".85" />
      <path className="illus-tw" d="M43 18l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="var(--brass, #CFAB83)" />
      <circle cx="48" cy="30" r="1.4" fill="var(--brass, #CFAB83)" opacity=".65" />
      <circle cx="38" cy="14" r="1.1" fill="var(--brass, #CFAB83)" opacity=".5" />
    </svg>
  );
}
