import { useState } from 'react';
import { categoryOf } from '../../lib/constants';
import { assetUrl } from '../../lib/format';

/** Photo with graceful fallback to category gradient + emoji / Rasm bo'lmasa — chiroyli zaxira */
export default function ProductImage({ src, category, alt, className = '', emojiSize = 'text-6xl' }) {
  const [failed, setFailed] = useState(false);
  const cat = categoryOf(category);

  if (src && !failed) {
    return (
      <img
        src={assetUrl(src)}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  return (
    <div className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-linear-to-br ${cat.tint} ${className}`}>
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/60 blur-2xl" />
      <div className="absolute -bottom-8 -left-4 h-28 w-28 rounded-full bg-white/50 blur-2xl" />
      <span className={`relative drop-shadow-sm ${emojiSize}`} role="img" aria-label={alt}>{cat.emoji}</span>
    </div>
  );
}
