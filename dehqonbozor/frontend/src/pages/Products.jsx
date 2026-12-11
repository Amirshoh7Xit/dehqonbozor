import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import ProductGrid from '../components/product/ProductGrid';
import Filters from '../components/product/Filters';
import { EmptyState, PageHeader, Pagination } from '../components/ui/misc';
import { productService } from '../services/product.service';
import { useDebounce } from '../hooks/useDebounce';
import { SORTS, categoryOf } from '../lib/constants';

const FILTER_KEYS = ['q', 'category', 'region', 'minPrice', 'maxPrice', 'delivery', 'sort', 'page'];

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [drawer, setDrawer] = useState(false);

  // URL is the single source of truth for filters (shareable links)
  // Filtrlar URL'da saqlanadi — havolani ulashish mumkin
  const values = useMemo(() => Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || ''])), [params]);
  const [search, setSearch] = useState(values.q);
  const debouncedSearch = useDebounce(search, 400);

  const update = (patch, resetPage = true) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (resetPage && !('page' in patch)) next.delete('page');
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (debouncedSearch !== values.q) update({ q: debouncedSearch.trim() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const query = params.toString();
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const p = Object.fromEntries(new URLSearchParams(query));
    productService.list({ ...p, limit: 12 })
      .then((r) => !cancelled && setData(r))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [query]);

  const reset = () => {
    setSearch('');
    setParams({}, { replace: true });
  };

  const activeCount = ['category', 'region', 'minPrice', 'maxPrice', 'delivery'].filter((k) => values[k]).length;
  const title = values.category ? `${categoryOf(values.category).emoji} ${categoryOf(values.category).label}` : 'Barcha mahsulotlar';

  return (
    <div className="container-page pb-10 pt-28">
      <PageHeader eyebrow="Katalog" title={title} text={loading ? 'Yuklanmoqda...' : `${data.total} ta e'lon topildi`} />

      {/* Search + sort bar */}
      <div className="sticky top-16 z-30 -mx-4 mb-8 px-4 py-3 lg:top-18">
        <div className="glass flex flex-col gap-3 rounded-2xl p-2 shadow-soft ring-1 ring-ink-900/5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-500" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Mahsulot nomini yozing..." className="input border-transparent pl-12 shadow-none" aria-label="Qidiruv" />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-500 hover:bg-ink-900/5" aria-label="Tozalash">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <select value={values.sort || 'new'} onChange={(e) => update({ sort: e.target.value === 'new' ? '' : e.target.value })} className="input w-auto flex-1 border-transparent shadow-none sm:w-44" aria-label="Saralash">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <button onClick={() => setDrawer(true)} className="btn-secondary relative lg:hidden">
              <SlidersHorizontal className="h-4 w-4" /> Filtr
              {activeCount > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] text-white">{activeCount}</span>}
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-40"><Filters values={values} onChange={update} onReset={reset} /></div>
        </aside>

        <div>
          {error ? (
            <EmptyState emoji="⚠️" title="Xatolik yuz berdi" text={error} action={<button className="btn-primary" onClick={() => setParams(new URLSearchParams(params))}>Qayta urinish</button>} />
          ) : !loading && data.items.length === 0 ? (
            <EmptyState emoji="🔍" title="Hech narsa topilmadi" text="Filtrlarni o'zgartirib yoki boshqa so'z bilan qidirib ko'ring." action={<button className="btn-primary" onClick={reset}>Filtrlarni tozalash</button>} />
          ) : (
            <ProductGrid key={query} products={data.items} loading={loading} skeletonCount={6} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" />
          )}
          <Pagination page={Number(values.page) || 1} pages={data.pages} onChange={(p) => { update({ page: p > 1 ? String(p) : '' }, false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-[60] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={() => setDrawer(false)} />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="absolute inset-y-0 right-0 w-[88%] max-w-sm overflow-y-auto bg-[#f7faf8] p-6 shadow-lift"
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-xl font-semibold">Filtrlar</h3>
                <button onClick={() => setDrawer(false)} className="rounded-full p-2 hover:bg-ink-900/5" aria-label="Yopish"><X className="h-5 w-5" /></button>
              </div>
              <Filters values={values} onChange={update} onReset={reset} />
              <button className="btn-primary mt-4 w-full" onClick={() => setDrawer(false)}>{data.total} ta natijani ko'rish</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
