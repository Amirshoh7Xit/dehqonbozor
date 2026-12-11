import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BadgeCheck, Clock } from 'lucide-react';
import { Avatar, PageHeader } from '../components/ui/misc';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/auth.service';
import { REGIONS } from '../lib/constants';
import { prettyPhone } from '../lib/format';

const ROLE = { farmer: '🧑‍🌾 Fermer', buyer: '🛒 Xaridor', admin: '🛡️ Administrator' };

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, region: user.region, organization: user.organization || '', bio: user.bio || '' });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await authService.updateMe(form);
      setUser(r.user);
      toast.success('Saqlandi ✓');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-page max-w-3xl pb-10 pt-28">
      <PageHeader title="Profil" />
      <div className="card mb-6 flex items-center gap-5 p-6">
        <Avatar name={user.name} size="h-16 w-16" className="text-lg" />
        <div className="flex-1">
          <p className="text-xl font-semibold">{user.name}</p>
          <p className="text-sm text-ink-500">{ROLE[user.role]} · {prettyPhone(user.phone)}</p>
        </div>
        {user.role === 'farmer' && (user.isApproved
          ? <span className="chip bg-brand-50 text-brand-700"><BadgeCheck className="h-4 w-4" /> Tasdiqlangan</span>
          : <span className="chip bg-amber-50 text-amber-700"><Clock className="h-4 w-4" /> Tasdiq kutilmoqda</span>)}
      </div>

      <form onSubmit={save} className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="p-name">Ism</label><input id="p-name" className="input" required minLength={2} value={form.name} onChange={set('name')} /></div>
          <div>
            <label className="label" htmlFor="p-region">Hudud</label>
            <select id="p-region" className="input" value={form.region} onChange={set('region')}>
              {REGIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
        </div>
        <div><label className="label" htmlFor="p-org">{user.role === 'farmer' ? "Xo'jalik nomi" : 'Tashkilot'}</label><input id="p-org" className="input" value={form.organization} onChange={set('organization')} /></div>
        {user.role === 'farmer' && (
          <div><label className="label" htmlFor="p-bio">O'zingiz haqingizda</label><textarea id="p-bio" rows={4} maxLength={600} className="input resize-none" placeholder="Tajribangiz, nima yetishtirasiz, qanday usulda..." value={form.bio} onChange={set('bio')} /></div>
        )}
        <div className="flex justify-between gap-2 pt-2">
          {user.role === 'farmer' ? <Link to={`/farmers/${user._id}`} className="btn-ghost">Ommaviy profilni ko'rish</Link> : <span />}
          <button className="btn-primary" disabled={saving}>{saving ? 'Saqlanmoqda...' : 'Saqlash'}</button>
        </div>
      </form>
    </div>
  );
}
