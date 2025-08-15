import { qs, html, withLoader } from '../utils.js';
import { searchMovies, discoverMovies, getGenres } from '../api.js';
import { movieCard, bindCardActions, emptyState, errorBox } from '../ui.js';

let genresById = {};
let page = 1;

export const renderSearch = async () => {
  const app = qs('#app');
  app.innerHTML = html`
    <section class="container">
      <h2>Search Results</h2>
      <div class="controls-row" style="margin-bottom:var(--gap)">
        <input id="q" placeholder="Search for movies… (min 3 chars)" />
        <select id="year"><option value="">Year</option>
          ${[...Array(70)].map((_,i)=>{const y=2025-i; return `<option value="${y}">${y}</option>`}).join('')}
        </select>
        <select id="genre"><option value="">Genre</option></select>
        <select id="sort">
          <option value="">Sort</option>
          <option value="popularity.desc">Popularity ↓</option>
          <option value="vote_average.desc">Rating ↓</option>
          <option value="primary_release_date.desc">Year ↓</option>
        </select>
        <select id="rating">
          <option value="">Min ⭐</option>
          ${[9,8,7,6,5].map(v=>`<option value="${v}">${v}+</option>`).join('')}
        </select>
        <button id="go" class="primary">Search</button>
      </div>
      <div id="results" class="grid"></div>
      <div class="pagination"><button id="prev">Prev</button><button id="next">Next</button></div>
    </section>
  `;

  if (!Object.keys(genresById).length) {
    const { genres } = await getGenres();
    genresById = Object.fromEntries(genres.map(g=>[g.id,g.name]));
    qs('#genre').insertAdjacentHTML('beforeend', genres.map(g=>`<option value="${g.id}">${g.name}</option>`).join(''));
  }

  const fetchAndRender = async () => {
    const q = qs('#q').value.trim();
    const year = qs('#year').value || undefined;
    const with_genres = qs('#genre').value || undefined;
    const sort_by = qs('#sort').value || undefined;
    const vote_average_gte = qs('#rating').value || undefined;

    const host = qs('#results');
    await withLoader(host, async () => {
      try {
        let data;
        if (q && q.length >= 3) data = await searchMovies({ query: q, page, year });
        else data = await discoverMovies({ page, year, with_genres, sort_by, vote_average_gte });

        host.innerHTML = data.results?.length
          ? data.results.map(m => movieCard(m, genresById)).join('')
          : emptyState('No results found.');
        bindCardActions(host, (id)=> location.hash = `#/movie/${id}`);
      } catch {
        host.innerHTML = errorBox('Failed to load results.');
      }
    });
  };

  qs('#go').addEventListener('click', ()=>{ page=1; fetchAndRender(); });
  qs('#q').addEventListener('keydown', (e)=>{ if (e.key==='Enter'){ e.preventDefault(); page=1; fetchAndRender(); }});
  qs('#next').addEventListener('click', ()=>{ page++; fetchAndRender(); });
  qs('#prev').addEventListener('click', ()=>{ page=Math.max(1, page-1); fetchAndRender(); });

  fetchAndRender(); // טעינה ראשונית
};
