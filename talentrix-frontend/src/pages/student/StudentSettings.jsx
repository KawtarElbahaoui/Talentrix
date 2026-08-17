import { useState } from 'react';
import { Bell, Mail, Languages, ShieldCheck, UserRound, Trash2, Linkedin, ExternalLink } from 'lucide-react';
import { getLinkedInIdentity, normalizeLinkedInUrl } from '../../utils/linkedinProfile';
import { studentApi } from '../../api/studentApi';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNotifications } from '../../context/NotificationContext';

export default function StudentSettings() {
  const { language, setLanguage } = useLanguage();
  const { logout } = useAuth();
  const { pushNotification } = useNotifications();
  const [notifications, setNotifications] = useState(localStorage.getItem('talentrix_student_notifications') !== 'off');
  const [emailUpdates, setEmailUpdates] = useState(localStorage.getItem('talentrix_student_email') !== 'off');
  const [passwords, setPasswords] = useState({ currentPassword:'', newPassword:'' });
  const [linkedinUrl, setLinkedinUrl] = useState(() => { try { return JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}').linkedinUrl || ''; } catch { return ''; } });
  const [linkedinImage, setLinkedinImage] = useState(() => { try { return JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}').linkedinImage || ''; } catch { return ''; } });
  const [saved, setSaved] = useState(false); const [message,setMessage]=useState(''); const [error,setError]=useState(''); const [deleting,setDeleting]=useState(false);

  const savePrefs = () => {
    const normalized = normalizeLinkedInUrl(linkedinUrl);
    const identity = getLinkedInIdentity(normalized);
    setLinkedinUrl(normalized);
    setLinkedinImage(linkedinImage || identity.linkedinImage);
    try { const current = JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}'); localStorage.setItem('talentrixStudentProfile', JSON.stringify({ ...current, linkedinUrl: normalized, linkedinImage: linkedinImage || identity.linkedinImage })); } catch {}
    localStorage.setItem('talentrix_student_notifications', notifications?'on':'off');
    localStorage.setItem('talentrix_student_email', emailUpdates?'on':'off');
    setSaved(true);
    pushNotification({ type:'SETTINGS', title:'Preferences saved', message:'Your student account preferences have been updated.' });
    setTimeout(()=>setSaved(false),1600);
  };

  const updatePassword = async (e) => {
    e.preventDefault(); setError(''); setMessage('');
    try { const r=await studentApi.updatePassword(passwords); setMessage(r.message||'Password updated successfully.'); setPasswords({currentPassword:'',newPassword:''}); }
    catch(err){setError(err.response?.data?.message||'Unable to update the password.');}
  };

  const deleteAccount = async () => {
    if (!window.confirm('Delete your Talentrix account? This action cannot be undone.')) return;
    setDeleting(true);
    try { await studentApi.deleteAccount(); } catch {}
    await logout(); window.location.href='/login';
  };

  return <div className="max-w-4xl space-y-6 animate-fadeInUp">
    <div><h1 className="text-2xl font-semibold text-gray-900">Settings</h1><p className="text-sm text-gray-500 mt-1">Manage your student account, notifications, language and security.</p></div>
    <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
      <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-[#e9f7f8] text-[#128a9c] flex items-center justify-center"><Bell size={19}/></div><div><h2 className="font-semibold">Notifications</h2><p className="text-xs text-gray-400">Control how Talentrix keeps you informed.</p></div></div>
      <label className="flex items-center justify-between gap-4"><span><b className="block text-sm text-gray-800">In-app notifications</b><span className="text-xs text-gray-400">Applications, interviews and AI recommendations</span></span><input type="checkbox" checked={notifications} onChange={e=>setNotifications(e.target.checked)} className="h-5 w-5 accent-[#128a9c]"/></label>
      <label className="flex items-center justify-between gap-4"><span className="flex items-center gap-2"><Mail size={16} className="text-gray-400"/><span><b className="block text-sm text-gray-800">Email updates</b><span className="text-xs text-gray-400">Important account activity</span></span></span><input type="checkbox" checked={emailUpdates} onChange={e=>setEmailUpdates(e.target.checked)} className="h-5 w-5 accent-[#128a9c]"/></label>
      <div className="border-t border-gray-100 pt-5"><div className="flex items-center gap-2 mb-2"><Languages size={17} className="text-[#128a9c]"/><label className="text-sm font-semibold">Language</label></div><select value={language} onChange={e=>setLanguage(e.target.value)} className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm"><option value="English">English</option><option value="French">Français</option></select><p className="text-xs text-gray-400 mt-2">The entire account uses the selected language after reload.</p></div>
      <button onClick={savePrefs} className="bg-[#128a9c] text-white px-5 py-2.5 rounded-xl text-sm font-semibold">{saved?'Preferences saved ✓':'Save preferences'}</button>
    </div>

    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center gap-3 mb-5"><div className="h-10 w-10 rounded-xl bg-blue-50 text-[#0a66c2] flex items-center justify-center"><Linkedin size={19}/></div><div><h2 className="font-semibold">LinkedIn profile</h2><p className="text-xs text-gray-400">Optional. Add your profile link to keep your professional identity connected to Talentrix.</p></div></div>
      <input value={linkedinUrl} onChange={e=>{ const v=e.target.value; const id=getLinkedInIdentity(v); setLinkedinUrl(v); if(id.linkedinImage) setLinkedinImage(id.linkedinImage); }} placeholder="https://www.linkedin.com/in/your-profile" className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm"/>
      {linkedinUrl && normalizeLinkedInUrl(linkedinUrl) && <a href={normalizeLinkedInUrl(linkedinUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-3 text-sm text-[#0a66c2] hover:underline">Open LinkedIn profile <ExternalLink size={14}/></a>}
      <p className="text-xs text-gray-400 mt-2">The profile link and available photo identity are reused in your Talentrix profile and header.</p>
    </div>

    <div className="bg-white rounded-2xl border border-gray-100 p-6"><div className="flex items-center gap-3 mb-5"><div className="h-10 w-10 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center"><ShieldCheck size={19}/></div><div><h2 className="font-semibold">Security</h2><p className="text-xs text-gray-400">Update your student account password.</p></div></div><form onSubmit={updatePassword} className="space-y-4"><input type="password" required value={passwords.currentPassword} onChange={e=>setPasswords({...passwords,currentPassword:e.target.value})} placeholder="Current password" className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm"/><input type="password" minLength={8} required value={passwords.newPassword} onChange={e=>setPasswords({...passwords,newPassword:e.target.value})} placeholder="New password (minimum 8 characters)" className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm"/>{message&&<p className="text-sm text-emerald-600">{message}</p>}{error&&<p className="text-sm text-red-600">{error}</p>}<button className="bg-[#0f2830] text-white px-5 py-2.5 rounded-xl text-sm font-medium">Update password</button></form></div>

    <div className="bg-white rounded-2xl border border-gray-100 p-6"><div className="flex items-center gap-3 mb-4"><div className="h-10 w-10 rounded-xl bg-[#e9f7f8] text-[#128a9c] flex items-center justify-center"><UserRound size={19}/></div><div><h2 className="font-semibold">Account data</h2><p className="text-xs text-gray-400">Your profile, CV analysis, recommendations and applications are stored locally as a fallback when the backend is unavailable.</p></div></div><p className="text-sm text-gray-500">You can manage your profile from the Profile section at any time.</p></div>

    <div className="bg-red-50/50 rounded-2xl border border-red-100 p-6"><div className="flex items-center gap-3 mb-3"><Trash2 size={18} className="text-red-600"/><h2 className="font-semibold text-red-700">Danger zone</h2></div><p className="text-sm text-gray-500 mb-4">Delete your account and sign out of Talentrix.</p><button disabled={deleting} onClick={deleteAccount} className="text-sm font-semibold text-red-600 border border-red-200 rounded-xl px-4 py-2.5 hover:bg-red-50 disabled:opacity-50">{deleting?'Deleting...':'Delete my account'}</button></div>
  </div>;
}
