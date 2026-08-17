import { useState } from 'react';
import { Sparkles } from 'lucide-react';

export const CANDIDATES = [
  { id: 1, initials: 'KB', name: 'Kawtar Benali', field: 'Computer Engineering', school: 'ENSA Berrechid', score: 96, skills: ['React', 'TypeScript', 'Python', 'SQL'] },
  { id: 2, initials: 'YA', name: 'Yassine Alami', field: 'Software Engineering', school: 'ENSA Berrechid', score: 93, skills: ['Java', 'Spring', 'Docker', 'AWS'] },
  { id: 3, initials: 'SE', name: 'Sara Ennaji', field: 'Big Data', school: 'ENSA Berrechid', score: 89, skills: ['Python', 'ML', 'TensorFlow', 'SQL'] },
  { id: 4, initials: 'HT', name: 'Hamza Tazi', field: 'Electrical Engineering', school: 'ENSA Berrechid', score: 86, skills: ['Linux', 'Python', 'Networking', 'Security'] },
  { id: 5, initials: 'NO', name: 'Nadia Ouali', field: 'Computer Engineering', school: 'ENSA Berrechid', score: 91, skills: ['PyTorch', 'NLP', 'Python', 'R'] },
  { id: 6, initials: 'OB', name: 'Omar Bennani', field: 'Software Engineering', school: 'ENSA Berrechid', score: 84, skills: ['Angular', 'Node.js', 'MongoDB', 'Git'] },
];

export default function OnboardingRecommendedCandidates({ selectedCandidates, setSelectedCandidates }) {
  const toggle = (id) => {
    setSelectedCandidates((prev) => {
      const next = prev.includes(id)
        ? prev.filter((candidateId) => candidateId !== id)
        : prev.length < 4
          ? [...prev, id]
          : prev;
      localStorage.setItem('talentrix_company_selected_candidates', JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="animate-fadeIn">
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-[#18a4b8]" />
            <h3 className="text-xl font-semibold text-[#0f2830]">Recommended candidates</h3>
          </div>
          <p className="text-sm text-[#9aaeb3] mt-1">Select up to 4 students</p>
        </div>
        <div className="text-right">
          <div className="text-xl font-semibold text-[#18a4b8]">{selectedCandidates.length} / 4</div>
          <div className="text-[11px] text-[#b0bec2]">Selected</div>
        </div>
      </div>

      <div className="max-h-[500px] overflow-y-auto pr-1 custom-scrollbar space-y-2.5">
        {CANDIDATES.map((candidate) => {
          const selected = selectedCandidates.includes(candidate.id);
          return (
            <button key={candidate.id} type="button" onClick={() => toggle(candidate.id)} className={`w-full text-left rounded-2xl border p-3.5 transition hover-lift ${selected ? 'border-[#18a4b8] bg-[#f0fbfc]' : 'border-[#c4d5d9] bg-white hover:border-[#8bcfd8]'}`}>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 rounded-full bg-[#18a4b8] text-white flex items-center justify-center text-xs font-semibold">{candidate.initials}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-sm text-[#0f2830] truncate">{candidate.name}</p>
                    <span className="text-sm font-semibold text-emerald-600">{candidate.score}%</span>
                  </div>
                  <p className="text-xs text-[#91a4a9] mt-0.5">{candidate.field} — {candidate.school}</p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {candidate.skills.map((skill) => <span key={skill} className="text-[10px] bg-[#e9f7f8] text-[#18a4b8] px-2 py-1 rounded-full">{skill}</span>)}
                  </div>
                </div>
                <div className={`h-5 w-5 shrink-0 rounded-md border-2 flex items-center justify-center ${selected ? 'border-[#18a4b8] bg-[#18a4b8] text-white' : 'border-[#c4d5d9]'}`}>
                  {selected && <span className="text-xs">✓</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
