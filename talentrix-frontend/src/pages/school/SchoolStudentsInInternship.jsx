import { useEffect, useState } from 'react';
import { schoolApi } from '../../api/schoolApi';

const TYPE_LABEL = { STAGE: 'Internship', PFE: 'PFE', EMPLOI: 'Job', MISSION: 'Mission' };

function computeProgress(start, end) {
  if (!start || !end) return 0;
  const now = Date.now();
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (now <= s) return 0;
  if (now >= e) return 100;
  return Math.round(((now - s) / (e - s)) * 100);
}

export default function SchoolStudentsInInternship() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    schoolApi
      .getStudents({ status: 'internship' })
      .then((res) => setStudents(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Students en Internship</h1>
        <span className="text-xs font-medium bg-[#e9f7f8] text-[#128a9c] px-3 py-1.5 rounded-full">
          {students.length} en cours
        </span>
      </div>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      <div className="space-y-4">
        {students.map((s) => {
          const internship = s.activeInternship;
          const progress = computeProgress(internship?.startDate, internship?.endDate);
          return (
            <div key={s.id} className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-[#128a9c] text-white flex items-center justify-center text-xs font-semibold">
                    {s.firstName?.[0]}
                    {s.lastName?.[0]}
                  </div>
                  <div>
                    <span className="font-semibold text-gray-900">
                      {s.firstName} {s.lastName}
                    </span>
                    {internship && (
                      <span className="ml-2 text-xs font-medium bg-sky-50 text-sky-600 px-2 py-0.5 rounded-full">
                        {TYPE_LABEL[internship.opportunityType]}
                      </span>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">
                      {internship?.companyName}
                      {internship?.supervisorName && ` · Supervisor: ${internship.supervisorName}`} · {s.filiere}
                    </p>
                  </div>
                </div>
                <button className="text-xs font-medium border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 hover:bg-gray-50">
                  View details
                </button>
              </div>

              {internship?.startDate && internship?.endDate && (
                <>
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-1.5">
                    <span>
                      Start: {new Date(internship.startDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-emerald-600 font-medium">↗ {progress}% completed</span>
                    <span>
                      Fin: {new Date(internship.endDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${progress}%` }} />
                  </div>
                </>
              )}
            </div>
          );
        })}

        {!loading && students.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-16">No students currently have an internship.</p>
        )}
      </div>
    </div>
  );
}
