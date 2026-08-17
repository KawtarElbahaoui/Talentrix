import { useEffect, useRef, useState } from 'react';
import { useInView, useMotionValue, useSpring } from 'framer-motion';

/**
 * Anime un nombre de 0 up to sa valeur cible quand il entre dans le viewport.
 * Accepte une valeur affichée avec préfixe/suffixe (ex: "12 400+", "<48h", "98%").
 * On extrait la partie numérique, on l'anime, puis on ré-injecte le texte autour.
 */
export default function AnimatedCounter({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const match = String(value).match(/[\d\s]+/);
  const numeric = match ? parseInt(match[0].replace(/\s/g, ''), 10) : null;
  const prefix = numeric !== null ? String(value).slice(0, match.index) : '';
  const suffix = numeric !== null ? String(value).slice(match.index + match[0].length) : '';

  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { duration: 1500 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (inView && numeric !== null) motionVal.set(numeric);
  }, [inView, numeric, motionVal]);

  useEffect(() => spring.on('change', (v) => setDisplay(Math.round(v))), [spring]);

  if (numeric === null) {
    return <span ref={ref}>{value}</span>;
  }

  return (
    <span ref={ref}>
      {prefix}
      {display.toLocaleString('fr-FR')}
      {suffix}
    </span>
  );
}
