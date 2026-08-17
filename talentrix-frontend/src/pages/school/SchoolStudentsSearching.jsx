import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Users, SlidersHorizontal } from 'lucide-react';
import { schoolApi } from '../../api/schoolApi';
import { useAuth } from '../../context/AuthContext';
import { getCurrentSchoolName, getSchoolStudents } from '../../utils/schoolStudentRegistry';

export default function SchoolStudentsSearching() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const departmentFilter = searchParams.get('department') || '';
  const schoolName = getCurrentSchoolName(user);
  const [students, setStudents] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    schoolApi.getStudents({ status: 'searching', department: departmentFilter || undefined, school: schoolName || undefined })
      .then((res) => {
        const remote = Array.isArray(res?.data) ? res.data : [];
        const scopedRemote = remote.filter(s => !schoolName || String(s.school || s.schoolName || '').toLowerCase() === schoolName.toLowerCase());
        const local = getSchoolStudents(schoolName);
        const merged = [...scopedRemote, ...local].filter((s, i, arr) => arr.findIndex(x => String(x.id) === String(s.id)) === i);
        if (active) setStudents(merged);
      })
      .catch(() => { if (active) setStudents(getSchoolStudents(schoolName)); })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [departmentFilter, schoolName]);

  const filtered = useMemo(() => students.filter((s) => {
    const departmentMatch = !departmentFilter || String(s.filiere || s.department || '').trim().toLowerCase() === departmentFilter.trim().toLowerCase();
    const query = q.trim().toLowerCase();
    const queryMatch = !query || `${s.firstName || ''} ${s.lastName || ''} ${s.filiere || ''}`.toLowerCase().includes(query);
    return departmentMatch && queryMatch;
  }), [students, departmentFilter, q]);

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div className="rounded-3xl bg-gradient-to-br from-[#0a1e24] via-[#103841] to-[#128a9c] text-white p-7 shadow-lg">
        <div className="flex items-end justify-between gap-4">
          <div><p className="text-xs uppercase tracking-[.16em] text-white/60 mb-2">Student talent pool</p><h1 className="text-2xl font-semibold">Students searching</h1><p className="text-sm text-white/70 mt-1">{schoolName || 'Your institution'} · {departmentFilter || 'All departments'}</p></div>
          <div className="rounded-2xl bg-white/10 border border-white/10 px-5 py-3 text-center"><p className="text-2xl font-bold">{filtered.length}</p><p className="text-[11px] text-white/60">students</p></div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm">
        <Search size={18} className="text-gray-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name or department..." className="flex-1 text-sm outline-none" />
        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400"><SlidersHorizontal size={15}/> {departmentFilter || 'All'}</div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2"><Users size={17} className="text-[#128a9c]"/><h2 className="font-semibold text-gray-900">{departmentFilter || 'All students'}</h2></div>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-[11px] text-gray-400 uppercase border-b border-gray-100"><th className="px-5 py-3">Student</th><th className="px-5 py-3">Department</th><th className="px-5 py-3">Year</th><th className="px-5 py-3">AI score</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Action</th></tr></thead>
          <tbody>{filtered.map(s => <tr key={s.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/70"><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="h-9 w-9 rounded-full bg-[#128a9c] text-white flex items-center justify-center text-xs font-semibold">{s.firstName?.[0]}{s.lastName?.[0]}</div><div><p className="font-medium text-gray-900">{s.firstName} {s.lastName}</p><p className="text-xs text-gray-400">{s.school || schoolName}</p></div></div></td><td className="px-5 py-4 text-gray-600">{s.filiere || s.department || '—'}</td><td className="px-5 py-4 text-gray-500">{s.level || '—'}</td><td className="px-5 py-4 font-semibold text-[#128a9c]">{s.aiScore ? `${s.aiScore}/100` : '—'}</td><td className="px-5 py-4"><span className="text-xs font-medium bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full">Searching</span></td><td className="px-5 py-4"><button onClick={() => navigate(`/school/students-searching/${s.id}`)} className="text-xs font-medium border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 hover:bg-gray-50">View Profile</button></td></tr>)}</tbody></table></div>
        {!loading && filtered.length === 0 && <div className="py-12 text-center"><p className="font-medium text-gray-700">No students in this department</p><p className="text-sm text-gray-400 mt-1">Students appear here only when their school and field of study match this workspace.</p></div>}
      </div>
    </div>
  );
}
