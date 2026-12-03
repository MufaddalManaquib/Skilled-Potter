// Two languages. Text pairs live next to where they are used: T('English', 'عربي').
// Switching language remounts the app, so plain function calls are enough.
import { state } from './store.js';

export const isAr = () => state.lang === 'ar';
export const T = (en, ar) => (state.lang === 'ar' && ar ? ar : en);
export const tt = (x) => (Array.isArray(x) ? T(x[0], x[1]) : x);
export const aed = (n) => (state.lang === 'ar' ? `${n} درهم` : `AED ${n}`);

export function applyDir() {
  const ar = state.lang === 'ar';
  document.documentElement.lang = ar ? 'ar' : 'en';
  document.documentElement.dir = ar ? 'rtl' : 'ltr';
}
