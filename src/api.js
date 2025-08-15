const API_BASE = 'https://api.themoviedb.org/3';
const API_KEY = typeof TMDB_API_KEY !== 'undefined' ? TMDB_API_KEY : '<PUT_YOUR_KEY_HERE>';

let controller;
const safeFetch = async (url) => {
  if (controller) controller.abort();
  controller = new AbortController();
  const res = await fetch(url, { signal: controller.signal, headers: { 'Accept': 'application/json' } });
  if (!res.ok) throw new Error('Network error');
  return res.json();
};

export const getGenres = () => safeFetch(`${API_BASE}/genre/movie/list?api_key=${API_KEY}&language=he`);
export const searchMovies = ({query, page=1, year, with_genres, sort_by}) => {
  const p = new URLSearchParams({ api_key: API_KEY, query, page, include_adult: 'false', language:'he' });
  if (year) p.set('year', year);
  // sort ו‑genres נתמכים טוב יותר ב‑/discover:
  if (with_genres || sort_by) {
    if (!query) {
      // אין query — נשתמש ב‑discover בלבד
      return safeFetch(`${API_BASE}/discover/movie?${new URLSearchParams({ api_key: API_KEY, page, with_genres, sort_by, language:'he', include_adult:'false', 'primary_release_year': year||'' })}`);
    }
  }
  return safeFetch(`${API_BASE}/search/movie?${p}`);
};
export const discoverMovies = ({ page=1, year, with_genres, sort_by, vote_average_gte }) => {
  const p = new URLSearchParams({ api_key: API_KEY, page, language:'he', include_adult:'false' });
  if (year) p.set('primary_release_year', year);
  if (with_genres) p.set('with_genres', with_genres);
  if (sort_by) p.set('sort_by', sort_by);
  if (vote_average_gte) p.set('vote_average.gte', vote_average_gte);
  return safeFetch(`${API_BASE}/discover/movie?${p}`);
};
export const trendingMovies = (window='week', page=1) => safeFetch(`${API_BASE}/trending/movie/${window}?api_key=${API_KEY}&page=${page}&language=he`);
export const movieDetails = (id) => safeFetch(`${API_BASE}/movie/${id}?api_key=${API_KEY}&language=he`);
export const movieCredits = (id) => safeFetch(`${API_BASE}/movie/${id}/credits?api_key=${API_KEY}&language=he`);