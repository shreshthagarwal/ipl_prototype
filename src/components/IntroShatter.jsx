import { useEffect, useRef, useState } from 'react';

/**
 * Fullscreen Canvas Intro:
 * Bowler bowls -> Batter hits a SIX into the top-right Stadium Floodlight
 * -> Floodlight shatters with sparks & bulb shards -> Screen blacks out cleanly
 * to hand off to the bottom-left & bottom-right floodlight power-on sequence.
 */
export default function IntroShatter({ onComplete }) {
  const canvasRef = useRef(null);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let particles = [];
    let shattered = false;
    let finished = false;
    const startTime = performance.now();

    const getTarget = () => ({
      fx: width * 0.86,
      fy: height * 0.16,
    });

    function spawnExplosion(x, y) {
      const list = [];
      for (let i = 0; i < 42; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 10;
        list.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          size: 2 + Math.random() * 5,
          rot: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.25,
          isSpark: i % 2 === 0,
          alpha: 1,
        });
      }
      return list;
    }

    // Precompute 220 3D unit-sphere points for the point-cloud cricket ball
    const ballCloud = [];
    for (let i = 0; i < 220; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 220);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const sx = Math.sin(phi) * Math.cos(theta);
      const sy = Math.sin(phi) * Math.sin(theta);
      const sz = Math.cos(phi);
      const isSeam = Math.abs(sx) < 0.16;
      ballCloud.push({ sx, sy, sz, isSeam });
    }

    function drawCricketBall(c, x, y, radius, angle = 0) {
      c.save();
      c.translate(x, y);

      // Subtle warm aura around point-cloud ball
      const aura = c.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.4);
      aura.addColorStop(0, 'rgba(184, 41, 47, 0.38)');
      aura.addColorStop(1, 'rgba(184, 41, 47, 0)');
      c.fillStyle = aura;
      c.beginPath();
      c.arc(0, 0, radius * 1.4, 0, Math.PI * 2);
      c.fill();

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const dotSize = Math.max(1.2, radius * 0.12);

      for (let i = 0; i < ballCloud.length; i++) {
        const pt = ballCloud[i];
        const rx = pt.sx * cosA - pt.sz * sinA;
        const rz = pt.sx * sinA + pt.sz * cosA;
        const ry = pt.sy;
        if (rz < -0.25) continue; // Soft back-face cull for 3D depth

        const px = rx * radius;
        const py = ry * radius;
        const depthAlpha = 0.45 + 0.55 * ((rz + 1) * 0.5);

        c.globalAlpha = depthAlpha;
        c.fillStyle = pt.isSeam ? '#f4f1ea' : rz > 0.35 ? '#ef4444' : '#b8292f';
        c.beginPath();
        c.arc(px, py, pt.isSeam ? dotSize * 1.15 : dotSize, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    function drawTopRightFloodlight(c, fx, fy, isBroken, flickerAlpha) {
      c.save();
      c.strokeStyle = isBroken ? 'rgba(244,241,234,0.18)' : 'rgba(244,241,234,0.4)';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(fx + 22, 0);
      c.lineTo(fx, fy);
      c.stroke();

      if (!isBroken) {
        const beam = c.createLinearGradient(fx, fy, width * 0.35, height * 0.85);
        beam.addColorStop(0, `rgba(255, 244, 210, ${0.32 * flickerAlpha})`);
        beam.addColorStop(1, 'rgba(11, 14, 12, 0)');
        c.fillStyle = beam;
        c.beginPath();
        c.moveTo(fx - 36, fy + 10);
        c.lineTo(fx + 36, fy + 10);
        c.lineTo(width * 0.65, height);
        c.lineTo(width * 0.12, height);
        c.closePath();
        c.fill();
      }

      c.translate(fx, fy);
      c.rotate(isBroken ? 0.35 : -0.22);
      c.fillStyle = '#0d110f';
      c.strokeStyle = isBroken ? 'rgba(244,241,234,0.2)' : 'rgba(244,241,234,0.5)';
      c.lineWidth = 2;
      c.fillRect(-42, -26, 84, 52);
      c.strokeRect(-42, -26, 84, 52);

      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 4; col++) {
          const bx = -28 + col * 18.5;
          const by = -15 + r * 15;
          c.beginPath();
          c.arc(bx, by, 5, 0, Math.PI * 2);
          if (isBroken && (r + col) % 2 === 0) {
            c.fillStyle = '#1f2421';
          } else if (isBroken) {
            c.fillStyle = `rgba(255, 220, 140, ${flickerAlpha * 0.35})`;
          } else {
            c.fillStyle = '#fff9db';
          }
          c.fill();
        }
      }
      c.restore();
    }

    function drawStadiumScene(c, elapsed, blackoutProgress) {
      const dim = 1 - blackoutProgress;

      const bg = c.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, 'rgba(10, 15, 13, 1)');
      bg.addColorStop(1, `rgba(17, 48, 34, ${dim})`);
      c.fillStyle = bg;
      c.fillRect(0, 0, width, height);

      if (dim > 0.04) {
        c.save();
        c.globalAlpha = dim;

        const horizonY = height * 0.54;
        c.fillStyle = '#143827';
        c.beginPath();
        c.ellipse(width * 0.5, height * 0.9, width * 0.75, height * 0.38, 0, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#c8aa79';
        c.beginPath();
        c.moveTo(width * 0.46, horizonY + 12);
        c.lineTo(width * 0.54, horizonY + 12);
        c.lineTo(width * 0.63, height * 0.96);
        c.lineTo(width * 0.37, height * 0.96);
        c.closePath();
        c.fill();

        c.strokeStyle = '#f4f1ea';
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(width * 0.35, height * 0.82);
        c.lineTo(width * 0.65, height * 0.82);
        c.stroke();

        c.strokeStyle = '#d99b26';
        c.lineWidth = 3;
        for (let i = -1; i <= 1; i++) {
          const sx = width * 0.5 + i * 7;
          c.beginPath();
          c.moveTo(sx, height * 0.83);
          c.lineTo(sx, height * 0.77);
          c.stroke();
        }

        const bowlerProgress = Math.min(1, elapsed / 850);
        const bx = width * 0.5;
        const by = horizonY + 18 + bowlerProgress * 32;
        const armAngle =
          bowlerProgress < 0.7
            ? -Math.PI * 0.7
            : -Math.PI * 0.7 + ((bowlerProgress - 0.7) / 0.3) * Math.PI * 1.4;

        c.save();
        c.translate(bx, by);
        c.fillStyle = '#f4f1ea';
        c.beginPath();
        c.arc(0, -24, 6, 0, Math.PI * 2);
        c.fill();
        c.fillRect(-4, -18, 8, 18);
        c.strokeStyle = '#d99b26';
        c.lineWidth = 3.5;
        c.beginPath();
        c.moveTo(0, -15);
        c.lineTo(Math.cos(armAngle) * 18, -15 + Math.sin(armAngle) * 18);
        c.stroke();
        c.restore();

        const batSwingT = Math.max(0, Math.min(1, (elapsed - 1020) / 300));
        const batAngle =
          batSwingT === 0
            ? -Math.PI * 0.65
            : -Math.PI * 0.65 + Math.sin(batSwingT * Math.PI * 0.75) * Math.PI * 1.15;

        c.save();
        c.translate(width * 0.44, height * 0.79);
        c.fillStyle = '#d99b26';
        c.beginPath();
        c.arc(0, -48, 11, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#f4f1ea';
        c.fillRect(-10, -37, 20, 32);
        c.fillStyle = '#d4d0c5';
        c.fillRect(-11, -5, 9, 28);
        c.fillRect(2, -5, 9, 28);

        c.save();
        c.translate(8, -28);
        c.rotate(batAngle);
        c.fillStyle = '#e6c280';
        c.fillRect(-4, 0, 9, 44);
        c.fillStyle = '#b8292f';
        c.fillRect(-2, -14, 5, 14);
        c.restore();
        c.restore();

        c.restore();
      }

      const { fx, fy } = getTarget();
      const flicker = shattered ? Math.max(0, 1 - blackoutProgress * 1.8) : 1;
      drawTopRightFloodlight(c, fx, fy, shattered, flicker);

      const impactBatTime = 1200;
      const impactLightTime = 2050;

      if (elapsed >= 640 && elapsed < impactBatTime) {
        const t = (elapsed - 640) / (impactBatTime - 640);
        const startX = width * 0.5;
        const startY = height * 0.54 + 36;
        const endX = width * 0.47;
        const endY = height * 0.78;
        const curX = startX + (endX - startX) * t;
        const bounce =
          t < 0.65
            ? Math.sin((t / 0.65) * Math.PI) * 18
            : Math.sin(((t - 0.65) / 0.35) * Math.PI) * 10;
        const curY = startY + (endY - startY) * t - bounce;
        drawCricketBall(c, curX, curY, 5 + t * 7, t * 14);
      } else if (elapsed >= impactBatTime && elapsed <= impactLightTime) {
        const t = (elapsed - impactBatTime) / (impactLightTime - impactBatTime);
        const easeT = 1 - Math.pow(1 - t, 1.4);
        const startX = width * 0.47;
        const startY = height * 0.76;
        const curX = startX + (fx - startX) * easeT;
        const arcLift = Math.sin(t * Math.PI) * (height * 0.16);
        const curY = startY + (fy - startY) * easeT - arcLift;

        const trailGrad = c.createLinearGradient(startX, startY, curX, curY);
        trailGrad.addColorStop(0, 'rgba(217, 155, 38, 0)');
        trailGrad.addColorStop(0.6, 'rgba(217, 155, 38, 0.55)');
        trailGrad.addColorStop(1, 'rgba(184, 41, 47, 0.95)');
        c.strokeStyle = trailGrad;
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(startX, startY);
        c.lineTo(curX, curY);
        c.stroke();

        drawCricketBall(c, curX, curY, 12 + t * 12, t * 26);

        if (elapsed - impactBatTime < 520) {
          const flashAlpha = 1 - (elapsed - impactBatTime) / 520;
          c.save();
          c.globalAlpha = flashAlpha;
          c.fillStyle = '#f4f1ea';
          c.font = '800 44px "Syne", sans-serif';
          c.fillText('MAXIMUM SIX!', width * 0.48, height * 0.65);
          c.restore();
        }
      }

      if (shattered) {
        for (const p of particles) {
          p.vy += 0.35;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vRot;
          p.alpha = Math.max(0, p.alpha - 0.022);

          c.save();
          c.globalAlpha = p.alpha;
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          c.fillStyle = p.isSpark ? '#ffe699' : 'rgba(244, 241, 234, 0.75)';
          c.fillRect(-p.size / 2, -p.size / 2, p.size, p.isSpark ? 2 : p.size);
          c.restore();
        }
      }

      if (blackoutProgress > 0.3) {
        c.fillStyle = `rgba(11, 14, 12, ${Math.min(1, (blackoutProgress - 0.3) / 0.7)})`;
        c.fillRect(0, 0, width, height);
      }
    }

    function frame(now) {
      const elapsed = now - startTime;
      const impactLightTime = 2050;

      if (elapsed >= impactLightTime && !shattered) {
        shattered = true;
        const { fx, fy } = getTarget();
        particles = spawnExplosion(fx, fy);
      }

      const blackoutProgress = shattered
        ? Math.min(1, (elapsed - impactLightTime) / 720)
        : 0;

      drawStadiumScene(ctx, elapsed, blackoutProgress);

      if (elapsed > 2820 && !finished) {
        finished = true;
        onComplete();
        return;
      }

      animId = requestAnimationFrame(frame);
    }

    animId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [onComplete]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        opacity: fadingOut ? 0 : 1,
        transition: 'opacity 0.18s ease',
        background: '#0b0e0c',
      }}
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
      <button
        onClick={onComplete}
        className="pill-btn"
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 10000,
          background: '#f4f1ea',
          color: '#0b0e0c',
          padding: '9px 18px',
          fontSize: '0.82rem',
        }}
      >
        Skip Intro →
      </button>
    </div>
  );
}
