import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function LegalPage({ title, children }) {
  const navigate = useNavigate();

  return (
    <main className="legal-page">
      <div className="legal-page-halo" aria-hidden="true" />
      <div className="legal-container">
        <button onClick={() => navigate(-1)} className="legal-back" type="button">
          <ArrowLeft size={17} /> Back
        </button>

        <header className="legal-header">
          <span className="legal-badge"><ShieldCheck size={15} /> Talentrix · Trust Center</span>
          <h1>{title}</h1>
          <p>Clear information presented simply so you can understand your rights and how the platform works.</p>
        </header>

        <div className="legal-content">{children}</div>

        <div className="legal-updated">Last updated · {new Date().getFullYear()}</div>
      </div>
    </main>
  );
}
