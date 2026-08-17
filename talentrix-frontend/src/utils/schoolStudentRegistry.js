const DEMO_STUDENTS = [
  { id: 'insa-1', school: 'INSA', firstName: 'Kawtar', lastName: 'Benali', filiere: 'Artificial Intelligence', level: '3rd Year', aiScore: 96, status: 'searching' },
  { id: 'insa-2', school: 'INSA', firstName: 'Yassine', lastName: 'Alami', filiere: 'Cybersecurity', level: '4th Year', aiScore: 92, status: 'searching' },
  { id: 'insa-3', school: 'INSA', firstName: 'Sara', lastName: 'Ennaji', filiere: 'Mechatronics', level: '3rd Year', aiScore: 89, status: 'searching' },
  { id: 'encg-1', school: 'ENCG', firstName: 'Salma', lastName: 'Amrani', filiere: 'Finance', level: '4th Year', aiScore: 95, status: 'searching' },
  { id: 'encg-2', school: 'ENCG', firstName: 'Omar', lastName: 'Bennani', filiere: 'Banking & Finance', level: '3rd Year', aiScore: 90, status: 'searching' },
  { id: 'ensa-1', school: 'ENSA', firstName: 'Nadia', lastName: 'Ouali', filiere: 'Computer Engineering', level: '4th Year', aiScore: 94, status: 'searching' },
];

export function getCurrentSchoolName(user) {
  return user?.school?.name || user?.schoolName || user?.school || localStorage.getItem('talentrixSchoolName') || '';
}

export function getSchoolStudents(schoolName) {
  const normalized = String(schoolName || '').trim().toLowerCase();
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem('talentrixStudentRegistry') || '[]'); } catch { saved = []; }
  const merged = [...DEMO_STUDENTS, ...saved];
  const unique = merged.filter((student, index, arr) => arr.findIndex(s => String(s.id) === String(student.id)) === index);
  if (!normalized) return unique;
  return unique.filter(s => String(s.school || '').trim().toLowerCase() === normalized);
}

export function registerStudentForSchool(student) {
  if (!student?.school) return;
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem('talentrixStudentRegistry') || '[]'); } catch { saved = []; }
  const next = saved.filter(s => String(s.id) !== String(student.id));
  next.push(student);
  localStorage.setItem('talentrixStudentRegistry', JSON.stringify(next));
}
