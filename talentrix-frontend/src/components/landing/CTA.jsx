import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function CTA() {
  const navigate = useNavigate();

  return (
    <section className="py-24 px-6 text-center">
      <div className="h-14 w-14 rounded-2xl bg-[#18a4b8] text-white flex items-center justify-center mx-auto mb-6">
        <Sparkles size={22} />
      </div>
      <h2 className="text-3xl md:text-5xl font-bold text-[#0f2830] mb-2">Your career</h2>
      <h2 className="text-3xl md:text-5xl font-bold text-[#18a4b8] mb-5">commence ici</h2>
      <p className="text-[#0f2830]/65 max-w-md mx-auto mb-8">
        Join 12,400+ students who found their ideal internship with AI. Start in 2 minutes.
      </p>
      <button
        onClick={() => navigate('/onboarding/student')}
        className="inline-flex items-center gap-2 bg-[#18a4b8] text-white font-semibold px-7 py-3.5 rounded-full hover:bg-[#0f2830] transition"
      >
        Trouver mon internship <ArrowRight size={16} />
      </button>
    </section>
  );
}
