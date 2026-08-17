import { useEffect, useState } from 'react';
import { FileText, CheckCircle2, AlertCircle, Sparkles, Download } from 'lucide-react';
import { buildProfessionalCV, openCVPrintPreview } from '../../utils/cvBuilder';
import { extractCvText, analyzeText } from '../../utils/cvAnalyzer';
import { cvApi } from '../../api/talentrixApi';

export default function CVAnalysis() {
  const [cv, setCv] = useState(null);
  const [local, setLocal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [analyzingFile, setAnalyzingFile] = useState(false);

  useEffect(() => {
    try { setLocal(JSON.parse(localStorage.getItem('talentrixLatestCVAnalysis') || 'null')); } catch { setLocal(null); }
    cvApi.getMine()
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.data || [];
        const active = list.find((c) => c.isActive) || list[0];
        if (active) setCv(active);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-gray-400">Loading CV analysis...</p>;

  const analysis = cv?.aiAnalysis || {};
  const extracted = local || {};
  const score = analysis.score ?? extracted.score;
  const strengths = analysis.strengths || extracted.strengths || [];
  const improvements = analysis.improvementSuggestions || extracted.improvementSuggestions || [];
  const missing = analysis.missingSkills || extracted.missingSkills || [];
  const improvedCv = buildProfessionalCV({ ...extracted, ...cv?.aiAnalysis });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">CV Analysis</h1>
        <p className="text-sm text-gray-500 mt-1">Review the information extracted from your CV and the analysis available for your profile.</p>
      </div>

      <div className="flex items-center justify-between gap-3 flex-wrap">
        <label className="inline-flex items-center gap-2 border border-gray-200 bg-white text-gray-700 text-sm font-medium px-4 py-2.5 rounded-lg cursor-pointer hover:bg-gray-50">
          <FileText size={16} className="text-[#128a9c]" />
          {analyzingFile ? 'Analyzing CV...' : 'Analyze a PDF / DOCX'}
          <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" disabled={analyzingFile} onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            setError('');
            setAnalyzingFile(true);
            try {
              if (!/\.(pdf|docx)$/i.test(file.name)) throw new Error('Please upload a PDF or DOCX file.');
              if (file.size > 5 * 1024 * 1024) throw new Error('The CV must be smaller than 5 MB.');
              const text = await extractCvText(file);
              const result = analyzeText(text);
              if (!result.fullName && !result.email && !result.education && !result.level && !result.filiere) throw new Error('No readable information was detected in this CV.');
              setLocal(result);
              localStorage.setItem('talentrixLatestCVAnalysis', JSON.stringify(result));
            } catch (err) {
              setError(err.message || 'Unable to analyze this CV.');
            } finally {
              setAnalyzingFile(false);
            }
          }} />
        </label>
        {local && <button onClick={() => openCVPrintPreview(improvedCv)} className="inline-flex items-center gap-2 bg-[#128a9c] text-white text-sm font-semibold px-4 py-2.5 rounded-lg hover:bg-[#0a1e24]"><Download size={16} /> Download improved CV as PDF</button>}
      </div>

      {local && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-10 w-10 rounded-xl bg-[#e9f7f8] flex items-center justify-center"><FileText size={19} className="text-[#128a9c]" /></div>
            <div><h2 className="font-semibold text-gray-900">Extracted profile</h2><p className="text-xs text-gray-400">Detected locally from your PDF/DOCX</p></div>
            <CheckCircle2 size={18} className="ml-auto text-emerald-500" />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              ['Full name', extracted.fullName],
              ['Level', extracted.level],
              ['Education', extracted.education],
              ['Field of study', extracted.filiere],
              ['Email', extracted.email],
              ['Phone', extracted.phone],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-gray-50 px-4 py-3"><p className="text-xs text-gray-400 mb-1">{label}</p><p className="text-sm font-medium text-gray-800">{value || 'Not detected'}</p></div>
            ))}
          </div>
        </div>
      )}

      {local && (
        <div className="bg-white rounded-2xl border border-[#d7e3e6] p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-10 w-10 rounded-xl bg-[#e9f7f8] flex items-center justify-center"><Sparkles size={19} className="text-[#128a9c]" /></div>
            <div><h2 className="font-semibold text-gray-900">Professional CV version</h2><p className="text-xs text-gray-400">A cleaner, professional version generated from the information detected in your CV.</p></div>
          </div>
          <div className="border border-gray-100 rounded-xl p-6">
            <h3 className="text-2xl font-bold text-gray-900">{improvedCv.fullName}</h3>
            <p className="text-[#128a9c] font-medium mt-1">{improvedCv.title}</p>
            <p className="text-xs text-gray-400 mt-2">{improvedCv.contact.join(' · ')}</p>
            <div className="grid md:grid-cols-2 gap-5 mt-6">
              <div className="md:col-span-2"><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Professional Summary</h4><p className="text-sm text-gray-600 leading-6">{improvedCv.summary}</p></div>
              <div><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Education</h4><p className="text-sm font-medium text-gray-800">{improvedCv.education[0]?.title}</p><p className="text-xs text-gray-400">{improvedCv.education[0]?.school} {improvedCv.education[0]?.period}</p></div>
              {improvedCv.experience?.length > 0 && <div className="md:col-span-2"><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Professional Experience</h4>{improvedCv.experience.map((e,i)=><div key={i} className="mb-3"><p className="text-sm font-semibold text-gray-800">{e.title || e.role}</p><p className="text-xs text-gray-400">{e.company || ''} {e.period ? `· ${e.period}` : ''}</p><p className="text-sm text-gray-600 mt-1">{e.description || 'Professional experience and responsibilities extracted from your CV.'}</p></div>)}</div>}
              {improvedCv.projects?.length > 0 && <div className="md:col-span-2"><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Projects & Academic Work</h4>{improvedCv.projects.map((e,i)=><div key={i} className="mb-3"><p className="text-sm font-semibold text-gray-800">{e.title || e.name}</p><p className="text-sm text-gray-600">{e.description || 'Academic or personal project developed as part of the student journey.'}</p></div>)}</div>}
              <div><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Technical Skills</h4><div className="flex flex-wrap gap-2">{(improvedCv.technicalSkills?.length ? improvedCv.technicalSkills : ['Add your key technical skills']).map((skill) => <span key={skill} className="px-2.5 py-1 rounded-full bg-[#e9f7f8] text-[#128a9c] text-xs font-medium">{skill}</span>)}</div></div>
              <div><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Soft Skills</h4><div className="flex flex-wrap gap-2">{improvedCv.softSkills.map((skill) => <span key={skill} className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-medium">{skill}</span>)}</div></div>
              <div><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Languages</h4><p className="text-sm text-gray-600">{improvedCv.languages.join(', ') || 'Not specified'}</p></div>
              {improvedCv.certifications?.length > 0 && <div><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Certifications</h4><p className="text-sm text-gray-600">{improvedCv.certifications.map(e => e.title || e.name).join(', ')}</p></div>}
            </div>
          </div>
        </div>
      )}

      {cv?.analyzedAt || score !== undefined ? (
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
            <p className="text-5xl font-bold text-[#128a9c] mb-1">{score ?? '—'}</p>
            <p className="text-sm text-gray-400">Overall CV Score</p>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mt-4"><div className="h-full bg-[#128a9c]" style={{ width: `${Math.min(100, Math.max(0, Number(score) || 0))}%` }} /></div>
          </div>
          <div className="lg:col-span-2 grid sm:grid-cols-3 gap-4">
            <ListCard title="Strengths" items={strengths} tone="green" />
            <ListCard title="Areas for improvement" items={improvements} tone="amber" />
            <ListCard title="Missing skills" items={missing} tone="red" />
          </div>
        </div>
      ) : !local ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-400">No CV analysis is available yet. Upload a PDF or DOCX from onboarding.</div>
      ) : null}
      {error && <div className="flex gap-2 text-sm text-red-600"><AlertCircle size={17} />{error}</div>}
    </div>
  );
}

function ListCard({ title, items, tone }) {
  const styles = { green: 'bg-emerald-50 border-emerald-100 text-emerald-700', amber: 'bg-amber-50 border-amber-100 text-amber-700', red: 'bg-red-50 border-red-100 text-red-600' };
  return <div className={`rounded-2xl border p-5 ${styles[tone]}`}><h3 className="font-semibold mb-3">{title}</h3>{items?.length ? <ul className="space-y-2 text-sm">{items.slice(0, 6).map((x, i) => <li key={`${x}-${i}`}>• {x}</li>)}</ul> : <p className="text-sm opacity-70">No data available.</p>}</div>;
}
