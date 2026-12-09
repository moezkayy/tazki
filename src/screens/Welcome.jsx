import { useState } from 'react';
import { countryAt, CITIES } from '../geo.js';
import Globe3D, { supportsWebGL } from '../Globe3D.jsx';
import Globe from '../Globe.jsx';
import { ArchWindow, useSize } from '../ornament.jsx';

// Feel the idea first; the location question comes after.
export default function Welcome({ onDone, joining }) {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [ref, { w }] = useSize();
  const width = Math.max(260, Math.min(w || 335, 460, (window.innerHeight - 330) / 1.18 + 200));
  const size = width - 54;

  function locate() {
    if (!navigator.geolocation) { setErr('Location is not available. Pick your city instead.'); return; }
    setBusy(true); setErr('');
    navigator.geolocation.getCurrentPosition(
      (p) => onDone({ lat: p.coords.latitude, lng: p.coords.longitude, country: countryAt(p.coords.longitude, p.coords.latitude), city: null }),
      () => { setBusy(false); setErr('Location was not shared. Pick your city instead.'); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 3600e3 },
    );
  }

  return (
    <div className="welcome">
      <div className="welcome-inner">
        <div className="welcome-globe" ref={ref}>
          <ArchWindow width={width}>
            {supportsWebGL ? <Globe3D size={size} center={[40, 18]} cities={false} /> : <Globe size={size} center={[40, 18]} />}
          </ArchWindow>
        </div>
        <div className="welcome-copy">
          <div className="brand"><img src="/icon.svg" alt="" /><span>Tazki</span></div>
          {step === 0 ? (
            <>
              <h1>Let your dua travel.</h1>
              <p className="lede">Share a dua anonymously. As the sun sets across the world, Muslims carry it into their iftar.</p>
              {joining && <p className="note">You were invited to a private circle. You’ll join it in a moment.</p>}
              <button className="primary" onClick={() => setStep(1)}>Begin your journey</button>
            </>
          ) : (
            <>
              <h1>Where do you break your fast?</h1>
              <p className="lede">So Tazki knows your Maghrib, and when to have duas ready for you.</p>
              <button className="primary" onClick={locate} disabled={busy}>{busy ? 'Finding your Maghrib…' : 'Use my location'}</button>
              <label className="field">
                <span>Or choose a city</span>
                <select defaultValue="" onChange={(e) => {
                  const c = CITIES[Number(e.target.value)];
                  if (c) onDone({ city: c[0], country: c[1], lat: c[2], lng: c[3] });
                }}>
                  <option value="" disabled>Nearest city</option>
                  {CITIES.map((c, i) => <option key={c[0]} value={i}>{c[0]}, {c[1]}</option>)}
                </select>
              </label>
              {err && <p className="error">{err}</p>}
              <p className="fine">No account, no name. Your location is stored rounded to about 50 km.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
