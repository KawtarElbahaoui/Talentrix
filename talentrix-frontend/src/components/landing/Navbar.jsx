import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sparkles } from 'lucide-react';

const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
];

function NavLink({ href, label }) {
  return (
    <a
      href={href}
      className="group relative py-1 text-[12px] font-medium text-[#0f2830]/65 transition-colors hover:text-[#0f2830]"
    >
      {label}
      <span className="absolute bottom-0 left-0 h-px w-0 bg-[#18a4b8] transition-all duration-300 group-hover:w-full" />
    </a>
  );
}

function TalentrixMark() {
  return (
    <motion.div
      whileHover={{ scale: 1.04 }}
      className="flex items-center gap-2.5"
    >
      <motion.div
        whileHover={{ rotate: 8 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#18a4b8] text-white"
      >
        <Sparkles size={14} strokeWidth={2} />
      </motion.div>
      <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#0f2830]">
        Talentrix
      </span>
    </motion.div>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50"
    >
      <nav className={`pointer-events-auto mx-auto flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'mt-4 h-[58px] w-[min(92%,980px)] rounded-full border border-[#c4d5d9]/50 bg-white/95 px-5 shadow-[0_14px_40px_rgba(15,40,48,0.12)] backdrop-blur-xl sm:px-7'
            : 'mt-0 h-[70px] w-full border-b border-[#c4d5d9]/25 bg-white px-5 sm:px-8 lg:px-10'
        }`}>
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Talentrix home"
        >
          <TalentrixMark />
        </button>

        <div className="hidden items-center gap-5 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.href} {...link} />
          ))}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-[12px] font-medium text-[#0f2830]/75 transition-colors hover:text-[#0f2830]"
          >
            Sign in
          </button>
          <motion.button
            type="button"
            whileHover={{ y: -1, scale: 1.02, boxShadow: '0 10px 22px -10px rgba(24,164,184,0.55)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="rounded-full bg-[#18a4b8] px-5 py-2.5 text-[12px] font-semibold text-white"
          >
            Sign up
          </motion.button>
        </div>


        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-full p-2 text-[#0f2830] md:hidden"
          aria-label="Open menu"
        >
          <Menu size={21} />
        </button>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="pointer-events-auto fixed inset-0 bg-[#0f2830]/45 md:hidden"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto fixed right-0 top-0 z-50 flex h-screen w-[300px] flex-col bg-white p-6 shadow-2xl md:hidden"
            >
              <div className="flex items-center justify-between">
                <TalentrixMark />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full p-2 text-[#0f2830]/60 hover:bg-[#e9f7f8]"
                  aria-label="Close menu"
                >
                  <X size={21} />
                </button>
              </div>

              <div className="mt-10 flex flex-col gap-6">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-[#0f2830]/75 hover:text-[#18a4b8]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              <div className="mt-auto flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate('/login');
                  }}
                  className="rounded-full border border-[#c4d5d9] py-3 text-sm font-medium text-[#0f2830]"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="rounded-full bg-[#18a4b8] py-3 text-sm font-semibold text-white"
                >
                  Sign up
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
