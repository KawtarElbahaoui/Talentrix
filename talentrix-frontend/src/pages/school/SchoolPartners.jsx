import { useEffect, useState } from 'react';
import { Plus, X, Eye, Building2, MapPin, Users } from 'lucide-react';
import { schoolApi } from '../../api/schoolApi';
import CompanyLogo from '../../components/CompanyLogo';

const DEMO_PARTNERS = [
  { id: 'p1', name: 'Capgemini', sector: 'Technology & Consulting', city: 'Casablanca', offersCount: 14, acceptedCount: 9, successRate: 86, contact: 'talent@capgemini.com' },
  { id: 'p2', name: 'Attijariwafa bank', sector: 'Banking & Finance', city: 'Casablanca', offersCount: 10, acceptedCount: 7, successRate: 82, contact: 'careers@attijariwafa.com' },
  { id: 'p3', name: 'Deloitte Morocco', sector: 'Audit & Consulting', city: 'Rabat', offersCount: 8, acceptedCount: 5, successRate: 79, contact: 'recruitment@deloitte.ma' },
  { id: 'p4', name: 'Orange Morocco', sector: 'Telecommunications', city: 'Rabat', offersCount: 7, acceptedCount: 4, successRate: 76, contact: 'careers@orange.ma' },
];

export default function SchoolPartners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', sector: '', city: '', contact: '' });

  useEffect(() => {
    schoolApi.getPartners().then(res => {
      const remote = Array.isArray(res?.data) ? res.data : [];
      let saved = []; try { saved = JSON.parse(localStorage.getItem('talentrixSchoolPartners') || '[]'); } catch {}
      setPartners([...remote, ...saved, ...DEMO_PARTNERS].filter((p,i,a) => a.findIndex(x => String(x.id || x.name) === String(p.id || p.name)) === i));
    }).catch(() => setPartners(DEMO_PARTNERS)).finally(() => setLoading(false));
  }, []);

  const addPartner = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const partner = { ...form, id: `local-${Date.now()}`, offersCount: 0, acceptedCount: 0, successRate: 0 };
    const next = [partner, ...partners]; setPartners(next);
    localStorage.setItem('talentrixSchoolPartners', JSON.stringify(next.filter(p => String(p.id).startsWith('local-'))));
    setForm({ name: '', sector: '', city: '', contact: '' }); setShowAdd(false); setSelected(partner);
  };

  if (loading) return <p className="text-sm text-gray-400">Loading...</p>;
  return <div className="space-y-6 animate-fadeInUp">
    <div className="flex items-end justify-between"><div><p className="text-xs uppercase tracking-[.15em] text-[#128a9c] mb-2">Industry network</p><h1 className="text-2xl font-semibold text-gray-900">Partners</h1><p className="text-sm text-gray-500 mt-1">Manage collaborations and track partner performance.</p></div><button onClick={() => setShowAdd(true)} className="inline-flex items-center gap-2 bg-[#0a1e24] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#128a9c] transition"><Plus size={16}/> Add partner</button></div>
    <div className="grid sm:grid-cols-3 gap-4"><Metric label="Active partners" value={partners.length}/><Metric label="Open opportunities" value={partners.reduce((a,p)=>a+(p.offersCount||0),0)}/><Metric label="Students placed" value={partners.reduce((a,p)=>a+(p.acceptedCount||0),0)}/></div>
    <div className="grid lg:grid-cols-2 gap-5">{partners.map(p => <div key={p.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition"><div className="flex items-center gap-3 mb-5"><CompanyLogo name={p.name} size={46}/><div><p className="font-semibold text-gray-900">{p.name}</p><p className="text-xs text-gray-400">{p.sector || 'Partner company'} · {p.city || 'Morocco'}</p></div><span className="ml-auto text-xs font-medium bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full">Active</span></div><div className="grid grid-cols-3 gap-2 mb-5"><Mini label="Offers" value={p.offersCount || 0}/><Mini label="Placed" value={p.acceptedCount || 0}/><Mini label="Success" value={`${p.successRate || 0}%`}/></div><button onClick={() => setSelected(p)} className="w-full inline-flex justify-center items-center gap-2 text-sm font-semibold text-[#128a9c] border border-[#d8eff1] rounded-xl py-2.5 hover:bg-[#e9f7f8] transition"><Eye size={16}/> View partnership</button></div>)}</div>

    {selected && <Modal title={selected.name} onClose={() => setSelected(null)}><div className="space-y-4"><div className="flex items-center gap-3"><CompanyLogo name={selected.name} size={56}/><div><p className="font-semibold text-gray-900 text-lg">{selected.name}</p><p className="text-sm text-gray-500">{selected.sector}</p></div></div><div className="grid sm:grid-cols-2 gap-3"><Info icon={Building2} label="Sector" value={selected.sector || '—'}/><Info icon={MapPin} label="City" value={selected.city || '—'}/><Info icon={Users} label="Students placed" value={selected.acceptedCount || 0}/><Info icon={Eye} label="Contact" value={selected.contact || '—'}/></div><div className="rounded-xl bg-[#f6fbfb] border border-[#e3f0f1] p-4"><p className="text-xs uppercase tracking-wide text-gray-400">Collaboration performance</p><p className="text-2xl font-bold text-[#128a9c] mt-1">{selected.successRate || 0}%</p><p className="text-xs text-gray-500">student placement success rate</p></div></div></Modal>}
    {showAdd && <Modal title="Add partner" onClose={() => setShowAdd(false)}><form onSubmit={addPartner} className="space-y-4">{[['name','Company name'],['sector','Sector'],['city','City'],['contact','Contact email']].map(([key,label]) => <label key={key} className="block"><span className="text-xs font-semibold text-gray-600">{label}</span><input required={key==='name'} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#128a9c]"/></label>)}<button className="w-full bg-[#128a9c] text-white rounded-xl py-3 text-sm font-semibold">Save partner</button></form></Modal>}
  </div>;
}
function Metric({label,value}){return <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm"><p className="text-xs text-gray-400">{label}</p><p className="text-2xl font-bold text-gray-900 mt-1">{value}</p></div>}
function Mini({label,value}){return <div className="bg-[#f7fbfb] rounded-xl py-3 text-center"><p className="font-bold text-gray-900">{value}</p><p className="text-[11px] text-gray-400">{label}</p></div>}
function Info({icon:Icon,label,value}){return <div className="rounded-xl border border-gray-100 p-4"><Icon size={15} className="text-[#128a9c]"/><p className="text-[11px] text-gray-400 mt-2">{label}</p><p className="text-sm font-medium text-gray-800 mt-0.5 break-words">{value}</p></div>}
function Modal({title,onClose,children}){return <div className="fixed inset-0 z-50 bg-[#0a1e24]/40 backdrop-blur-sm flex items-center justify-center p-4"><div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl"><div className="flex items-center justify-between p-5 border-b border-gray-100"><h2 className="font-semibold text-gray-900">{title}</h2><button onClick={onClose} className="h-8 w-8 rounded-lg hover:bg-gray-100 flex items-center justify-center"><X size={17}/></button></div><div className="p-5">{children}</div></div></div>}
