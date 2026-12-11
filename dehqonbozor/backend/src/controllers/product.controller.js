import { Product, User, Review } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex, getPagination, paginated } from '../utils/helpers.js';
import { removeFiles, saveUploads, MAX_PHOTOS } from '../middleware/upload.js';
import { ROLES } from '../constants.js';

const FARMER_PUBLIC = 'name region organization ratingAvg ratingCount isApproved createdAt';

const SORTS = {
  new: { createdAt: -1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
  popular: { views: -1 },
};

/** Farmers whose listings must be hidden (blocked) / Bloklangan fermerlar */
const hiddenFarmerIds = () => User.find({ role: ROLES.FARMER, isBlocked: true }).distinct('_id');

// GET /products — public catalog with filters / Filtrlar bilan katalog
export async function listProducts(req, res) {
  const { q, category, region, minPrice, maxPrice, delivery, farmer, sort = 'new' } = req.query;
  const { page, limit, skip } = getPagination(req.query);

  const filter = { status: 'active', farmer: { $nin: await hiddenFarmerIds() } };
  if (farmer) filter.farmer = { $eq: String(farmer), $nin: filter.farmer.$nin };
  if (category) filter.category = String(category);
  if (region) filter.region = String(region);
  if (delivery === 'true') filter.delivery = true;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (q && String(q).trim()) {
    const rx = new RegExp(escapeRegex(String(q).trim()), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }

  const [items, total] = await Promise.all([
    Product.find(filter).sort(SORTS[sort] || SORTS.new).skip(skip).limit(limit).populate('farmer', FARMER_PUBLIC),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, ...paginated(items, total, page, limit) });
}

// GET /products/mine — farmer's own listings (all statuses)
export async function myProducts(req, res) {
  const items = await Product.find({ farmer: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, items });
}

// GET /products/:id
export async function getProduct(req, res) {
  const product = await Product.findById(req.params.id).populate('farmer', `${FARMER_PUBLIC} bio isBlocked`);
  if (!product || product.farmer?.isBlocked) throw ApiError.notFound("E'lon topilmadi");

  const isOwner = req.user && product.farmer._id.equals(req.user._id);
  const isAdmin = req.user?.role === ROLES.ADMIN;
  if (product.status !== 'active' && !isOwner && !isAdmin) throw ApiError.notFound("E'lon faol emas");

  if (!isOwner) Product.updateOne({ _id: product._id }, { $inc: { views: 1 } }).exec().catch(() => {});

  const [reviews, similar] = await Promise.all([
    Review.find({ product: product._id }).sort({ createdAt: -1 }).limit(20).populate('buyer', 'name organization'),
    Product.find({ _id: { $ne: product._id }, category: product.category, status: 'active' })
      .sort({ createdAt: -1 }).limit(4).populate('farmer', FARMER_PUBLIC),
  ]);

  const data = product.toJSON();
  delete data.farmer.isBlocked;
  res.json({ success: true, product: data, reviews, similar });
}

const pickProductFields = (body) => {
  const fields = ['title', 'category', 'description', 'quantity', 'unit', 'price', 'minOrder',
    'region', 'district', 'delivery', 'harvestDate', 'status'];
  const clearable = ['description', 'district']; // may be emptied on edit
  return Object.fromEntries(
    fields.filter((f) => body[f] !== undefined && (body[f] !== '' || clearable.includes(f))).map((f) => [f, body[f]])
  );
};

// POST /products (multipart/form-data)
export async function createProduct(req, res) {
  const photos = await saveUploads(req.files);
  let product;
  try {
    product = await Product.create({ ...pickProductFields(req.body), photos, farmer: req.user._id });
  } catch (err) {
    await removeFiles(photos); // don't leave orphan photos / keraksiz rasmlarni o'chiramiz
    throw err;
  }
  res.status(201).json({ success: true, product });
}

/** Load product and check that current user may modify it */
async function loadOwned(req) {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound("E'lon topilmadi");
  const isAdmin = req.user.role === ROLES.ADMIN;
  if (!isAdmin && !product.farmer.equals(req.user._id)) throw ApiError.forbidden();
  return product;
}

// PATCH /products/:id (multipart/form-data)
// keepPhotos: JSON array of existing photo paths to keep / saqlanadigan rasmlar
export async function updateProduct(req, res) {
  const product = await loadOwned(req);
  const incoming = req.files || [];

  let keep = product.photos;
  if (req.body.keepPhotos !== undefined) {
    let parsed;
    try {
      parsed = JSON.parse(req.body.keepPhotos);
    } catch {
      throw ApiError.badRequest("keepPhotos JSON massiv bo'lishi kerak");
    }
    keep = product.photos.filter((p) => Array.isArray(parsed) && parsed.includes(p));
  }
  if (keep.length + incoming.length > MAX_PHOTOS) throw ApiError.badRequest("Ko'pi bilan 5 ta rasm");

  const newPhotos = await saveUploads(incoming);
  const removed = product.photos.filter((p) => !keep.includes(p));
  Object.assign(product, pickProductFields(req.body), { photos: [...keep, ...newPhotos] });
  try {
    await product.save();
  } catch (err) {
    await removeFiles(newPhotos);
    throw err;
  }
  await removeFiles(removed);

  res.json({ success: true, product });
}

// DELETE /products/:id — owner or admin
export async function deleteProduct(req, res) {
  const product = await loadOwned(req);
  await product.deleteOne();
  await removeFiles(product.photos);
  res.json({ success: true, message: "E'lon o'chirildi" });
}
