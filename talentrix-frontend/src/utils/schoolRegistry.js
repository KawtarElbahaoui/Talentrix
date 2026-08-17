const KEY = 'talentrix_school_student_registry';
const PROFILE_KEY = 'talentrix_school_profile';

const normalize = (value = '') => String(value).trim().toLowerCase().replace(/\s+/g, ' ');

export function normalizeSchoolName(value = '') {
  const n = normalize(value);
  if (n.includes('insat') || n === 'insa' || n.includes('insa ')) return 'INSA';
  if (n.includes('encg')) return 'ENCG';
  if (n.includes('ensias')) return 'ENSIAS';
  if (n.includes('ensa')) return 'ENSA';
  if (n.includes('emi')) return 'EMI';
  if (n.includes('ensam')) return 'ENSAM';
  if (n.includes('iscae')) return 'ISCAE';
  if (n.includes('est ')) return 'EST';
  return String(value || '').trim();
}

export function getRegistry() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

export function saveRegistry(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function registerStudent(student) {
  const items = getRegistry();
  const school = normalizeSchoolName(student.schoolName || student.school || '');
  const id = String(student.id || student.email || `${student.firstName}-${student.lastName}`).toLowerCase();
  const record = { ...student, id, schoolName: school, joinedAt: student.joinedAt || new Date().toISOString() };
  const next = items.filter((x) => String(x.id).toLowerCase() !== id);
  next.push(record);
  saveRegistry(next);
  return record;
}

export function getStudentsForSchool(schoolName) {
  const target = normalizeSchoolName(schoolName);
  return getRegistry().filter((s) => normalizeSchoolName(s.schoolName || s.school) === target);
}

export function saveSchoolProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  return profile;
}

export function getSchoolProfile() {
  try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}'); } catch { return {}; }
}
