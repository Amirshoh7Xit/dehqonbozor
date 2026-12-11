import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, ImagePlus, X } from 'lucide-react';
import { PageHeader, PageLoader } from '../../components/ui/misc';
import { productService } from '../../services/product.service';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES, REGIONS, UNITS } from '../../lib/constants';
import { assetUrl } from '../../lib/format';
import { compressImage } from '../../lib/image';

const MAX_PHOTOS = 5;
const MAX_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST = 4 * 1024 * 1024;
const EMPTY = { title: '', category: '', description: '', quantity: '', unit: 'kg', price: '', minOrder: '', region: '', district: '', delivery: false, harvestDate: '' };

/** Create / edit product with photo upload / E'lon qo'shish va tahrirlash */
export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [form, setForm] = useState({ ...EMPTY, region: user.region });
  const [existing, setExisting] = useState([]); // saved photo paths
  const [files, setFiles] = useState([]); // { file, url }
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [drag, setDrag] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    productService.get(id).then(({ product: p }) => {
      if (p.farmer._id !== user._id) return navigate('/dashboard', { replace: true });
      setForm({
        ...EMPTY,
        ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, p[k] ?? EMPTY[k]])),
        harvestDate: p.harvestDate ? p.harvestDate.slice(0, 10) : '',
      });
      setExisting(p.photos);
    }).catch((e) => { toast.error(e.message); navigate('/dashboard'); })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, user._id]);

  // Free object URLs on unmount / Sahifadan chiqqanda xotirani tozalash
  const filesRef = useRef(files);
  filesRef.current = files;
  useEffect(() => () => filesRef.current.forEach((f) => URL.revokeObjectURL(f.url)), []);
  const removeFile = (f) => {
    URL.revokeObjectURL(f.url);
    setFiles((l) => l.filter((x) => x !== f));
  };

  const addFiles = async (list) => {
    const room = MAX_PHOTOS - existing.length - files.length;
    const typed = [...list].filter((f) => {
      if (/^image\/(jpeg|png|webp)$/.test(f.type)) return true;
      toast.error(`${f.name}: faqat JPG/PNG/WEBP`);
      return false;
    });
    if (typed.length > room) toast.error(`Ko'pi bilan ${MAX_PHOTOS} ta rasm`);
    // Shrink big phone photos in the browser / Katta rasmlarni kichraytiramiz
    const shrunk = await Promise.all(typed.slice(0, Math.max(0, room)).map((f) => compressImage(f)));
    const valid = shrunk.filter((f) => {
      if (f.size <= MAX_SIZE) return true;
      toast.error(`${f.name}: 5MB dan katta`);
      return false;
    });
    setFiles((cur) => [...cur, ...valid.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    // Hosting limit for one request (~4.5 MB on Vercel) / Bitta so'rov hajmi cheklovi
    const totalSize = files.reduce((s, f) => s + f.file.size, 0);
    if (totalSize > MAX_REQUEST) {
      return toast.error("Yangi rasmlar jami 4 MB dan oshmasin. Bir nechtasini olib tashlang yoki keyinroq qo'shing");
    }
    setSaving(true);
    setErrors({});
    try {
      const values = { ...form, delivery: String(form.delivery) };
      const newFiles = files.map((f) => f.file);
      const r = isEdit
        ? await productService.update(id, values, newFiles, existing)
        : await productService.create(values, newFiles);
      toast.success(isEdit ? "O'zgarishlar saqlandi ✓" : "E'lon joylandi! 🎉");
      navigate(`/products/${r.product._id}`);
    } catch (err) {
      const fe = Object.fromEntries((err.details || []).map((d) => [d.field, d.message]));
      setErrors(fe);
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  const Err = ({ k }) => (errors[k] ? <p className="mt-1 text-xs text-red-600">{errors[k]}</p> : null);
  const photoCount = existing.length + files.length;

  return (
    <div className="container-page max-w-4xl pb-10 pt-28">
      <Link to="/dashboard" className="btn-ghost btn-sm mb-4 -ml-3"><ArrowLeft className="h-4 w-4" /> Panelga qaytish</Link>
      <PageHeader title={isEdit ? "E'lonni tahrirlash" : "Yangi e'lon"} text="Aniq ma'lumot va sifatli rasm — tezroq sotuv garovi." />

      <form onSubmit={submit} className="space-y-6">
        {/* Photos */}
        <section className="card p-6">
          <h2 className="mb-1 font-semibold">Rasmlar <span className="text-sm font-normal text-ink-500">({photoCount}/{MAX_PHOTOS})</span></h2>
          <p className="mb-4 text-sm text-ink-500">Birinchi rasm asosiy bo'ladi. JPG, PNG, WEBP · 5MB gacha.</p>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            <AnimatePresence>
              {existing.map((p) => (
                <motion.div key={p} layout initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} className="group relative aspect-square overflow-hidden rounded-2xl ring-1 ring-ink-900/10">
                  <img src={assetUrl(p)} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setExisting((l) => l.filter((x) => x !== p))} className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-red-600 opacity-0 shadow transition group-hover:opacity-100 max-sm:opacity-100" aria-label="Rasmni olib tashlash"><X className="h-4 w-4" /></button>
                </motion.div>
              ))}
              {files.map((f) => (
                <motion.div key={f.url} layout initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} className="group relative aspect-square overflow-hidden rounded-2xl ring-2 ring-brand-300">
                  <img src={f.url} alt="" className="h-full w-full object-cover" />
                  <span className="chip absolute bottom-1.5 left-1.5 bg-brand-600 px-2 py-0.5 text-[10px] text-white">yangi</span>
                  <button type="button" onClick={() => removeFile(f)} className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 text-red-600 opacity-0 shadow transition group-hover:opacity-100 max-sm:opacity-100" aria-label="Rasmni olib tashlash"><X className="h-4 w-4" /></button>
                </motion.div>
              ))}
            </AnimatePresence>
            {photoCount < MAX_PHOTOS && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
                className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed text-xs font-medium transition ${drag ? 'scale-105 border-brand-500 bg-brand-50 text-brand-700' : 'border-ink-900/15 text-ink-500 hover:border-brand-400 hover:bg-brand-50/50 hover:text-brand-700'}`}
              >
                <ImagePlus className="h-6 w-6" /> Qo'shish
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
        </section>

        {/* Main info */}
        <section className="card grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="pf-title">Mahsulot nomi *</label>
            <input id="pf-title" className="input" required maxLength={100} placeholder="Masalan: Pomidor" value={form.title} onChange={set('title')} />
            <Err k="title" />
          </div>
          <div className="sm:col-span-2">
            <p className="label">Kategoriya *</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button type="button" key={c.value} onClick={() => setForm({ ...form, category: c.value })} className={`chip px-4 py-2 text-sm ring-1 transition active:scale-95 ${form.category === c.value ? 'bg-brand-600 text-white ring-brand-600 shadow-glow' : 'bg-white text-ink-700 ring-ink-900/10 hover:ring-brand-300'}`}>
                  {c.emoji} {c.label}
                </button>
              ))}
            </div>
            <Err k="category" />
          </div>
          <div>
            <label className="label" htmlFor="pf-price">Narx (so'm) *</label>
            <div className="flex">
              <input id="pf-price" type="number" min="0" step="any" required className="input rounded-r-none" placeholder="9000" value={form.price} onChange={set('price')} />
              <select className="input w-28 rounded-l-none border-l-0" value={form.unit} onChange={set('unit')} aria-label="O'lchov birligi">
                {UNITS.map((u) => <option key={u.value} value={u.value}>/ {u.label}</option>)}
              </select>
            </div>
            <Err k="price" />
          </div>
          <div>
            <label className="label" htmlFor="pf-qty">Mavjud miqdor *</label>
            <input id="pf-qty" type="number" min="0" step="any" required className="input" placeholder="1000" value={form.quantity} onChange={set('quantity')} />
            <Err k="quantity" />
          </div>
          <div>
            <label className="label" htmlFor="pf-min">Minimal buyurtma</label>
            <input id="pf-min" type="number" min="0" step="any" className="input" placeholder="1" value={form.minOrder} onChange={set('minOrder')} />
          </div>
          <div>
            <label className="label" htmlFor="pf-harvest">Hosil sanasi</label>
            <input id="pf-harvest" type="date" className="input" value={form.harvestDate} onChange={set('harvestDate')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="pf-desc">Tavsif</label>
            <textarea id="pf-desc" rows={4} maxLength={2000} className="input resize-none" placeholder="Navi, sifati, qanday yetishtirilgan, qadoqlash..." value={form.description} onChange={set('description')} />
          </div>
        </section>

        {/* Location & delivery */}
        <section className="card grid gap-4 p-6 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="pf-region">Hudud *</label>
            <select id="pf-region" className="input" required value={form.region} onChange={set('region')}>
              <option value="">Tanlang</option>
              {REGIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
            <Err k="region" />
          </div>
          <div>
            <label className="label" htmlFor="pf-district">Tuman</label>
            <input id="pf-district" className="input" placeholder="Masalan: Urgut" value={form.district} onChange={set('district')} />
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-brand-50/60 p-4 ring-1 ring-brand-100 sm:col-span-2">
            <span>
              <span className="block font-medium">🚚 Yetkazib berish xizmati bor</span>
              <span className="text-sm text-ink-500">Xaridorlar filtrlashda buni ko'radi</span>
            </span>
            <span className="relative">
              <input type="checkbox" className="peer sr-only" checked={form.delivery} onChange={set('delivery')} />
              <span className="block h-7 w-12 rounded-full bg-ink-900/15 transition peer-checked:bg-brand-600" />
              <span className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
            </span>
          </label>
        </section>

        <div className="flex justify-end gap-3">
          <Link to="/dashboard" className="btn-secondary btn-lg">Bekor qilish</Link>
          <button className="btn-primary btn-lg" disabled={saving}>{saving ? 'Saqlanmoqda...' : isEdit ? 'Saqlash' : "E'lonni joylash"}</button>
        </div>
      </form>
    </div>
  );
}
