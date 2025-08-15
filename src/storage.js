const KEY = 'tmdb:favorites:v1';
const NOTES_KEY = 'tmdb:notes:v1';

const read = () => JSON.parse(localStorage.getItem(KEY) || '[]');
const write = (arr) => localStorage.setItem(KEY, JSON.stringify(arr));

export const listFavorites = () => read();
export const isFav = (id) => read().some(m => m.id === id);
export const addFav = (movie) => { if (!isFav(movie.id)) write([...read(), movie]); };
export const removeFav = (id) => write(read().filter(m => m.id !== id));
export const clearFavs = () => write([]);

export const getNote = (id) => {
  const notes = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}');
  return notes[id] || '';
};
export const setNote = (id, text) => {
  const notes = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}');
  notes[id] = text; localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
};