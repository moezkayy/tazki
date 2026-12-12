import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import AssetSheet from './AssetSheet.jsx';
import { installOrnament } from './ornament.jsx';
installOrnament();
import './styles.css';
import './night.css';
import './mobile.css';
import './phone.css';

// Default to the frosted-glass night/sky look (?look=classic still opts out if needed).
const q = new URLSearchParams(location.search);
const look = q.get('look');
if (look) localStorage.setItem('tazki.look', look);
const theme = q.get('theme');
if (theme === 'light' || theme === 'dark') localStorage.setItem('tazki.theme_v2', JSON.stringify(theme));
if ((look || localStorage.getItem('tazki.look') || 'night') === 'classic') {
  delete document.documentElement.dataset.look;
} else {
  document.documentElement.dataset.look = 'night';
}

createRoot(document.getElementById('root')).render(q.has('assets') ? <AssetSheet /> : <App />);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
