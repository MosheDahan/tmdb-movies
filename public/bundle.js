(()=>{"use strict";const e=(e,t="w342")=>e?`https://image.tmdb.org/t/p/${t}${e}`:"",t=(e,t=document)=>t.querySelector(e),a=(e,...t)=>e.map((e,a)=>e+(t[a]??"")).join(""),i=async(e,a)=>{const i=t("#loader-tpl").content.firstElementChild.cloneNode(!0);e.appendChild(i);try{return await a()}finally{i.remove()}},n="https://api.themoviedb.org/3";let o;const s=async e=>{o&&o.abort(),o=new AbortController;const t=await fetch(e,{signal:o.signal,headers:{Accept:"application/json"}});if(!t.ok)throw new Error("Network error");return t.json()},r=()=>s(`${n}/genre/movie/list?api_key=&language=he`),l=({query:e,page:t=1,year:a,with_genres:i,sort_by:o})=>{const r=new URLSearchParams({api_key:"",query:e,page:t,include_adult:"false",language:"he"});return a&&r.set("year",a),s(!i&&!o||e?`${n}/search/movie?${r}`:`${n}/discover/movie?${new URLSearchParams({api_key:"",page:t,with_genres:i,sort_by:o,language:"he",include_adult:"false",primary_release_year:a||""})}`)},c=({page:e=1,year:t,with_genres:a,sort_by:i,vote_average_gte:o})=>{const r=new URLSearchParams({api_key:"",page:e,language:"he",include_adult:"false"});return t&&r.set("primary_release_year",t),a&&r.set("with_genres",a),i&&r.set("sort_by",i),o&&r.set("vote_average.gte",o),s(`${n}/discover/movie?${r}`)},d=(e="week",t=1)=>s(`${n}/trending/movie/${e}?api_key=&page=${t}&language=he`),v=e=>s(`${n}/movie/${e}?api_key=&language=he`),p=e=>s(`${n}/movie/${e}/credits?api_key=&language=he`),u="tmdb:favorites:v1",g="tmdb:notes:v1",m=()=>JSON.parse(localStorage.getItem(u)||"[]"),y=e=>localStorage.setItem(u,JSON.stringify(e)),h=e=>m().some(t=>t.id===e),b=e=>{h(e.id)||y([...m(),e])},w=e=>y(m().filter(t=>t.id!==e)),$=(t,i={})=>a`
  <article class="card" data-id="${t.id}">
    <img alt="Poster" loading="lazy" src="${e(t.poster_path,"w342")||""}" onerror="this.style.display='none'" />
    <div class="content">
      <div class="title">${t.title||t.name}</div>
      <div class="meta">
        <span>${(t.release_date||"").slice(0,4)||"—"}</span>
        <span>⭐ ${t.vote_average?.toFixed?.(1)??"—"}</span>
      </div>
      <div class="meta">
        ${(t.genre_ids||[]).slice(0,3).map(e=>`<span class="tag">${i[e]||e}</span>`).join("")}
      </div>
      <div class="actions">
        <button class="icon" data-action="details">פרטים</button>
        <button class="icon" data-action="fav">${h(t.id)?"הסר ממועדפים":"הוסף למועדפים"}</button>
      </div>
    </div>
  </article>`,L=e=>`<div class="empty">${e}</div>`,f=e=>`<div class="error">${e}</div>`,_=(e,t)=>{e.addEventListener("click",e=>{const a=e.target.closest("button[data-action]");if(!a)return;const i=e.target.closest(".card"),n=Number(i?.dataset.id),o=a.dataset.action;"details"===o&&t?.(n),"fav"===o&&(h(n)?(w(n),a.textContent="הוסף למועדפים"):(b({id:n,title:i.querySelector(".title")?.textContent||"",poster_path:i.querySelector("img")?.getAttribute("src")?.replace(/^.*\/(w\d+)(?=\/)/,""),vote_average:0}),a.textContent="הסר ממועדפים"))})};let E={},k="",S={},x={},M=1;const T=[{path:/^#\/?$/,view:async()=>{t("#app").innerHTML=a`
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
            <select id="year"><option value="">שנה</option>${[...Array(70)].map((e,t)=>{const a=2025-t;return`<option value="${a}">${a}</option>`}).join("")}</select>
            <select id="genre"><option value="">ז׳אנר</option></select>
            <select id="sort">
              <option value="">מיון</option>
              <option value="popularity.desc">פופולריות ↓</option>
              <option value="vote_average.desc">דירוג ↓</option>
              <option value="primary_release_date.desc">שנה ↓</option>
            </select>
            <select id="rating">
              <option value="">מינימום ⭐</option>
              ${[9,8,7,6,5].map(e=>`<option value="${e}">${e}+</option>`).join("")}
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
  `;const e=t("#chipbar"),n=t("#genre");if(!Object.keys(E).length){const{genres:t}=await r();E=Object.fromEntries(t.map(e=>[e.id,e.name])),n.insertAdjacentHTML("beforeend",t.map(e=>`<option value="${e.id}">${e.name}</option>`).join("")),e.innerHTML=t.slice(0,16).map(e=>`<button class="chip" data-genre="${e.id}">${e.name}</button>`).join("")}e.addEventListener("click",a=>{const i=a.target.closest(".chip");i&&([...e.querySelectorAll(".chip")].forEach(e=>e.classList.remove("active")),i.classList.add("active"),k=i.dataset.genre,u(!0),t("#genre").value=k,o=1,m())});let o=1;const s=t("#trendingRow"),v=async()=>{await i(s,async()=>{try{const e=await d("week",o);s.innerHTML=e.results.map(e=>$(e,E)).join(""),_(s,e=>location.hash=`#/movie/${e}`)}catch(e){s.innerHTML=f("שגיאה בטעינת הטרנדינג")}})};t("#next").addEventListener("click",()=>{o++,v()}),t("#prev").addEventListener("click",()=>{o=Math.max(1,o-1),v()}),v();const p=t("#advanced"),u=e=>{p.style.display=e?"":"none"};t("#toggle-advanced").addEventListener("click",()=>u("none"===p.style.display));const g=t("#results"),m=async()=>{const e=t("#q").value.trim(),a=t("#year").value||void 0,n=t("#genre").value||void 0,o=t("#sort").value||void 0,s=t("#rating").value||void 0;await i(g,async()=>{try{let t;t=e&&e.length>=3?await l({query:e,page:1,year:a}):await c({page:1,year:a,with_genres:n,sort_by:o,vote_average_gte:s}),g.innerHTML=t.results?.length?t.results.map(e=>$(e,E)).join(""):L("לא נמצאו תוצאות."),_(g,e=>location.hash=`#/movie/${e}`)}catch(e){g.innerHTML=f("אירעה שגיאה בטעינה. נסו שוב.")}})};t("#go").addEventListener("click",()=>{u(!0),m()}),t("#q").addEventListener("keydown",e=>{"Enter"===e.key&&(u(!0),m())}),t("#go-adv").addEventListener("click",()=>{m()}),t("#nl").addEventListener("submit",e=>{e.preventDefault(),t("#nlMsg").textContent="תודה! נתראה בעדכונים 🎬"})}},{path:/^#\/search\/?$/,view:async()=>{if(t("#app").innerHTML=a`
    <section class="container">
      <h2>Search Results</h2>
      <div class="controls-row" style="margin-bottom:var(--gap)">
        <input id="q" placeholder="Search for movies… (min 3 chars)" />
        <select id="year"><option value="">Year</option>
          ${[...Array(70)].map((e,t)=>{const a=2025-t;return`<option value="${a}">${a}</option>`}).join("")}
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
          ${[9,8,7,6,5].map(e=>`<option value="${e}">${e}+</option>`).join("")}
        </select>
        <button id="go" class="primary">Search</button>
      </div>
      <div id="results" class="grid"></div>
      <div class="pagination"><button id="prev">Prev</button><button id="next">Next</button></div>
    </section>
  `,!Object.keys(x).length){const{genres:e}=await r();x=Object.fromEntries(e.map(e=>[e.id,e.name])),t("#genre").insertAdjacentHTML("beforeend",e.map(e=>`<option value="${e.id}">${e.name}</option>`).join(""))}const e=async()=>{const e=t("#q").value.trim(),a=t("#year").value||void 0,n=t("#genre").value||void 0,o=t("#sort").value||void 0,s=t("#rating").value||void 0,r=t("#results");await i(r,async()=>{try{let t;t=e&&e.length>=3?await l({query:e,page:M,year:a}):await c({page:M,year:a,with_genres:n,sort_by:o,vote_average_gte:s}),r.innerHTML=t.results?.length?t.results.map(e=>$(e,x)).join(""):L("No results found."),_(r,e=>location.hash=`#/movie/${e}`)}catch{r.innerHTML=f("Failed to load results.")}})};t("#go").addEventListener("click",()=>{M=1,e()}),t("#q").addEventListener("keydown",t=>{"Enter"===t.key&&(t.preventDefault(),M=1,e())}),t("#next").addEventListener("click",()=>{M++,e()}),t("#prev").addEventListener("click",()=>{M=Math.max(1,M-1),e()}),e()}},{path:/^#\/trending\/?$/,view:async()=>{if(t("#app").innerHTML=a`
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
    </section>`,!Object.keys(S).length){const{genres:e}=await r();S=Object.fromEntries(e.map(e=>[e.id,e.name]))}let e=1;const n=async()=>{const a=t("#list"),n=t("#window").value;await i(a,async()=>{try{const t=await d(n,e);a.innerHTML=t.results.map(e=>$(e,S)).join(""),_(a,e=>location.hash=`#/movie/${e}`)}catch(e){a.innerHTML=f("שגיאה בטעינת רשימת הטרנדינג")}})};t("#reload").addEventListener("click",()=>{e=1,n()}),t("#next").addEventListener("click",()=>{e++,n()}),t("#prev").addEventListener("click",()=>{e=Math.max(1,e-1),n()}),n()}},{path:/^#\/favorites\/?$/,view:()=>{t("#app").innerHTML=a`
    <section class="container">
      <div class="controls-row" style="margin-bottom:var(--gap)">
        <input id="fq" placeholder="חפש במועדפים…" />
        <button id="clear" class="primary">נקה הכל</button>
      </div>
      <div id="favlist" class="grid"></div>
    </section>`;const e=()=>{const a=t("#fq").value.trim().toLowerCase(),i=m().filter(e=>(e.title||"").toLowerCase().includes(a)),n=t("#favlist");n.innerHTML=i.length?i.map(e=>$(e,{})).join(""):L("אין סרטים במועדפים"),_(n,e=>location.hash=`#/movie/${e}`),n.addEventListener("click",t=>{if(!t.target.closest('button[data-action="fav"]'))return;const a=t.target.closest(".card"),i=Number(a?.dataset.id);w(i),e()})};t("#fq").addEventListener("input",e),t("#clear").addEventListener("click",()=>{confirm("למחוק את כל המועדפים?")&&(y([]),e())}),e()}},{path:/^#\/movie\/(\d+)\/?$/,view:n=>(async n=>{t("#app").innerHTML=a`<section class="container" id="movie"></section>`;const o=t("#movie");await i(o,async()=>{try{const[t,i]=await Promise.all([v(n),p(n)]);o.innerHTML=((t,i)=>{return a`
  <section class="movie-hero">
    <div>
      <img alt="Poster" src="${e(t.poster_path,"w500")||""}" onerror="this.style.display='none'"/>
    </div>
    <div>
      <h2>${t.title}</h2>
      <p>${((e,t=120)=>e?.length>t?e.slice(0,t)+"…":e||"")(t.overview,600)}</p>
      <p class="meta">שנה: ${(t.release_date||"").slice(0,4)||"—"} · דירוג: ⭐ ${t.vote_average?.toFixed?.(1)??"—"}</p>
      <div class="credits">
        ${i?.cast?.slice(0,10).map(e=>`<span class="tag">${e.name}</span>`).join("")}
      </div>
      <div class="actions" style="margin-top:10px">
        <button class="icon" data-action="fav">${h(t.id)?"הסר ממועדפים":"הוסף למועדפים"}</button>
      </div>
      <div style="margin-top:12px">
        <label for="note">הערות אישיות:</label>
        <textarea id="note" rows="3" style="width:100%">${n=t.id,JSON.parse(localStorage.getItem(g)||"{}")[n]||""}</textarea>
        <button class="icon" data-action="save-note">שמור הערה</button>
      </div>
    </div>
  </section>`;var n})(t,i),((e,t)=>{e.addEventListener("click",a=>{const i=a.target.closest("button[data-action]");if(!i)return;const n=i.dataset.action;if("fav"===n&&(h(t)?w(t):b({id:t}),e.querySelector('[data-action="fav"]').textContent=h(t)?"הסר ממועדפים":"הוסף למועדפים"),"save-note"===n){const a=e.querySelector("#note")?.value||"";((e,t)=>{const a=JSON.parse(localStorage.getItem(g)||"{}");a[e]=t,localStorage.setItem(g,JSON.stringify(a))})(t,a),i.textContent="נשמר ✓",setTimeout(()=>i.textContent="שמור הערה",1200)}},{once:!1})})(o,n)}catch(e){o.innerHTML=f("לא ניתן לטעון את פרטי הסרט")}})})(Number(n[1]))}];document.addEventListener("DOMContentLoaded",()=>{const e=()=>{const e=location.hash||"#/";for(const t of T){const a=e.match(t.path);if(a)return t.view(a)}location.hash="#/"};window.addEventListener("hashchange",e),e()})})();
//# sourceMappingURL=bundle.js.map