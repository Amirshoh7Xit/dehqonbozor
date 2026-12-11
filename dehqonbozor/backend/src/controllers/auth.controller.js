import { User, notify } from '../models/index.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { ROLES } from '../constants.js';

const authResponse = (user) => ({ success: true, token: signToken(user), user });

// POST /auth/register
export async function register(req, res) {
  const { name, phone, password, role, region, organization } = req.body;
  if (await User.exists({ phone })) throw ApiError.conflict("Bu telefon raqam allaqachon ro'yxatdan o'tgan");

  const user = await User.create({ name, phone, password, role, region, organization });

  // Tell admins a new farmer awaits approval / Adminlarga xabar
  if (user.role === ROLES.FARMER) {
    const admins = await User.find({ role: ROLES.ADMIN }).distinct('_id');
    if (admins.length) {
      await notify(admins, {
        type: 'farmer_pending',
        title: 'Yangi fermer tasdiq kutmoqda',
        body: `${user.name} (${user.organization || user.region}) ro'yxatdan o'tdi`,
        link: '/admin?tab=farmers',
      });
    }
  }

  res.status(201).json(authResponse(user));
}

// POST /auth/login
export async function login(req, res) {
  const { phone, password } = req.body;
  const user = await User.findOne({ phone }).select('+password');
  // Same message for both cases — don't reveal which one is wrong
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized("Telefon yoki parol noto'g'ri");
  }
  if (user.isBlocked) throw ApiError.forbidden('Hisobingiz bloklangan');
  res.json(authResponse(user));
}

// GET /auth/me
export function me(req, res) {
  res.json({ success: true, user: req.user });
}

// PATCH /auth/me
export async function updateMe(req, res) {
  const allowed = ['name', 'region', 'organization', 'bio'];
  for (const key of allowed) if (req.body[key] !== undefined) req.user[key] = req.body[key];
  await req.user.save();
  res.json({ success: true, user: req.user });
}
