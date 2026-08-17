import { motion } from 'framer-motion';

/**
 * Anime l'apparition d'une section lorsqu'elle entre dans le viewport.
 * Usage : <Reveal><h2>Titre</h2></Reveal>
 * Pour un groupe avec effet cascade, passer `delay` croissant à chaque enfant.
 */
export default function Reveal({ children, delay = 0, y = 40, className = '', as = 'div' }) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </Component>
  );
}
