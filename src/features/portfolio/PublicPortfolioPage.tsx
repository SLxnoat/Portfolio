import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TerminalAuthModal } from '../../components/TerminalAuthModal';
import { ROUTES } from '../../config/constants';
import { useAdminAuth } from '../../hooks/useAdminAuth';
import { useParallax } from '../../hooks/useParallax';
import { usePortfolioData } from '../../hooks/usePortfolioData';
import { useSudoTrigger } from '../../hooks/useSudoTrigger';
import { CapabilitiesSection } from './CapabilitiesSection';
import { ContactFooter } from './ContactFooter';
import { ExperienceSection } from './ExperienceSection';
import { HeroSection } from './HeroSection';
import { Navbar } from './Navbar';
import { ProjectsSection } from './ProjectsSection';

export function PublicPortfolioPage() {
  const { data } = usePortfolioData();
  const { session, signIn } = useAdminAuth();
  const navigate = useNavigate();
  const [isSudoOpen, setIsSudoOpen] = useState(false);

  const telemetryParallax = useParallax({ scrollFactor: 0.16, maxOffset: 24 });

  const openAdminGate = useCallback(() => {
    if (session) {
      navigate(ROUTES.ADMIN);
      return;
    }
    setIsSudoOpen(true);
  }, [navigate, session]);

  const { handleSecretTap } = useSudoTrigger(openAdminGate, !isSudoOpen);

  return (
    <div className="relative min-h-screen bg-canvas text-ink">
      {/* Subtle Layer 0 Background Telemetry Grid */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-telemetry-grid opacity-60"
        style={telemetryParallax.style}
        aria-hidden="true"
      />

      <div className="relative z-10">
        <Navbar profile={data.profile} />

        <main>
          <HeroSection profile={data.profile} />
          <ProjectsSection projects={data.projects} />
          <ExperienceSection experience={data.experience} />
          <CapabilitiesSection skills={data.skills} />
        </main>

        <ContactFooter profile={data.profile} onVersionTap={handleSecretTap} />
      </div>

      <TerminalAuthModal
        isOpen={isSudoOpen}
        onClose={() => setIsSudoOpen(false)}
        onAuthenticate={async (email, password) => {
          await signIn(email, password);
        }}
        onSuccess={() => {
          setIsSudoOpen(false);
          navigate(ROUTES.ADMIN);
        }}
      />
    </div>
  );
}
