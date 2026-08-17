import { useRef, useState } from 'react';
import { Upload, CheckCircle2, FileText, AlertCircle, Loader2, Linkedin } from 'lucide-react';

export default function OnboardingUploadCV({ file, onFileSelected, extracted, analyzing, analysisError, linkedinUrl, onLinkedInChange }) {
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState('');

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const valid = /\.(pdf|docx)$/i.test(f.name);
    const maxSize = 5 * 1024 * 1024;
    if (!valid) {
      setLocalError('Unsupported format. Upload your CV as PDF or DOCX.');
      return;
    }
    if (f.size > maxSize) {
      setLocalError('Your CV exceeds the 5 MB limit.');
      return;
    }
    setLocalError('');
    onFileSelected(f);
  };

  const error = localError || analysisError;

  return (
    <div>
      <h3 className="font-semibold text-gray-900 mb-1">Analyze your CV with Talentrix AI</h3>
      <p className="text-sm text-gray-500 mb-5">Importez votre CV en PDF ou DOCX. Talentrix extrait automatiquement vos information pour construire votre profil.</p>

      {!extracted ? (
        <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl py-14 px-6 cursor-pointer hover:border-[#128a9c] hover-lift transition ${error ? 'border-red-200 bg-red-50/30' : 'border-gray-200'}`}>
          <input ref={inputRef} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={handleFile} />
          <div className="h-14 w-14 rounded-xl bg-[#e9f7f8] flex items-center justify-center mb-4">
            {analyzing ? <Loader2 size={23} className="text-[#128a9c] animate-spin" /> : <Upload size={22} className="text-[#128a9c]" />}
          </div>
          <p className="font-semibold text-gray-900">{analyzing ? 'Analyzing your CV...' : file ? file.name : 'Drop your CV here'}</p>
          <p className="text-xs text-gray-400 mt-1">PDF or DOCX · Max 5 MB</p>
          {analyzing && <p className="text-xs text-[#128a9c] mt-3">Extraction et analyse des information en cours</p>}
        </label>
      ) : (
        <div className="border-2 border-emerald-100 bg-emerald-50/50 rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-lg bg-white flex items-center justify-center shadow-sm"><CheckCircle2 size={25} className="text-emerald-500" /></div>
            <div>
              <p className="font-semibold text-emerald-700">{file?.name} analyzed</p>
              <p className="text-sm text-emerald-600">Your CV was processed successfully.</p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 flex items-start gap-2 text-sm text-red-600">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-gray-100" />
        <span className="text-xs text-gray-400">ou</span>
        <div className="flex-1 h-px bg-gray-100" />
      </div>

      <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
        <div className="flex items-center gap-2 mb-2">
          <Linkedin size={17} className="text-[#0a66c2]" />
          <label className="text-sm font-semibold text-gray-800">LinkedIn profile <span className="font-normal text-gray-400">(optional)</span></label>
        </div>
        <input
          value={linkedinUrl || ''}
          onChange={(e) => onLinkedInChange?.(e.target.value)}
          placeholder="https://www.linkedin.com/in/your-profile"
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]"
        />
        <p className="text-xs text-gray-400 mt-2">If provided, Talentrix stores the link and uses it for your profile identity. You can leave it empty.</p>
      </div>

      {extracted && (
        <div className="mt-6">
          <p className="text-xs font-medium text-[#128a9c] uppercase tracking-wide mb-2">Information extraites</p>
          <div className="grid gap-2">
            {[
              ['Last name', extracted.fullName || 'Not detected'],
              ['Email', extracted.email || 'Not detected'],
              ['Education', extracted.education || 'Not detectede'],
              ['Field of study', extracted.filiere || 'Not detectede'],
              ['Level', extracted.level || 'Not detected'],
              ['Skills', (extracted.skills || []).join(', ') || 'Not detectedes'],
              ['Languages', (extracted.languages || []).join(', ') || 'Not detectedes'],
            ].map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-5 bg-[#e9f7f8]/40 rounded-lg px-4 py-2.5">
                <span className="text-sm text-gray-500 shrink-0">{label}</span>
                <span className="text-sm font-medium text-gray-900 text-right break-words">{value}</span>
              </div>
            ))}
          </div>
          <p className="flex items-center gap-2 text-xs text-gray-400 mt-3"><FileText size={14} /> Detected information can be adjusted in the next step.</p>
        </div>
      )}
    </div>
  );
}
