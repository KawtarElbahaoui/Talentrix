import { useState } from 'react';

const COLORS = ['bg-sky-500', 'bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 'bg-purple-500', 'bg-indigo-500', 'bg-teal-600', 'bg-orange-500'];

function slugify(name = '') {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function colorFor(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

/**
 * Affiche le logo réel de l'company s'il existe dans /public/logos/{slug}.png,
 * sinon un avatar coloré avec l'initiale (jamais d'image cassée).
 */
export default function CompanyLogo({ name = '', size = 40, className = '' }) {
  const [failed, setFailed] = useState(false);
  const slug = slugify(name);
  const dimension = { width: size, height: size };

  if (!failed && slug) {
    return (
      <img
        src={`/logos/${slug}.png`}
        alt={name}
        style={dimension}
        onError={() => setFailed(true)}
        className={`rounded-full object-cover bg-white border border-gray-100 ${className}`}
      />
    );
  }

  return (
    <div
      style={dimension}
      className={`rounded-full text-white flex items-center justify-center font-semibold shrink-0 ${colorFor(name)} ${className}`}
    >
      <span style={{ fontSize: size * 0.4 }}>{name[0] || '?'}</span>
    </div>
  );
}
