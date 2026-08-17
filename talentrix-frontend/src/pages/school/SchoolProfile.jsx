import { useEffect, useState } from 'react';
import { Building2, Globe, MapPin, CheckCircle2, GraduationCap, Users, Briefcase, ExternalLink } from 'lucide-react';
import { schoolApi } from '../../api/schoolApi';
import { getSchoolProfile, saveSchoolProfile } from '../../utils/schoolRegistry';

export default function SchoolProfile() {
  const [form, setForm] = useState({ name: '', type: '', city: '', website: '', address: '', description: '', departments: [] });
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const local = getSchoolProfile();
    setForm(f => ({ ...f, ...local }));
    schoolApi.getDashboard().then(r => { const d = r.data || r; setForm(f => ({ ...f, name: f.name || d.schoolName || '', departments: f.departments?.length ? f.departments : (d.departmentsSummary || []).map(x => x.name) })); }).catch(() => {});
  }, []);
  const update = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const save = e => { e.preventDefault(); saveSchoolProfile(form); setSaved(true); setTimeout(() => setSaved(false), 1800); };
  const initials = (form.name || 'IN').split(/\s+/).map(x => x[0]).join('').slice(0,2).toUpperCase();
  return <div className="max-w-6xl space-y-7 animate-fadeInUp">
    <div className="flex items-end justify-between gap-5"><div><p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#128a9c]">Institution identity</p><h1 className="text-3xl font-bold text-gray-900 mt-2">School profile</h1><p className="text-sm text-gray-500 mt-1">A professional institutional profile for students, employers and academic partners.</p></div>{form.website && <a href={form.website.startsWith('http') ? form.website : `https://${form.website}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[#128a9c]">Visit website <ExternalLink size={15}/></a>}</div>
    <div className="rounded-3xl bg-gradient-to-r from-[#0d2930] to-[#128a9c] text-white p-8 shadow-lg"><div className="flex items-center gap-5"><div className="h-20 w-20 rounded-2xl bg-white/15 flex items-center justify-center text-2xl font-bold">{initials}</div><div><p className="text-xs uppercase tracking-[0.16em] text-white/60">Talentrix institution</p><h2 className="text-2xl font-bold mt-1">{form.name || 'Your institution'}</h2><p className="text-sm text-white/70 mt-1">{form.type || 'Academic institution'}{form.city ? ` · ${form.city}` : ''}</p></div></div></div>
    <div className="grid grid-cols-3 gap-4"><Mini icon={Users} label="Students" value="Connected"/><Mini icon={Briefcase} label="Career tracking" value="Active"/><Mini icon={GraduationCap} label="Programs" value={form.departments?.length || 0}/></div>
    <form onSubmit={save} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-7 space-y-7"><div><h3 className="text-lg font-semibold text-gray-900">Institution information</h3><p className="text-xs text-gray-400 mt-1">These details are used throughout your school workspace.</p></div>
      <div className="grid md:grid-cols-2 gap-5"><Field icon={Building2} label="Institution name" value={form.name} onChange={v=>update('name',v)}/><Field icon={GraduationCap} label="Institution type" value={form.type} onChange={v=>update('type',v)} placeholder="Engineering school, business school..."/><Field icon={MapPin} label="City" value={form.city} onChange={v=>update('city',v)}/><Field icon={Globe} label="Website" value={form.website} onChange={v=>update('website',v)} placeholder="https://..."/></div>
      <Field icon={MapPin} label="Address" value={form.address} onChange={v=>update('address',v)}/>
      <div><label className="text-sm font-medium text-gray-700">About the institution</label><textarea rows={5} value={form.description || ''} onChange={e=>update('description',e.target.value)} placeholder="Describe your institution, academic strengths and career support..." className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#128a9c]"/></div>
      <div><p className="text-sm font-medium text-gray-700">Academic programs</p><div className="flex flex-wrap gap-2 mt-3">{form.departments?.length ? form.departments.map(d=><span key={d} className="px-3 py-1.5 rounded-full bg-[#e9f7f8] text-[#128a9c] text-xs font-semibold">{d}</span>) : <span className="text-sm text-gray-400">No programs configured yet.</span>}</div></div>
      <div className="flex justify-end"><button className="inline-flex items-center gap-2 bg-[#128a9c] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#0d2930] transition">{saved && <CheckCircle2 size={16}/>} {saved ? 'Saved successfully' : 'Save profile'}</button></div>
    </form>
  </div>;
}
function Mini({icon:Icon,label,value}){return <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm"><Icon size={18} className="text-[#128a9c]"/><p className="text-xs text-gray-400 mt-3">{label}</p><p className="font-semibold text-gray-900 mt-1">{value}</p></div>}
function Field({icon:Icon,label,value,onChange,placeholder}){return <div><label className="text-sm font-medium text-gray-700">{label}</label><div className="relative mt-2"><Icon size={16} className="absolute left-3 top-3.5 text-gray-400"/><input value={value||''} onChange={e=>onChange(e.target.value)} placeholder={placeholder||label} className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"/></div></div>}
