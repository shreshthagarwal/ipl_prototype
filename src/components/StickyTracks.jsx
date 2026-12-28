import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROBLEM_TRACKS } from '../data/hackathonData';
import PlayerPointCloud from './PlayerPointCloud';

gsap.registerPlugin(ScrollTrigger);

export default function StickyTracks() {
  const pinRef = useRef(null);
  const progressBarRef = useRef(null);
  const contentRef = useRef(null);
  const stRef = useRef(null);

  const targetProgressRef = useRef(0.5);
  const smoothedProgressRef = useRef(0.5);
  const activeIdxRef = useRef(0);

  const [activeIdx, setActiveIdx] = useState(0);

  const allDirs = useMemo(() => PROBLEM_TRACKS.map((t) => t.pointCloudDir), []);
  const track = PROBLEM_TRACKS[activeIdx];
  const isMediaRight = activeIdx % 2 === 0; // Alternating: 0,2,4 RHS | 1,3 LHS

  // Smooth GSAP ticker interpolation for the 3D point cloud progress
  useEffect(() => {
    const tick = () => {
      smoothedProgressRef.current +=
        (targetProgressRef.current - smoothedProgressRef.current) * 0.14;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  // GSAP ScrollTrigger: pins the viewport, locks on each theme while scrolling through it
  useEffect(() => {
    const ctx = gsap.context(() => {
      stRef.current = ScrollTrigger.create({
        trigger: pinRef.current,
        start: 'top 68px',
        end: '+=420%',
        pin: true,
        scrub: 0.75,
        onUpdate: (self) => {
          const p = self.progress;
          if (progressBarRef.current) {
            gsap.set(progressBarRef.current, { scaleX: Math.max(0.03, p) });
          }

          const total = PROBLEM_TRACKS.length;
          const scaled = p * total * 0.999;
          const idx = Math.min(total - 1, Math.floor(scaled));
          const localProgress = scaled - idx;

          if (idx !== activeIdxRef.current) {
            activeIdxRef.current = idx;
            smoothedProgressRef.current = localProgress;
            setActiveIdx(idx);
          }

          targetProgressRef.current = localProgress;
        },
      });
    }, pinRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!contentRef.current) return;
    gsap.fromTo(
      contentRef.current,
      { opacity: 0.15, x: isMediaRight ? -18 : 18 },
      { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out' }
    );
  }, [activeIdx, isMediaRight]);

  const jumpToTrack = (idx) => {
    const st = stRef.current;
    if (!st) return;
    const targetScroll = st.start + ((idx + 0.5) / PROBLEM_TRACKS.length) * (st.end - st.start);
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };

  return (
    <section
      id="tracks"
      ref={pinRef}
      style={{
        height: 'calc(100vh - 68px)',
        background: '#f4f1ea',
        color: '#141513',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Alternating RHS / LHS 3D Player Point Cloud */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 58,
          [isMediaRight ? 'right' : 'left']: 0,
          width: '62%',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      >
        <PlayerPointCloud
          dir={track.pointCloudDir}
          allDirs={allDirs}
          progressRef={smoothedProgressRef}
        />
      </div>

      {/* Minimal Stage: Theme Name + 1-2 Liner */}
      <div
        className="container"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: isMediaRight ? 'flex-start' : 'flex-end',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div
          ref={contentRef}
          style={{
            maxWidth: 460,
            display: 'flex',
            flexDirection: 'column',
            alignItems: isMediaRight ? 'flex-start' : 'flex-end',
            textAlign: isMediaRight ? 'left' : 'right',
            gap: 16,
          }}
        >
          <span
            style={{
              fontSize: '0.76rem',
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: track.color,
            }}
          >
            Theme 0{activeIdx + 1} / 05 · {track.category}
          </span>

          <h2
            className="font-display"
            style={{
              fontSize: 'clamp(2.4rem, 4.8vw, 4rem)',
              lineHeight: 0.94,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: '#141513',
            }}
          >
            {track.shortTitle}
          </h2>

          <p
            style={{
              fontSize: '1.08rem',
              color: '#2c2d29',
              lineHeight: 1.55,
              fontWeight: 500,
            }}
          >
            {track.shortDesc}
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 6,
              justifyContent: isMediaRight ? 'flex-start' : 'flex-end',
              maxWidth: 440,
            }}
          >
            {track.domains.map((d) => (
              <span
                key={d}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 999,
                  border: '1px solid rgba(20,21,19,0.16)',
                  color: '#3a3b36',
                  background: 'rgba(244,241,234,0.7)',
                }}
              >
                {d}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Docked 5-Tab Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          borderTop: '1px solid rgba(20,21,19,0.12)',
          background: 'rgba(244, 241, 234, 0.94)',
          paddingBottom: 14,
        }}
      >
        <div style={{ height: 3, width: '100%', background: 'rgba(20,21,19,0.08)' }}>
          <div
            ref={progressBarRef}
            style={{
              height: '100%',
              width: '100%',
              transformOrigin: 'left center',
              transform: 'scaleX(0.03)',
              background: track.color,
              transition: 'background-color 0.25s ease',
            }}
          />
        </div>

        <div
          className="container"
          style={{
            paddingTop: 12,
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: 10,
          }}
        >
          {PROBLEM_TRACKS.map((t, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={t.id}
                onClick={() => jumpToTrack(idx)}
                style={{
                  cursor: 'pointer',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: isActive ? `2.5px solid ${t.color}` : '2.5px solid transparent',
                  padding: '6px 4px 8px',
                  textAlign: 'left',
                  color: isActive ? '#141513' : '#6c6d66',
                  transition: 'color 0.2s ease, border-color 0.2s ease',
                }}
              >
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: isActive ? t.color : '#8a8b82' }}>
                  0{idx + 1}
                </div>
                <div
                  className="font-display"
                  style={{
                    fontSize: '0.96rem',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {t.shortTitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
