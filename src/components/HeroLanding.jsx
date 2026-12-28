import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { IPL_WINNERS } from '../data/hackathonData';
import LeatherBallCounter from './LeatherBallCounter';
import TrophyThreeCanvas from './TrophyThreeCanvas';

gsap.registerPlugin(ScrollTrigger);

export default function HeroLanding({ assembleTrigger }) {
  const heroRef = useRef(null);
  const detailsRef = useRef(null);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const activeWinner = IPL_WINNERS[selectedIdx];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(detailsRef.current, {
        y: -24,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={heroRef}
      style={{
        minHeight: 'calc(100vh - 68px)',
        display: 'flex',
        alignItems: 'center',
        padding: '16px 0 40px',
        background: '#0b0e0c',
        color: '#f4f1ea',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle elegant radial glow matching the active team color */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: '22%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 560,
          height: 560,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${activeWinner.primary}18 0%, rgba(11,14,12,0) 68%)`,
          pointerEvents: 'none',
          transition: 'background 0.6s ease',
          zIndex: 1,
        }}
      />

      <div
        className="container hero-three-col"
        style={{
          display: 'grid',
          gridTemplateColumns: '1.5fr 0.48fr 1.02fr',
          alignItems: 'center',
          gap: 20,
          position: 'relative',
          zIndex: 2,
        }}
      >
        {/* LEFT: Enlarged Point-Cloud Trophy + Point-Cloud Ribbons */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <TrophyThreeCanvas winner={activeWinner} assembleTrigger={assembleTrigger} />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              marginTop: -24,
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'rgba(244, 241, 234, 0.62)',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: activeWinner.primary,
                display: 'inline-block',
                transition: 'background 0.4s ease',
              }}
            />
            <span>
              <strong style={{ color: '#f4f1ea' }}>{activeWinner.year}</strong> · {activeWinner.team}
            </span>
          </div>
        </div>

        {/* MIDDLE-RIGHT: Vertically Stacked Hollow Years (No dividers, organic diagonal cascade) */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <span
          style={{
            fontSize: '0.66rem',
            fontWeight: 700,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'rgba(244,241,234,0.4)',
          }}
        >
          Champions
        </span>
        <div
          className="years-stack-scroll"
          style={{
            maxHeight: 480,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            padding: '12px 16px',
            alignItems: 'center',
          }}
        >
          {IPL_WINNERS.map((item, idx) => {
            const isActive = idx === selectedIdx;
            const waveX = Math.sin(idx * 0.72) * 16;

            return (
              <button
                key={item.year}
                onClick={() => setSelectedIdx(idx)}
                title={`${item.year} — ${item.team}`}
                style={{
                  cursor: 'pointer',
                  background: 'transparent',
                  border: 'none',
                  padding: '4px 8px',
                  transform: `translateX(${waveX}px) scale(${isActive ? 1.12 : 1})`,
                  transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  className="font-display"
                  style={{
                    fontSize: isActive ? '2.15rem' : '1.75rem',
                    fontWeight: 800,
                    lineHeight: 1.05,
                    letterSpacing: '-0.03em',
                    color: isActive ? `${item.primary}26` : 'transparent',
                    WebkitTextStroke: isActive
                      ? `2.5px ${item.primary}`
                      : '2px rgba(244, 241, 234, 0.24)',
                    transition: 'all 0.25s ease',
                  }}
                >
                  {item.year}
                </span>
                {isActive && (
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: item.secondary,
                    }}
                  >
                    {item.code}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        </div>

        {/* RIGHT: Basic Hackathon Details & Leather Ball Counter */}
        <div ref={detailsRef} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#d99b26',
              }}
            >
              Innovashtra 2027 · National Hackathon
            </span>

            <h1
              className="font-display"
              style={{
                fontSize: 'clamp(2.3rem, 4.2vw, 3.6rem)',
                lineHeight: 1,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#f4f1ea',
              }}
            >
              Your Idea.
              <br />
              Your Innovation.
              <br />
              <span style={{ color: '#d99b26' }}>India&apos;s Future.</span>
            </h1>

            <p
              style={{
                fontSize: '0.98rem',
                color: 'rgba(244, 241, 234, 0.7)',
                maxWidth: 420,
                lineHeight: 1.6,
              }}
            >
              A national, multi-domain hackathon for students, professionals, researchers and
              founders across India.
            </p>

            <div className="hero-facts">
              <div>
                <span>Round 1 · Online</span>
                <strong>20–21 Feb 2027</strong>
              </div>
              <div>
                <span>Grand Finale · Top 100</span>
                <strong>New Delhi · 12 hrs</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <a
              href="#tracks"
              className="pill-btn"
              style={{
                background: '#d99b26',
                color: '#0b0e0c',
                padding: '11px 22px',
              }}
            >
              <span>Explore Themes</span>
              <ArrowUpRight size={16} />
            </a>

            <a
              href="#join-squad"
              className="pill-btn"
              style={{
                background: 'transparent',
                color: '#f4f1ea',
                borderColor: 'rgba(244,241,234,0.32)',
                padding: '11px 22px',
              }}
            >
              <span>Join Our Team</span>
            </a>
          </div>

          <div style={{ paddingTop: 4 }}>
            <LeatherBallCounter containerRef={heroRef} dark />
          </div>
        </div>
      </div>

      <style>{`
        .years-stack-scroll::-webkit-scrollbar {
          width: 0px;
        }
        .years-stack-scroll { scrollbar-width: none; mask-image: linear-gradient(180deg, transparent 0, #000 8%, #000 92%, transparent 100%); }
        .hero-facts { display: flex; gap: 28px; flex-wrap: wrap; padding-top: 4px; }
        .hero-facts > div { display: flex; flex-direction: column; gap: 2px; border-left: 2px solid rgba(217,155,38,0.6); padding-left: 12px; }
        .hero-facts span { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(244,241,234,0.5); }
        .hero-facts strong { font-size: 0.98rem; font-weight: 700; color: #f4f1ea; }
        @media (max-width: 1024px) {
          .hero-three-col {
            grid-template-columns: 1fr !important;
            gap: 36px !important;
          }
        }
      `}</style>
    </section>
  );
}
