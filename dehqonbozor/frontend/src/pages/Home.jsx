import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, BadgeCheck, Bell, HandCoins, MessageSquareText, Search, ShieldCheck, Sprout, TrendingDown, Truck } from 'lucide-react';
import Reveal, { fadeUpItem, staggerContainer } from '../components/ui/Reveal';
import ProductGrid from '../components/product/ProductGrid';
import { CountUp } from '../components/ui/misc';
import Skeleton from '../components/ui/Skeleton';
import { productService } from '../services/product.service';
import { publicService } from '../services/public.service';
import { CATEGORIES, categoryOf, unitLabel } from '../lib/constants';
import { formatPrice } from '../lib/format';

/* ---------------- Hero ---------------- */
const HEADLINE = ['Daladan', "to'g'ridan-to'g'ri"];

function FloatingEmoji({ emoji, className, delay = 0 }) {
  return (
    <motion.div
      className={`absolute flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-lift ${className}`}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1, y: [0, -14, 0] }}
      transition={{ opacity: { delay }, scale: { delay, type: 'spring' }, y: { repeat: Infinity, duration: 4 + delay, ease: 'easeInOut', delay } }}
    >
      {emoji}
    </motion.div>
  );
}

function Hero() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const visualY = useTransform(scrollY, [0, 600], [0, 80]); // parallax

  const submit = (e) => {
    e.preventDefault();
    navigate(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <section className="relative overflow-hidden pb-20 pt-28 lg:pb-28 lg:pt-36">
      {/* Background: grid + gradient blobs */}
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <motion.div
        className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand-300/40 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ repeat: Infinity, duration: 14, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-24 top-40 h-[28rem] w-[28rem] rounded-full bg-sun-300/30 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, -20, 0] }}
        transition={{ repeat: Infinity, duration: 16, ease: 'easeInOut' }}
      />

      <div className="container-page relative grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="chip mb-6 bg-white/80 py-1.5 pl-1.5 pr-3.5 text-brand-700 shadow-sm ring-1 ring-brand-100 backdrop-blur"
          >
            <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] text-white">Yangi</span>
            Vositachisiz savdo platformasi 🌱
          </motion.span>

          <h1 className="text-[2.6rem] font-extrabold leading-[1.05] sm:text-6xl lg:text-7xl">
            {HEADLINE.map((w, i) => (
              <motion.span
                key={w}
                className="mr-3 inline-block"
                initial={{ opacity: 0, y: 40, rotate: 2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ delay: 0.1 + i * 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
              </motion.span>
            ))}
            <motion.span
              className="text-gradient inline-block"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.36, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              dasturxoningizga
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-ink-500"
          >
            Fermerlar mahsulotini to'g'ridan-to'g'ri restoran, do'kon va oilalarga sotadi.
            <span className="font-semibold text-ink-700"> Fermerga — ko'proq, xaridorga — arzonroq.</span>
          </motion.p>

          <motion.form
            onSubmit={submit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.62 }}
            className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl bg-white p-2 shadow-lift ring-1 ring-ink-900/5 focus-within:ring-4 focus-within:ring-brand-100"
          >
            <Search className="ml-3 h-5 w-5 shrink-0 text-ink-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Pomidor, kartoshka, go'sht..."
              className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-base outline-none placeholder:text-ink-500/70"
              aria-label="Mahsulot qidirish"
            />
            <button className="btn-primary px-6 py-3">Qidirish</button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-6 flex flex-wrap items-center gap-3"
          >
            <Link to="/products" className="btn-primary btn-lg group">
              Mahsulotlarni ko'rish <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
            </Link>
            <Link to="/register?role=farmer" className="btn-secondary btn-lg">
              <Sprout className="h-5 w-5 text-brand-600" /> Fermer bo'lib qo'shilish
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-500">
            <span className="flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-brand-600" /> Tasdiqlangan fermerlar</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand-600" /> Haqiqiy izohlar</span>
            <span className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-brand-600" /> Yetkazib berish</span>
          </motion.div>
        </div>

        {/* Hero visual: floating product card illustrating savings */}
        <motion.div style={{ y: visualY }} className="relative mx-auto hidden h-[30rem] w-full max-w-md sm:block">
          <FloatingEmoji emoji="🍅" className="-left-4 top-6" delay={0.3} />
          <FloatingEmoji emoji="🥕" className="right-2 top-0" delay={0.5} />
          <FloatingEmoji emoji="🍇" className="-right-6 bottom-24" delay={0.7} />
          <FloatingEmoji emoji="🌽" className="bottom-4 left-6" delay={0.9} />

          <motion.div
            initial={{ opacity: 0, y: 40, rotate: -4 }}
            animate={{ opacity: 1, y: 0, rotate: -3 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 80 }}
            whileHover={{ rotate: 0, scale: 1.02 }}
            className="absolute left-1/2 top-1/2 w-72 -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-3 shadow-lift"
          >
            <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-linear-to-br from-red-100 via-orange-50 to-white text-8xl">🍅</div>
            <div className="p-3">
              <p className="text-xs font-medium text-ink-500">Samarqand · "Zarafshon" xo'jaligi</p>
              <p className="mt-0.5 font-display text-lg font-semibold">Pomidor</p>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="text-xs text-ink-500 line-through">Bozorda 12 000</p>
                  <p className="font-display text-2xl font-bold text-brand-700">8 000 <span className="text-sm font-medium text-ink-500">so'm/kg</span></p>
                </div>
                <span className="chip bg-brand-50 text-brand-700"><TrendingDown className="h-3.5 w-3.5" /> −33%</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.1, type: 'spring' }}
            className="glass absolute -right-4 top-28 flex items-center gap-3 rounded-2xl p-3 pr-4 shadow-lift ring-1 ring-white"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white"><Bell className="h-5 w-5" /></span>
            <div>
              <p className="text-sm font-semibold">Yangi so'rov!</p>
              <p className="text-xs text-ink-500">"Afsona" restorani · 200 kg</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- Stats ---------------- */
function Stats({ stats }) {
  const items = [
    { label: "Faol e'lonlar", value: stats?.products, emoji: '🧺' },
    { label: 'Tasdiqlangan fermerlar', value: stats?.farmers, emoji: '🧑‍🌾' },
    { label: 'Xaridorlar', value: stats?.buyers, emoji: '🛒' },
    { label: 'Kelishuvlar', value: stats?.deals, emoji: '🤝' },
  ];
  return (
    <section className="container-page -mt-6 lg:-mt-10">
      <Reveal className="card grid grid-cols-2 divide-ink-900/5 p-2 md:grid-cols-4 md:divide-x">
        {items.map((s) => (
          <div key={s.label} className="flex items-center gap-4 rounded-2xl p-5">
            <span className="text-3xl">{s.emoji}</span>
            <div>
              <div className="font-display text-2xl font-bold sm:text-3xl">
                {stats ? <CountUp to={s.value} /> : <Skeleton className="h-8 w-14" />}
              </div>
              <p className="text-xs text-ink-500 sm:text-sm">{s.label}</p>
            </div>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

/* ---------------- Categories ---------------- */
function Categories({ counts }) {
  return (
    <section className="container-page mt-24">
      <SectionTitle eyebrow="Kategoriyalar" title="Nima qidiryapsiz?" />
      <motion.div
        variants={staggerContainer(0.06)}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
        className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7"
      >
        {CATEGORIES.map((c) => (
          <motion.div key={c.value} variants={fadeUpItem}>
            <Link
              to={`/products?category=${c.value}`}
              className={`group flex flex-col items-center rounded-3xl bg-linear-to-b ${c.tint} p-5 text-center ring-1 ring-ink-900/5 transition duration-300 hover:-translate-y-1.5 hover:shadow-lift`}
            >
              <span className="text-5xl transition duration-300 group-hover:-rotate-12 group-hover:scale-125">{c.emoji}</span>
              <span className="mt-3 text-sm font-semibold">{c.label}</span>
              <span className="text-xs text-ink-500">{counts?.[c.value] ?? 0} ta e'lon</span>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

function SectionTitle({ eyebrow, title, text, action }) {
  return (
    <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <Reveal>
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand-600">{eyebrow}</p>
        <h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
        {text && <p className="mt-3 max-w-xl text-ink-500">{text}</p>}
      </Reveal>
      {action && <Reveal delay={0.1}>{action}</Reveal>}
    </div>
  );
}

/* ---------------- How it works ---------------- */
const STEPS = [
  { icon: Sprout, title: "Fermer e'lon beradi", text: 'Mahsulot, narx, miqdor va rasmlarni 2 daqiqada joylaydi.' },
  { icon: MessageSquareText, title: "Xaridor so'rov yuboradi", text: "Kerakli miqdorni ko'rsatib, fermerga to'g'ridan-to'g'ri yozadi." },
  { icon: HandCoins, title: 'Vositachisiz kelishuv', text: "Fermer qabul qiladi — kontaktlar ochiladi, savdo boshlanadi." },
];

function HowItWorks() {
  return (
    <section className="container-page mt-28">
      <SectionTitle eyebrow="Qanday ishlaydi" title="Uch qadamda savdo" />
      <div className="relative grid gap-6 md:grid-cols-3">
        <motion.div
          className="absolute left-[16%] right-[16%] top-12 hidden h-0.5 origin-left bg-linear-to-r from-brand-200 via-brand-400 to-brand-200 md:block"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: 'easeInOut', delay: 0.2 }}
        />
        {STEPS.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.15} className="relative text-center">
            <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-white shadow-lift ring-1 ring-ink-900/5">
              <s.icon className="h-10 w-10 text-brand-600" />
              <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-brand-500 to-brand-700 text-sm font-bold text-white shadow-glow">{i + 1}</span>
            </div>
            <h3 className="mt-6 text-xl font-semibold">{s.title}</h3>
            <p className="mx-auto mt-2 max-w-xs text-ink-500">{s.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Why no middleman ---------------- */
function ShareBar({ label, pct, color, delay }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="text-ink-700">{label}</span>
        <span className="font-semibold">{pct}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-ink-900/5">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}

function WhyDirect() {
  return (
    <section className="container-page mt-28">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand-600">Nega DehqonBozor?</p>
          <h2 className="text-3xl font-bold sm:text-4xl">Vositachi yo'q — <span className="text-gradient">foyda sizda</span></h2>
          <p className="mt-4 max-w-lg text-lg text-ink-500">
            An'anaviy zanjirda mahsulot fermerdan sizgacha 3–4 qo'ldan o'tadi va har birida narx oshadi.
            Bizda — fermer va xaridor to'g'ridan-to'g'ri gaplashadi.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-2 text-sm">
            {['Fermer', 'Ulgurji', 'Bozor', "Do'kon", 'Siz'].map((s, i, arr) => (
              <span key={s} className="flex items-center gap-2">
                <span className="rounded-lg bg-ink-900/5 px-3 py-1.5 text-ink-500 line-through decoration-red-400/60">{s}</span>
                {i < arr.length - 1 && <span className="text-ink-500/50">→</span>}
              </span>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="rounded-lg bg-brand-600 px-3 py-1.5 font-semibold text-white shadow-glow">Fermer</span>
            <span className="text-brand-600">→</span>
            <span className="rounded-lg bg-brand-600 px-3 py-1.5 font-semibold text-white shadow-glow">Siz</span>
          </div>
        </Reveal>

        <Reveal delay={0.15} className="card relative overflow-hidden p-8">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-100 blur-2xl" />
          <p className="relative mb-6 font-display text-lg font-semibold">Fermer oladigan ulush (har 100 so'mdan)</p>
          <div className="relative space-y-6">
            <ShareBar label="An'anaviy bozor zanjiri" pct={45} color="bg-ink-900/25" delay={0.2} />
            <ShareBar label="DehqonBozor orqali" pct={85} color="bg-linear-to-r from-brand-400 to-brand-600" delay={0.5} />
          </div>
          <p className="relative mt-6 text-xs text-ink-500">* Taxminiy ko'rsatkich, mahsulot va hududga qarab farq qiladi.</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Today's prices preview ---------------- */
function PricesPreview() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    publicService.todayPrices(6).then((r) => setItems(r.items)).catch(() => setItems([]));
  }, []);
  if (items?.length === 0) return null;
  return (
    <section className="container-page mt-28">
      <SectionTitle
        eyebrow="Bugungi narxlar"
        title="Bozor narxi — kaftingizda"
        action={<Link to="/prices" className="btn-secondary">Barcha narxlar <ArrowRight className="h-4 w-4" /></Link>}
      />
      <motion.div variants={staggerContainer(0.06)} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(items || Array.from({ length: 6 })).map((p, i) =>
          !p ? <Skeleton key={i} className="h-24 rounded-3xl" /> : (
            <motion.div key={p.name + p.unit} variants={fadeUpItem}>
              <Link to={`/products?q=${encodeURIComponent(p.title)}`} className="card flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:shadow-lift">
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${categoryOf(p.category).ring}`}>{categoryOf(p.category).emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.title}</p>
                  <p className="text-xs text-ink-500">{p.offers} ta taklif · {formatPrice(p.min, false)}–{formatPrice(p.max, false)}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-bold text-brand-700">{formatPrice(p.avg, false)}</p>
                  <p className="text-xs text-ink-500">so'm/{unitLabel(p.unit)}</p>
                </div>
              </Link>
            </motion.div>
          )
        )}
      </motion.div>
    </section>
  );
}

/* ---------------- CTA ---------------- */
function FarmerCTA() {
  return (
    <section className="container-page mt-28">
      <Reveal className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-brand-600 via-brand-700 to-brand-900 px-8 py-14 text-white shadow-glow sm:px-14">
        <div className="bg-grid absolute inset-0 opacity-20" />
        <motion.div className="absolute -right-10 -top-10 text-[10rem] opacity-20" animate={{ rotate: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 8 }}>🌾</motion.div>
        <div className="relative max-w-2xl">
          <h2 className="text-3xl font-bold sm:text-4xl">Fermermisiz? Hosilingizni bugun e'lon qiling</h2>
          <p className="mt-4 text-lg text-brand-100">Ro'yxatdan o'tish bepul. Admin tasdiqlagach, e'lonlaringiz minglab xaridorlarga ko'rinadi.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register?role=farmer" className="btn btn-lg bg-white text-brand-800 shadow-lift hover:-translate-y-0.5">
              Bepul boshlash <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/prices" className="btn btn-lg bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20">Narxlarni ko'rish</Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- Page ---------------- */
export default function Home() {
  const [stats, setStats] = useState(null);
  const [latest, setLatest] = useState(null);

  useEffect(() => {
    publicService.stats().then((r) => setStats(r.stats)).catch(() => {});
    productService.list({ limit: 8, sort: 'new' }).then((r) => setLatest(r.items)).catch(() => setLatest([]));
  }, []);

  return (
    <>
      <Hero />
      <Stats stats={stats} />
      <Categories counts={stats?.byCategory} />
      <section className="container-page mt-28">
        <SectionTitle
          eyebrow="Yangi e'lonlar"
          title="Bugun daladan"
          text="Fermerlar tomonidan eng so'nggi joylangan mahsulotlar"
          action={<Link to="/products" className="btn-secondary">Hammasini ko'rish <ArrowRight className="h-4 w-4" /></Link>}
        />
        <ProductGrid products={latest || []} loading={!latest} />
      </section>
      <HowItWorks />
      <WhyDirect />
      <PricesPreview />
      <FarmerCTA />
    </>
  );
}
