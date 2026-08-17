import { useEffect, useState } from 'react';
import { Building2, Globe, MapPin, Factory, FileText, Save } from 'lucide-react';
import { companyApi } from '../../api/companyApi';

const EMPTY = { name:'', sector:'', website:'', address:'', description:'' };
export default function CompanyProfile(){
  const [form,setForm]=useState(EMPTY); const [saving,setSaving]=useState(false); const [saved,setSaved]=useState(false); const [error,setError]=useState('');
  useEffect(()=>{ companyApi.getSettings().then(r=>{const d=r.data||r; setForm(f=>({...f,...d}));}).catch(()=>{const d=JSON.parse(localStorage.getItem('talentrix_company_profile')||'{}'); setForm(f=>({...f,...d}));});},[]);
  const update=(key,value)=>setForm(f=>({...f,[key]:value}));
  const save=async e=>{e.preventDefault();setSaving(true);setError('');try{await companyApi.updateInfo(form);}catch(err){if(err.response?.status && err.response.status >= 400) setError(err.response?.data?.message || 'Could not save to the server.');}finally{localStorage.setItem('talentrix_company_profile',JSON.stringify(form));setSaving(false);setSaved(true);setTimeout(()=>setSaved(false),1800);}};
  return <div className="max-w-5xl space-y-6">
    <div><h1 className="text-2xl font-semibold text-gray-900">Company Profile</h1><p className="text-sm text-gray-500 mt-1">Present your company clearly to candidates and academic partners.</p></div>
    <form onSubmit={save} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-[#0f2830] to-[#128a9c] p-7 text-white"><div className="flex items-center gap-4"><div className="h-14 w-14 rounded-2xl bg-white/15 flex items-center justify-center"><Building2 size={27}/></div><div><p className="text-xs uppercase tracking-[0.16em] text-white/65">Company workspace</p><h2 className="text-2xl font-semibold mt-1">{form.name || 'Your company'}</h2></div></div></div>
      <div className="p-7 grid md:grid-cols-2 gap-5">
        {[['name','Company name',Building2],['sector','Industry',Factory],['website','Website',Globe],['address','Address',MapPin]].map(([key,label,Icon])=><label key={key} className="block"><span className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</span><div className="mt-2 relative"><Icon size={17} className="absolute left-3 top-3 text-gray-400"/><input value={form[key]||''} onChange={e=>update(key,e.target.value)} className="w-full rounded-xl border border-gray-200 pl-10 pr-3 py-3 text-sm outline-none focus:ring-2 focus:ring-[#128a9c]/20 focus:border-[#128a9c]"/></div></label>)}
        <label className="md:col-span-2 block"><span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Company description</span><div className="mt-2 relative"><FileText size={17} className="absolute left-3 top-3 text-gray-400"/><textarea rows={6} value={form.description||''} onChange={e=>update('description',e.target.value)} className="w-full rounded-xl border border-gray-200 pl-10 pr-3 py-3 text-sm outline-none resize-none focus:ring-2 focus:ring-[#128a9c]/20 focus:border-[#128a9c]" placeholder="Tell candidates what makes your company a great place to learn and work."/></div></label>
      </div>
      {error && <p className="px-7 pb-3 text-sm text-red-600">{error}</p>}
      <div className="px-7 py-5 bg-gray-50 border-t border-gray-100 flex justify-end"><button disabled={saving} className="inline-flex items-center gap-2 bg-[#128a9c] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#0a1e24] transition disabled:opacity-60"><Save size={16}/>{saved?'Saved ✓':saving?'Saving...':'Save Company'}</button></div>
    </form>
  </div>;
}
