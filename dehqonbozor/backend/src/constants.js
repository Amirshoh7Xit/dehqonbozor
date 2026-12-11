// Shared enums / Umumiy ro'yxatlar (frontend/src/lib/constants.js bilan mos bo'lishi kerak)

export const ROLES = Object.freeze({ BUYER: 'buyer', FARMER: 'farmer', ADMIN: 'admin' });

export const CATEGORIES = ['sabzavot', 'meva', 'poliz', 'don', 'gosht', 'sut', 'boshqa'];

export const REGIONS = [
  'toshkent-sh', 'toshkent', 'andijon', 'buxoro', 'fargona', 'jizzax', 'xorazm',
  'namangan', 'navoiy', 'qashqadaryo', 'qoraqalpogiston', 'samarqand', 'sirdaryo', 'surxondaryo',
];

export const UNITS = ['kg', 'tonna', 'litr', 'dona', 'bog'];

export const PRODUCT_STATUS = ['active', 'paused', 'sold'];

export const REQUEST_STATUS = ['pending', 'accepted', 'rejected', 'completed', 'cancelled'];

// Uzbek phone format: +998XXXXXXXXX
export const PHONE_REGEX = /^\+998\d{9}$/;
