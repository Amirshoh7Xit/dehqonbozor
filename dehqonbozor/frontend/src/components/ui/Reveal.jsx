import { motion } from 'framer-motion';

/**
 * Fade/slide-in when scrolled into view / Scroll'da paydo bo'lish animatsiyasi
 * <Reveal delay={0.1} y={24}>...</Reveal>
 */
export default function Reveal({ children, delay = 0, y = 28, x = 0, className, as = 'div', once = true }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}

/** Stagger container + item for lists / Ro'yxat elementlari ketma-ket chiqadi */
export const staggerContainer = (stagger = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

export const fadeUpItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};
