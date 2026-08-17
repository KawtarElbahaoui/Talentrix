import { motion } from 'framer-motion';

// Ajoutez/remplacez simplement vos fichiers logo dans /public/logos.
// Exemple : /public/logos/pwc.svg, /public/logos/safran.svg, etc.
// Vous pouvez garder la liste ci-dessous et remplacer les fichiers par vos vrais logos.
const PARTNERS = [
  { name: 'Partner 1', src: '/logos/partner-1.png' },
  { name: 'Partner 2', src: '/logos/partner-2.png' },
  { name: 'Partner 3', src: '/logos/partner-3.png' },
  { name: 'Partner 4', src: '/logos/partner-4.png' },
  { name: 'Partner 5', src: '/logos/partner-5.jpg' },
  { name: 'Partner 6', src: '/logos/partner-6.png' },
  { name: 'Partner 7', src: '/logos/partner-7.png' },
  { name: 'Partner 8', src: '/logos/partner-8.png' },
];

const TRACK = [...PARTNERS, ...PARTNERS];

export default function TrustedCompanies() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6 }}
      className="py-20 border-b border-[#c4d5d9]/60 bg-white overflow-hidden"
    >
      <p className="text-center text-xs font-semibold tracking-[0.18em] text-[#0f2830]/55 uppercase mb-10">
        Our companies and partners
      </p>

      <div className="overflow-hidden marquee-track">
        <div className="flex items-center gap-16 w-max animate-marquee">
          {TRACK.map((partner, index) => (
            <div
              key={`${partner.name}-${index}`}
              className="group flex h-24 min-w-[220px] items-center justify-center shrink-0 rounded-2xl border border-[#c4d5d9]/70 bg-white px-10 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#18a4b8]/40 hover:shadow-md"
            >
              <img
                src={partner.src}
                alt={partner.name}
                className="max-h-14 max-w-[170px] object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
