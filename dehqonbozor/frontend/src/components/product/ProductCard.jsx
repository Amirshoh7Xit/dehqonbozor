import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Truck, Star } from 'lucide-react';
import ProductImage from './ProductImage';
import { categoryOf, regionLabel, unitLabel } from '../../lib/constants';
import { formatPrice } from '../../lib/format';
import { fadeUpItem } from '../ui/Reveal';

/** Product card: lifts on hover, image zooms / Hover'da ko'tariladi */
export default function ProductCard({ product }) {
  const cat = categoryOf(product.category);
  return (
    <motion.article variants={fadeUpItem} layout whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className="group h-full">
      <Link
        to={`/products/${product._id}`}
        className="card flex h-full flex-col overflow-hidden p-2.5 transition-shadow duration-300 hover:shadow-lift"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
          <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105">
            <ProductImage src={product.photos?.[0]} category={product.category} alt={product.title} />
          </div>
          <span className={`chip absolute left-3 top-3 ${cat.ring} shadow-sm backdrop-blur`}>
            {cat.emoji} {cat.label}
          </span>
          {product.delivery && (
            <span className="chip absolute right-3 top-3 bg-white/90 text-brand-700 shadow-sm backdrop-blur">
              <Truck className="h-3.5 w-3.5" /> Yetkazish
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs text-ink-500">
            <MapPin className="h-3.5 w-3.5" /> {regionLabel(product.region)}
            {product.ratingCount > 0 && (
              <span className="ml-auto flex items-center gap-1 font-semibold text-ink-700">
                <Star className="h-3.5 w-3.5 fill-sun-400 text-sun-400" /> {product.ratingAvg.toFixed(1)}
              </span>
            )}
          </div>
          <h3 className="line-clamp-1 text-lg font-semibold transition-colors group-hover:text-brand-700">{product.title}</h3>
          {product.farmer && (
            <p className="line-clamp-1 text-sm text-ink-500">{product.farmer.organization || product.farmer.name}</p>
          )}
          <div className="mt-auto flex items-end justify-between pt-4">
            <div>
              <span className="font-display text-xl font-bold text-brand-700">{formatPrice(product.price, false)}</span>
              <span className="text-sm text-ink-500"> so'm/{unitLabel(product.unit)}</span>
            </div>
            <span className="rounded-lg bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700">
              {product.quantity.toLocaleString('ru-RU')} {unitLabel(product.unit)}
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
