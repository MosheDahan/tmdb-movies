import { renderHome } from './views/home.js';
import { renderTrending } from './views/trending.js';
import { renderFavorites } from './views/favorites.js';
import { renderMovie } from './views/movie.js';
import { renderSearch } from './views/search.js';

const routes = [
  { path: /^#\/?$/, view: renderHome },
  { path: /^#\/search\/?$/, view: renderSearch },  // ← חדש
  { path: /^#\/trending\/?$/, view: renderTrending },
  { path: /^#\/favorites\/?$/, view: renderFavorites },
  { path: /^#\/movie\/(\d+)\/?$/, view: (params) => renderMovie(Number(params[1])) },
];

export const initRouter = () => {
  const onRoute = () => {
    const hash = location.hash || '#/';
    for (const r of routes) {
      const m = hash.match(r.path);
      if (m) { return r.view(m); }
    }
    location.hash = '#/';
  };
  window.addEventListener('hashchange', onRoute);
  onRoute();
};