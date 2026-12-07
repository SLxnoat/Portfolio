import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SectionTelemetryRail } from '../../components/SectionTelemetryRail';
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

  const gridParallax = useParallax({ scrollFactor: 0.12, maxOffset: 20 });
  const dotsParallax = useParallax({ scrollFactor: 0.2, maxOffset: 28 });
  const spotlightParallax = useParallax({
    scrollFactor: 0,
    pointerStrength: 180,
    maxOffset: 240,
    enablePointer: true,
  });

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
      {/* Multi-layer GPU Parallax Telemetry Background */}
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-telemetry-grid opacity-55"
        style={gridParallax.style}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-telemetry-dots opacity-35"
        style={dotsParallax.style}
        aria-hidden="true"
      />
      {!spotlightParallax.isReducedMotion && (
        <div
          className="pointer-events-none fixed left-1/2 top-1/2 z-0 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(16,185,129,0.14) 0%, rgba(56,189,248,0.06) 40%, transparent 72%)',
            transform: `translate3d(calc(-50% + ${spotlightParallax.x}px), calc(-50% + ${spotlightParallax.y}px), 0)`,
            willChange: 'transform',
          }}
          aria-hidden="true"
        />
      )}

      <SectionTelemetryRail />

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
