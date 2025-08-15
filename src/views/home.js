import { qs, html, withLoader } from '../utils.js';
import { searchMovies, discoverMovies, getGenres, trendingMovies } from '../api.js';
import { movieCard, bindCardActions, emptyState, errorBox } from '../ui.js';

let genresById = {};
let selectedGenre = '';

export const renderHome = async () => {
  const app = qs('#app');

  app.innerHTML = html`
    <!-- HERO -->
    <section class="hero">
      <div class="hero-inner">
        <h1>גלו את ההרפתקה הקולנועית הבאה</h1>
        <div class="searchbar">
          <input id="q" placeholder="חפשו סרט, שחקן או ז׳אנר…" aria-label="שדה חיפוש סרטים" />
          <button id="go" class="primary" aria-label="חיפוש">🔍</button>
        </div>
      </div>
    </section>

    <!-- GENRE CHIPS -->
    <nav id="chipbar" class="chipbar" aria-label="ז׳אנרים"></nav>

    <!-- FEATURED / TRENDING ROW -->
    <section class="section">
      <div class="row-head">
        <h3 style="margin:0">נבחרים & טרנדינג עכשיו</h3>
        <div class="pagination"><button id="prev">הקודם</button><button id="next">הבא</button></div>
      </div>
      <div id="trendingRow" class="row-scroll"></div>
    </section>

    <!-- HOW IT WORKS + ADVANCED SEARCH -->
    <section class="section">
      <div class="how-card">
        <h3 style="margin:0 0 8px">איך Movie Finder עובד</h3>
        <ul>
          <li>חפש/י סרטים</li>
          <li>ראה/י פרטים מלאים, שחקנים ודירוג</li>
          <li>נהל/י מועדפים ושמור/י הערות</li>
          <li>חדד/י חיפוש עם סינונים מתקדמים</li>
        </ul>
        <div class="cta-row">
          <button id="toggle-advanced" class="primary">חיפוש מתקדם</button>
          <a href="#/favorites" class="primary" style="display:inline-block; padding:8px 12px; border:1px solid #2b2b35; border-radius:10px;">צפו במועדפים</a>
        </div>

        <div id="advanced" class="controls" style="display:none">
          <div class="controls-row">
            <select id="year"><option value="">שנה</option>${[...Array(70)].map((_,i)=>{const y=2025-i; return `<option value="${y}">${y}</option>`}).join('')}</select>
            <select id="genre"><option value="">ז׳אנר</option></select>
            <select id="sort">
              <option value="">מיון</option>
              <option value="popularity.desc">פופולריות ↓</option>
              <option value="vote_average.desc">דירוג ↓</option>
              <option value="primary_release_date.desc">שנה ↓</option>
            </select>
            <select id="rating">
              <option value="">מינימום ⭐</option>
              ${[9,8,7,6,5].map(v=>`<option value="${v}">${v}+</option>`).join('')}
            </select>
            <button id="go-adv" class="primary">סנן</button>
          </div>
        </div>
      </div>
    </section>

    <!-- RESULTS GRID (מופיע כשמחפשים/מסננים) -->
    <section class="section">
      <div id="results" class="grid"></div>
    </section>

    <!-- NEWSLETTER (UI בלבד) -->
    <section class="section newsletter">
      <h3>Movie Finder</h3>
      <p>השאר/י מעודכן/ת בהוצאות חדשות!</p>
      <form id="nl">
        <input type="email" id="nl-email" placeholder="כתובת מייל" required />
        <button class="primary">Subscribe</button>
      </form>
      <small id="nlMsg"></small>
    </section>
  `;

  // ---- Genres → chips + advanced select
  const chipbar = qs('#chipbar');
  const genreSel = qs('#genre');
  if (!Object.keys(genresById).length) {
    const { genres } = await getGenres();
    genresById = Object.fromEntries(genres.map(g=>[g.id,g.name]));
    genreSel.insertAdjacentHTML('beforeend', genres.map(g=>`<option value="${g.id}">${g.name}</option>`).join(''));
    chipbar.innerHTML = genres.slice(0, 16).map(g => `<button class="chip" data-genre="${g.id}">${g.name}</button>`).join('');
  }

  chipbar.addEventListener('click', (e)=>{
    const chip = e.target.closest('.chip'); if (!chip) return;
    [...chipbar.querySelectorAll('.chip')].forEach(c=>c.classList.remove('active'));
    chip.classList.add('active');
    selectedGenre = chip.dataset.genre;
    // פותחים חיפוש מתקדם ומבצעים Discover עם הז׳אנר
    showAdvanced(true);
    qs('#genre').value = selectedGenre;
    page = 1; fetchAndRender();
  });

  // ---- Trending row with paging
  let page = 1;
  const trendingHost = qs('#trendingRow');
  const loadTrending = async () => {
    await withLoader(trendingHost, async () => {
      try {
        const data = await trendingMovies('week', page);
        trendingHost.innerHTML = data.results.map(m => movieCard(m, genresById)).join('');
        bindCardActions(trendingHost, (id)=>location.hash = `#/movie/${id}`);
      } catch (e) { trendingHost.innerHTML = errorBox('שגיאה בטעינת הטרנדינג'); }
    });
  };
  qs('#next').addEventListener('click', ()=>{ page++; loadTrending(); });
  qs('#prev').addEventListener('click', ()=>{ page = Math.max(1, page-1); loadTrending(); });
  loadTrending();

  // ---- Advanced panel toggle
  const advanced = qs('#advanced');
  const showAdvanced = (open) => { advanced.style.display = open ? '' : 'none'; };
  qs('#toggle-advanced').addEventListener('click', ()=>showAdvanced(advanced.style.display==='none'));

  // ---- Search/Discover results
  const resultsHost = qs('#results');

  const fetchAndRender = async () => {
    const q = qs('#q').value.trim();
    const year = qs('#year').value || undefined;
    const with_genres = qs('#genre').value || undefined;
    const sort_by = qs('#sort').value || undefined;
    const vote_average_gte = qs('#rating').value || undefined;

    await withLoader(resultsHost, async () => {
      try {
        let data;
        if (q && q.length >= 3) data = await searchMovies({ query: q, page: 1, year });
        else data = await discoverMovies({ page: 1, year, with_genres, sort_by, vote_average_gte });
        resultsHost.innerHTML = (data.results?.length)
          ? data.results.map(m=>movieCard(m, genresById)).join('')
          : emptyState('לא נמצאו תוצאות.');
        bindCardActions(resultsHost, (id)=>location.hash = `#/movie/${id}`);
      } catch (e) { resultsHost.innerHTML = errorBox('אירעה שגיאה בטעינה. נסו שוב.'); }
    });
  };

  // חיפוש מהיר מכפתורי ה-UI
  qs('#go').addEventListener('click', ()=>{ showAdvanced(true); fetchAndRender(); });
  qs('#q').addEventListener('keydown', (e)=>{ if (e.key==='Enter') { showAdvanced(true); fetchAndRender(); } });
  qs('#go-adv').addEventListener('click', ()=>{ fetchAndRender(); });

  // ---- Newsletter (UI בלבד)
  qs('#nl').addEventListener('submit', (e)=>{ e.preventDefault(); qs('#nlMsg').textContent = 'תודה! נתראה בעדכונים 🎬'; });
};
