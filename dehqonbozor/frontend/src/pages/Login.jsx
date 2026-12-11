import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import PhoneInput from '../components/PhoneInput';
import { useAuth } from '../context/AuthContext';
import { toE164 } from '../lib/format';

// Demo accounts from backend seed (shown only when VITE_SHOW_DEMO=true).
// Admin demo only locally: online the admin password comes from ADMIN_PASSWORD.
const DEMO = [
  { label: '🧑‍🌾 Fermer', phone: '901111111', password: 'demo12345' },
  { label: '🛒 Xaridor', phone: '905555555', password: 'demo12345' },
  ...(import.meta.env.DEV ? [{ label: '🛡️ Admin', phone: '900000000', password: 'admin12345' }] : []),
];

export const homeFor = (user) => ({ farmer: '/dashboard', admin: '/admin' }[user.role] || '/products');

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const doLogin = async (ph, pw) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(toE164(ph), pw);
      toast.success(`Xush kelibsiz, ${user.name.split(' ')[0]}! 👋`);
      navigate(location.state?.from || homeFor(user), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Xush kelibsiz 👋"
      subtitle="Hisobingizga telefon raqamingiz orqali kiring"
      side={
        <>
          <p className="font-display text-3xl font-semibold leading-snug">"Endi pomidorimni bozorga olib bormayman — restoranlar o'zi topib keladi."</p>
          <p className="mt-4 text-brand-100">— Rustam aka, Samarqand</p>
        </>
      }
    >
      <form onSubmit={(e) => { e.preventDefault(); doLogin(phone, password); }} className="space-y-5">
        <div>
          <label className="label" htmlFor="login-phone">Telefon raqam</label>
          <PhoneInput id="login-phone" value={phone} onChange={setPhone} autoFocus />
        </div>
        <div>
          <label className="label" htmlFor="login-pass">Parol</label>
          <div className="relative">
            <input id="login-pass" type={show ? 'text' : 'password'} className="input pr-11" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-900" aria-label="Parolni ko'rsatish">
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">{error}</p>}
        <button className="btn-primary btn-lg w-full" disabled={loading}>
          <LogIn className="h-5 w-5" /> {loading ? 'Kirilmoqda...' : 'Kirish'}
        </button>
      </form>

      {import.meta.env.VITE_SHOW_DEMO === 'true' && (
        <div className="mt-6 rounded-2xl border border-dashed border-brand-300 bg-brand-50/50 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-brand-700">Demo akkauntlar</p>
          <div className={`grid gap-2 ${DEMO.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {DEMO.map((d) => (
              <button key={d.label} type="button" disabled={loading} onClick={() => { setPhone(d.phone); setPassword(d.password); doLogin(d.phone, d.password); }} className="btn-secondary btn-sm">
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="mt-8 text-center text-sm text-ink-500">
        Hisobingiz yo'qmi? <Link to="/register" className="font-semibold text-brand-700 hover:underline">Ro'yxatdan o'ting</Link>
      </p>
    </AuthShell>
  );
}
