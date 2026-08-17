import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.15,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

function ConcentricRings({ dark = false }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        dark ? 'opacity-100' : 'opacity-60'
      }`}
    >
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: dark ? '520px' : '460px',
          height: dark ? '520px' : '460px',
          border: `1px solid ${dark ? 'rgba(233,247,248,0.08)' : 'rgba(24,164,184,0.08)'}`,
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: dark ? '390px' : '350px',
          height: dark ? '390px' : '350px',
          border: `1px solid ${dark ? 'rgba(233,247,248,0.07)' : 'rgba(24,164,184,0.07)'}`,
        }}
      />
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: dark ? '250px' : '230px',
          height: dark ? '250px' : '230px',
          border: `1px solid ${dark ? 'rgba(233,247,248,0.06)' : 'rgba(24,164,184,0.06)'}`,
        }}
      />
    </div>
  );
}

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="grid min-h-[calc(100vh-70px)] grid-cols-1 overflow-hidden pt-[70px] md:grid-cols-2">
      {/* Professional Space */}
      <div className="relative flex min-h-[520px] flex-col justify-center overflow-hidden bg-[#0f2830] px-8 py-16 text-white md:min-h-[calc(100vh-70px)] md:px-16 lg:px-20">
        {/* Very subtle teal atmospheric glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#18a4b8]/10 blur-3xl"
        />

        <ConcentricRings dark />

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative z-10 mx-auto w-full max-w-xl"
        >
          <motion.p
            variants={item}
            className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#18a4b8]"
          >
            Professional Space
          </motion.p>

          <motion.h1
            variants={item}
            className="mb-5 max-w-xl text-[42px] font-semibold leading-[1.08] tracking-[-0.035em] text-white md:text-[48px] lg:text-[50px]"
          >
            Hire Smarter
            <br />
            with <span className="text-[#18a4b8]">AI</span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mb-7 max-w-[470px] text-[15px] leading-7 text-[#c4d5d9]"
          >
            Recruit the best students using intelligent matching that
            understands skills, not just keywords.
          </motion.p>

          <motion.button
            variants={item}
            whileHover={{
              y: -2,
              scale: 1.015,
              boxShadow: '0 14px 28px -12px rgba(255,255,255,0.35)',
            }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/onboarding/company')}
            className="group flex w-fit items-center gap-3 rounded-full bg-white px-6 py-3.5 text-[13px] font-semibold text-[#0f2830] shadow-lg transition-all"
          >
            Explore Professional Space
            <ArrowRight
              size={16}
              strokeWidth={1.8}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </motion.button>

          <motion.p
            variants={item}
            className="mt-3 text-[11px] font-medium text-[#c4d5d9]/65"
          >
            850+ companies already recruiting
          </motion.p>
        </motion.div>
      </div>

      {/* Academic Space */}
      <div className="relative flex min-h-[520px] flex-col justify-center overflow-hidden bg-[#e9f7f8] px-8 py-16 text-[#0f2830] md:min-h-[calc(100vh-70px)] md:px-16 lg:px-20">
        {/* Halo diffus : il naît du coin supérieur droit puis disparaît progressivement. */}
        <div
          aria-hidden="true"
          className="academic-halo pointer-events-none absolute inset-0"
        />

        <ConcentricRings />

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="relative z-10 mx-auto w-full max-w-xl"
        >
          <motion.p
            variants={item}
            className="mb-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#18a4b8]"
          >
            Academic Space
          </motion.p>

          <motion.h1
            variants={item}
            className="mb-5 max-w-xl text-[42px] font-semibold leading-[1.08] tracking-[-0.035em] text-[#0f2830] md:text-[48px] lg:text-[50px]"
          >
            Launch Your Career
            <br />
            with <span className="text-[#18a4b8]">AI</span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mb-7 max-w-[470px] text-[15px] leading-7 text-[#0f2830]/60"
          >
            Find internships, optimize your CV, and receive personalized
            recommendations powered by Artificial Intelligence.
          </motion.p>

          <motion.button
            variants={item}
            whileHover={{
              y: -2,
              scale: 1.015,
              boxShadow: '0 14px 28px -12px rgba(24,164,184,0.5)',
            }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/onboarding/academic')}
            className="group flex w-fit items-center gap-3 rounded-full bg-[#18a4b8] px-6 py-3.5 text-[13px] font-semibold text-white shadow-lg transition-all"
          >
            Explore Academic Space
            <ArrowRight
              size={16}
              strokeWidth={1.8}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </motion.button>

          <motion.p
            variants={item}
            className="mt-3 text-[11px] font-medium text-[#0f2830]/45"
          >
            2,500+ students already launched
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
