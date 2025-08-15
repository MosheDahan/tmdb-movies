import { qs, html, withLoader } from '../utils.js';
import { movieDetails, movieCredits } from '../api.js';
import { movieHero, bindDetailsActions, errorBox } from '../ui.js';

export const renderMovie = async (id) => {
  const app = qs('#app');
  app.innerHTML = html`<section class="container" id="movie"></section>`;
  const host = qs('#movie');

  await withLoader(host, async () => {
    try {
      const [m, c] = await Promise.all([ movieDetails(id), movieCredits(id) ]);
      host.innerHTML = movieHero(m, c);
      bindDetailsActions(host, id);
    } catch (e) { host.innerHTML = errorBox('לא ניתן לטעון את פרטי הסרט'); }
  });
};