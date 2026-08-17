import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bot, Send, Download, Sparkles, CheckCircle2 } from 'lucide-react';
import { assistantApi } from '../../api/studentApi';
import { useAuth } from '../../context/AuthContext';
import { buildProfessionalCV, openCVPrintPreview } from '../../utils/cvBuilder';
import { localAssistantReply } from '../../utils/careerAssistant';

const QUICK_ACTIONS = [
  { key: 'IMPROVE_CV', label: 'Improve my CV' },
  { key: 'RECOMMEND_COMPANIES', label: 'Recommend companies' },
  { key: 'PREPARE_INTERVIEW', label: 'Prepare an interview' },
  { key: 'SALARY_ADVICE', label: 'Salary advice' },
  { key: 'GENERATE_LETTER', label: 'Generate a cover letter' },
];

function readProfile(user) {
  try {
    const stored = JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}');
    return { ...stored, ...(user?.student || {}) };
  } catch { return user?.student || {}; }
}

export default function AssistantAI() {
  const { user } = useAuth();
  const routerLocation = useLocation();
  const profile = readProfile(user);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hi ${profile.firstName || ''}! I am your Talentrix career AI assistant. I can improve your CV, recommend opportunities, prepare you for interviews and help with applications.` },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [improvedCv, setImprovedCv] = useState(null);
  const scrollRef = useRef(null);
  const firedQuickActionFromNav = useRef(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  const generateImprovedCV = () => {
    const cv = buildProfessionalCV(profile);
    setImprovedCv(cv);
    setMessages((prev) => [...prev,
      { role: 'user', content: 'Improve my CV' },
      { role: 'assistant', content: 'Done. I created a more professional version of your CV using the information extracted from your CV and your Talentrix profile. You can review it below and download it as a PDF.' },
    ]);
    return cv;
  };

  const send = async (userText, quickAction) => {
    if (quickAction === 'IMPROVE_CV') {
      generateImprovedCV();
      return;
    }
    const newUserMessage = userText ? { role: 'user', content: userText } : null;
    const historyForApi = messages.map(({ role, content }) => ({ role, content }));
    if (newUserMessage) setMessages((prev) => [...prev, newUserMessage]);
    setInput('');
    setSending(true);
    try {
      let answer = null;
      try {
        const res = await assistantApi.chat(newUserMessage ? [...historyForApi, newUserMessage] : historyForApi, quickAction);
        answer = res?.data || res;
      } catch {
        answer = null;
      }
      // Always keep the assistant functional without an external API key/backend.
      if (!answer?.content) answer = localAssistantReply(newUserMessage ? [...historyForApi, newUserMessage] : historyForApi, quickAction);
      const shownUserBubble = quickAction && !userText ? { role: 'user', content: QUICK_ACTIONS.find((q) => q.key === quickAction)?.label } : null;
      if (answer?.type === 'CV_IMPROVEMENT' && answer.cv) setImprovedCv(answer.cv);
      setMessages((prev) => [...prev, ...(shownUserBubble ? [shownUserBubble] : []), answer]);
    } finally { setSending(false); }
  };

  useEffect(() => {
    if (routerLocation.state?.quickAction && !firedQuickActionFromNav.current) {
      firedQuickActionFromNav.current = true;
      send(null, routerLocation.state.quickAction);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routerLocation.state]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    send(input.trim());
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <Bot size={20} className="text-[#128a9c]" />
        <h1 className="text-2xl font-semibold text-gray-900">AI Career Assistant</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_ACTIONS.map((qa) => (
          <button key={qa.key} onClick={() => send(null, qa.key)} disabled={sending} className="text-sm font-medium bg-[#e9f7f8] text-[#128a9c] px-4 py-2 rounded-full hover:bg-[#d9f1f3] transition disabled:opacity-50">
            {qa.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 flex flex-col h-[520px]">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-xl px-4 py-3 text-sm whitespace-pre-wrap ${m.role === 'user' ? 'bg-[#128a9c] text-white' : 'bg-[#e9f7f8]/70 text-gray-700'}`}>{m.content}</div>
            </div>
          ))}
          {sending && <div className="flex justify-start"><div className="bg-[#e9f7f8]/60 text-gray-400 rounded-xl px-4 py-3 text-sm">AI is working...</div></div>}
        </div>
        <form onSubmit={handleSubmit} className="border-t border-gray-100 p-4 flex items-center gap-3">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask your career question..." className="flex-1 rounded-lg border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#128a9c]" />
          <button type="submit" disabled={sending || !input.trim()} className="h-10 w-10 flex items-center justify-center rounded-lg bg-[#128a9c] text-white hover:bg-[#0a1e24] transition disabled:opacity-50"><Send size={16} /></button>
        </form>
      </div>

      {improvedCv && (
        <div className="bg-white rounded-2xl border border-[#d7e3e6] p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-[#e9f7f8] flex items-center justify-center"><Sparkles size={19} className="text-[#128a9c]" /></div><div><h2 className="font-semibold text-gray-900">Your improved CV</h2><p className="text-xs text-gray-400">Professional, ATS-friendly version generated from your Talentrix profile.</p></div></div>
            <button onClick={() => openCVPrintPreview(improvedCv)} className="inline-flex items-center gap-2 bg-[#128a9c] text-white text-sm font-semibold px-4 py-2.5 rounded-lg hover:bg-[#0a1e24]"><Download size={16} /> Download as PDF</button>
          </div>
          <div className="rounded-xl border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100"><h3 className="text-2xl font-bold text-gray-900">{improvedCv.fullName}</h3><p className="text-[#128a9c] font-medium mt-1">{improvedCv.title}</p><p className="text-xs text-gray-400 mt-2">{improvedCv.contact.join(' · ')}</p></div>
            <div className="p-6 grid md:grid-cols-2 gap-6">
              <section className="md:col-span-2"><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Professional Summary</h4><p className="text-sm text-gray-600 leading-6">{improvedCv.summary}</p></section>
              <section><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Education</h4><p className="text-sm font-medium text-gray-800">{improvedCv.education[0]?.title}</p><p className="text-xs text-gray-400">{improvedCv.education[0]?.school} {improvedCv.education[0]?.period}</p></section>
              <section><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Languages</h4><p className="text-sm text-gray-600">{improvedCv.languages.join(', ') || 'Not specified'}</p></section>
              <section className="md:col-span-2"><h4 className="text-xs font-bold uppercase tracking-wider text-[#128a9c] mb-2">Skills</h4><div className="flex flex-wrap gap-2">{(improvedCv.skills.length ? improvedCv.skills : ['Add your key skills']).map((skill) => <span key={skill} className="px-2.5 py-1 rounded-full bg-[#e9f7f8] text-[#128a9c] text-xs font-medium">{skill}</span>)}</div></section>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-emerald-600"><CheckCircle2 size={15} /> Your original information is preserved; the layout and wording are professionally reorganized.</div>
        </div>
      )}
    </div>
  );
}
