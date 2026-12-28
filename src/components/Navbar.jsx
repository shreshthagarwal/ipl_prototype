import { RotateCcw } from 'lucide-react';

export default function Navbar({ onReplayIntro }) {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: '#0b0e0c',
        borderBottom: '1px solid rgba(244, 241, 234, 0.12)',
      }}
    >
      <div
        className="container"
        style={{
          height: 68,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <a
          href="#top"
          style={{
            textDecoration: 'none',
            color: '#f4f1ea',
            fontFamily: 'var(--font-display)',
            fontSize: '1.25rem',
            fontWeight: 800,
            letterSpacing: '-0.03em',
          }}
        >
          INNOVASHTRA <span style={{ color: '#d99b26' }}>2027</span>
        </a>

        <nav className="nav-links-desktop" style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
          <a href="#details" style={navLinkStyle}>
            Format &amp; Timeline
          </a>
          <a href="#tracks" style={navLinkStyle}>
            Themes
          </a>
          <a href="#join-squad" style={navLinkStyle}>
            Join Team
          </a>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={onReplayIntro}
            className="pill-btn"
            style={{
              background: 'transparent',
              color: '#f4f1ea',
              borderColor: 'rgba(244,241,234,0.22)',
              padding: '8px 14px',
              fontSize: '0.8rem',
            }}
          >
            <RotateCcw size={13} />
            <span className="replay-label">Replay Intro</span>
          </button>

          <a
            href="#join-squad"
            className="pill-btn"
            style={{
              background: '#f4f1ea',
              color: '#0b0e0c',
              padding: '9px 18px',
              fontSize: '0.82rem',
            }}
          >
            Join Our Team
          </a>
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .nav-links-desktop {
            display: none !important;
          }
        }
        @media (max-width: 520px) {
          .replay-label { display: none; }
        }
      `}</style>
    </header>
  );
}

const navLinkStyle = {
  color: 'rgba(244, 241, 234, 0.72)',
  textDecoration: 'none',
  fontSize: '0.86rem',
  fontWeight: 600,
};
