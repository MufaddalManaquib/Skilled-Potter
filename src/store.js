import { useSyncExternalStore } from 'react';

// Fast-changing values the 3D loop and scroll effects read every frame (never trigger React renders)
export const live = { targetT: 0, T: 0, dragDX: 0, station: -1, loadDone: 0, loadTotal: 0, goStation: null, returnTo: null, toShop: false, openMug: null, commissionIdea: '' };

import { mugById } from './collection.js';

function load(key) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : []; } catch { return []; }
}
// every piece is one of a kind, so the bag holds at most one of each, and never a sold-out piece
const cleanBag = (bag) => bag.filter((b) => mugById[b.id] && !mugById[b.id].soldOut).map((b) => ({ id: b.id, qty: 1 }));

const loadLang = () => { try { return localStorage.getItem('sp-lang') === 'ar' ? 'ar' : 'en'; } catch { return 'en'; } };
export const state = { bag: cleanBag(load('kk-bag')), saved: load('sp-saved').filter((id) => mugById[id]), order: null, searchOpen: false, lang: loadLang() };

const listeners = new Set();
export function set(patch) {
  const next = typeof patch === 'function' ? patch(state) : patch;
  Object.assign(state, next);
  if ('bag' in next) {
    try { localStorage.setItem('kk-bag', JSON.stringify(state.bag)); } catch { /* storage unavailable */ }
  }
  if ('lang' in next) {
    try { localStorage.setItem('sp-lang', state.lang); } catch { /* storage unavailable */ }
  }
  if ('saved' in next) {
    try { localStorage.setItem('sp-saved', JSON.stringify(state.saved)); } catch { /* storage unavailable */ }
  }
  listeners.forEach((l) => l());
}
export function useStore(sel) {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => sel(state)
  );
}

export function addToBag(id) {
  const m = mugById[id];
  if (!m || m.soldOut || state.bag.find((b) => b.id === id)) return;
  set({ bag: [...state.bag, { id, qty: 1 }] });
}
export function setQty(id, qty) {
  const bag = state.bag.map((b) => (b.id === id ? { ...b, qty: Math.min(1, qty) } : b)).filter((b) => b.qty > 0);
  set({ bag });
}
export function toggleSaved(id) {
  const has = state.saved.includes(id);
  set({ saved: has ? state.saved.filter((x) => x !== id) : [...state.saved, id] });
  return !has;
}
export const inBag = (id) => !!state.bag.find((b) => b.id === id);
