import { profile, scenes } from '../data/content';

export default function HUD({
  active,
  progress,
  onNavigate,
  show,
}: {
  active: number;
  progress: number;
  onNavigate: (i: number) => void;
  show: boolean;
}) {
  const pct = Math.round(progress * 100);
  return (
    <div className={`hud ${show ? 'show' : ''}`}>
      <a className="hud-brand" href="#top" onClick={(e) => { e.preventDefault(); onNavigate(0); }}>
        <span className="glyph">
          <img src="/logo.png" alt="Yogesh Kumar" />
        </span>
        <span className="txt">{profile.name}</span>
      </a>

      <div className="hud-meta">
        Nainital, IN
        <br />
        29.39° N / 79.45° E
      </div>

      <nav className="scene-nav" aria-label="Scene navigation">
        {scenes.map((s, i) => (
          <button
            key={s.id}
            className={i === active ? 'active' : ''}
            onClick={() => onNavigate(i)}
            aria-current={i === active ? 'true' : undefined}
          >
            <span className="label">
              {s.num} {s.label}
            </span>
            <span className="tick" />
          </button>
        ))}
      </nav>

      <div className="scroll-progress">
        <span>SCROLL</span>
        <span className="track">
          <i style={{ width: `${pct}%` }} />
        </span>
        <span>{String(pct).padStart(3, '0')}</span>
      </div>

      <div className="scroll-cue">
        <span>Scroll to explore</span>
        <span className="rail" />
      </div>

      {/* mobile top bar */}
      <div className="mobile-nav">
        <span className="m-brand">
          <img src="/logo.png" alt="" /> YOGESH KUMAR
        </span>
        <span className="m-scene">
          {scenes[active].num} / {scenes[active].label}
        </span>
      </div>
      <div className="mobile-dots">
        {scenes.map((s, i) => (
          <button
            key={s.id}
            className={i === active ? 'active' : ''}
            onClick={() => onNavigate(i)}
            aria-label={s.label}
          />
        ))}
      </div>
    </div>
  );
}
