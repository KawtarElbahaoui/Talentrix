/**
 * Bande défilante infinie (marquee) en pur CSS — performant (transform only),
 * se met en pause au survol. Utilisé pour les logos companies et les avis.
 * `items` est dupliqué une fois pour créer une boucle visuellement continue.
 */
export default function Marquee({ items, renderItem, speed = 30, gap = 'gap-10' }) {
  return (
    <div className="overflow-hidden relative [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div
        className={`flex ${gap} w-max animate-marquee hover:[animation-play-state:paused]`}
        style={{ animationDuration: `${speed}s` }}
      >
        {[...items, ...items].map((item, i) => (
          <div key={i} className="shrink-0">
            {renderItem(item, i)}
          </div>
        ))}
      </div>
    </div>
  );
}
