import { useEffect, useRef } from 'react';
import type { IntroPhase } from '../three/PortfolioScene';

const PHASE_LABEL: Record<string, string> = {
  loading: 'Initialising environment',
  wireframe: 'Forming structure',
  particles: 'Arranging particles',
  reveal: 'Revealing geometry',
  hero: 'Preparing experience',
  done: 'Ready',
};

const TITLE = 'YOGESH KUMAR';

export default function Intro({
  phase,
  progress,
  onSkip,
  onFinish,
}: {
  phase: IntroPhase;
  progress: number;
  onSkip: () => void;
  onFinish: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const finished = useRef(false);

  // reveal title + UI once mounted
  useEffect(() => {
    const spans = titleRef.current?.querySelectorAll('span');
    spans?.forEach((s, i) => {
      (s as HTMLElement).style.transition =
        'transform 1.1s cubic-bezier(0.22,1,0.36,1), opacity 1.1s ease';
      (s as HTMLElement).style.transitionDelay = `${0.15 + i * 0.045}s`;
      requestAnimationFrame(() => {
        (s as HTMLElement).style.transform = 'translateY(0)';
        (s as HTMLElement).style.opacity = '1';
      });
    });
    if (markRef.current) {
      markRef.current.style.transition = 'opacity 1s ease 0.1s';
      requestAnimationFrame(() => (markRef.current!.style.opacity = '1'));
    }
    if (skipRef.current) {
      skipRef.current.style.transition = 'opacity 1s ease 1.4s';
      requestAnimationFrame(() => (skipRef.current!.style.opacity = '1'));
    }
    if (hintRef.current) {
      hintRef.current.style.transition = 'opacity 1s ease 1.6s';
      requestAnimationFrame(() => (hintRef.current!.style.opacity = '1'));
    }
  }, []);

  // reflect progress into bar + %
  useEffect(() => {
    const p = Math.round(progress * 100);
    if (barRef.current) barRef.current.style.right = `${100 - p}%`;
    if (pctRef.current) pctRef.current.textContent = String(p).padStart(3, '0');
  }, [progress]);

  // fade out when done — no cleanup, so the timer survives re-renders
  useEffect(() => {
    if (phase === 'done' && !finished.current && rootRef.current) {
      finished.current = true;
      const el = rootRef.current;
      el.classList.add('done');
      el.style.transition = 'opacity 1.1s cubic-bezier(0.22,1,0.36,1)';
      el.style.opacity = '0';
      setTimeout(() => onFinish(), 1100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <div className="intro" ref={rootRef}>
      <div className="intro-status">
        <span className="dot" />
        {PHASE_LABEL[phase] ?? 'Loading'}
      </div>
      <div className="intro-phase">
        Phase <b>{phase.toUpperCase()}</b>
      </div>

      <div className="intro-center">
        <div className="intro-mark" ref={markRef}>
          Portfolio — 2026
        </div>
        <div className="intro-title" ref={titleRef} aria-label={TITLE}>
          {TITLE.split('').map((ch, i) => (
            <span key={i}>{ch === ' ' ? '\u00A0' : ch}</span>
          ))}
        </div>
        <div className="intro-bar">
          <i ref={barRef} />
        </div>
        <div className="intro-pct">
          <span ref={pctRef}>000</span> / 100
        </div>
      </div>

      <div className="intro-hint" ref={hintRef}>
        Real-time WebGL experience
      </div>

      <button className="intro-skip" ref={skipRef} onClick={onSkip}>
        Skip intro →
      </button>
    </div>
  );
}
