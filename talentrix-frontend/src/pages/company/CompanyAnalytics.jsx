import { useEffect, useMemo, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { companyApi } from '../../api/companyApi';

const FALLBACK = {
  applicationsOverTime: [
    { month: 'Jan', value: 4 }, { month: 'Feb', value: 7 }, { month: 'Mar', value: 11 },
    { month: 'Apr', value: 15 }, { month: 'May', value: 19 }, { month: 'Jun', value: 24 },
  ],
  avgScoreOverTime: [
    { month: 'Jan', value: 62 }, { month: 'Feb', value: 68 }, { month: 'Mar', value: 71 },
    { month: 'Apr', value: 76 }, { month: 'May', value: 81 }, { month: 'Jun', value: 84 },
  ],
  topSkills: [
    { skill: 'React', count: 18 }, { skill: 'Python', count: 16 }, { skill: 'TypeScript', count: 14 },
    { skill: 'Java', count: 11 }, { skill: 'SQL', count: 10 }, { skill: 'Git', count: 9 },
  ],
};

function normalizeAnalytics(payload) {
  const data = payload?.data ?? payload ?? {};
  return {
    applicationsOverTime: Array.isArray(data.applicationsOverTime) && data.applicationsOverTime.length ? data.applicationsOverTime : FALLBACK.applicationsOverTime,
    avgScoreOverTime: Array.isArray(data.avgScoreOverTime) && data.avgScoreOverTime.length ? data.avgScoreOverTime : FALLBACK.avgScoreOverTime,
    topSkills: Array.isArray(data.topSkills) && data.topSkills.length ? data.topSkills : FALLBACK.topSkills,
  };
}

export default function CompanyAnalytics() {
  const [data, setData] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);
  const [usingDemoData, setUsingDemoData] = useState(false);

  useEffect(() => {
    let mounted = true;
    companyApi.getAnalytics()
      .then((payload) => {
        if (!mounted) return;
        const normalized = normalizeAnalytics(payload);
        const raw = payload?.data ?? payload;
        setUsingDemoData(!(raw?.applicationsOverTime?.length || raw?.avgScoreOverTime?.length || raw?.topSkills?.length));
        setData(normalized);
      })
      .catch(() => {
        if (mounted) { setData(FALLBACK); setUsingDemoData(true); }
      })
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  const totals = useMemo(() => ({
    applications: data.applicationsOverTime.reduce((sum, item) => sum + Number(item.value || 0), 0),
    average: Math.round(data.avgScoreOverTime.reduce((sum, item) => sum + Number(item.value || 0), 0) / Math.max(1, data.avgScoreOverTime.length)),
    skills: data.topSkills.reduce((sum, item) => sum + Number(item.count || 0), 0),
  }), [data]);

  if (loading) return <p className="text-sm text-gray-400">Loading...</p>;

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div className="flex items-end justify-between gap-4">
        <div><h1 className="text-2xl font-semibold text-gray-900 mb-1">Analytics</h1><p className="text-sm text-gray-500">Track your recruitment activity and AI matching performance.</p></div>
        {usingDemoData && <span className="text-xs rounded-full bg-amber-50 text-amber-700 border border-amber-100 px-3 py-1.5">Demo insights</span>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5"><p className="text-xs text-gray-400">Total applications</p><p className="text-2xl font-semibold text-gray-900 mt-1">{totals.applications}</p></div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5"><p className="text-xs text-gray-400">Average match score</p><p className="text-2xl font-semibold text-[#128a9c] mt-1">{totals.average}%</p></div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5"><p className="text-xs text-gray-400">Skill signals</p><p className="text-2xl font-semibold text-gray-900 mt-1">{totals.skills}</p></div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Applications over time</h2>
          <ResponsiveContainer width="100%" height={250}><LineChart data={data.applicationsOverTime}><CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/><XAxis dataKey="month" tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/><Tooltip/><Line type="monotone" dataKey="value" stroke="#0d9488" strokeWidth={2.5} dot={{r:3}}/></LineChart></ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Average matching score (%)</h2>
          <ResponsiveContainer width="100%" height={250}><LineChart data={data.avgScoreOverTime}><CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/><XAxis dataKey="month" tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/><YAxis domain={[0,100]} tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/><Tooltip formatter={(value)=>[`${value}%`,'Score']}/><Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2.5} dot={{r:3}}/></LineChart></ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Most requested skills</h2>
        <ResponsiveContainer width="100%" height={280}><BarChart data={data.topSkills} margin={{left:8,right:8}}><CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/><XAxis dataKey="skill" tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{fontSize:12,fill:'#94a3b8'}} axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="count" fill="#0d9488" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer>
      </div>
    </div>
  );
}
