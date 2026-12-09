import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import AssetSheet from './AssetSheet.jsx';
import { installOrnament } from './ornament.jsx';
installOrnament();
import './styles.css';
import './night.css';

// Preview of the night look: ?look=night turns it on, ?look=classic turns it off.
const look = new URLSearchParams(location.search).get('look');
if (look) localStorage.setItem('tazki.look', look);
const theme = new URLSearchParams(location.search).get('theme');
if (theme === 'light' || theme === 'dark') localStorage.setItem('tazki.theme', JSON.stringify(theme));
if ((look || localStorage.getItem('tazki.look')) === 'night') document.documentElement.dataset.look = 'night';

createRoot(document.getElementById('root')).render(new URLSearchParams(location.search).has('assets') ? <AssetSheet /> : <App />);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
