import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function RealisticLampRig({ rigRef }) {
  // 3 rows x 5 columns of high-intensity stadium LED pods
  const bulbs = Array.from({ length: 15 });
  return (
    <div
      ref={rigRef}
      style={{
        position: 'relative',
        zIndex: 2,
        background: 'linear-gradient(180deg, #1b201d 0%, #090c0a 100%)',
        border: '1.5px solid rgba(244, 241, 234, 0.35)',
        borderTop: '3px solid #2e3531',
        borderRadius: 5,
        padding: '7px 8px',
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: 5,
        boxShadow:
          '0 0 55px rgba(255, 240, 195, 0.55), 0 0 18px rgba(255, 250, 230, 0.7), inset 0 2px 6px rgba(0,0,0,0.9)',
      }}
    >
      {/* Atmospheric Corona Bloom around Lamp Head */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: -26,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 247, 222, 0.38) 0%, rgba(255, 230, 170, 0.12) 45%, rgba(0,0,0,0) 72%)',
          pointerEvents: 'none',
          zIndex: -1,
        }}
      />

      {bulbs.map((_, i) => (
        <div
          key={i}
          style={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #ffffff 35%, #fff0bd 75%, #d99b26 100%)',
            boxShadow: '0 0 10px 2px rgba(255, 247, 214, 0.95)',
          }}
        />
      ))}
    </div>
  );
}

export default function UnifiedFloodlights({ introActive, powerOnTrigger }) {
  const rootRef = useRef(null);
  const veilRef = useRef(null);

  const leftTowerRef = useRef(null);
  const rightTowerRef = useRef(null);
  const leftBeamRef = useRef(null);
  const rightBeamRef = useRef(null);
  const leftRigRef = useRef(null);
  const rightRigRef = useRef(null);

  useEffect(() => {
    if (introActive && veilRef.current) {
      gsap.set(veilRef.current, { opacity: 1 });
      gsap.set([leftTowerRef.current, rightTowerRef.current], { autoAlpha: 0 });
    }
  }, [introActive]);

  // 1. Power-on sequence: bottom-left turns on -> bottom-right turns on -> light fills landing
  useEffect(() => {
    if (!powerOnTrigger) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      gsap.set([leftTowerRef.current, rightTowerRef.current], { autoAlpha: 0 });
      gsap.set([leftBeamRef.current, rightBeamRef.current], { opacity: 0, scaleY: 0.75 });
      gsap.set(veilRef.current, { opacity: 1 });

      tl.to(leftTowerRef.current, { autoAlpha: 1, duration: 0.16 }, 0.08)
        .to(leftBeamRef.current, { opacity: 0.85, scaleY: 1, duration: 0.55, ease: 'power2.out' }, 0.1)
        .to(rightTowerRef.current, { autoAlpha: 1, duration: 0.16 }, 0.52)
        .to(rightBeamRef.current, { opacity: 0.85, scaleY: 1, duration: 0.55, ease: 'power2.out' }, 0.54)
        .to([leftBeamRef.current, rightBeamRef.current], { opacity: 1, duration: 0.75, ease: 'power1.out' }, 0.75)
        .to(veilRef.current, { opacity: 0, duration: 1.15, ease: 'power2.out' }, 0.65);
    }, rootRef);

    return () => ctx.revert();
  }, [powerOnTrigger]);

  // 2. Fixed Scroll Choreography: reach top corners & rotate downwards before leaving landing
  useEffect(() => {
    const ctx = gsap.context(() => {
      const travelY = () => -(window.innerHeight - 165);

      gsap.to(leftTowerRef.current, {
        y: travelY,
        ease: 'none',
        scrollTrigger: {
          trigger: '#top',
          start: 'top top',
          end: '45% top',
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });

      gsap.to(rightTowerRef.current, {
        y: travelY,
        ease: 'none',
        scrollTrigger: {
          trigger: '#top',
          start: 'top top',
          end: '45% top',
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });

      gsap.fromTo(
        leftBeamRef.current,
        { rotation: 26 },
        {
          rotation: 146,
          ease: 'none',
          scrollTrigger: {
            trigger: '#top',
            start: 'top top',
            end: '45% top',
            scrub: 0.9,
          },
        }
      );

      gsap.fromTo(
        rightBeamRef.current,
        { rotation: -26 },
        {
          rotation: -146,
          ease: 'none',
          scrollTrigger: {
            trigger: '#top',
            start: 'top top',
            end: '45% top',
            scrub: 0.9,
          },
        }
      );

      gsap.fromTo(
        leftRigRef.current,
        { rotation: -22 },
        {
          rotation: 18,
          ease: 'none',
          scrollTrigger: {
            trigger: '#top',
            start: 'top top',
            end: '45% top',
            scrub: 0.9,
          },
        }
      );

      gsap.fromTo(
        rightRigRef.current,
        { rotation: 22 },
        {
          rotation: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: '#top',
            start: 'top top',
            end: '45% top',
            scrub: 0.9,
          },
        }
      );

      gsap.to([leftTowerRef.current, rightTowerRef.current], {
        opacity: 0,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#tracks',
          start: 'top 88%',
          end: 'top 50%',
          scrub: 0.8,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <div
        ref={rootRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
          overflow: 'hidden',
        }}
      >
        {/* Bottom-Left Realistic Stadium Floodlight */}
        <div
          ref={leftTowerRef}
          style={{
            position: 'fixed',
            bottom: 18,
            left: '2.5%',
            width: 130,
            height: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Steel Truss Mast */}
          <div
            style={{
              position: 'absolute',
              bottom: -20,
              left: 60,
              width: 6,
              height: 62,
              background: 'linear-gradient(90deg, #3a3f3c, #181c1a)',
              borderLeft: '1px solid rgba(244,241,234,0.2)',
            }}
          />
          {/* Dual-Layer Volumetric Beam (Soft Haze + Core Shaft) */}
          <div
            ref={leftBeamRef}
            style={{
              position: 'absolute',
              bottom: 42,
              left: 46,
              width: 680,
              height: 820,
              transformOrigin: 'bottom left',
            }}
          >
            {/* Outer Atmospheric Scatter */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'radial-gradient(ellipse at 10% 100%, rgba(255, 242, 200, 0.22) 0%, rgba(255, 228, 165, 0.08) 42%, rgba(11, 14, 12, 0) 76%)',
                clipPath: 'polygon(0% 100%, 16% 100%, 100% 0%, 4% 0%)',
                filter: 'blur(16px)',
              }}
            />
            {/* Inner Focused Light Shaft */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(0deg, rgba(255, 250, 232, 0.24) 0%, rgba(255, 240, 195, 0.06) 45%, rgba(11, 14, 12, 0) 80%)',
                clipPath: 'polygon(2% 100%, 12% 100%, 72% 0%, 18% 0%)',
                filter: 'blur(6px)',
              }}
            />
          </div>
          <RealisticLampRig rigRef={leftRigRef} />
        </div>

        {/* Bottom-Right Realistic Stadium Floodlight */}
        <div
          ref={rightTowerRef}
          style={{
            position: 'fixed',
            bottom: 18,
            right: '2.5%',
            width: 130,
            height: 90,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Steel Truss Mast */}
          <div
            style={{
              position: 'absolute',
              bottom: -20,
              right: 60,
              width: 6,
              height: 62,
              background: 'linear-gradient(90deg, #181c1a, #3a3f3c)',
              borderRight: '1px solid rgba(244,241,234,0.2)',
            }}
          />
          <div
            ref={rightBeamRef}
            style={{
              position: 'absolute',
              bottom: 42,
              right: 46,
              width: 680,
              height: 820,
              transformOrigin: 'bottom right',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'radial-gradient(ellipse at 90% 100%, rgba(255, 242, 200, 0.22) 0%, rgba(255, 228, 165, 0.08) 42%, rgba(11, 14, 12, 0) 76%)',
                clipPath: 'polygon(84% 100%, 100% 100%, 96% 0%, 0% 0%)',
                filter: 'blur(16px)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(0deg, rgba(255, 250, 232, 0.24) 0%, rgba(255, 240, 195, 0.06) 45%, rgba(11, 14, 12, 0) 80%)',
                clipPath: 'polygon(88% 100%, 98% 100%, 82% 0%, 28% 0%)',
                filter: 'blur(6px)',
              }}
            />
          </div>
          <RealisticLampRig rigRef={rightRigRef} />
        </div>
      </div>

      <div
        ref={veilRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          background: '#0b0e0c',
          opacity: introActive ? 1 : 0,
          pointerEvents: 'none',
          zIndex: 15,
        }}
      />
    </>
  );
}
