import { API_ORIGIN } from '../services/api';

/** 9000 → "9 000 so'm" */
export const formatPrice = (n, withCurrency = true) => {
  const num = Math.round(Number(n) || 0).toLocaleString('ru-RU');
  return withCurrency ? `${num} so'm` : num;
};

export const formatNumber = (n) => (Number(n) || 0).toLocaleString('ru-RU');

/** Build absolute URL for uploaded files / Rasm manzili */
export const assetUrl = (p) => (!p ? '' : /^https?:/.test(p) ? p : `${API_ORIGIN}${p}`);

/** Relative time in Uzbek / "5 daqiqa oldin" */
export function timeAgo(date) {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 60) return 'hozirgina';
  if (diff < 3600) return `${Math.floor(diff / 60)} daqiqa oldin`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} soat oldin`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} kun oldin`;
  return formatDate(date);
}

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
export const formatDate = (date) => {
  const d = new Date(date);
  return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
};

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/** "901234567" → "+998901234567" */
export const toE164 = (local) => `+998${String(local).replace(/[^0-9]/g, '').slice(-9)}`;
export const fromE164 = (phone = '') => phone.replace(/^\+998/, '');
export const prettyPhone = (p = '') => p.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4');
