export const IMG = (path, size = 'w342') => path ? `https://image.tmdb.org/t/p/${size}${path}` : '';
export const qs = (sel, el = document) => el.querySelector(sel);
export const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];
export const html = (strings, ...values) => strings.map((s,i)=>s + (values[i] ?? '')).join('');
export const withLoader = async (host, task) => {
  const tpl = qs('#loader-tpl');
  const node = tpl.content.firstElementChild.cloneNode(true);
  host.appendChild(node);
  try { return await task(); }
  finally { node.remove(); }
};
export const truncate = (s, n=120) => (s?.length>n ? s.slice(0,n)+'…' : s||'');