const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(?:\+212|0)\s*[5-7](?:[\s.-]*\d){8}/;
const SKILLS = ['React','React.js','TypeScript','JavaScript','Python','Java','C++','C#','.NET','Node.js','Express','Angular','Vue','PHP','Laravel','SQL','MySQL','PostgreSQL','MongoDB','Docker','Kubernetes','Git','GitHub','AWS','Azure','GCP','TensorFlow','PyTorch','Machine Learning','Deep Learning','Data Science','Power BI','Figma','HTML','CSS','Tailwind CSS','Spring','Django','Flutter','Android','Linux','Cisco','Cybersecurity','R','MATLAB'];

const normalize = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cleanText = (text) => String(text || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

function linesOf(text) {
  return cleanText(text).split('\n').map((line) => line.trim().replace(/\s{2,}/g, ' ')).filter(Boolean);
}

function looksLikePersonName(value) {
  const line = String(value || '').trim().replace(/\s+/g, ' ');
  if (line.length < 4 || line.length > 80) return false;
  if (/\d|@|https?:\/\//i.test(line)) return false;
  if (/\b(curriculum|vitae|resume|profile|profil|education|formation|experience|skills|competences|contact|linkedin|github)\b/i.test(line)) return false;
  const words = line.split(/\s+/);
  return words.length >= 2 && words.length <= 6 && /^[A-Za-zÀ-ÖØ-öø-ÿ'’ -]+$/.test(line);
}

function guessName(text) {
  const lines = linesOf(text);
  const explicit = /^(?:full\s*name|nom\s*(?:complet)?|name|prenom\s*(?:et\s*nom)?|first\s*name\s*(?:and\s*last\s*name)?)\s*[:\-]\s*(.+)$/i;
  for (const line of lines.slice(0, 50)) {
    const m = line.match(explicit);
    if (m && looksLikePersonName(m[1])) return m[1].trim();
  }

  // Most CVs place the candidate name in the first few visual lines. Avoid
  // choosing school/degree/title lines even when they look like names.
  const banned = /\b(curriculum|vitae|resume|profil|profile|education|formation|experience|skills|competences|contact|linkedin|github|engineer|engineering|student|etudiant|étudiant|master|bachelor|university|universite|université|ensa|ensias|ecole|école)\b/i;
  const candidates = lines.slice(0, 25).filter((line) => looksLikePersonName(line) && !banned.test(line));
  if (candidates.length) {
    const scored = candidates.map((line, index) => {
      const words = line.split(/\s+/);
      let score = 20 - index;
      if (words.length === 2) score += 8;
      if (words.length === 3) score += 5;
      if (words.every(w => /^[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'’-]*$/.test(w))) score += 5;
      if (EMAIL_RE.test(lines[index + 1] || '') || EMAIL_RE.test(lines[index + 2] || '')) score += 8;
      return { line, score };
    }).sort((a, b) => b.score - a.score);
    return scored[0].line;
  }

  const email = cleanText(text).match(EMAIL_RE)?.[0];
  if (email) {
    const local = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    if (looksLikePersonName(local)) return local.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return '';
}

const LEVEL_PATTERNS = [
  [/\b(?:5e|5eme|5\s*ème|5th)\s*(?:annee|year)\b/i, '5th Year'],
  [/\b(?:4e|4eme|4\s*ème|4th)\s*(?:annee|year)\b/i, '4th Year'],
  [/\b(?:3e|3eme|3\s*ème|3rd)\s*(?:annee|year)\b/i, '3rd Year'],
  [/\b(?:2e|2eme|2\s*ème|2nd)\s*(?:annee|year)\b/i, '2nd Year'],
  [/\b(?:1e|1ere|1re|1\s*ère|1st)\s*(?:annee|year)\b/i, '1st Year'],
  [/\b(?:cycle\s+ingenieur|engineering\s+cycle)\s*(?:[-:]?\s*)?(\d)\b/i, null],
  [/\bmaster\s*2\b/i, 'Master 2'],
  [/\bmaster\s*1\b/i, 'Master 1'],
  [/\b(?:master|msc|mba)\b/i, 'Master'],
  [/\b(?:licence|bachelor)\s*3\b/i, 'Bachelor 3'],
  [/\b(?:licence|bachelor)\s*2\b/i, 'Bachelor 2'],
  [/\b(?:licence|bachelor)\s*1\b/i, 'Bachelor 1'],
  [/\b(?:phd|doctorat|doctorate)\b/i, 'PhD / Doctorate'],
];

function findLevel(text) {
  const value = normalize(text).replace(/[|•]/g, ' ');
  for (const [pattern, label] of LEVEL_PATTERNS) {
    const match = value.match(pattern);
    if (match) {
      if (label) return label;
      if (match[1]) return `${match[1]}th Year`;
    }
  }
  const patterns = [
    [/\b(?:3e|3eme|3eme|3eme|3\s*ème|3rd|troisieme|troisieme)\s*(?:annee|an|year|a)\b/i, '3rd Year'],
    [/\b(?:2e|2eme|2\s*ème|2nd|deuxieme|deuxieme)\s*(?:annee|an|year|a)\b/i, '2nd Year'],
    [/\b(?:1e|1ere|1re|1\s*ère|1st|premiere|première)\s*(?:annee|an|year|a)\b/i, '1st Year'],
    [/\b(?:4e|4eme|4\s*ème|4th|quatrieme|quatrième)\s*(?:annee|an|year|a)\b/i, '4th Year'],
    [/\b(?:5e|5eme|5\s*ème|5th|cinquieme|cinquième)\s*(?:annee|an|year|a)\b/i, '5th Year'],
    [/\b(?:cycle\s+ingenieur|cycle\s+engineering|engineering\s+cycle)\s*[:\-]?\s*(\d)\b/i, null],
    [/\b(?:3a|3\s*a)\b/i, '3rd Year'],
    [/\b(?:2a|2\s*a)\b/i, '2nd Year'],
    [/\b(?:1a|1\s*a)\b/i, '1st Year'],
  ];
  for (const [pattern, label] of patterns) {
    const m = value.match(pattern);
    if (m) return label || `${m[1]}th Year`;
  }
  const bac = value.match(/\bbac\s*\+\s*([1-5])\b/);
  if (bac) return `${bac[1]}th Year`;
  if (/\bmaster\s*2\b/.test(value)) return 'Master 2';
  if (/\bmaster\s*1\b/.test(value)) return 'Master 1';
  if (/\b(?:master|msc|mba)\b/.test(value)) return 'Master';
  if (/\b(?:licence|bachelor)\s*3\b/.test(value)) return 'Bachelor 3';
  if (/\b(?:licence|bachelor)\s*2\b/.test(value)) return 'Bachelor 2';
  if (/\b(?:licence|bachelor)\s*1\b/.test(value)) return 'Bachelor 1';
  if (/\b(?:phd|doctorat|doctorate)\b/.test(value)) return 'PhD / Doctorate';
  return '';
}

const SCHOOL_RE = /\b(?:ensa(?:\s+[a-zà-ÿ]+)?|ensias|emi|um6p|universit(?:e|é)(?:\s+[a-zà-ÿ-]+){0,5}|university(?:\s+[a-zà-ÿ-]+){0,5}|ecole(?:\s+[a-zà-ÿ-]+){0,5}|école(?:\s+[a-zà-ÿ-]+){0,5}|fst|est|encg|iscae|esca|ensam|1337|faculte(?:\s+[a-zà-ÿ-]+){0,5}|faculté(?:\s+[a-zà-ÿ-]+){0,5})\b/i;
const DEGREE_RE = /\b(?:master|licence|bachelor|doctorat|phd|ingenieur|engineering|genie|bts|dut|deug|mba|bac\s*\+\s*[1-8]|cycle\s+preparatoire|cycle\s+ingenieur|preparatory|[1-5](?:e|eme|ère|ere|er|th|nd|rd)\s+(?:annee|year))\b/i;
const YEAR_RE = /\b20\d{2}\s*(?:[-–]\s*(?:20\d{2}|present|current|actuel))?\b/i;

function cleanInstitution(value) {
  return String(value || '')
    .replace(/^(?:education|formation|school|university|universite|ecole)\s*[:\-]?\s*/i, '')
    .replace(/[|•]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function extractInstitution(lines) {
  for (const line of lines) {
    const match = line.match(SCHOOL_RE);
    if (match) {
      const candidate = cleanInstitution(match[0]);
      if (candidate.length >= 3) return candidate;
    }
  }
  return '';
}

function findEducation(text) {
  const lines = linesOf(text);
  const normalized = lines.map(normalize);
  const markerIndex = normalized.findIndex((line) => /^(education|formation|academic background|academic education|etudes|études|parcours academique|parcours académique)\s*[:\-]?$/i.test(line));
  const section = markerIndex >= 0 ? lines.slice(markerIndex + 1, markerIndex + 20) : lines.slice(0, 60);

  // Look for a single education record. We deliberately do not include skills,
  // tools, languages or experience in this field.
  let school = '';
  let level = '';
  let year = '';
  for (let i = 0; i < section.length; i += 1) {
    const line = section[i];
    if (!school && SCHOOL_RE.test(line)) school = extractInstitution([line]) || cleanInstitution(line);
    if (!level) level = findLevel(line);
    if (!year) year = line.match(YEAR_RE)?.[0] || '';
    if (school && level) break;
  }
  if (!school) school = extractInstitution(section);
  if (!level) level = findLevel(section.slice(0, 10).join(' '));
  if (!year) year = section.slice(0, 12).join(' ').match(YEAR_RE)?.[0] || '';

  // Some CVs put the degree and school on adjacent lines.
  if ((!school || !level) && markerIndex >= 0) {
    const windowText = section.slice(0, 8).join(' ');
    school = school || extractInstitution(section.slice(0, 8));
    level = level || findLevel(windowText);
    year = year || windowText.match(YEAR_RE)?.[0] || '';
  }
  return [level, school, year].filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i).join(' — ');
}

function findField(text) {
  const value = normalize(text);
  const fields = [
    ['banking and finance','Banking & Finance'],['banking','Banking & Finance'],['finance','Finance'],['financial','Finance'],['banque','Banking & Finance'],
    ['accounting','Accounting'],['comptabilite','Accounting'],['audit','Audit'],['economics','Economics'],['economie','Economics'],
    ['marketing','Marketing'],['management','Management'],['business administration','Business Administration'],['commerce','Business & Commerce'],
    ['law','Law'],['droit','Law'],['human resources','Human Resources'],['ressources humaines','Human Resources'],
    ['medicine','Medicine'],['medecine','Medicine'],['pharmacy','Pharmacy'],['pharmacie','Pharmacy'],['architecture','Architecture'],
    ['civil engineering','Civil Engineering'],['genie civil','Civil Engineering'],['mechanical engineering','Mechanical Engineering'],['genie mecanique','Mechanical Engineering'],
    ['electrical engineering','Electrical Engineering'],['genie electrique','Electrical Engineering'],['industrial engineering','Industrial Engineering'],['genie industriel','Industrial Engineering'],
    ['telecommunications','Telecommunications'],['telecommunication','Telecommunications'],['cybersecurity','Cybersecurity'],['cybersecurite','Cybersecurity'],
    ['computer science','Computer Science'],['computer engineering','Computer Engineering'],['genie informatique','Computer Engineering'],['software engineering','Software Engineering'],['genie logiciel','Software Engineering'],
    ['big data','Big Data'],['data science','Data Science'],['artificial intelligence','Artificial Intelligence'],['intelligence artificielle','Artificial Intelligence'],
    ['information systems','Information Systems'],['systemes d information','Information Systems'],
  ];
  return fields.find(([needle]) => value.includes(needle))?.[1] || '';
}

function findSkills(text) {
  const v = normalize(text);
  return SKILLS.filter((skill) => v.includes(normalize(skill))).slice(0, 20);
}

function findLanguages(text) {
  const v = normalize(text);
  return ['French','English','Arabic','Spanish','German'].filter((l) => v.includes(l.toLowerCase()) || (l === 'French' && /francais|français/.test(v)) || (l === 'Arabic' && /arabe/.test(v)));
}

export function analyzeText(text) {
  const cleaned = cleanText(text);
  const fullName = guessName(cleaned);
  const level = findLevel(cleaned);
  const education = findEducation(cleaned);
  return {
    fullName,
    firstName: fullName.split(/\s+/)[0] || '',
    lastName: fullName.split(/\s+/).slice(1).join(' '),
    email: cleaned.match(EMAIL_RE)?.[0] || '',
    phone: cleaned.match(PHONE_RE)?.[0] || '',
    education,
    filiere: findField(cleaned),
    level,
    skills: findSkills(cleaned),
    languages: findLanguages(cleaned),
    rawText: cleaned.slice(0, 20000),
    analyzedLocally: true,
  };
}

export async function extractPdfText(file) {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;
  let output = '';

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const items = content.items.filter((item) => typeof item.str === 'string' && item.str.trim());
    const rows = [];

    items.forEach((item) => {
      const y = Math.round(item.transform?.[5] || 0);
      let row = rows.find((r) => Math.abs(r.y - y) <= 3);
      if (!row) {
        row = { y, parts: [] };
        rows.push(row);
      }
      row.parts.push(item.str.trim());
    });

    rows.sort((a, b) => b.y - a.y);
    output += `${rows.map((row) => row.parts.join(' ')).join('\n')}\n`;
  }
  return cleanText(output);
}

export async function extractDocxText(file) {
  const mammoth = await import('mammoth/mammoth.browser');
  const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return cleanText(result.value || '');
}

export async function extractCvText(file) {
  const name = String(file?.name || '').toLowerCase();
  if (name.endsWith('.pdf')) return extractPdfText(file);
  if (name.endsWith('.docx')) return extractDocxText(file);
  throw new Error('Unsupported CV format. Please upload a PDF or DOCX file.');
}
