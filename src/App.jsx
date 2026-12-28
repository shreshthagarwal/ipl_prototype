import { useCallback, useState } from 'react';
import HackathonDetails from './components/HackathonDetails';
import HeroLanding from './components/HeroLanding';
import IntroShatter from './components/IntroShatter';
import JoinTeamSection from './components/JoinTeamSection';
import Navbar from './components/Navbar';
import StickyTracks from './components/StickyTracks';
import UnifiedFloodlights from './components/UnifiedFloodlights';
import { SOCIAL_LINKS } from './data/hackathonData';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [powerOnCount, setPowerOnCount] = useState(0);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setPowerOnCount((c) => c + 1);
  }, []);

  const handleReplayIntro = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setShowIntro(true);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0b0e0c', color: '#f4f1ea' }}>
      {showIntro && <IntroShatter onComplete={handleIntroComplete} />}

      <UnifiedFloodlights introActive={showIntro} powerOnTrigger={powerOnCount} />

      <Navbar onReplayIntro={handleReplayIntro} />

      <main>
        <HeroLanding assembleTrigger={powerOnCount} />
        <HackathonDetails />
        <StickyTracks />
        <JoinTeamSection />
      </main>

      <footer
        style={{
          background: '#070908',
          color: 'rgba(244,241,234,0.55)',
          borderTop: '1px solid rgba(244,241,234,0.08)',
          padding: '28px 0',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            fontSize: '0.84rem',
          }}
        >
          <div>
            <span className="font-display" style={{ color: '#f4f1ea', fontWeight: 800 }}>
              INNOVASHTRA <span style={{ color: '#d99b26' }}>2027</span>
            </span>
            <span style={{ marginLeft: 10 }}>Your Idea. Your Innovation. India&apos;s Future.</span>
          </div>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target={s.url.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="footer-link"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
