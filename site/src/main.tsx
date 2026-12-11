import { hydrateRoot, createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
const el = document.getElementById('root')!;
const app = <App path={location.pathname} />;
if (el.hasChildNodes()) hydrateRoot(el, app); else createRoot(el).render(app);
