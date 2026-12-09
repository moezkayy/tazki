import Landmark, { LANDMARK_NAMES } from './landmarks.jsx';
import { Rosette, Crest, DotMap, girihTile } from './ornaments2.jsx';

const NAMES = { makkah: 'Makkah', madinah: 'Madinah', alquds: 'Al-Quds', istanbul: 'Istanbul', lahore: 'Lahore', delhi: 'Delhi',
  islamabad: 'Islamabad', karachi: 'Karachi', kl: 'Kuala Lumpur', dubai: 'Dubai', casablanca: 'Casablanca', cairo: 'Cairo', mosque: 'Any other city' };

export default function AssetSheet() {
  const tile = `url("data:image/svg+xml,${encodeURIComponent(girihTile('#C9AD82'))}")`;
  return (
    <div className="sheet-page">
      <h1>Tazki assets</h1>
      <p>Drawn by hand as vector art. Sharp at any size, recoloured by the theme.</p>
      <h2>Landmarks</h2>
      <div className="sheet-grid">
        {LANDMARK_NAMES.map((n) => <figure key={n}><Landmark name={n} className="lm big" /><figcaption>{NAMES[n]}</figcaption></figure>)}
      </div>
      <h2>Crest</h2>
      <div className="sheet-crest"><Crest /></div>
      <h2>Rosette and girih tile</h2>
      <div className="sheet-row"><Rosette size={160} /><div className="sheet-tile" style={{ backgroundImage: tile }} /></div>
      <h2>Map: the path of a dua</h2>
      <DotMap from={[67, 24.9]} to={[28.9, 41]} />
    </div>
  );
}
