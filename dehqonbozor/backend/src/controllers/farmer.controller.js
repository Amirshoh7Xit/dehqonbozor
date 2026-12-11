import { User, Product, Review } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../constants.js';

// GET /farmers/:id — public farmer profile / Fermer ommaviy profili
export async function getFarmer(req, res) {
  const farmer = await User.findOne({ _id: req.params.id, role: ROLES.FARMER, isBlocked: false })
    .select('name region organization bio ratingAvg ratingCount isApproved createdAt');
  if (!farmer) throw ApiError.notFound('Fermer topilmadi');

  const [products, reviews, deals] = await Promise.all([
    Product.find({ farmer: farmer._id, status: 'active' }).sort({ createdAt: -1 }),
    Review.find({ farmer: farmer._id }).sort({ createdAt: -1 }).limit(20)
      .populate('buyer', 'name organization').populate('product', 'title'),
    Product.countDocuments({ farmer: farmer._id }),
  ]);
  res.json({ success: true, farmer, products, reviews, stats: { totalListings: deals } });
}
