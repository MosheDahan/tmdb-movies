import { qs, html } from '../utils.js';
import { listFavorites, clearFavs, removeFav } from '../storage.js';
import { movieCard, bindCardActions, emptyState } from '../ui.js';

export const renderFavorites = () => {
  const app = qs('#app');
  app.innerHTML = html`
    <section class="container">
      <div class="controls-row" style="margin-bottom:var(--gap)">
        <input id="fq" placeholder="חפש במועדפים…" />
        <button id="clear" class="primary">נקה הכל</button>
      </div>
      <div id="favlist" class="grid"></div>
    </section>`;

  const render = () => {
    const q = qs('#fq').value.trim().toLowerCase();
    const data = listFavorites().filter(m => (m.title||'').toLowerCase().includes(q));
    const host = qs('#favlist');
    host.innerHTML = data.length ? data.map(m=>movieCard(m,{})).join('') : emptyState('אין סרטים במועדפים');
    bindCardActions(host, (id)=>location.hash = `#/movie/${id}`);
    // Override פעולת fav למסך זה כדי להסיר במקום
    host.addEventListener('click', (e)=>{
      const btn = e.target.closest('button[data-action="fav"]');
      if (!btn) return;
      const card = e.target.closest('.card');
      const id = Number(card?.dataset.id);
      removeFav(id); render();
    });
  };

  qs('#fq').addEventListener('input', render);
  qs('#clear').addEventListener('click', ()=>{ if (confirm('למחוק את כל המועדפים?')) { clearFavs(); render(); } });
  render();
};