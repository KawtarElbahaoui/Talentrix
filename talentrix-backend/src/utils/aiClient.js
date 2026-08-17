const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

let mammoth = null;
try {
  mammoth = require('mammoth');
} catch (_) {}

// ============================================================
// OPENROUTER
// ============================================================

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const OPENROUTER_MODEL =
  process.env.OPENROUTER_MODEL || 'openai/gpt-5.1-chat';

const OPENROUTER_URL =
  'https://openrouter.ai/api/v1/chat/completions';

// ============================================================
// LISTES DE DETECTION LOCALE
// ============================================================

const TECH_SKILLS = [
  'JavaScript',
  'TypeScript',
  'React',
  'React.js',
  'Node.js',
  'Python',
  'Java',
  'C++',
  'C#',
  'SQL',
  'MySQL',
  'PostgreSQL',
  'MongoDB',
  'Git',
  'GitHub',
  'Docker',
  'Kubernetes',
  'AWS',
  'Azure',
  'TensorFlow',
  'PyTorch',
  'Machine Learning',
  'Deep Learning',
  'Data Science',
  'Power BI',
  'Excel',
  'Figma',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'Spring Boot',
  'Angular',
  'Vue.js',
  'Cybersecurity',
  'Networking',
  'Linux',
  'MATLAB',
  'UML',
  'PHP',
  'Laravel',
  'Django',
  'Flask',
  'Sass',
  'Bootstrap',
  'Next.js',
  'Express.js',
  'Firebase',
  'Oracle',
  'Cisco',
  'Packet Tracer'
];

const LANGUAGES = [
  'Français',
  'French',
  'Anglais',
  'English',
  'Arabe',
  'Arabic',
  'Espagnol',
  'Spanish',
  'Allemand',
  'German',
  'Italien',
  'Italian'
];

const LEVEL_PATTERNS = [
  [
    /\b(1(?:re|ère|st)?|première|first)\s*(?:année|year)\b/i,
    '1ère année'
  ],
  [
    /\b(2(?:e|ème|nd)?|deuxième|second)\s*(?:année|year)\b/i,
    '2ème année'
  ],
  [
    /\b(3(?:e|ème|rd)?|troisième|third)\s*(?:année|year)\b/i,
    '3ème année'
  ],
  [
    /\b(4(?:e|ème|th)?|quatrième|fourth)\s*(?:année|year)\b/i,
    '4ème année'
  ],
  [
    /\b(5(?:e|ème|th)?|cinquième|fifth)\s*(?:année|year)\b/i,
    '5ème année'
  ],
  [
    /\b(master|master\s*[12]|bac\+\s*[345]|licence|bachelor|doctorat|phd)\b/i,
    'Niveau supérieur'
  ]
];

// ============================================================
// EXTRACTION TEXTE
// ============================================================

async function extractTextFromCV(filePath, mimeType) {
  const buffer = fs.readFileSync(filePath);
  const extension = path.extname(filePath).toLowerCase();

  if (
    mimeType === 'application/pdf' ||
    extension === '.pdf'
  ) {
    const result = await pdfParse(buffer);
    return result.text || '';
  }

  if (
    mammoth &&
    (
      mimeType?.includes('word') ||
      extension === '.docx'
    )
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  }

  throw new Error(
    'Format CV non supporté. Utilisez un fichier PDF ou DOCX.'
  );
}

// ============================================================
// NETTOYAGE
// ============================================================

function cleanLines(text) {
  return String(text || '')
    .replace(/\u00a0/g, ' ')
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/[\t ]+/g, ' ')
        .trim()
    )
    .filter(Boolean);
}

function normalizeText(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// ============================================================
// DETECTION NOM
// ============================================================

function detectName(lines) {
  const patterns = [
    /^(?:nom\s*(?:complet)?|full\s*name|name)\s*[:\-]\s*(.+)$/i,
    /^(?:prénom\s+et\s+nom)\s*[:\-]\s*(.+)$/i
  ];

  for (const line of lines.slice(0, 20)) {
    for (const pattern of patterns) {
      const match = line.match(pattern);

      if (match && match[1] && match[1].length > 3) {
        return match[1].trim();
      }
    }
  }

  for (const line of lines.slice(0, 10)) {
    if (
      /@|https?:\/\//i.test(line) ||
      /\d{3,}/.test(line)
    ) {
      continue;
    }

    const words = line.split(/\s+/);

    if (
      words.length >= 2 &&
      words.length <= 5 &&
      words.every((word) =>
        /^[A-Za-zÀ-ÖØ-öø-ÿ'’-]+$/.test(word)
      )
    ) {
      const lower = normalizeText(line);

      if (
        !/curriculum|resume|cv|profil|etudiant|student|engineer|ingenieur|developer|developpeur|formation|education|contact/.test(
          lower
        )
      ) {
        return line;
      }
    }
  }

  return '';
}

// ============================================================
// EMAIL / TELEPHONE / LIENS
// ============================================================

function detectEmail(text) {
  const match = String(text).match(
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
  );

  return match ? match[0] : '';
}

function detectPhone(text) {
  const match = String(text).match(
    /(?:\+212|0)[5-7](?:[\s.-]?\d{2}){4}/
  );

  return match ? match[0] : '';
}

function detectLinkedIn(text) {
  const match = String(text).match(
    /https?:\/\/(?:www\.)?linkedin\.com\/[^\s]+/i
  );

  return match ? match[0].replace(/[),.;]+$/, '') : '';
}

function detectGitHub(text) {
  const match = String(text).match(
    /https?:\/\/(?:www\.)?github\.com\/[^\s]+/i
  );

  return match ? match[0].replace(/[),.;]+$/, '') : '';
}

function detectPortfolio(text) {
  const urls = String(text).match(
    /https?:\/\/[^\s]+/gi
  ) || [];

  return urls
    .map((url) => url.replace(/[),.;]+$/, ''))
    .find(
      (url) =>
        !/linkedin\.com|github\.com/i.test(url)
    ) || '';
}

// ============================================================
// EDUCATION
// ============================================================

function detectEducation(lines) {
  const normalized = lines.map(normalizeText);

  const educationIndex = normalized.findIndex((line) =>
    /^(education|formation|parcours academique|academic background)/i.test(
      line
    )
  );

  if (educationIndex >= 0) {
    const block = lines
      .slice(educationIndex + 1, educationIndex + 8)
      .filter(
        (line) =>
          !/^(skills?|competences|experience|experiences|languages?|langues|projects?|projets|certifications?)/i.test(
            normalizeText(line)
          )
      );

    if (block.length) {
      return block.slice(0, 4).join(' — ');
    }
  }

  const educationLine = lines.find((line) =>
    /(universit|ecole|school|ensa|encg|ensias|facult|master|licence|bachelor|engineering|ingenieur|genie)/i.test(
      normalizeText(line)
    )
  );

  return educationLine || '';
}

// ============================================================
// NIVEAU
// ============================================================

function detectLevel(text) {
  for (const [regex, label] of LEVEL_PATTERNS) {
    if (regex.test(text)) {
      return label;
    }
  }

  return '';
}

// ============================================================
// FILIERE
// ============================================================

function detectField(lines, education) {
  const joined = normalizeText(
    `${education} ${lines.slice(0, 40).join(' ')}`
  );

  const fields = [
    'Génie Informatique',
    'Computer Engineering',
    'Software Engineering',
    'Finance',
    'Finance & Banking',
    'Banking',
    'Banque',
    'Audit',
    'Comptabilité',
    'Marketing',
    'Data Science',
    'Big Data',
    'Intelligence Artificielle',
    'Artificial Intelligence',
    'Cybersécurité',
    'Cybersecurity',
    'Télécommunications',
    'Telecommunications',
    'Mécatronique',
    'Mechatronics',
    'Électronique',
    'Electronics',
    'Génie Industriel',
    'Industrial Engineering',
    'Droit',
    'Économie',
    'Economics',
    'Management'
  ];

  return (
    fields.find((field) =>
      joined.includes(normalizeText(field))
    ) || ''
  );
}

// ============================================================
// EXPERIENCES
// ============================================================

function detectExperiences(lines) {
  return lines
    .filter((line) =>
      /(stage|internship|experience|expérience|emploi|job|freelance|alternance|apprentissage|professional experience)/i.test(
        normalizeText(line)
      )
    )
    .slice(0, 10);
}

// ============================================================
// COMPETENCES
// ============================================================

function detectSkills(text) {
  const normalized = normalizeText(text);

  return TECH_SKILLS.filter((skill) => {
    const skillNormalized = normalizeText(skill);

    return normalized.includes(skillNormalized);
  });
}

// ============================================================
// LANGUES
// ============================================================

function detectLanguages(text) {
  const normalized = normalizeText(text);

  const mapping = {
    francais: 'Français',
    french: 'Français',
    anglais: 'Anglais',
    english: 'Anglais',
    arabe: 'Arabe',
    arabic: 'Arabe',
    espagnol: 'Espagnol',
    spanish: 'Espagnol',
    allemand: 'Allemand',
    german: 'Allemand',
    italien: 'Italien',
    italian: 'Italien'
  };

  const result = [];

  for (const language of LANGUAGES) {
    const key = normalizeText(language);

    if (normalized.includes(key)) {
      result.push(mapping[key] || language);
    }
  }

  return [...new Set(result)];
}

// ============================================================
// SOFT SKILLS
// ============================================================

function detectSoftSkills(text) {
  const normalized = normalizeText(text);

  const skills = [
    'Communication',
    'Leadership',
    'Teamwork',
    'Travail en équipe',
    'Autonomie',
    'Adaptabilité',
    'Problem solving',
    'Résolution de problèmes',
    'Organisation',
    'Créativité',
    'Gestion du temps',
    'Esprit d’équipe',
    'Esprit analytique'
  ];

  return skills.filter((skill) =>
    normalized.includes(normalizeText(skill))
  ).slice(0, 10);
}

// ============================================================
// ANALYSE LOCALE DE SECOURS
// ============================================================

function localAnalyze(cvText) {
  const lines = cleanLines(cvText);
  const text = lines.join(' ');

  const fullName = detectName(lines);
  const education = detectEducation(lines);
  const niveau = detectLevel(text);
  const filiere = detectField(lines, education);

  const skills = detectSkills(text);
  const languages = detectLanguages(text);
  const softSkills = detectSoftSkills(text);
  const experiences = detectExperiences(lines);

  const email = detectEmail(text);
  const phone = detectPhone(text);
  const linkedin = detectLinkedIn(text);
  const github = detectGitHub(text);
  const portfolio = detectPortfolio(text);

  const score = Math.min(
    98,
    Math.max(
      45,
      50 +
        skills.length * 3 +
        (education ? 8 : 0) +
        (fullName ? 5 : 0) +
        (niveau ? 7 : 0) +
        Math.min(experiences.length, 3) * 4
    )
  );

  return {
    fullName,
    firstName: fullName.split(' ')[0] || '',
    lastName: fullName.split(' ').slice(1).join(' ') || '',

    email,
    phone,
    linkedin,
    github,
    portfolio,

    filiere,
    niveau,
    level: niveau,

    education,

    skills,
    softSkills,
    languages,
    experiences,

    projects: [],
    certifications: [],

    experienceLevel:
      experiences.length >= 4
        ? 'intermediate'
        : 'beginner',

    strengths: [
      education && 'Formation clairement identifiée',
      skills.length &&
        `${skills.length} compétences techniques détectées`,
      experiences.length &&
        'Expériences ou stages détectés',
      linkedin && 'Profil LinkedIn disponible'
    ].filter(Boolean),

    improvementSuggestions: [
      !fullName &&
        'Ajouter clairement le nom et prénom en haut du CV',
      !niveau &&
        'Indiquer le niveau académique actuel',
      skills.length < 3 &&
        'Ajouter les principales compétences techniques',
      !experiences.length &&
        'Ajouter les expériences, stages ou projets réalisés'
    ].filter(Boolean),

    missingSkills: [],

    score,

    summary:
      `${fullName || 'Profil étudiant'}` +
      `${filiere ? ` — ${filiere}` : ''}` +
      `${niveau ? ` — ${niveau}` : ''}`,

    source: 'local-fallback'
  };
}

// ============================================================
// PARSE JSON IA
// ============================================================

function parseJson(text) {
  const cleaned = String(text || '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');

  if (first >= 0 && last > first) {
    return JSON.parse(
      cleaned.slice(first, last + 1)
    );
  }

  return JSON.parse(cleaned);
}

// ============================================================
// OPENROUTER REQUEST
// ============================================================

async function callOpenRouter({
  system,
  user,
  maxTokens = 2500,
  temperature = 0.1
}) {
  if (!OPENROUTER_API_KEY) {
    throw new Error(
      'OPENROUTER_API_KEY n’est pas configurée dans .env'
    );
  }

  const response = await fetch(
    OPENROUTER_URL,
    {
      method: 'POST',

      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer':
          process.env.FRONTEND_URL ||
          'http://localhost:5173',
        'X-OpenRouter-Title': 'Talentrix'
      },

      body: JSON.stringify({
        model: OPENROUTER_MODEL,

        messages: [
          {
            role: 'system',
            content: system
          },
          {
            role: 'user',
            content: user
          }
        ],

        temperature,
        max_tokens: maxTokens
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      `OpenRouter ${response.status}: ${
        data?.error?.message ||
        JSON.stringify(data)
      }`
    );
  }

  const content =
    data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error(
      'OpenRouter n’a retourné aucun contenu.'
    );
  }

  return content;
}

// ============================================================
// ANALYSE CV AVEC OPENROUTER
// ============================================================

async function analyzeCV(filePath, mimeType) {
  const cvText = await extractTextFromCV(
    filePath,
    mimeType
  );

  const local = localAnalyze(cvText);

  if (!OPENROUTER_API_KEY) {
    console.warn(
      '⚠️ OPENROUTER_API_KEY absente. Fallback local utilisé.'
    );

    return local;
  }

  try {
    const systemPrompt = `
Tu es un expert RH spécialisé dans l'analyse de CV étudiants.

Analyse le CV fourni et retourne UNIQUEMENT un objet JSON valide.

RÈGLES IMPORTANTES :
- N'invente aucune information.
- Si une information n'existe pas dans le CV, retourne une chaîne vide ou un tableau vide.
- Ne confonds jamais formation et compétences.
- Les technologies sont des skills, pas des formations.
- Identifie précisément le nom et le prénom.
- Identifie la formation actuelle de l'étudiant.
- Identifie la filière si elle est présente.
- Identifie les expériences et stages.
- Identifie les projets.
- Identifie les certifications.
- Identifie les compétences techniques.
- Identifie les soft skills.
- Identifie les langues.
- Identifie les coordonnées et liens présents.
- Le score doit être compris entre 0 et 100.

Retourne exactement cette structure :

{
  "fullName": "",
  "firstName": "",
  "lastName": "",
  "email": "",
  "phone": "",
  "linkedin": "",
  "github": "",
  "portfolio": "",
  "filiere": "",
  "niveau": "",
  "level": "",
  "education": "",
  "skills": [],
  "softSkills": [],
  "languages": [],
  "experiences": [],
  "projects": [],
  "certifications": [],
  "experienceLevel": "",
  "strengths": [],
  "improvementSuggestions": [],
  "missingSkills": [],
  "score": 0,
  "summary": ""
}

Pour education, indique principalement :
niveau + établissement + formation/filière + année si disponible.

Pour experiences :
poste/rôle + entreprise + période + principales missions si disponibles.

Pour projects :
nom du projet + technologies + description courte si disponibles.

Pour certifications :
nom + organisme + année si disponible.

Réponds UNIQUEMENT avec le JSON.
`;

    const userPrompt = `
Voici le contenu textuel du CV :

---------------- CV ----------------

${cvText.slice(0, 30000)}

-------------- FIN CV --------------
`;

    const responseText = await callOpenRouter({
      system: systemPrompt,
      user: userPrompt,
      maxTokens: 3000,
      temperature: 0.1
    });

    const ai = parseJson(responseText);

    return {
      ...local,

      ...ai,

      fullName:
        ai.fullName || local.fullName,

      firstName:
        ai.firstName || local.firstName,

      lastName:
        ai.lastName || local.lastName,

      email:
        ai.email || local.email,

      phone:
        ai.phone || local.phone,

      linkedin:
        ai.linkedin || local.linkedin,

      github:
        ai.github || local.github,

      portfolio:
        ai.portfolio || local.portfolio,

      niveau:
        ai.niveau ||
        ai.level ||
        local.niveau,

      level:
        ai.level ||
        ai.niveau ||
        local.level,

      education:
        ai.education ||
        local.education,

      skills:
        Array.isArray(ai.skills)
          ? ai.skills
          : local.skills,

      softSkills:
        Array.isArray(ai.softSkills)
          ? ai.softSkills
          : local.softSkills,

      languages:
        Array.isArray(ai.languages)
          ? ai.languages
          : local.languages,

      experiences:
        Array.isArray(ai.experiences)
          ? ai.experiences
          : local.experiences,

      projects:
        Array.isArray(ai.projects)
          ? ai.projects
          : local.projects,

      certifications:
        Array.isArray(ai.certifications)
          ? ai.certifications
          : local.certifications,

      strengths:
        Array.isArray(ai.strengths)
          ? ai.strengths
          : local.strengths,

      improvementSuggestions:
        Array.isArray(ai.improvementSuggestions)
          ? ai.improvementSuggestions
          : local.improvementSuggestions,

      missingSkills:
        Array.isArray(ai.missingSkills)
          ? ai.missingSkills
          : local.missingSkills,

      score:
        typeof ai.score === 'number'
          ? Math.min(100, Math.max(0, ai.score))
          : local.score,

      source: 'openrouter'
    };
  } catch (err) {
    console.error(
      '❌ Erreur OpenRouter CV:',
      err.message
    );

    console.warn(
      '⚠️ Analyse locale utilisée comme fallback.'
    );

    return local;
  }
}

// ============================================================
// MATCHING CV / OFFRE
// ============================================================

function localMatch(cvAnalysis = {}, offer = {}) {
  const skills = Array.isArray(cvAnalysis.skills)
    ? cvAnalysis.skills.map((s) =>
        String(s).toLowerCase()
      )
    : [];

  const required = String(
    offer.requiredSkills || ''
  )
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const matched = required.filter((requiredSkill) =>
    skills.some(
      (skill) =>
        skill.includes(requiredSkill) ||
        requiredSkill.includes(skill)
    )
  );

  let score = required.length
    ? Math.round(
        (matched.length / required.length) * 75
      )
    : 45;

  const field =
    `${cvAnalysis.filiere || ''} ${
      cvAnalysis.summary || ''
    }`.toLowerCase();

  if (
    offer.title &&
    field &&
    offer.title
      .toLowerCase()
      .split(/\W+/)
      .some(
        (word) =>
          word.length > 3 &&
          field.includes(word)
      )
  ) {
    score += 10;
  }

  if (cvAnalysis.niveau) {
    score += 5;
  }

  score = Math.min(
    98,
    Math.max(35, score)
  );

  return {
    matchScore: score,

    matchReasons: matched.length
      ? [
          `${matched.length} compétence(s) correspondent à l'offre`,
          cvAnalysis.filiere
            ? `Domaine ${cvAnalysis.filiere} cohérent avec le poste`
            : 'Profil académique pris en compte'
        ]
      : [
          "Compatibilité estimée à partir du profil et des critères de l'offre"
        ],

    missingSkills: required.filter(
      (skill) => !matched.includes(skill)
    )
  };
}

async function matchCVToOffer(
  cvAnalysis,
  offer
) {
  const local = localMatch(
    cvAnalysis,
    offer
  );

  if (!OPENROUTER_API_KEY) {
    return local;
  }

  try {
    const system = `
Tu es un expert en recrutement.

Compare un profil étudiant avec une offre de stage ou d'emploi.

Retourne UNIQUEMENT du JSON :

{
  "matchScore": 0,
  "matchReasons": [],
  "missingSkills": []
}

Le score doit être compris entre 0 et 100.
N'invente aucune compétence.
`;

    const user = `
PROFIL :
${JSON.stringify(cvAnalysis)}

OFFRE :
${JSON.stringify({
  title: offer.title,
  description: offer.description,
  requiredSkills: offer.requiredSkills
})}
`;

    const responseText =
      await callOpenRouter({
        system,
        user,
        maxTokens: 800,
        temperature: 0.1
      });

    const ai = parseJson(
      responseText
    );

    return {
      ...local,
      ...ai
    };
  } catch (err) {
    console.error(
      '❌ Erreur OpenRouter matching:',
      err.message
    );

    return local;
  }
}

// ============================================================
// ASSISTANT CARRIERE
// ============================================================

async function careerAssistantReply(
  messages,
  studentContext
) {
  const last =
    messages[messages.length - 1]?.content ||
    '';

  const localReply =
    buildLocalAssistant(
      last,
      studentContext
    );

  if (!OPENROUTER_API_KEY) {
    return localReply;
  }

  try {
    const system = `
Tu es l'Assistant IA Carrière de Talentrix.

Tu aides les étudiants à :
- améliorer leur CV ;
- trouver des stages ;
- préparer des entretiens ;
- améliorer leur profil LinkedIn ;
- identifier leurs compétences ;
- choisir des entreprises ;
- préparer des candidatures.

Donne des réponses concrètes et professionnelles.

Profil étudiant :
${JSON.stringify(studentContext)}
`;

    const responseText =
      await callOpenRouter({
        system,
        user: messages
          .map(
            (message) =>
              `${message.role}: ${message.content}`
          )
          .join('\n'),
        maxTokens: 1000,
        temperature: 0.4
      });

    return responseText || localReply;
  } catch (err) {
    console.error(
      '❌ Erreur OpenRouter Assistant:',
      err.message
    );

    return localReply;
  }
}

// ============================================================
// FALLBACK ASSISTANT
// ============================================================

function buildLocalAssistant(
  message,
  context
) {
  const q =
    String(message).toLowerCase();

  const cv =
    context?.cvAnalysis || {};

  if (
    q.includes('cv') ||
    q.includes('resume')
  ) {
    return `
Votre profil ${
      context?.filiere
        ? `en ${context.filiere}`
        : ''
    } peut être renforcé en mettant en avant ${
      Array.isArray(cv.skills) &&
      cv.skills.length
        ? cv.skills
            .slice(0, 5)
            .join(', ')
        : 'vos compétences techniques'
    }, vos expériences et vos projets.

Ajoutez également votre niveau académique,
une accroche professionnelle et des résultats
concrets lorsque cela est possible.
`.trim();
  }

  if (
    q.includes('entreprise') ||
    q.includes('company')
  ) {
    return `
Ciblez les entreprises dont le secteur correspond
à votre formation et à vos compétences.

Sur Talentrix, privilégiez les offres ayant
un score de compatibilité élevé.
`.trim();
  }

  if (
    q.includes('interview') ||
    q.includes('entretien')
  ) {
    return `
Préparez une présentation de 60 secondes,
trois projets concrets et plusieurs exemples
STAR.

Préparez également les questions :
"Présentez-vous",
"Parlez-moi d'un projet",
et "Pourquoi cette entreprise ?".
`.trim();
  }

  if (
    q.includes('salary') ||
    q.includes('salaire')
  ) {
    return `
Pour discuter d'une rémunération de stage,
tenez compte du secteur, de la ville,
du niveau d'études et des responsabilités.
`.trim();
  }

  return `
Je peux vous aider concernant votre CV,
les entreprises à cibler, la préparation
d'entretien, votre profil LinkedIn ou votre
candidature.

Que souhaitez-vous préparer en priorité ?
`.trim();
}

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  analyzeCV,
  matchCVToOffer,
  extractTextFromCV,
  careerAssistantReply
};