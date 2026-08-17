import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star } from 'lucide-react';
import ReviewForm from '../forms/ReviewForm';

const DEFAULT_TESTIMONIALS = [
  { id: 'default-1', quote: "Talentrix m'a mis en relation avec une belle company en 48 heures. L'IA a compris mon profil mieux que je n'aurais su le décrire.", name: 'Sara Chennoufi', role: 'Ingénieure Logiciel', color: 'bg-[#18a4b8]' },
  { id: 'default-2', quote: "Je suis passée de zéro candidature à 5 demandes d'entretien en une semaine. Les recommendations de l'IA étaient très pertinentes.", name: 'Karim Benzara', role: 'Analyste Data', color: 'bg-[#0f2830]' },
  { id: 'default-3', quote: "L'analyseur de CV a repéré des faiblesses que je n'avais jamais remarquées. Mon taux d'entretien a triplé en suivant ses conseils.", name: 'Imane Chraibi', role: 'Stagiaire DevOps', color: 'bg-[#c4d5d9] text-[#0f2830]' },
  { id: 'default-4', quote: "En tant qu'company, le matching IA nous fait gagner un temps fou : on ne voit que des profils vraiment pertinents.", name: 'Yassine Alami', role: 'Talent Acquisition', color: 'bg-[#18a4b8]' },
  { id: 'default-5', quote: "L'assistant carrière IA m'a préparée pour mon entretien en 10 minutes. Résultat : offre signée la semaine suivante.", name: 'Nadia Ouali', role: 'Data Analyst', color: 'bg-[#0f2830]' },
];

function TestimonialCard({ testimonial }) {
  return (
    <article className="bg-white rounded-2xl border border-[#c4d5d9]/60 p-6 w-80 shrink-0 hover-lift transition">
      <div className="flex gap-0.5 mb-3" aria-label={`${testimonial.rating || 5} sur 5`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star key={index} size={14} className="text-[#18a4b8] fill-[#18a4b8]" />
        ))}
      </div>
      <p className="text-sm text-[#0f2830]/75 italic mb-5">&quot;{testimonial.quote}&quot;</p>
      <div className="flex items-center gap-3">
        <div className={`h-9 w-9 rounded-full text-white flex items-center justify-center text-xs font-semibold ${testimonial.color || 'bg-[#18a4b8]'}`}>
          {testimonial.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
        </div>
        <div>
          <p className="text-sm font-semibold text-[#0f2830]">{testimonial.name}</p>
          <p className="text-xs text-[#0f2830]/50">{testimonial.role}</p>
        </div>
      </div>
    </article>
  );
}

export default function Testimonials() {
  const [reviews, setReviews] = useState([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('talentrix-reviews') || '[]');
      if (Array.isArray(saved)) setReviews(saved);
    } catch {
      setReviews([]);
    }
  }, []);

  useEffect(() => {
    const openReview = () => setShowForm(true);
    window.addEventListener('talentrix:open-review', openReview);
    return () => window.removeEventListener('talentrix:open-review', openReview);
  }, []);

  const allReviews = useMemo(
    () => [
      ...reviews.map((review) => ({
        ...review,
        quote: review.comment,
        color: 'bg-[#18a4b8]',
      })),
      ...DEFAULT_TESTIMONIALS,
    ],
    [reviews]
  );

  const track = [...allReviews, ...allReviews];

  const handleSubmit = (review) => {
    const updated = [review, ...reviews];
    setReviews(updated);
    localStorage.setItem('talentrix-reviews', JSON.stringify(updated));
    setShowForm(false);
  };

  return (
    <section id="testimonials" className="py-28">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-14 px-6"
      >
        <p className="text-xs font-semibold tracking-wide text-[#18a4b8] uppercase mb-3">Testimonials</p>
        <h2 className="text-3xl md:text-4xl font-bold text-[#0f2830] mb-3">Experiences that build confidence</h2>
        <p className="text-[#0f2830]/65">Discover feedback from our community.</p>

        <motion.button
          type="button"
          whileHover={{ y: -2, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowForm(true)}
          className="mt-7 inline-flex items-center rounded-full bg-[#0f2830] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0f2830]/10"
        >
          Leave a review
        </motion.button>
      </motion.div>

      <div className="marquee-track overflow-hidden">
        <div className="flex w-max gap-6 animate-marquee-slow px-6">
          {track.map((testimonial, index) => (
            <TestimonialCard key={`${testimonial.id}-${index}`} testimonial={testimonial} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <ReviewForm onClose={() => setShowForm(false)} onSubmit={handleSubmit} />
        )}
      </AnimatePresence>
    </section>
  );
}
