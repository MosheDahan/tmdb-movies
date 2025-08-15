import { IMG, html, truncate } from './utils.js';
import { isFav, addFav, removeFav, getNote, setNote } from './storage.js';

export const movieCard = (m, genresById={}) => html`
  <article class="card" data-id="${m.id}">
    <img alt="Poster" loading="lazy" src="${IMG(m.poster_path,'w342') || ''}" onerror="this.style.display='none'" />
    <div class="content">
      <div class="title">${m.title || m.name}</div>
      <div class="meta">
        <span>${(m.release_date||'').slice(0,4) || '—'}</span>
        <span>⭐ ${m.vote_average?.toFixed?.(1) ?? '—'}</span>
      </div>
      <div class="meta">
        ${(m.genre_ids||[]).slice(0,3).map(id=>`<span class="tag">${genresById[id]||id}</span>`).join('')}
      </div>
      <div class="actions">
        <button class="icon" data-action="details">פרטים</button>
        <button class="icon" data-action="fav">${isFav(m.id)?'הסר ממועדפים':'הוסף למועדפים'}</button>
      </div>
    </div>
  </article>`;

export const movieHero = (m, credits) => html`
  <section class="movie-hero">
    <div>
      <img alt="Poster" src="${IMG(m.poster_path,'w500') || ''}" onerror="this.style.display='none'"/>
    </div>
    <div>
      <h2>${m.title}</h2>
      <p>${truncate(m.overview, 600)}</p>
      <p class="meta">שנה: ${(m.release_date||'').slice(0,4) || '—'} · דירוג: ⭐ ${m.vote_average?.toFixed?.(1) ?? '—'}</p>
      <div class="credits">
        ${credits?.cast?.slice(0,10).map(c=>`<span class="tag">${c.name}</span>`).join('')}
      </div>
      <div class="actions" style="margin-top:10px">
        <button class="icon" data-action="fav">${isFav(m.id)?'הסר ממועדפים':'הוסף למועדפים'}</button>
      </div>
      <div style="margin-top:12px">
        <label for="note">הערות אישיות:</label>
        <textarea id="note" rows="3" style="width:100%">${getNote(m.id)}</textarea>
        <button class="icon" data-action="save-note">שמור הערה</button>
      </div>
    </div>
  </section>`;

export const emptyState = (msg) => `<div class="empty">${msg}</div>`;
export const errorBox = (msg) => `<div class="error">${msg}</div>`;

export const bindCardActions = (root, onDetails) => {
  root.addEventListener('click', (e)=>{
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const card = e.target.closest('.card');
    const id = Number(card?.dataset.id);
    const action = btn.dataset.action;
    if (action==='details') onDetails?.(id);
    if (action==='fav') {
      // נעדכן את הכפתור במקום
      if (isFav(id)) { removeFav(id); btn.textContent='הוסף למועדפים'; }
      else { addFav({ id, title: card.querySelector('.title')?.textContent || '', poster_path: card.querySelector('img')?.getAttribute('src')?.replace(/^.*\/(w\d+)(?=\/)/,''), vote_average: 0 }); btn.textContent='הסר ממועדפים'; }
    }
  });
};

export const bindDetailsActions = (root, id) => {
  root.addEventListener('click', (e)=>{
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action==='fav') { if (isFav(id)) removeFav(id); else addFav({ id }); root.querySelector('[data-action="fav"]').textContent = isFav(id)?'הסר ממועדפים':'הוסף למועדפים'; }
    if (action==='save-note') { const val = root.querySelector('#note')?.value||''; setNote(id, val); btn.textContent='נשמר ✓'; setTimeout(()=>btn.textContent='שמור הערה', 1200); }
  }, { once:false });
};