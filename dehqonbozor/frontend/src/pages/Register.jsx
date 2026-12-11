import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Check } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import PhoneInput from '../components/PhoneInput';
import { useAuth } from '../context/AuthContext';
import { REGIONS } from '../lib/constants';
import { toE164 } from '../lib/format';
import { homeFor } from './Login';

const ROLES = [
  { value: 'buyer', emoji: '🛒', title: 'Xaridor', text: "Restoran, kafe, do'kon yoki oila" },
  { value: 'farmer', emoji: '🧑‍🌾', title: 'Fermer', text: 'Mahsulotimni sotmoqchiman' },
];

export default function Register() {
  const [params] = useSearchParams();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    role: params.get('role') === 'farmer' ? 'farmer' : 'buyer',
    name: '', phone: '', password: '', region: '', organization: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target ? e.target.value : e });

  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    if (form.phone.length !== 9) return setErrors({ phone: "Telefon raqam 9 ta raqamdan iborat bo'lsin" });
    setLoading(true);
    try {
      const user = await register({ ...form, phone: toE164(form.phone) });
      toast.success(user.role === 'farmer' ? "Ro'yxatdan o'tdingiz! Admin tasdig'ini kuting 🌱" : "Xush kelibsiz! 🎉");
      navigate(homeFor(user), { replace: true });
    } catch (err) {
      const fieldErrors = Object.fromEntries((err.details || []).map((d) => [d.field, d.message]));
      setErrors(Object.keys(fieldErrors).length ? fieldErrors : { form: err.message });
    } finally {
      setLoading(false);
    }
  };

  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-red-600">{errors[k]}</p> : null);

  return (
    <AuthShell
      title="Ro'yxatdan o'tish"
      subtitle="1 daqiqada hisob oching — bepul"
      side={
        <ul className="space-y-4 text-lg">
          {['Vositachisiz, to\'g\'ridan-to\'g\'ri savdo', 'Tasdiqlangan fermerlar', 'Haqiqiy xaridorlar izohlari', 'Bugungi bozor narxlari'].map((t, i) => (
            <motion.li key={t} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.1 }} className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20"><Check className="h-4 w-4" /></span> {t}
            </motion.li>
          ))}
        </ul>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Rol">
          {ROLES.map((r) => {
            const active = form.role === r.value;
            return (
              <motion.button
                type="button" key={r.value} role="radio" aria-checked={active}
                whileTap={{ scale: 0.97 }}
                onClick={() => setForm({ ...form, role: r.value })}
                className={`relative rounded-2xl p-4 text-left ring-2 transition ${active ? 'bg-brand-50 ring-brand-500' : 'bg-white ring-ink-900/10 hover:ring-brand-200'}`}
              >
                {active && <motion.span layoutId="role-check" className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white"><Check className="h-3 w-3" /></motion.span>}
                <span className="text-3xl">{r.emoji}</span>
                <p className="mt-2 font-semibold">{r.title}</p>
                <p className="text-xs text-ink-500">{r.text}</p>
              </motion.button>
            );
          })}
        </div>

        <div>
          <label className="label" htmlFor="r-name">Ism familiya</label>
          <input id="r-name" className="input" required autoComplete="name" value={form.name} onChange={set('name')} />
          <Err k="name" />
        </div>
        <div>
          <label className="label" htmlFor="r-phone">Telefon raqam</label>
          <PhoneInput id="r-phone" value={form.phone} onChange={set('phone')} />
          <Err k="phone" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="r-pass">Parol</label>
            <input id="r-pass" type="password" className="input" minLength={6} required autoComplete="new-password" value={form.password} onChange={set('password')} />
            <Err k="password" />
          </div>
          <div>
            <label className="label" htmlFor="r-region">Hudud</label>
            <select id="r-region" className="input" required value={form.region} onChange={set('region')}>
              <option value="">Tanlang</option>
              {REGIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
            <Err k="region" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="r-org">{form.role === 'farmer' ? "Fermer xo'jaligi nomi" : 'Tashkilot nomi'} <span className="font-normal text-ink-500">(ixtiyoriy)</span></label>
          <input id="r-org" className="input" placeholder={form.role === 'farmer' ? '"Zarafshon" fermer xo\'jaligi' : '"Afsona" restorani'} value={form.organization} onChange={set('organization')} />
        </div>

        {form.role === 'farmer' && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="rounded-xl bg-sun-100/60 px-4 py-3 text-sm text-amber-800">
            ℹ️ Fermer hisoblari admin tomonidan tekshiriladi. Tasdiqlangandan so'ng e'lon joylay olasiz.
          </motion.p>
        )}
        {errors.form && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">{errors.form}</p>}

        <button className="btn-primary btn-lg w-full" disabled={loading}>{loading ? 'Yaratilmoqda...' : 'Hisob yaratish'}</button>
      </form>
      <p className="mt-8 text-center text-sm text-ink-500">
        Hisobingiz bormi? <Link to="/login" className="font-semibold text-brand-700 hover:underline">Kirish</Link>
      </p>
    </AuthShell>
  );
}
