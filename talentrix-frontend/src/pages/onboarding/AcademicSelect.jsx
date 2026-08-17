import { useNavigate } from 'react-router-dom';
import { GraduationCap, School, ArrowLeft } from 'lucide-react';

export default function AcademicSelect() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-2xl animate-fadeInUp">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 mb-8 transition"
        >
          <ArrowLeft size={14} /> Back
        </button>

        <div className="text-center mb-10">
          <p className="text-xs font-semibold text-[#128a9c] tracking-wide uppercase mb-2">Academic Space</p>
          <h1 className="text-3xl font-bold text-gray-900">Who are you?</h1>
          <p className="text-gray-500 mt-1">Choose your profile to get started</p>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <button
            onClick={() => navigate('/onboarding/student')}
            className="bg-white rounded-2xl border border-gray-100 p-8 text-left hover:border-[#128a9c] hover-lift transition group"
          >
            <div className="h-14 w-14 rounded-2xl bg-[#e9f7f8] flex items-center justify-center mb-5 group-hover:scale-105 transition">
              <GraduationCap size={26} className="text-[#128a9c]" />
            </div>
            <p className="font-semibold text-gray-900 text-lg mb-1.5">Student</p>
            <p className="text-sm text-gray-400 mb-4">
              Find internships, jobs and PFE opportunities perfectly matched to your CV with AI.
            </p>
            <span className="text-sm font-medium text-[#128a9c]">Get started →</span>
          </button>

          <button
            onClick={() => navigate('/onboarding/school')}
            className="bg-white rounded-2xl border border-gray-100 p-8 text-left hover:border-[#128a9c] hover-lift transition group"
          >
            <div className="h-14 w-14 rounded-2xl bg-[#e9f7f8] flex items-center justify-center mb-5 group-hover:scale-105 transition">
              <School size={26} className="text-[#128a9c]" />
            </div>
            <p className="font-semibold text-gray-900 text-lg mb-1.5">University / School</p>
            <p className="text-sm text-gray-400 mb-4">
              Manage your students, track placements, and collaborate with top companies.
            </p>
            <span className="text-sm font-medium text-[#128a9c]">Get started →</span>
          </button>
        </div>
      </div>
    </div>
  );
}
