import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function LeatherBall({ value, label, pulseTick, ballRef, dark }) {
  const padded = String(value).padStart(2, '0');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div
        ref={ballRef}
        style={{
          position: 'relative',
          width: 78,
          height: 78,
          borderRadius: '50%',
          background:
            'radial-gradient(circle at 32% 28%, #ef4444 0%, #b8292f 46%, #6b1115 86%, #3a0709 100%)',
          boxShadow:
            'inset -6px -8px 14px rgba(0,0,0,0.45), inset 3px 3px 8px rgba(255,190,190,0.3), 0 12px 20px rgba(20,21,19,0.18)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: pulseTick ? 'scale(1.06)' : 'scale(1)',
          transition: 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <svg
          viewBox="0 0 100 100"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          <path
            d="M 22 14 Q 46 50 22 86"
            fill="none"
            stroke="#f4f1ea"
            strokeWidth="2.4"
            strokeDasharray="4 3"
            opacity="0.9"
          />
          <path
            d="M 78 14 Q 54 50 78 86"
            fill="none"
            stroke="#f4f1ea"
            strokeWidth="2.4"
            strokeDasharray="4 3"
            opacity="0.9"
          />
        </svg>

        <span
          className="font-display"
          style={{
            position: 'relative',
            zIndex: 2,
            fontSize: '1.65rem',
            fontWeight: 800,
            color: '#f4f1ea',
            letterSpacing: '-0.03em',
            textShadow: '0 2px 5px rgba(0,0,0,0.5)',
          }}
        >
          {padded}
        </span>
      </div>

      <span
        style={{
          fontSize: '0.68rem',
          fontWeight: 600,
          letterSpacing: '0.12em',
          color: dark ? 'rgba(244, 241, 234, 0.65)' : '#575852',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </span>
    </div>
  );
}

export default function LeatherBallCounter({ containerRef, dark = false }) {
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const target = new Date('2027-02-20T10:00:00+05:30').getTime();
    return Math.max(0, Math.floor((target - Date.now()) / 1000));
  });
  const [tickFlash, setTickFlash] = useState(false);
  const rowRef = useRef(null);
  const ballRefs = useRef([]);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setTickFlash(true);
      setTimeout(() => setTickFlash(false), 160);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!containerRef?.current) return;
      ballRefs.current.forEach((el, idx) => {
        if (!el) return;
        gsap.to(el, {
          rotation: 150 + idx * 30,
          x: (idx - 1.5) * 14,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.1,
          },
        });
      });
    }, rowRef);
    return () => ctx.revert();
  }, [containerRef]);

  const days = Math.floor(secondsLeft / 86400);
  const hours = Math.floor((secondsLeft % 86400) / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;

  const units = [
    { v: days, l: 'Days' },
    { v: hours, l: 'Hrs' },
    { v: mins, l: 'Min' },
    { v: secs, l: 'Sec', pulse: tickFlash },
  ];

  return (
    <div ref={rowRef} style={{ position: 'relative', display: 'inline-block' }}>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 39,
          left: 0,
          right: 0,
          height: 1.5,
          background: dark ? 'rgba(244, 241, 234, 0.16)' : 'rgba(20, 21, 19, 0.14)',
        }}
      />

      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          flexWrap: 'wrap',
        }}
      >
        {units.map((u, idx) => (
          <LeatherBall
            key={u.l}
            value={u.v}
            label={u.l}
            pulseTick={Boolean(u.pulse)}
            dark={dark}
            ballRef={(el) => {
              ballRefs.current[idx] = el;
            }}
          />
        ))}
      </div>
    </div>
  );
}
