function safe(value, fallback = '') {
  const text = String(value ?? '').trim();
  return text || fallback;
}
function unique(values = []) { return [...new Set((Array.isArray(values) ? values : []).map(v => String(v || '').trim()).filter(Boolean))]; }
function normalizeEntries(values = []) { return Array.isArray(values) ? values.filter(Boolean).map(v => typeof v === 'string' ? { title: v } : v) : []; }

function inferSectionsFromText(rawText = '') {
  const lines = String(rawText || '').replace(/\r/g, '').split('\n').map(x => x.trim()).filter(Boolean);
  const sectionRe = /^(experience|work experience|professional experience|expérience|experiences|stages?|internships?|projects?|academic projects|projets|certifications?|certificats?|achievements?|réalisations?)\s*[:\-]?$/i;
  const sections = {}; let current = '';
  for (const line of lines) {
    const marker = line.match(sectionRe);
    if (marker) { current = marker[1].toLowerCase(); sections[current] = []; continue; }
    if (current) sections[current].push(line);
  }
  const pick = names => names.reduce((acc, name) => acc.length ? acc : (sections[name] || []), []);
  const entries = items => items.filter(x => x.length > 3).slice(0, 10).map(title => ({ title, description: '' }));
  return {
    experience: entries(pick(['experience','work experience','professional experience','expérience','experiences','stages','internships'])),
    projects: entries(pick(['projects','academic projects','projets'])),
    certifications: entries(pick(['certifications','certificats'])),
    achievements: entries(pick(['achievements','réalisations'])),
  };
}

function softSkills(values) {
  const selected = unique(values);
  return selected.length ? selected : ['Communication', 'Teamwork', 'Problem solving', 'Adaptability', 'Time management'];
}

function summary(profile, field, level, experience, projects) {
  if (profile.summary) return safe(profile.summary);
  const context = experience.length
    ? `with ${experience.length} professional experience ${experience.length === 1 ? 'entry' : 'entries'}`
    : projects.length
      ? `with a portfolio built around ${projects.length} academic or personal ${projects.length === 1 ? 'project' : 'projects'}`
      : 'with a solid academic foundation and a strong motivation to gain professional experience';
  return `Motivated ${level.toLowerCase()} student in ${field}, ${context}. Demonstrates a structured approach to learning, problem solving and teamwork, with an interest in applying academic knowledge to real-world challenges. Brings curiosity, adaptability and a strong willingness to contribute in a professional environment while continuously developing technical and interpersonal skills.`;
}

export function buildProfessionalCV(profile = {}) {
  const fullName = safe(profile.fullName, `${safe(profile.firstName)} ${safe(profile.lastName)}`.trim() || 'Student Name');
  const field = safe(profile.fieldOfStudy || profile.filiere, 'Student');
  const level = safe(profile.level, 'Student');
  const education = safe(profile.education, `${level}${field ? ` — ${field}` : ''}`);
  const school = safe(profile.school || profile.institution || profile.university);
  const inferred = inferSectionsFromText(profile.rawText);
  const experience = normalizeEntries(profile.experience).length ? normalizeEntries(profile.experience) : inferred.experience;
  const projects = normalizeEntries(profile.projects).length ? normalizeEntries(profile.projects) : inferred.projects;
  const certifications = normalizeEntries(profile.certifications).length ? normalizeEntries(profile.certifications) : inferred.certifications;
  const achievements = normalizeEntries(profile.achievements).length ? normalizeEntries(profile.achievements) : inferred.achievements;
  const technicalSkills = unique(profile.technicalSkills || profile.skills || []);
  const languages = unique(profile.languages || []);
  return {
    fullName,
    title: `${field} Student`,
    contact: unique([profile.email, profile.phone, profile.location || profile.city || 'Morocco', profile.linkedinUrl, profile.githubUrl]),
    summary: summary(profile, field, level, experience, projects),
    education: [{ title: education, school, period: safe(profile.educationYear || profile.year) }],
    experience, projects, certifications, achievements,
    technicalSkills,
    softSkills: softSkills(profile.softSkills),
    skills: technicalSkills,
    languages,
    linkedinUrl: safe(profile.linkedinUrl), githubUrl: safe(profile.githubUrl), rawText: safe(profile.rawText),
  };
}

export function openCVPrintPreview(cv) {
  if (!cv) return;
  const esc = value => String(value ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
  const list = items => items?.length ? `<ul>${items.map(item => `<li>${esc(typeof item === 'string' ? item : item.title || item.name || '')}</li>`).join('')}</ul>` : '<p class="muted">Not specified</p>';
  const entries = (items, title) => items?.length ? `<section><h2>${title}</h2>${items.map(e => `<div class="entry"><div class="entry-head"><strong>${esc(e.title || e.role || e.name || '')}</strong>${e.period ? `<span class="muted">${esc(e.period)}</span>` : ''}</div>${e.company ? `<div class="company">${esc(e.company)}</div>` : ''}${e.description ? `<p>${esc(e.description)}</p>` : ''}</div>`).join('')}</section>` : '';
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(cv.fullName)} - Professional CV</title><style>
*{box-sizing:border-box}body{margin:0;background:#edf3f4;font-family:Arial,Helvetica,sans-serif;color:#172b32}.page{width:210mm;min-height:297mm;margin:18px auto;background:#fff;padding:16mm 17mm;box-shadow:0 8px 30px rgba(15,40,48,.12)}header{border-bottom:3px solid #128a9c;padding-bottom:14px;margin-bottom:18px}h1{font-size:29px;margin:0 0 4px;color:#09242c}h3{margin:0;color:#128a9c;font-size:14px}.contact{margin-top:9px;color:#60767d;font-size:10.5px;line-height:1.8}.contact span{display:inline-block;margin-right:12px}h2{font-size:12.5px;text-transform:uppercase;letter-spacing:1.2px;color:#128a9c;border-bottom:1px solid #dce8ea;padding-bottom:5px;margin:17px 0 8px}p,li{font-size:10.8px;line-height:1.55}ul{margin:5px 0;padding-left:18px;columns:2;column-gap:30px}.entry{margin-bottom:9px}.entry-head{display:flex;justify-content:space-between;gap:15px}.entry strong{font-size:11.2px}.company{font-size:10.5px;color:#435d65;margin-top:2px}.muted{color:#758a90;font-size:9.8px}.entry p{color:#4f656c}.footer-note{font-size:9px;color:#9aaeb3;margin-top:18px;text-align:center}@media print{body{background:#fff}.page{margin:0;width:auto;min-height:auto;box-shadow:none;padding:11mm 13mm}}</style></head><body><div class="page"><header><h1>${esc(cv.fullName)}</h1><h3>${esc(cv.title)}</h3><div class="contact">${cv.contact.map(c => `<span>${esc(c)}</span>`).join('')}</div></header>
<section><h2>Professional Profile</h2><p>${esc(cv.summary)}</p></section>
<section><h2>Education</h2>${cv.education.map(e => `<div class="entry"><div class="entry-head"><strong>${esc(e.title)}</strong>${e.period ? `<span class="muted">${esc(e.period)}</span>` : ''}</div>${e.school ? `<div class="company">${esc(e.school)}</div>` : ''}</div>`).join('')}</section>
${entries(cv.experience,'Professional Experience')}${entries(cv.projects,'Projects & Academic Work')}
<section><h2>Technical Skills</h2>${list(cv.technicalSkills || cv.skills)}</section><section><h2>Soft Skills</h2>${list(cv.softSkills)}</section><section><h2>Languages</h2>${list(cv.languages)}</section>${entries(cv.certifications,'Certifications & Training')}${entries(cv.achievements,'Achievements & Activities')}
<div class="footer-note">Professional CV prepared with Talentrix</div></div><script>window.onload=()=>setTimeout(()=>window.print(),350);</script></body></html>`;
  const win = window.open('', '_blank', 'noopener,noreferrer');
  if (!win) return;
  win.document.open(); win.document.write(html); win.document.close();
}

export function improvedCVFromStoredAnalysis() {
  try {
    const extracted = JSON.parse(localStorage.getItem('talentrixLatestCVAnalysis') || '{}');
    const profile = JSON.parse(localStorage.getItem('talentrixStudentProfile') || '{}');
    return buildProfessionalCV({ ...profile, ...extracted });
  } catch { return buildProfessionalCV({}); }
}
