import Navbar from '../../components/landing/Navbar';
import Hero from '../../components/landing/Hero';
import TrustedCompanies from '../../components/landing/TrustedCompanies';
import HowItWorks from '../../components/landing/HowItWorks';
import Features from '../../components/landing/Features';
import Stats from '../../components/landing/Stats';
import Testimonials from '../../components/landing/Testimonials';
import CTA from '../../components/landing/CTA';
import Footer from '../../components/landing/Footer';

export default function LandingPage() {
  return (
    <div>
      <Navbar />
      <Hero />
      <TrustedCompanies />
      <HowItWorks />
      <Features />
      <Stats />
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  );
}
