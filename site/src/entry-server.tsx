import { renderToString } from 'react-dom/server';
import App from './App';
import { headFor } from './lib/seo';
export { routes, href } from './lib/routes';
export { site } from './lib/site';
export const render = (path: string) => ({ html: renderToString(<App path={path} />), head: headFor(path) });
