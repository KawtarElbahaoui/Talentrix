import { useEffect, useMemo, useState } from 'react';
import { UserRound, GraduationCap, MapPin, BriefcaseBusiness, Languages, FileText, Save, Sparkles, Linkedin, ExternalLink, Camera } from 'lucide-react';
import { studentApi } from '../../api/studentApi';
import { getLinkedInIdentity, normalizeLinkedInUrl } from '../../utils/linkedinProfile';

const EMPTY = { firstName:'', lastName:'', fieldOfStudy:'', level:'', location:'', education:'', skills:[], languages:[], summary:'', linkedinUrl:'', linkedinImage:'' };
function readLocal() { try { return JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}'); } catch { return {}; } }

export default function StudentProfile() {
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const local = readLocal();
    setForm(f => ({ ...f, ...local, fieldOfStudy: local.fieldOfStudy || local.filiere || '' }));
    studentApi.getProfile().then(res => {
      const d = res?.data || res || {};
      setForm(f => ({ ...f, ...d, fieldOfStudy: d.fieldOfStudy || d.filiere || f.fieldOfStudy, linkedinUrl: d.linkedinUrl || f.linkedinUrl, linkedinImage: d.linkedinImage || f.linkedinImage }));
    }).catch(() => {});
  }, []);

  const fullName = useMemo(() => [form.firstName, form.lastName].filter(Boolean).join(' ') || 'Your name', [form.firstName, form.lastName]);
  const update = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const skills = Array.isArray(form.skills) ? form.skills : String(form.skills || '').split(',').map(s => s.trim()).filter(Boolean);
  const languages = Array.isArray(form.languages) ? form.languages : String(form.languages || '').split(',').map(s => s.trim()).filter(Boolean);

  const handleLinkedIn = (value) => {
    const identity = getLinkedInIdentity(value);
    setForm(f => ({ ...f, linkedinUrl: value, linkedinImage: identity.linkedinImage || f.linkedinImage, ...(f.firstName || f.lastName ? {} : identity.linkedinName ? (() => { const parts=identity.linkedinName.split(' '); return { firstName:parts.shift() || '', lastName:parts.join(' ') }; })() : {}) }));
  };

  const save = async (e) => {
    e?.preventDefault(); setSaving(true); setError('');
    const normalized = normalizeLinkedInUrl(form.linkedinUrl);
    const payload = { ...form, filiere: form.fieldOfStudy, skills, languages, linkedinUrl: normalized, linkedinImage: form.linkedinImage || getLinkedInIdentity(normalized).linkedinImage };
    try { await studentApi.updateProfile(payload); } catch (err) { if (err.response?.status >= 400) setError(err.response?.data?.message || 'Could not save your profile.'); }
    localStorage.setItem('talentrixStudentProfile', JSON.stringify(payload));
    setForm(payload); setSaving(false); setSaved(true); setEditing(false); setTimeout(() => setSaved(false), 1800);
  };

  return <div className="max-w-5xl space-y-6 animate-fadeInUp">
    <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#128a9c]">Student workspace</p><h1 className="text-2xl font-semibold text-gray-900 mt-1">Student Profile</h1><p className="text-sm text-gray-500 mt-1">A professional profile built from your academic background, skills and career goals.</p></div><button onClick={()=>setEditing(v=>!v)} className="text-sm font-semibold text-[#128a9c] hover:underline">{editing?'Cancel':'Edit profile'}</button></div>
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-[#0f2830] to-[#128a9c] p-7 text-white"><div className="flex items-center gap-4"><div className="relative h-20 w-20 rounded-2xl overflow-hidden bg-white/15 flex items-center justify-center text-2xl font-bold">{form.linkedinImage ? <img src={form.linkedinImage} alt={fullName} className="h-full w-full object-cover" onError={(e)=>{e.currentTarget.style.display='none';}}/> : `${form.firstName?.[0]||''}${form.lastName?.[0]||''}`.toUpperCase() || 'S'}{editing && <span className="absolute bottom-1 right-1 h-6 w-6 rounded-full bg-white text-[#128a9c] flex items-center justify-center"><Camera size={13}/></span>}</div><div><p className="text-xs uppercase tracking-[0.16em] text-white/65">Student profile</p><h2 className="text-2xl font-semibold mt-1">{fullName}</h2><p className="text-sm text-white/70 mt-1">{form.fieldOfStudy || 'Field of study not specified'} · {form.level || 'Level not specified'}</p></div></div></div>
      {!editing ? <div className="p-7 space-y-7">
        <div className="grid md:grid-cols-2 gap-5">{[[UserRound,'Full name',fullName],[GraduationCap,'Education',form.education || 'Not specified'],[BriefcaseBusiness,'Field of study',form.fieldOfStudy || 'Not specified'],[MapPin,'Location',form.location || 'Not specified']].map(([Icon,label,value])=><div key={label} className="rounded-2xl border border-gray-100 p-5"><div className="flex items-center gap-2 text-gray-400 mb-2"><Icon size={17}/><span className="text-xs font-semibold uppercase tracking-wide">{label}</span></div><p className="font-medium text-gray-900">{value}</p></div>)}</div>
        <div className="rounded-2xl border border-[#d8e9ec] bg-[#f7fbfb] p-5"><div className="flex items-center gap-2 mb-2"><Linkedin size={18} className="text-[#0a66c2]"/><h3 className="font-semibold text-gray-900">LinkedIn</h3></div>{form.linkedinUrl ? <a href={form.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-[#0a66c2] hover:underline break-all">{form.linkedinUrl}<ExternalLink size={14}/></a> : <p className="text-sm text-gray-400">No LinkedIn profile added.</p>}</div>
        <div className="grid md:grid-cols-2 gap-6"><div><div className="flex items-center gap-2 mb-3"><Sparkles size={17} className="text-[#128a9c]"/><h3 className="font-semibold text-gray-900">Skills</h3></div><div className="flex flex-wrap gap-2">{skills.length?skills.map(s=><span key={s} className="px-2.5 py-1 rounded-full bg-[#e9f7f8] text-[#128a9c] text-xs font-medium">{s}</span>):<span className="text-sm text-gray-400">No skills specified.</span>}</div></div><div><div className="flex items-center gap-2 mb-3"><Languages size={17} className="text-[#128a9c]"/><h3 className="font-semibold text-gray-900">Languages</h3></div><div className="flex flex-wrap gap-2">{languages.length?languages.map(l=><span key={l} className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-medium">{l}</span>):<span className="text-sm text-gray-400">Not specified</span>}</div></div></div>
        {form.summary && <div className="rounded-2xl bg-[#f7fbfb] p-5"><div className="flex items-center gap-2 mb-2"><FileText size={17} className="text-[#128a9c]"/><h3 className="font-semibold">Professional summary</h3></div><p className="text-sm text-gray-600 leading-6">{form.summary}</p></div>}
      </div> : <form onSubmit={save} className="p-7 grid md:grid-cols-2 gap-5">
        {[['firstName','First name'],['lastName','Last name'],['fieldOfStudy','Field of study'],['level','Level'],['location','Location'],['education','Education']].map(([key,label])=><label key={key}><span className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</span><input value={form[key]||''} onChange={e=>update(key,e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#128a9c]/20 focus:border-[#128a9c]"/></label>)}
        <label className="md:col-span-2"><span className="text-xs font-semibold uppercase tracking-wide text-gray-400">LinkedIn profile (optional)</span><input value={form.linkedinUrl||''} onChange={e=>handleLinkedIn(e.target.value)} placeholder="https://www.linkedin.com/in/your-profile" className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm"/></label>
        <label className="md:col-span-2"><span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Profile photo URL</span><input value={form.linkedinImage||''} onChange={e=>update('linkedinImage',e.target.value)} placeholder="LinkedIn photo URL (filled automatically when available)" className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm"/></label>
        <label className="md:col-span-2"><span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Summary</span><textarea rows={5} value={form.summary||''} onChange={e=>update('summary',e.target.value)} className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm resize-none"/></label>
        <div className="md:col-span-2"><span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Skills</span><input value={skills.join(', ')} onChange={e=>update('skills',e.target.value.split(',').map(x=>x.trim()).filter(Boolean))} className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-3 text-sm" placeholder="React, Python, SQL"/></div>
        {error&&<p className="md:col-span-2 text-sm text-red-600">{error}</p>}
        <div className="md:col-span-2 flex justify-end"><button disabled={saving} className="inline-flex items-center gap-2 bg-[#128a9c] text-white px-6 py-3 rounded-xl text-sm font-semibold disabled:opacity-60"><Save size={16}/>{saved?'Saved ✓':saving?'Saving...':'Save Profile'}</button></div>
      </form>}
    </div>
  </div>;
}
