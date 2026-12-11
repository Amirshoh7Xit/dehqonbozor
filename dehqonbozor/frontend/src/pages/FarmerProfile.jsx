import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BadgeCheck, CalendarDays, MapPin } from 'lucide-react';
import ProductGrid from '../components/product/ProductGrid';
import { ReviewList } from '../components/product/Reviews';
import StarRating from '../components/ui/StarRating';
import { Avatar, EmptyState, PageLoader } from '../components/ui/misc';
import { publicService } from '../services/public.service';
import { regionLabel } from '../lib/constants';
import { formatDate } from '../lib/format';

export default function FarmerProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    publicService.farmer(id).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="container-page pt-28"><EmptyState emoji="🧑‍🌾" title="Fermer topilmadi" text={error} action={<Link className="btn-primary" to="/products">Katalog</Link>} /></div>;
  if (!data) return <PageLoader />;
  const { farmer: f, products, reviews } = data;

  return (
    <div className="pb-10">
      <div className="relative h-56 overflow-hidden bg-linear-to-br from-brand-500 via-brand-700 to-brand-900 sm:h-64">
        <div className="bg-grid absolute inset-0 opacity-20" />
        <motion.div className="absolute bottom-0 right-10 text-[9rem] opacity-25" initial={{ y: 40 }} animate={{ y: 0 }}>🌾</motion.div>
      </div>
      <div className="container-page">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="card relative -mt-20 flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <Avatar name={f.name} size="h-24 w-24" className="rounded-3xl text-2xl shadow-glow" />
          <div className="flex-1">
            <h1 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
              {f.organization || f.name}
              {f.isApproved && <BadgeCheck className="h-6 w-6 text-brand-600" aria-label="Tasdiqlangan" />}
            </h1>
            <p className="text-ink-500">{f.name}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500">
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {regionLabel(f.region)}</span>
              <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /> {formatDate(f.createdAt)} dan beri</span>
              <StarRating value={f.ratingAvg} showValue count={f.ratingCount} />
            </div>
            {f.bio && <p className="mt-4 max-w-2xl leading-relaxed text-ink-700">{f.bio}</p>}
          </div>
        </motion.div>

        <h2 className="mb-6 mt-14 text-2xl font-bold">Faol e'lonlar <span className="text-ink-500">({products.length})</span></h2>
        {products.length ? (
          <ProductGrid products={products.map((p) => ({ ...p, farmer: f }))} />
        ) : (
          <EmptyState emoji="🌱" title="Hozircha faol e'lon yo'q" />
        )}

        <h2 className="mb-6 mt-14 text-2xl font-bold">Xaridorlar fikri</h2>
        <div className="max-w-3xl"><ReviewList reviews={reviews} showProduct /></div>
      </div>
    </div>
  );
}
