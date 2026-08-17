import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { publicApi } from '../../api/talentrixApi';

const EMPTY_STATS = { students: 0, companies: 0, offers: 0, applications: 0 };

export default function Stats() {
  const [stats, setStats] = useState(EMPTY_STATS);

  useEffect(() => {
    let active = true;
    publicApi.getStats()
      .then((res) => {
        if (!active) return;
        const data = res?.data || {};
        setStats({
          students: Number(data.students) || 0,
          companies: Number(data.companies) || 0,
          offers: Number(data.offers) || 0,
          applications: Number(data.applications) || 0,
        });
      })
      .catch(() => { /* Keep real zero values when API is unavailable. */ });
    return () => { active = false; };
  }, []);

  const items = [
    { value: stats.students, label: 'Registered Students' },
    { value: stats.companies, label: 'Registered Companies' },
    { value: stats.offers, label: 'Published Offers' },
    { value: stats.applications, label: 'Applications Sent' },
  ];

  return (
    <section className="bg-[#0f2830] py-20 px-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, staggerChildren: 0.1 }}
        className="grid max-w-6xl grid-cols-2 gap-10 mx-auto text-center md:grid-cols-4 md:gap-14"
      >
        {items.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
          >
            <p className="mb-1 text-3xl font-bold text-white md:text-4xl">{item.value}</p>
            <p className="text-sm text-[#c4d5d9]">{item.label}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
