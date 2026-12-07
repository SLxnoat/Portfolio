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

  const depthParallax = useParallax({ scrollFactor: 0.16, maxOffset: 28 });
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
      {/* Multi-Plane 3D Z-Space Perspective Backdrop */}
      <div className="perspective-1200 pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {/* Far Plane: Deep Coordinate Grid + Emerald Volumetric Rim Flare */}
        <div className="absolute inset-0 bg-telemetry-grid opacity-50" style={depthParallax.far.style} />
        <div
          className="absolute -left-24 -top-24 h-[520px] w-[520px] rounded-full opacity-35"
          style={{
            ...depthParallax.far.style,
            background: 'radial-gradient(circle, rgba(16,185,129,0.16) 0%, transparent 70%)',
          }}
        />

        {/* Mid Plane: Telemetry Dots + Cyan Volumetric Rim Flare */}
        <div className="absolute inset-0 bg-telemetry-dots opacity-35" style={depthParallax.mid.style} />
        <div
          className="absolute -bottom-28 -right-20 h-[480px] w-[480px] rounded-full opacity-30"
          style={{
            ...depthParallax.mid.style,
            background: 'radial-gradient(circle, rgba(56,189,248,0.15) 0%, transparent 70%)',
          }}
        />

        {/* Pointer Spotlight */}
        {!spotlightParallax.isReducedMotion && (
          <div
            className="absolute left-1/2 top-1/2 h-[640px] w-[640px] rounded-full opacity-35"
            style={{
              background:
                'radial-gradient(circle, rgba(16,185,129,0.14) 0%, rgba(56,189,248,0.06) 40%, transparent 72%)',
              transform: `translate3d(calc(-50% + ${spotlightParallax.x}px), calc(-50% + ${spotlightParallax.y}px), 0)`,
              willChange: 'transform',
            }}
          />
        )}

        {/* Cinematic Vignette */}
        <div className="bg-cinematic-vignette absolute inset-0" />
      </div>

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
