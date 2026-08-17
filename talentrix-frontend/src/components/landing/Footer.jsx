import { Link } from 'react-router-dom';
import { Linkedin, Instagram, Twitter, Github, Mail, ArrowUpRight } from 'lucide-react';

const SOCIALS = [
  { icon: Linkedin, href: 'https://www.linkedin.com/company/141273911' },
  { icon: Instagram, href: 'https://www.instagram.com/talentrix1?igsh=bWd0YWVlMmx6ZmVo' },
  { icon: Mail, href: 'mailto:contact@talentrix.ma' },
];

export default function Footer() {
  const openReviews = () => {
    document.getElementById('testimonials')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('talentrix:open-review')), 450);
  };

  return (
    <footer className="footer-pro">
      <div className="footer-glow" aria-hidden="true" />
      <div className="footer-inner">
        <div className="footer-brand-block">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#18a4b8] text-white flex items-center justify-center font-bold">T</div>
            <div>
              <p className="text-lg font-bold text-white">Talentrix</p>
              <p className="text-xs text-[#c4d5d9]">AI-powered career matching</p>
            </div>
          </div>
          <p className="footer-description">Connecting talent, companies and schools around meaningful opportunities.</p>
        </div>

        <div className="footer-links-block">
          <span className="footer-label">Ressources</span>
          <div className="footer-links-grid">
            <Link to="/privacy">Politique de Privacy <ArrowUpRight size={13} /></Link>
            <Link to="/cookies">Cookies <ArrowUpRight size={13} /></Link>
            <Link to="/terms">Conditions d'utilisation <ArrowUpRight size={13} /></Link>
            <button type="button" onClick={openReviews}>Leave a review <ArrowUpRight size={13} /></button>
          </div>
        </div>

        <div className="footer-social-block">
          <span className="footer-label">Nous suivre</span>
          <div className="flex gap-2.5">
            {SOCIALS.map(({ icon: Icon, href }, index) => (
              <a key={index} href={href} target="_blank" rel="noreferrer" className="footer-social" aria-label="Networking social">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Talentrix. All rights reserved.</span>
        <span>Built to connect tomorrow’s talent.</span>
      </div>
    </footer>
  );
}
