import { body, param, query } from 'express-validator';
import { CATEGORIES, REGIONS, UNITS, PHONE_REGEX, PRODUCT_STATUS } from '../constants.js';

const phone = (field = 'phone') =>
  body(field)
    .customSanitizer((v) => (typeof v === 'string' ? v.replace(/[\s()-]/g, '') : v))
    .matches(PHONE_REGEX).withMessage("Telefon formati: +998901234567");

export const objectIdParam = (name = 'id') => param(name).isMongoId().withMessage("Noto'g'ri ID");

// ---------- Auth ----------
export const registerRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Ism 2–80 belgi bo\'lsin'),
  phone(),
  body('password').isLength({ min: 6, max: 100 }).withMessage("Parol kamida 6 belgi bo'lsin"),
  body('role').isIn(['buyer', 'farmer']).withMessage("Rol: buyer yoki farmer"),
  body('region').isIn(REGIONS).withMessage('Hududni tanlang'),
  body('organization').optional({ values: 'falsy' }).trim().isLength({ max: 120 }),
];

export const loginRules = [
  phone(),
  body('password').notEmpty().withMessage('Parolni kiriting'),
];

export const updateMeRules = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }),
  body('region').optional().isIn(REGIONS),
  body('organization').optional().trim().isLength({ max: 120 }),
  body('bio').optional().trim().isLength({ max: 600 }),
];

// ---------- Products ----------
const productFields = (optional) => {
  const o = (chain) => (optional ? chain.optional() : chain);
  return [
    o(body('title')).trim().isLength({ min: 2, max: 100 }).withMessage('Nomi 2–100 belgi'),
    o(body('category')).isIn(CATEGORIES).withMessage('Kategoriyani tanlang'),
    o(body('quantity')).isFloat({ min: 0 }).withMessage("Miqdor musbat son bo'lsin").toFloat(),
    o(body('price')).isFloat({ min: 0 }).withMessage("Narx musbat son bo'lsin").toFloat(),
    o(body('region')).isIn(REGIONS).withMessage('Hududni tanlang'),
    body('unit').optional().isIn(UNITS).withMessage("O'lchov birligi noto'g'ri"),
    body('minOrder').optional({ values: 'falsy' }).isFloat({ min: 0 }).toFloat(),
    body('description').optional().trim().isLength({ max: 2000 }),
    body('district').optional().trim().isLength({ max: 80 }),
    body('delivery').optional().isBoolean().toBoolean(),
    body('harvestDate').optional({ values: 'falsy' }).isISO8601().withMessage("Sana noto'g'ri"),
    body('status').optional().isIn(PRODUCT_STATUS),
  ];
};
export const createProductRules = productFields(false);
export const updateProductRules = [objectIdParam(), ...productFields(true)];

export const listProductRules = [
  query('category').optional().isIn(CATEGORIES),
  query('region').optional().isIn(REGIONS),
  query('minPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  query('maxPrice').optional({ values: 'falsy' }).isFloat({ min: 0 }),
  query('farmer').optional().isMongoId(),
  query('sort').optional().isIn(['new', 'price_asc', 'price_desc', 'rating', 'popular']),
  query('q').optional().isString().isLength({ max: 100 }),
];

// ---------- Requests ----------
export const createRequestRules = [
  body('product').isMongoId().withMessage('Mahsulot ID noto\'g\'ri'),
  body('quantity').isFloat({ gt: 0 }).withMessage("Miqdor 0 dan katta bo'lsin").toFloat(),
  body('message').optional().trim().isLength({ max: 1000 }),
  body('contactPhone').optional({ values: 'falsy' })
    .customSanitizer((v) => String(v).replace(/[\s()-]/g, ''))
    .matches(PHONE_REGEX).withMessage("Telefon formati: +998901234567"),
  body('deliveryNeeded').optional().isBoolean().toBoolean(),
];

export const updateRequestStatusRules = [
  objectIdParam(),
  body('status').isIn(['accepted', 'rejected', 'completed']).withMessage("Holat noto'g'ri"),
  body('farmerReply').optional().trim().isLength({ max: 1000 }),
];

// ---------- Reviews ----------
export const createReviewRules = [
  body('product').isMongoId(),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Baho 1 dan 5 gacha').toInt(),
  body('comment').optional().trim().isLength({ max: 1000 }),
];
