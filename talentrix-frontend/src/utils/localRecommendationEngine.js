const CATALOG = [
  { id:'capgemini', name:'Capgemini', sector:'Technology & Consulting', skills:['software engineering','cloud','data','ai'], locations:['Casablanca','Rabat'] },
  { id:'cgi', name:'CGI', sector:'IT Services & Consulting', skills:['software engineering','data','business'], locations:['Casablanca','Rabat'] },
  { id:'cisco', name:'Cisco', sector:'Networking & Cybersecurity', skills:['networking','cybersecurity','cloud'], locations:['Casablanca'] },
  { id:'leighton', name:'Leighton', sector:'Engineering & Technology', skills:['engineering','technology','project management'], locations:['Casablanca','Rabat'] },
  { id:'dxc-technology', name:'DXC Technology', sector:'Digital & IT Services', skills:['cloud','data','software engineering','cybersecurity'], locations:['Casablanca','Rabat'] },
  { id:'orange', name:'Orange Morocco', sector:'Telecommunications', skills:['telecommunications','networking','cloud','data'], locations:['Casablanca','Rabat','Marrakech'] },
  { id:'sopra-steria', name:'Sopra Steria', sector:'IT & Consulting', skills:['software engineering','cloud','data','consulting'], locations:['Casablanca'] },
  { id:'vinci', name:'VINCI', sector:'Engineering & Industry', skills:['industrial engineering','construction','project management'], locations:['Casablanca','Rabat'] },
  { id:'oracle', name:'Oracle', sector:'Cloud & Technology', skills:['cloud','database','ai','software engineering'], locations:['Casablanca'] },
  { id:'ibm', name:'IBM', sector:'Technology & AI', skills:['ai','data','cloud','software engineering'], locations:['Casablanca'] },
  { id:'attijariwafa-bank', name:'Attijariwafa bank', sector:'Banking & Finance', skills:['finance','banking','data','audit','accounting'], locations:['Casablanca','Rabat'] },
  { id:'bank-of-africa', name:'Bank of Africa', sector:'Banking & Finance', skills:['finance','banking','accounting','data'], locations:['Casablanca','Rabat'] },
  { id:'deloitte-morocco', name:'Deloitte Morocco', sector:'Audit & Consulting', skills:['finance','audit','accounting','consulting','data'], locations:['Casablanca','Rabat'] },
  { id:'pwc-morocco', name:'PwC Morocco', sector:'Audit & Consulting', skills:['finance','audit','accounting','consulting'], locations:['Casablanca'] },
  { id:'accenture', name:'Accenture', sector:'Technology & Consulting', skills:['software engineering','data','ai','cloud','consulting'], locations:['Casablanca'] },
  { id:'legrand', name:'Legrand', sector:'Industrial Engineering', skills:['electrical engineering','industrial engineering','automation'], locations:['Casablanca'] },
  { id:'hps', name:'HPS', sector:'Fintech & Payments', skills:['finance','payments','software engineering','data'], locations:['Casablanca'] },
  { id:'inwi', name:'inwi', sector:'Telecommunications', skills:['telecommunications','networking','cloud','software engineering'], locations:['Casablanca','Rabat'] },
];

const normalize = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const tokens = (v) => normalize(v).split(/[^a-z0-9+#.]+/).filter(t => t.length > 2);

export function getLocalCompanyCatalog() { return CATALOG; }

function selectedCompanySet(profile) {
  return new Set([
    ...(profile.selectedCompanyNames || []),
    ...(profile.selectedCompanyIds || []),
  ].map(normalize));
}

function isSelected(company, selected) {
  return selected.has(normalize(company.name)) || selected.has(normalize(company.id)) ||
    selected.has(normalize(company.name).replace(/[^a-z0-9]+/g, '-'));
}

export function recommendCompanies(profile = {}, companies = CATALOG) {
  const field = normalize(profile.fieldOfStudy || profile.filiere);
  const sectors = (profile.sectors || []).map(normalize);
  const skills = (profile.skills || []).map(normalize);
  const selected = selectedCompanySet(profile);

  return companies.map(company => {
    const text = normalize(`${company.name} ${company.sector} ${(company.skills||[]).join(' ')}`);
    let score = 50;
    const reasons = [];
    const fieldTokens = tokens(field);
    const skillHits = skills.filter(skill => skill.length > 2 && text.includes(skill));
    const sectorHits = sectors.filter(sector => text.includes(sector));
    const fieldHit = fieldTokens.some(t => text.includes(t));
    const chosen = isSelected(company, selected);

    if (fieldHit) { score += 18; reasons.push(`Strong fit with ${profile.fieldOfStudy || 'your study field'}.`); }
    if (skillHits.length) { score += Math.min(18, skillHits.length * 5); reasons.push(`Matches ${skillHits.slice(0,3).join(', ')}.`); }
    if (sectorHits.length) { score += Math.min(8, sectorHits.length * 4); reasons.push('Aligned with your preferred sector.'); }
    if (chosen) { score += 18; reasons.unshift('Selected during onboarding.'); }
    if (/finance|banking|accounting|audit|economics/.test(field) && /bank|finance|audit|accounting|fintech/.test(text)) score += 14;
    if (/data|artificial intelligence|computer science|software|informatique/.test(field) && /data|ai|software|cloud|technology/.test(text)) score += 10;
    if (/cyber|network|telecom/.test(field) && /cyber|network|security|telecom/.test(text)) score += 10;
    if (!reasons.length) reasons.push('Good general fit based on your profile and preferences.');

    return {
      ...company,
      selected: chosen,
      matchScore: Math.min(99, Math.max(62, Math.round(score))),
      matchReasons: reasons,
      matchReason: reasons.join(' '),
      source: 'Talentrix Smart Matching',
    };
  }).sort((a,b) => (Number(b.selected) - Number(a.selected)) || b.matchScore - a.matchScore);
}

const TITLES = {
  'Banking & Finance':['Financial Analyst Internship','Risk & Banking Internship','Corporate Finance Internship'],
  'Audit & Consulting':['Audit & Advisory Internship','Consulting Analyst Internship','Financial Consulting Internship'],
  'Technology & AI':['AI & Data Internship','Machine Learning Internship','Data Analytics Internship'],
  'Networking & Cybersecurity':['Cybersecurity Internship','Network Engineering Internship','Cloud Security Internship'],
  'Telecommunications':['Telecom Engineering Internship','Digital Networks Mission','Cloud & Telecom Opportunity'],
  'IT Services & Consulting':['Software Engineering Internship','Full-Stack Development Mission','Data Engineering Opportunity'],
  'Digital & IT Services':['Cloud & Software Internship','Digital Transformation Mission','Cybersecurity & Cloud Opportunity'],
  'Industrial Engineering':['Industrial Engineering Internship','Automation Mission','Operations Engineering Opportunity'],
  'Technology & Consulting':['Software & Data Internship','Technology Consulting Mission','Cloud Engineering Opportunity'],
  'Engineering & Technology':['Engineering Project Internship','Technology Mission','Graduate Engineering Opportunity'],
  'Fintech & Payments':['Fintech Internship','Payment Systems Mission','Fintech Analyst Opportunity'],
};

const TYPE_CYCLE = ['STAGE','MISSION','EMPLOI'];
const SALARIES = [3500, 4500, 5000, 6000, 6500, 7000, 8000, 9000];
const MODES = ['Hybrid','On-site','Remote'];
const DURATIONS = ['2 months','3 months','4 months','5 months'];

export function buildLocalOffers(profile = {}) {
  const recommendations = recommendCompanies(profile);
  const preferredType = String(profile.opportunityType || profile.preferredOpportunityType || '').toUpperCase();
  const offers = [];

  recommendations.forEach((company, companyIndex) => {
    const titles = TITLES[company.sector] || ['Professional Internship','Digital Mission','Graduate Opportunity'];
    const types = preferredType && TYPE_CYCLE.includes(preferredType)
      ? [preferredType, ...TYPE_CYCLE.filter(t => t !== preferredType)]
      : TYPE_CYCLE;

    types.forEach((type, typeIndex) => {
      const index = companyIndex * 3 + typeIndex;
      const salary = SALARIES[index % SALARIES.length];
      const duration = DURATIONS[index % DURATIONS.length];
      const mode = MODES[index % MODES.length];
      const location = company.locations?.[index % company.locations.length] || 'Casablanca';
      const title = titles[typeIndex % titles.length];
      const typeLabel = type === 'STAGE' ? 'internship' : type === 'MISSION' ? 'mission' : 'job opportunity';

      offers.push({
        id:`local-offer-${company.id}-${type.toLowerCase()}`,
        title,
        company,
        opportunityType: type,
        location,
        workMode: mode,
        duration: type === 'EMPLOI' ? 'Permanent' : duration,
        salary: `${salary.toLocaleString('en-US')} DH/month`,
        monthlySalary: salary,
        description: `Join ${company.name} for a ${typeLabel} in ${location}. You will work on real projects related to ${profile.fieldOfStudy || company.sector}, collaborate with experienced professionals and build practical experience.`,
        requiredSkills: company.skills.join(', '),
        matchScore: company.matchScore,
        matchReasons: company.matchReasons,
        isSaved: false,
        isLocalRecommendation: true,
        selectedDuringOnboarding: company.selected,
        contact: { email:`careers@${company.name.toLowerCase().replace(/[^a-z0-9]+/g,'')}.example`, phone:'+212 5 00 00 00 00', website:`https://www.${company.name.toLowerCase().replace(/[^a-z0-9]+/g,'')}.example` },
      });
    });
  });

  return offers.sort((a,b) => (Number(b.selectedDuringOnboarding) - Number(a.selectedDuringOnboarding)) || b.matchScore - a.matchScore);
}
