import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SectionTelemetryRail } from '../../components/SectionTelemetryRail';
import { SpaceCanvas3D } from '../../components/SpaceCanvas3D';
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

  const depthParallax = useParallax({ scrollFactor: 0.14, maxOffset: 24 });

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
      {/* Real-time Three.js 3D Starfield & Orbital Rings */}
      <SpaceCanvas3D />

      {/* Multi-Plane Cosmic Nebula Rim-Light & Telemetry Backdrop */}
      <div className="perspective-1200 pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-telemetry-grid opacity-30" style={depthParallax.far.style} />
        <div
          className="absolute -left-24 -top-24 h-[520px] w-[520px] rounded-full opacity-35"
          style={{
            ...depthParallax.far.style,
            background: 'radial-gradient(circle, rgba(112,66,248,0.22) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute -bottom-28 -right-24 h-[520px] w-[520px] rounded-full opacity-30"
          style={{
            ...depthParallax.mid.style,
            background: 'radial-gradient(circle, rgba(0,229,255,0.16) 0%, transparent 70%)',
          }}
        />
        <div className="bg-cinematic-vignette absolute inset-0" />
      </div>

      <SectionTelemetryRail />

      <div className="relative z-10">
        <Navbar profile={data.profile} />

        <main>
          <HeroSection
            profile={data.profile}
            projectCount={data.projects.length}
            skillGroupCount={data.skills.length}
          />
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
