import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INNINGS_SCHEDULE } from '../data/hackathonData';

gsap.registerPlugin(ScrollTrigger);

export default function HackathonDetails() {
  const sectionRef = useRef(null);
  const pathRef = useRef(null);
  const ballDotRef = useRef(null);
  const rowRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const path = pathRef.current;
      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

        gsap.to(path, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 65%',
            end: 'bottom 75%',
            scrub: 1,
          },
        });
      }

      if (ballDotRef.current) {
        // Travel the full height of the timeline rail, not a fixed percentage of the ball
        gsap.fromTo(
          ballDotRef.current,
          { y: 0, rotation: 0 },
          {
            y: () => Math.max(0, (ballDotRef.current?.parentElement?.offsetHeight || 0) - 44),
            rotation: 540,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 60%',
              end: 'bottom 75%',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      rowRefs.current.forEach((row) => {
        if (!row) return;
        gsap.fromTo(
          row,
          { opacity: 0.25, y: 20 },
          {
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 84%',
              end: 'top 52%',
              scrub: 0.8,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="details"
      ref={sectionRef}
      style={{
        background: '#113022',
        color: '#f4f1ea',
        padding: '124px 0 110px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        {/* Clean, Unified Heading */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 28,
            alignItems: 'end',
            marginBottom: 64,
            borderBottom: '1px solid rgba(244,241,234,0.16)',
            paddingBottom: 28,
          }}
        >
          <div>
            <div
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#d99b26',
                marginBottom: 10,
              }}
            >
              Hackathon Format &amp; Timeline
            </div>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(2.4rem, 4.8vw, 3.9rem)',
                lineHeight: 0.96,
                fontWeight: 800,
                letterSpacing: '-0.03em',
              }}
            >
              TWO ROUNDS. NATIONAL STAGE.
            </h2>
          </div>

          <p style={{ color: 'rgba(244,241,234,0.78)', fontSize: '1rem', lineHeight: 1.65 }}>
            InnovAshtra 2027 brings together students, professionals, researchers, and founders
            across India—starting online on 20 February 2027 and culminating in New Delhi.
          </p>
        </div>

        {/* Continuous Trajectory + Open Rows */}
        <div style={{ position: 'relative', paddingLeft: 44 }}>
          <svg
            width="28"
            height="100%"
            viewBox="0 0 28 600"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              left: 6,
              top: 12,
              height: 'calc(100% - 24px)',
              pointerEvents: 'none',
            }}
          >
            <line x1="14" y1="0" x2="14" y2="600" stroke="rgba(244,241,234,0.14)" strokeWidth="2" />
            <path ref={pathRef} d="M 14 0 Q 24 150 14 300 T 14 600" fill="none" stroke="#d99b26" strokeWidth="3" />
          </svg>

          {/* Point-Cloud Leather Ball Scroller */}
          <div
            ref={ballDotRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 3,
              top: 4,
              width: 34,
              height: 34,
              zIndex: 3,
              pointerEvents: 'none',
            }}
          >
            <svg viewBox="0 0 34 34" width="34" height="34">
              <circle cx="17" cy="17" r="14" fill="rgba(184, 41, 47, 0.2)" />
              {/* Crimson leather point-cloud cluster */}
              {[
                [17, 6, 1.8, '#ef4444'], [11, 8, 1.5, '#b8292f'], [23, 8, 1.5, '#ef4444'],
                [7, 13, 1.6, '#b8292f'], [13, 12, 1.9, '#f4f1ea'], [21, 12, 1.8, '#ef4444'], [27, 13, 1.5, '#b8292f'],
                [6, 18, 1.5, '#b8292f'], [12, 17, 1.9, '#f4f1ea'], [17, 17, 2.0, '#d99b26'], [22, 17, 1.8, '#ef4444'], [28, 18, 1.6, '#b8292f'],
                [8, 23, 1.5, '#b8292f'], [14, 22, 1.8, '#f4f1ea'], [20, 22, 1.7, '#ef4444'], [26, 23, 1.5, '#b8292f'],
                [12, 27, 1.5, '#ef4444'], [17, 28, 1.7, '#b8292f'], [22, 27, 1.4, '#d99b26'],
              ].map(([cx, cy, r, fill], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} fill={fill} />
              ))}
            </svg>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {INNINGS_SCHEDULE.map((item, idx) => (
              <div
                key={item.over}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(130px, 180px) 1fr minmax(130px, 170px)',
                  gap: 24,
                  alignItems: 'baseline',
                  padding: '30px 0',
                  borderBottom:
                    idx < INNINGS_SCHEDULE.length - 1 ? '1px solid rgba(244,241,234,0.14)' : 'none',
                }}
                className="innings-row"
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.12em', color: '#d99b26' }}>
                  {item.over}
                </div>

                <div>
                  <h3
                    className="font-display"
                    style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.9rem)', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 6 }}
                  >
                    {item.phase}
                  </h3>
                  <p style={{ color: 'rgba(244,241,234,0.75)', fontSize: '0.96rem', maxWidth: 560 }}>
                    {item.desc}
                  </p>
                </div>

                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'rgba(244,241,234,0.8)', textAlign: 'right' }}>
                  {item.time}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .innings-row {
            grid-template-columns: 1fr !important;
            gap: 10px !important;
          }
          .innings-row > div:last-child {
            text-align: left !important;
          }
        }
      `}</style>
    </section>
  );
}
