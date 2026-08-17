import { buildLocalOffers } from './localRecommendationEngine';
import { buildProfessionalCV } from './cvBuilder';

const normalize = (s = '') => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function profile() {
  try { return JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}'); } catch { return {}; }
}
function offers() {
  try {
    const stored = JSON.parse(localStorage.getItem('talentrixRecommendedOffers') || '[]');
    if (stored.length) return stored;
  } catch {}
  return buildLocalOffers(profile());
}

export function localAssistantReply(messages = [], quickAction) {
  const p = profile();
  const text = normalize(messages.filter(m => m.role === 'user').at(-1)?.content || '');
  const name = p.fullName || [p.firstName, p.lastName].filter(Boolean).join(' ') || 'there';
  const field = p.fieldOfStudy || p.filiere || 'your field of study';
  const level = p.level || 'your current level';
  const skills = (p.skills || []).slice(0, 8);
  const selected = (p.selectedCompanyNames || []).slice(0, 6);
  const topOffers = offers().slice(0, 5);

  if (quickAction === 'IMPROVE_CV' || /\b(cv|resume|curriculum vitae)\b/.test(text)) {
    const improvedCv = buildProfessionalCV(p);
    return {
      role: 'assistant',
      type: 'CV_IMPROVEMENT',
      content: `I reviewed your Talentrix profile and prepared a professional CV version for ${name}. It keeps your detected information while improving the structure, summary and presentation.`,
      cv: improvedCv,
    };
  }
  if (quickAction === 'RECOMMEND_COMPANIES' || /recommend|company|companies|entreprise|entreprises/.test(text)) {
    const list = topOffers;
    if (list.length) return { role: 'assistant', content: `Based on your profile (${field}, ${level}), these opportunities currently have the strongest local matches:\n\n${list.map((o, i) => `${i + 1}. ${o.title || 'Internship'} — ${o.company?.name || o.company || 'Company'} (${o.matchScore || o.match || 0}% match)`).join('\n')}` };
    return { role: 'assistant', content: `I would match you using your field (${field}), level (${level}), skills and preferences against the companies and offers available in Talentrix. Add or refresh your recommendations to see the ranked opportunities here.` };
  }
  if (quickAction === 'PREPARE_INTERVIEW' || /interview|entretien/.test(text)) {
    return { role: 'assistant', content: `Interview preparation for ${field}:\n\n1. Prepare a 60-second introduction.\n2. Explain one project from problem to result.\n3. Prepare examples for teamwork, conflict and failure.\n4. Review the company and the internship description.\n5. Finish with two questions for the interviewer.` };
  }
  if (quickAction === 'SALARY_ADVICE' || /salary|salaire|remuneration|rémunération/.test(text)) {
    const suggested = Number(p.desiredMonthlySalary || 0);
    return { role: 'assistant', content: `Salary advice for ${field}:\n\n• Consider location, opportunity type, workload and your skill level.\n• For an internship, present a flexible expectation rather than a fixed demand.\n• Your Talentrix preference is ${suggested ? `${suggested.toLocaleString('en-US')} DH/month` : 'not specified'}.\n• A strong answer is: “I am open to discussing the compensation based on the responsibilities and the overall opportunity.”` };
  }
  if (quickAction === 'GENERATE_LETTER' || /letter|lettre|motivation|cover/.test(text)) {
    return { role: 'assistant', content: `Dear Hiring Team,\n\nI am ${name}, a ${level} student in ${field}. I am interested in opportunities where I can apply my academic background and practical skills while contributing to your team. I would be pleased to discuss how my profile could fit your internship opportunity.\n\nKind regards,\n${name}` };
  }
  return { role: 'assistant', content: `Hi ${name}! I can help with your CV, recommendations, interview preparation, salary advice and cover letters.\n\nYour profile: ${field} — ${level}.\nSkills: ${skills.length ? skills.join(', ') : 'not specified'}.\n${selected.length ? `Selected companies: ${selected.join(', ')}.` : ''}\n\nTry asking: “Which opportunities fit me?”, “Prepare me for an interview”, or “Write a cover letter for a software internship”.` };
}
