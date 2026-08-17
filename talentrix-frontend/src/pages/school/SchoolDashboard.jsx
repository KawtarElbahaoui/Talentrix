import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CheckCircle2, Search, Briefcase, Award, TrendingUp, ArrowUpRight, GraduationCap } from 'lucide-react';
import { schoolApi } from '../../api/schoolApi';
import { getCurrentSchoolName, getSchoolStudents } from '../../utils/schoolStudentRegistry';
import { useAuth } from '../../context/AuthContext';

function StatCard({ title, value, note, icon: Icon, accent = false }) {
  return <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition">
    <div className="flex items-center justify-between"><div className={`h-10 w-10 rounded-xl flex items-center justify-center ${accent ? 'bg-[#128a9c] text-white' : 'bg-[#e9f7f8] text-[#128a9c]'}`}><Icon size={18}/></div><ArrowUpRight size={16} className="text-gray-300"/></div>
    <p className="text-2xl font-bold text-gray-900 mt-4">{value}</p><p className="text-sm font-medium text-gray-700 mt-0.5">{title}</p><p className="text-xs text-gray-400 mt-1">{note}</p>
  </div>;
}

export default function SchoolDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const schoolName = getCurrentSchoolName(user);

  useEffect(() => {
    const load = async () => {
      let apiData = null;
      try { const res = await schoolApi.getDashboard(); apiData = res.data || res; } catch {}
      const local = getSchoolStudents(schoolName);
      const all = local;
      const searching = all.filter(s => s.status === 'searching').length;
      const inProgress = all.filter(s => s.status === 'internship').length;
      const completed = all.filter(s => s.status === 'completed').length;
      const placed = inProgress + completed;
      setStudents(all);
      setData({ ...(apiData || {}), schoolName: schoolName || apiData?.schoolName || 'Your institution', totalStudents: all.length || apiData?.totalStudents || 0, searching: all.length ? searching : (apiData?.searching || 0), inProgress: all.length ? inProgress : (apiData?.inProgress || 0), completed: all.length ? completed : (apiData?.completed || 0), placed: all.length ? placed : (apiData?.placed || 0), placementRate: all.length ? Math.round((placed / all.length) * 100) : (apiData?.placementRate || 0), departmentsSummary: apiData?.departmentsSummary || [] });
      setLoading(false);
    };
    load();
  }, [schoolName]);

  const topStudents = useMemo(() => [...students].sort((a,b) => (b.aiScore || 0) - (a.aiScore || 0)).slice(0, 5), [students]);
  if (loading) return <div className="h-64 flex items-center justify-center text-sm text-gray-400">Loading school workspace...</div>;
  if (!data) return null;

  return <div className="space-y-7 animate-fadeInUp">
    <div className="rounded-3xl bg-gradient-to-br from-[#0d2930] via-[#12434b] to-[#128a9c] p-8 text-white shadow-lg">
      <div className="flex items-start justify-between gap-6"><div><p className="text-xs uppercase tracking-[0.18em] text-white/60 font-semibold">Institution workspace</p><h1 className="text-3xl font-bold mt-2">Welcome to {data.schoolName} 🎓</h1><p className="text-white/70 mt-2 max-w-2xl">A single view of your students, placements and career partnerships.</p></div><div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center"><GraduationCap size={28}/></div></div>
      <div className="grid grid-cols-3 gap-3 mt-7 max-w-2xl"><div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-bold">{data.totalStudents}</p><p className="text-xs text-white/60">students connected</p></div><div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-bold">{data.placed}</p><p className="text-xs text-white/60">placed students</p></div><div className="rounded-xl bg-white/10 p-4"><p className="text-2xl font-bold">{data.placementRate}%</p><p className="text-xs text-white/60">placement rate</p></div></div>
    </div>
    <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
      <StatCard title="Total students" value={data.totalStudents} note="Students linked to this institution" icon={Users} accent />
      <StatCard title="Searching" value={data.searching} note="Actively looking for opportunities" icon={Search} />
      <StatCard title="In internship" value={data.inProgress} note="Currently placed" icon={Briefcase} />
      <StatCard title="Completed" value={data.completed} note="Finished an internship" icon={Award} />
      <StatCard title="Placed" value={data.placed} note="Internship or job obtained" icon={CheckCircle2} />
      <StatCard title="Placement rate" value={`${data.placementRate}%`} note="Based on connected students" icon={TrendingUp} />
    </div>
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between"><div><h2 className="font-semibold text-gray-900">Students connected to {data.schoolName}</h2><p className="text-xs text-gray-400 mt-1">Only students who selected this institution appear here.</p></div><button onClick={() => navigate('/school/students-searching')} className="text-sm font-semibold text-[#128a9c]">View all →</button></div>
      <div className="divide-y divide-gray-50">{topStudents.length ? topStudents.map(s => <div key={s.id} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-gray-50/60 cursor-pointer" onClick={() => navigate(`/school/students-searching/${s.id}`)}><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-[#e9f7f8] text-[#128a9c] flex items-center justify-center text-xs font-bold">{s.firstName?.[0]}{s.lastName?.[0]}</div><div><p className="font-medium text-gray-900">{s.firstName} {s.lastName}</p><p className="text-xs text-gray-400">{s.filiere} · {s.level}</p></div></div><div className="flex items-center gap-4"><span className="text-sm font-bold text-[#128a9c]">{s.aiScore}/100</span><span className="text-xs rounded-full px-2.5 py-1 bg-gray-100 text-gray-600 capitalize">{s.status === 'internship' ? 'In internship' : s.status}</span></div></div>) : <p className="px-6 py-10 text-center text-sm text-gray-400">No students linked to this institution yet. Students must select {data.schoolName} during onboarding.</p>}</div>
    </section>
  </div>;
}
