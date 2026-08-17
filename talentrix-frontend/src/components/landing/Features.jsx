import { motion } from 'framer-motion';
import { Brain, FileText, Target, MessageSquare, TrendingUp, ShieldCheck } from 'lucide-react';

const FEATURES = [
  { icon: Brain, color: 'text-[#18a4b8] bg-[#e9f7f8]', title: 'Smart Matching', desc: "AI analyzes your complete profile against thousands of opportunities." },
  { icon: FileText, color: 'text-[#0f2830]/75 bg-[#e9f7f8]', title: 'CV Analyzer', desc: 'Get a detailed score, fix weak points and download an optimized version.' },
  { icon: Target, color: 'text-[#0f2830] bg-[#c4d5d9]/40', title: 'Smart Preferences', desc: 'Define your ideal role, work mode, salary and location with interactive filters.' },
  { icon: MessageSquare, color: 'text-[#18a4b8] bg-[#e9f7f8]', title: 'AI Career Coach', desc: "Chat with your AI assistant to prepare for interviews and get career advice." },
  { icon: TrendingUp, color: 'text-[#0f2830] bg-[#c4d5d9]/40', title: 'Real-time Analytics', desc: 'Track your applications, matching scores and market trends in real time.' },
  { icon: ShieldCheck, color: 'text-[#18a4b8] bg-[#e9f7f8]', title: 'Privacy First', desc: 'Encrypted and portable data — you control who can see your profile.' },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

export default function Features() {
  return (
    <section id="features" className="py-24 px-6 bg-[#e9f7f8]/60">
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={container}
        className="max-w-6xl mx-auto text-center mb-14"
      >
        <motion.p variants={item} className="text-xs font-semibold tracking-wide text-[#18a4b8] uppercase mb-3">Features</motion.p>
        <motion.h2 variants={item} className="text-3xl md:text-4xl font-bold text-[#0f2830] mb-3">Everything you need to launch your career</motion.h2>
        <motion.p variants={item} className="text-[#0f2830]/65">Remplacez des heures de recherche manuelle par quelques minutes de travail intelligent par l'IA.</motion.p>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
        variants={container}
        className="max-w-6xl mx-auto grid md:grid-cols-3 gap-5"
      >
        {FEATURES.map(({ icon: Icon, color, title, desc }) => (
          <motion.div
            key={title}
            variants={item}
            whileHover={{ y: -6, boxShadow: '0 20px 30px -12px rgba(0,0,0,0.1)' }}
            className="bg-white rounded-2xl border border-[#c4d5d9]/60 p-6 transition-shadow"
          >
            <motion.div whileHover={{ scale: 1.1 }} className={`h-11 w-11 rounded-xl flex items-center justify-center mb-4 ${color}`}>
              <Icon size={20} />
            </motion.div>
            <h3 className="font-semibold text-[#0f2830] mb-1.5">{title}</h3>
            <p className="text-sm text-[#0f2830]/65">{desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
