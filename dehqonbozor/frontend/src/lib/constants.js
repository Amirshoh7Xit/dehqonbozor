// Must match backend/src/constants.js / Backend bilan mos bo'lishi kerak

export const CATEGORIES = [
  { value: 'sabzavot', label: 'Sabzavotlar', emoji: '🥕', tint: 'from-orange-100 via-amber-50 to-white', ring: 'text-orange-600 bg-orange-50' },
  { value: 'meva', label: 'Mevalar', emoji: '🍎', tint: 'from-rose-100 via-pink-50 to-white', ring: 'text-rose-600 bg-rose-50' },
  { value: 'poliz', label: 'Poliz', emoji: '🍉', tint: 'from-lime-100 via-green-50 to-white', ring: 'text-lime-700 bg-lime-50' },
  { value: 'don', label: 'Don', emoji: '🌾', tint: 'from-yellow-100 via-amber-50 to-white', ring: 'text-amber-700 bg-amber-50' },
  { value: 'gosht', label: "Go'sht", emoji: '🥩', tint: 'from-red-100 via-rose-50 to-white', ring: 'text-red-600 bg-red-50' },
  { value: 'sut', label: 'Sut mahsulotlari', emoji: '🥛', tint: 'from-sky-100 via-blue-50 to-white', ring: 'text-sky-700 bg-sky-50' },
  { value: 'boshqa', label: 'Boshqa', emoji: '🧺', tint: 'from-stone-100 via-stone-50 to-white', ring: 'text-stone-600 bg-stone-100' },
];

export const REGIONS = [
  { value: 'toshkent-sh', label: 'Toshkent shahri' },
  { value: 'toshkent', label: 'Toshkent viloyati' },
  { value: 'andijon', label: 'Andijon' },
  { value: 'buxoro', label: 'Buxoro' },
  { value: 'fargona', label: "Farg'ona" },
  { value: 'jizzax', label: 'Jizzax' },
  { value: 'xorazm', label: 'Xorazm' },
  { value: 'namangan', label: 'Namangan' },
  { value: 'navoiy', label: 'Navoiy' },
  { value: 'qashqadaryo', label: 'Qashqadaryo' },
  { value: 'qoraqalpogiston', label: "Qoraqalpog'iston" },
  { value: 'samarqand', label: 'Samarqand' },
  { value: 'sirdaryo', label: 'Sirdaryo' },
  { value: 'surxondaryo', label: 'Surxondaryo' },
];

export const UNITS = [
  { value: 'kg', label: 'kg' },
  { value: 'tonna', label: 'tonna' },
  { value: 'litr', label: 'litr' },
  { value: 'dona', label: 'dona' },
  { value: 'bog', label: "bog'" },
];

export const SORTS = [
  { value: 'new', label: 'Eng yangi' },
  { value: 'price_asc', label: 'Arzonroq' },
  { value: 'price_desc', label: 'Qimmatroq' },
  { value: 'rating', label: 'Reyting' },
  { value: 'popular', label: 'Ommabop' },
];

export const REQUEST_STATUS = {
  pending: { label: 'Kutilmoqda', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  accepted: { label: 'Qabul qilingan', cls: 'bg-brand-50 text-brand-700 ring-brand-200' },
  completed: { label: 'Yakunlangan', cls: 'bg-sky-50 text-sky-700 ring-sky-200' },
  rejected: { label: 'Rad etilgan', cls: 'bg-red-50 text-red-600 ring-red-200' },
  cancelled: { label: 'Bekor qilingan', cls: 'bg-stone-100 text-stone-600 ring-stone-200' },
};

export const PRODUCT_STATUS = {
  active: { label: 'Faol', cls: 'bg-brand-50 text-brand-700 ring-brand-200' },
  paused: { label: "To'xtatilgan", cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  sold: { label: 'Sotilgan', cls: 'bg-stone-100 text-stone-600 ring-stone-200' },
};

const byValue = (list) => Object.fromEntries(list.map((x) => [x.value, x]));
const CAT_MAP = byValue(CATEGORIES);
const REGION_MAP = byValue(REGIONS);
const UNIT_MAP = byValue(UNITS);

export const categoryOf = (v) => CAT_MAP[v] || CAT_MAP.boshqa;
export const regionLabel = (v) => REGION_MAP[v]?.label || v || '';
export const unitLabel = (v) => UNIT_MAP[v]?.label || v || '';
