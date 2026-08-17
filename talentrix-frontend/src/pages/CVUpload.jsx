import { useState, useRef, useEffect } from 'react';
import { cvApi } from '../api/talentrixApi';

export default function CVUpload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [cv, setCv] = useState(null);
  const [error, setError] = useState('');
  const [polling, setPolling] = useState(false);
  const pollRef = useRef(null);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) setFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const res = await cvApi.upload(file, (evt) => {
        setProgress(Math.round((evt.loaded * 100) / evt.total));
      });
      setCv(res.data);
      setPolling(true); // l'analyse IA tourne côté serveur, on va la récupérer par polling
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'upload.");
    } finally {
      setUploading(false);
    }
  };

  // Poll toutes les 3s tant que l'analyse IA n'est pas terminée
  useEffect(() => {
    if (!polling || !cv) return;
    pollRef.current = setInterval(async () => {
      try {
        const res = await cvApi.getAnalysis(cv.id);
        if (res.success) {
          setCv(res.data);
          setPolling(false);
          clearInterval(pollRef.current);
        }
      } catch (err) {
        // 202 = encore en cours, on continue le polling
      }
    }, 3000);
    return () => clearInterval(pollRef.current);
  }, [polling, cv]);

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload your CV</h2>

      <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl py-10 cursor-pointer hover:border-emerald-400 transition">
        <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleFileChange} />
        <span className="text-sm text-gray-500">{file ? file.name : 'Click to select a PDF, DOC or DOCX file'}</span>
      </label>

      {error && <p className="text-sm text-red-600 mt-3">{error}</p>}

      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        className="mt-4 w-full rounded-lg bg-emerald-600 text-white text-sm font-medium py-2.5 hover:bg-emerald-700 transition disabled:opacity-50"
      >
        {uploading ? `Uploading… ${progress}%` : 'Upload & Analyze with AI'}
      </button>

      {cv && (
        <div className="mt-6 border-t border-gray-100 pt-5">
          {!cv.analyzedAt ? (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              AI analysis in progress…
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">AI Score</span>
                <span className="text-lg font-semibold text-emerald-600">{cv.aiAnalysis?.score}/100</span>
              </div>
              <p className="text-sm text-gray-600">{cv.aiAnalysis?.summary}</p>
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1">Detected skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {(cv.aiAnalysis?.skills || []).map((skill) => (
                    <span key={skill} className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
