import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { LUMA_CALLS, SOCIAL_LINKS } from '../data/hackathonData';

gsap.registerPlugin(ScrollTrigger);

// Group the 11 Luma calls into three clear lanes
const GROUPS = [
  {
    key: 'lead',
    label: 'Lead',
    blurb: 'Run InnovAshtra on the ground in your campus, city or state.',
    match: ['CAMPUS', 'REGIONAL', 'CHAPTERS', 'OPERATIONS'],
  },
  {
    key: 'guide',
    label: 'Guide',
    blurb: 'Shape the challenges and mentor or judge the teams building them.',
    match: ['GUIDANCE', 'EVALUATION', 'CHALLENGES'],
  },
  {
    key: 'partner',
    label: 'Partner',
    blurb: 'Back a national innovation movement as an organisation.',
    match: ['ECOSYSTEM', 'INDUSTRY', 'SPONSORS', 'MEDIA'],
  },
];

export default function JoinTeamSection() {
  const sectionRef = useRef(null);
  const rowRefs = useRef([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      rowRefs.current.forEach((row) => {
        if (!row) return;
        gsap.fromTo(
          row,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: { trigger: row, start: 'top 90%', once: true },
          }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  let rowIndex = 0;

  return (
    <section
      id="join-squad"
      ref={sectionRef}
      style={{ background: '#0b0e0c', color: '#f4f1ea', padding: '120px 0 96px', position: 'relative' }}
    >
      <div className="container">
        <div className="join-head">
          <div>
            <div className="eyebrow" style={{ color: '#d99b26' }}>Join Our Team</div>
            <h2 className="font-display section-title">
              Build the movement <span style={{ color: '#d99b26' }}>with us.</span>
            </h2>
          </div>
          <p className="section-lede">
            Innovashtra is organised by a national community of students, professionals and
            partners. Pick the role that fits you — every call opens on Luma.
          </p>
        </div>

        <div className="join-groups">
          {GROUPS.map((group) => {
            const calls = LUMA_CALLS.filter((c) => group.match.includes(c.tag));
            return (
              <div key={group.key} className="join-group">
                <div className="join-group-label">
                  <span className="font-display">{group.label}</span>
                  <p>{group.blurb}</p>
                </div>
                <ul className="join-list">
                  {calls.map((call) => {
                    const i = rowIndex++;
                    return (
                      <li key={call.url} ref={(el) => (rowRefs.current[i] = el)}>
                        <a href={call.url} target="_blank" rel="noopener noreferrer" className="join-row">
                          <span className="join-row-title">
                            {call.title.replace(/^Call for /, '')}
                          </span>
                          <span className="join-row-tag">{call.tag}</span>
                          <ArrowUpRight size={18} className="join-row-arrow" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="join-socials">
          <span>Stay in the loop</span>
          <div>
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target={s.url.startsWith('mailto:') ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="pill-btn"
                style={{
                  background: 'transparent',
                  color: '#f4f1ea',
                  borderColor: 'rgba(244,241,234,0.22)',
                  padding: '9px 18px',
                  fontSize: '0.84rem',
                }}
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .join-head {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 28px;
          align-items: end;
          padding-bottom: 36px;
          margin-bottom: 8px;
          border-bottom: 1px solid rgba(244,241,234,0.12);
        }
        .join-groups { display: flex; flex-direction: column; }
        .join-group {
          display: grid;
          grid-template-columns: minmax(200px, 0.8fr) 2fr;
          gap: 32px;
          padding: 36px 0;
          border-bottom: 1px solid rgba(244,241,234,0.08);
        }
        .join-group-label span { font-size: 1.7rem; font-weight: 800; letter-spacing: -0.02em; }
        .join-group-label p { margin-top: 8px; color: rgba(244,241,234,0.55); font-size: 0.92rem; max-width: 260px; }
        .join-list { list-style: none; }
        .join-row {
          display: grid;
          grid-template-columns: 1fr auto 24px;
          align-items: center;
          gap: 18px;
          padding: 16px 4px;
          color: #f4f1ea;
          text-decoration: none;
          border-bottom: 1px solid rgba(244,241,234,0.06);
          transition: padding 0.3s cubic-bezier(0.22,1,0.36,1), color 0.2s ease;
        }
        .join-list li:last-child .join-row { border-bottom: none; }
        .join-row-title { font-size: 1.12rem; font-weight: 600; }
        .join-row-tag { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.14em; color: rgba(244,241,234,0.4); }
        .join-row-arrow { color: rgba(244,241,234,0.35); transition: transform 0.3s cubic-bezier(0.22,1,0.36,1), color 0.2s ease; }
        .join-row:hover { padding-left: 14px; color: #d99b26; }
        .join-row:hover .join-row-arrow { color: #d99b26; transform: translate(3px, -3px); }
        .join-socials {
          display: flex; justify-content: space-between; align-items: center;
          flex-wrap: wrap; gap: 18px; padding-top: 44px;
        }
        .join-socials > span { font-size: 0.78rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(244,241,234,0.5); }
        .join-socials > div { display: flex; gap: 10px; flex-wrap: wrap; }
        .join-socials .pill-btn:hover { border-color: #d99b26 !important; color: #d99b26 !important; }
        @media (max-width: 820px) {
          .join-group { grid-template-columns: 1fr; gap: 14px; }
          .join-row-tag { display: none; }
        }
      `}</style>
    </section>
  );
}
