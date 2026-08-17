import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, MapPin, GraduationCap, Briefcase, Award, Sparkles, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getCurrentSchoolName, getSchoolStudents } from '../../utils/schoolStudentRegistry';

export default function SchoolStudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const school = getCurrentSchoolName(user);
  const student = useMemo(() => getSchoolStudents(school).find(s => String(s.id) === String(id)), [school, id]);
  if (!student) return <div className="space-y-5"><button onClick={() => navigate(-1)} className="text-sm text-[#128a9c]">← Back</button><div className="bg-white rounded-2xl border border-gray-100 p-10 text-center"><h2 className="font-semibold text-gray-900">Student profile not found</h2><p className="text-sm text-gray-400 mt-2">This student is not linked to your institution.</p></div></div>;
  const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim();
  const initials = `${student.firstName?.[0] || ''}${student.lastName?.[0] || ''}`;
  return <div className="max-w-6xl space-y-6 animate-fadeInUp">
    <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#128a9c]"><ArrowLeft size={16}/> Back to students</button>
    <section className="rounded-3xl bg-gradient-to-br from-[#0d2930] via-[#12434b] to-[#128a9c] p-8 text-white shadow-lg"><div className="flex flex-col md:flex-row md:items-center justify-between gap-6"><div className="flex items-center gap-5"><div className="h-20 w-20 rounded-2xl bg-white/15 flex items-center justify-center text-2xl font-bold">{initials}</div><div><p className="text-xs uppercase tracking-[.16em] text-white/60">Talentrix student profile</p><h1 className="text-3xl font-bold mt-1">{fullName}</h1><p className="text-white/70 mt-1">{student.filiere} · {student.level} · {school}</p></div></div><div className="rounded-2xl bg-white/10 border border-white/10 px-5 py-4 text-center"><p className="text-3xl font-bold">{student.aiScore || 0}</p><p className="text-xs text-white/60">AI profile score</p></div></div></section>
    <div className="grid md:grid-cols-3 gap-4"><Card icon={GraduationCap} title="Education" value={`${student.level || '—'} · ${student.filiere || '—'}`} /><Card icon={Briefcase} title="Status" value={student.status === 'searching' ? 'Looking for opportunities' : student.status} /><Card icon={Award} title="School" value={school || '—'} /></div>
    <div className="grid lg:grid-cols-[1.5fr_1fr] gap-5"><section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7"><h2 className="text-lg font-semibold text-gray-900">Student overview</h2><p className="text-sm text-gray-500 mt-2">This profile is shared with the institution because the student selected {school} during onboarding.</p><div className="grid sm:grid-cols-2 gap-4 mt-6"><Info icon={GraduationCap} label="Field of study" value={student.filiere}/><Info icon={Sparkles} label="Academic level" value={student.level}/><Info icon={MapPin} label="Institution" value={school}/><Info icon={Award} label="Availability" value="Open to opportunities"/></div></section><section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7"><h2 className="text-lg font-semibold text-gray-900">Contact & actions</h2><div className="space-y-3 mt-5"><button className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#128a9c] text-white px-4 py-3 text-sm font-semibold hover:bg-[#0d2930]"><Mail size={16}/> Contact student</button><button className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 text-gray-700 px-4 py-3 text-sm font-semibold hover:bg-gray-50"><ExternalLink size={16}/> View CV</button></div></section></div>
  </div>;
}
function Card({icon:Icon,title,value}){return <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm"><div className="h-9 w-9 rounded-lg bg-[#e9f7f8] flex items-center justify-center"><Icon size={17} className="text-[#128a9c]"/></div><p className="text-xs text-gray-400 mt-3">{title}</p><p className="text-sm font-semibold text-gray-900 mt-1 capitalize">{value || '—'}</p></div>}
function Info({icon:Icon,label,value}){return <div className="rounded-xl bg-gray-50 p-4 flex gap-3"><Icon size={17} className="text-[#128a9c] mt-0.5"/><div><p className="text-xs text-gray-400">{label}</p><p className="text-sm font-semibold text-gray-800 mt-1">{value || '—'}</p></div></div>}
