import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, CalendarDays, ChevronRight, Eye, MapPin, Package, Pencil, Scale, Send, Truck } from 'lucide-react';
import ProductImage from '../components/product/ProductImage';
import ProductGrid from '../components/product/ProductGrid';
import RequestModal from '../components/product/RequestModal';
import { ReviewForm, ReviewList } from '../components/product/Reviews';
import StarRating from '../components/ui/StarRating';
import Skeleton from '../components/ui/Skeleton';
import Reveal from '../components/ui/Reveal';
import { Avatar, EmptyState } from '../components/ui/misc';
import { productService } from '../services/product.service';
import { reviewService } from '../services/request.service';
import { useAuth } from '../context/AuthContext';
import { categoryOf, regionLabel, unitLabel } from '../lib/constants';
import { formatDate, formatPrice } from '../lib/format';

function DetailSkeleton() {
  return (
    <div className="container-page grid gap-10 pt-28 lg:grid-cols-2">
      <Skeleton className="aspect-square rounded-3xl" />
      <div className="space-y-4">
        <Skeleton className="h-6 w-32" /><Skeleton className="h-10 w-2/3" /><Skeleton className="h-12 w-1/2" />
        <div className="grid grid-cols-2 gap-3 pt-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
        <Skeleton className="h-24" /><Skeleton className="h-14" />
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const [modal, setModal] = useState(false);
  const [canReview, setCanReview] = useState(false);

  useEffect(() => {
    setData(null);
    setError('');
    setActive(0);
    productService.get(id).then(setData).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (user?.role === 'buyer') reviewService.canReview(id).then((r) => setCanReview(r.canReview)).catch(() => {});
  }, [id, user]);

  if (error) return <div className="container-page pt-28"><EmptyState emoji="🥀" title="E'lon topilmadi" text={error} action={<Link to="/products" className="btn-primary">Katalogga qaytish</Link>} /></div>;
  if (!data) return <DetailSkeleton />;

  const { product: p, reviews, similar } = data;
  const cat = categoryOf(p.category);
  const unit = unitLabel(p.unit);
  const isOwner = user && p.farmer._id === user._id;
  const photos = p.photos.length ? p.photos : [null];

  const onRequestClick = () => {
    if (!user) return navigate('/login', { state: { from: `/products/${id}` } });
    setModal(true);
  };

  const facts = [
    { icon: Package, label: 'Mavjud', value: `${p.quantity.toLocaleString('ru-RU')} ${unit}` },
    { icon: Scale, label: 'Minimal buyurtma', value: `${p.minOrder || 1} ${unit}` },
    { icon: MapPin, label: 'Hudud', value: [regionLabel(p.region), p.district].filter(Boolean).join(', ') },
    { icon: Truck, label: 'Yetkazib berish', value: p.delivery ? 'Bor ✓' : "Yo'q (olib ketish)" },
    ...(p.harvestDate ? [{ icon: CalendarDays, label: 'Hosil sanasi', value: formatDate(p.harvestDate) }] : []),
    { icon: Eye, label: "Ko'rishlar", value: p.views },
  ];

  return (
    <div className="container-page pb-10 pt-24 lg:pt-28">
      <nav className="mb-6 flex items-center gap-1 text-sm text-ink-500" aria-label="breadcrumb">
        <Link to="/products" className="hover:text-brand-700">Mahsulotlar</Link>
        <ChevronRight className="h-4 w-4" />
        <Link to={`/products?category=${p.category}`} className="hover:text-brand-700">{cat.label}</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="truncate text-ink-900">{p.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-ink-900/5">
            <AnimatePresence mode="wait">
              <motion.div key={active} className="h-full w-full" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <ProductImage src={photos[active]} category={p.category} alt={p.title} emojiSize="text-[9rem]" />
              </motion.div>
            </AnimatePresence>
            {p.status !== 'active' && <span className="chip absolute left-4 top-4 bg-amber-100 text-amber-800">Faol emas</span>}
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex gap-3">
              {photos.map((ph, i) => (
                <button key={ph} onClick={() => setActive(i)} className={`h-20 w-20 overflow-hidden rounded-2xl ring-2 transition ${i === active ? 'ring-brand-500' : 'opacity-70 ring-transparent hover:opacity-100'}`}>
                  <ProductImage src={ph} category={p.category} alt="" emojiSize="text-2xl" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <span className={`chip ${cat.ring}`}>{cat.emoji} {cat.label}</span>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{p.title}</h1>
            <div className="mt-3"><StarRating value={p.ratingAvg} showValue count={p.ratingCount} /></div>
            <div className="mt-6 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold text-brand-700">{formatPrice(p.price, false)}</span>
              <span className="text-lg text-ink-500">so'm / {unit}</span>
            </div>
          </motion.div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {facts.map((f, i) => (
              <motion.div key={f.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }} className="rounded-2xl bg-white p-4 ring-1 ring-ink-900/5">
                <f.icon className="h-5 w-5 text-brand-600" />
                <p className="mt-2 text-xs text-ink-500">{f.label}</p>
                <p className="text-sm font-semibold">{f.value}</p>
              </motion.div>
            ))}
          </div>

          {p.description && (
            <div className="mt-8">
              <h2 className="mb-2 text-lg font-semibold">Tavsif</h2>
              <p className="whitespace-pre-line leading-relaxed text-ink-700">{p.description}</p>
            </div>
          )}

          {/* CTA by role */}
          <div className="mt-8">
            {isOwner ? (
              <Link to={`/dashboard/products/${p._id}/edit`} className="btn-secondary btn-lg w-full"><Pencil className="h-5 w-5" /> E'lonni tahrirlash</Link>
            ) : user?.role === 'farmer' || user?.role === 'admin' ? (
              <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">So'rov yuborish faqat xaridorlar uchun.</p>
            ) : (
              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} onClick={onRequestClick} disabled={p.status !== 'active'} className="btn-primary btn-lg w-full">
                <Send className="h-5 w-5" /> So'rov yuborish
              </motion.button>
            )}
          </div>

          {/* Farmer card */}
          <Link to={`/farmers/${p.farmer._id}`} className="group mt-6 flex items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-ink-900/5 transition hover:shadow-lift">
            <Avatar name={p.farmer.name} size="h-14 w-14" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 font-semibold">
                <span className="truncate">{p.farmer.organization || p.farmer.name}</span>
                {p.farmer.isApproved && <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" aria-label="Tasdiqlangan" />}
              </p>
              <p className="text-sm text-ink-500">{p.farmer.name} · {regionLabel(p.farmer.region)}</p>
              <StarRating value={p.farmer.ratingAvg} size={13} showValue count={p.farmer.ratingCount} />
            </div>
            <ChevronRight className="h-5 w-5 text-ink-500 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Reviews */}
      <section id="reviews" className="mt-16 max-w-3xl scroll-mt-24">
        <h2 className="mb-5 text-2xl font-bold">Izohlar <span className="text-ink-500">({reviews.length})</span></h2>
        {canReview && (
          <ReviewForm productId={p._id} onCreated={(r) => {
            setCanReview(false);
            setData((d) => ({ ...d, reviews: [r, ...d.reviews] }));
          }} />
        )}
        <ReviewList reviews={reviews} />
      </section>

      {similar.length > 0 && (
        <section className="mt-16">
          <Reveal><h2 className="mb-6 text-2xl font-bold">O'xshash mahsulotlar</h2></Reveal>
          <ProductGrid products={similar} />
        </section>
      )}

      {modal && <RequestModal open={modal} onClose={() => setModal(false)} product={p} />}
    </div>
  );
}
