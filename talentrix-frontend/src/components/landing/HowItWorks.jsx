import { motion } from 'framer-motion';
import { Upload, Target, Brain, Award } from 'lucide-react';

const STEPS = [
  { icon: Upload, title: 'Upload your CV', desc: 'AI extracts your skills, education, and experience in seconds — with no manual form.' },
  { icon: Target, title: 'Define your preferences', desc: 'Choose your ideal role, industry, city, and availability using interactive filters.' },
  { icon: Brain, title: 'Get AI-powered matches', desc: 'Our model analyzes dozens of criteria to surface internships where you can truly excel.' },
  { icon: Award, title: 'Land your internship', desc: 'Apply in one click, track your progress, and prepare for interviews with your AI career coach.' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="px-6 mx-auto text-center py-28 max-w-7xl">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
      >
        <p className="text-xs font-semibold tracking-wide text-[#18a4b8] uppercase mb-3">How It Works</p>
        <h2 className="text-3xl md:text-4xl font-bold text-[#0f2830] mb-3">How Talentrix Works</h2>
        <p className="text-[#0f2830]/65 mb-16">From uploading your CV to receiving an offer, all in less than a week.</p>
      </motion.div>

      <div className="relative grid gap-10 md:grid-cols-4 lg:gap-14">
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          style={{ originX: 0 }}
          className="hidden md:block absolute top-6 left-0 right-0 h-px bg-gradient-to-r from-[#18a4b8]/40 via-[#18a4b8]/20 to-transparent"
        />
        {STEPS.map(({ icon: Icon, title, desc }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, delay: i * 0.15 }}
            className="relative text-left"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.15 + 0.1, type: 'spring', stiffness: 200 }}
              className="relative inline-flex mb-4"
            >
              <div className="h-12 w-12 rounded-xl bg-[#e9f7f8] flex items-center justify-center">
                <Icon size={20} className="text-[#18a4b8]" />
              </div>
              <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-[#18a4b8] text-white text-[10px] font-bold flex items-center justify-center">
                {String(i + 1).padStart(2, '0')}
              </span>
            </motion.div>
            <h3 className="font-semibold text-[#0f2830] mb-1.5">{title}</h3>
            <p className="text-sm text-[#0f2830]/65">{desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
