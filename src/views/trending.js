import { qs, html, withLoader } from '../utils.js';
import { trendingMovies, getGenres } from '../api.js';
import { movieCard, bindCardActions, errorBox } from '../ui.js';

let genresById = {};

export const renderTrending = async () => {
  const app = qs('#app');
  app.innerHTML = html`
    <section class="container">
      <div class="controls-row" style="margin-bottom:var(--gap)">
        <select id="window">
          <option value="day">היום</option>
          <option value="week" selected>השבוע</option>
        </select>
        <button id="reload" class="primary">רענן</button>
      </div>
      <div id="list" class="grid"></div>
      <div class="pagination"><button id="prev">הקודם</button><button id="next">הבא</button></div>
    </section>`;

  if (!Object.keys(genresById).length) {
    const { genres } = await getGenres();
    genresById = Object.fromEntries(genres.map(g=>[g.id,g.name]));
  }

  let page = 1;
  const run = async () => {
    const host = qs('#list');
    const w = qs('#window').value;
    await withLoader(host, async () => {
      try {
        const data = await trendingMovies(w, page);
        host.innerHTML = data.results.map(m=>movieCard(m, genresById)).join('');
        bindCardActions(host, (id)=>location.hash = `#/movie/${id}`);
      } catch (e) { host.innerHTML = errorBox('שגיאה בטעינת רשימת הטרנדינג'); }
    });
  };

  qs('#reload').addEventListener('click', ()=>{ page=1; run(); });
  qs('#next').addEventListener('click', ()=>{ page++; run(); });
  qs('#prev').addEventListener('click', ()=>{ page=Math.max(1, page-1); run(); });

  run();
};