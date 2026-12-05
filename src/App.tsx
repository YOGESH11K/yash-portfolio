import { useCallback, useEffect, useRef, useState } from 'react';
import IglooIntro from './components/IglooIntro';
import HUD from './components/HUD';
import Scenes from './components/Scenes';
import ProjectModal from './components/ProjectModal';
import { PortfolioScene } from './three/PortfolioScene';
import { scenes } from './data/content';

function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (c.getContext('webgl2') || c.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function App() {
  const glRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<PortfolioScene | null>(null);
  const rafRef = useRef(0);

  const [webgl] = useState(() => supportsWebGL());
  const [introDone, setIntroDone] = useState(false);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [modalId, setModalId] = useState<string | null>(null);

  // -------------------------------------------------- scene setup
  useEffect(() => {
    document.body.classList.add('intro-active');
    if (!webgl || !glRef.current) {
      document.body.classList.add('no-webgl');
      const t = setTimeout(() => setIntroDone(true), 900);
      return () => clearTimeout(t);
    }

    // The portfolio 3D world is kept in its finished state while the
    // igloo-style opening plays on its own canvas above it.
    const s = new PortfolioScene(glRef.current, {
      onProjectClick: (id) => setModalId(id),
      onProjectHover: () => {},
    });
    sceneRef.current = s;
    s.skipIntro();

    return () => {
      s.dispose();
      sceneRef.current = null;
    };
  }, [webgl]);

  // -------------------------------------------------- intro finish
  const finishIntro = useCallback(() => {
    document.body.classList.remove('intro-active');
    setIntroDone(true);
  }, []);

  // -------------------------------------------------- scroll
  useEffect(() => {
    if (!introDone) return;

    const update = () => {
      rafRef.current = 0;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const total = track.offsetHeight - window.innerHeight;
      const scrolled = -rect.top;
      const p = total > 0 ? Math.min(Math.max(scrolled / total, 0), 1) : 0;
      setProgress(p);
      sceneRef.current?.setScroll(p);
      const idx = Math.min(
        scenes.length - 1,
        Math.max(0, Math.round(p * (scenes.length - 1)))
      );
      setActive((prev) => (prev === idx ? prev : idx));
    };

    const onScroll = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [introDone]);

  // -------------------------------------------------- navigation
  const navigate = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const total = track.offsetHeight - window.innerHeight;
    const y = (i / (scenes.length - 1)) * total;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }, []);

  return (
    <>
      <div id="gl-root" ref={glRef} />
      <div className="webgl-fallback" />

      <div className="scroll-track" ref={trackRef} id="top">
        {scenes.map((s) => (
          <div key={s.id} className="scene-slot" data-scene={s.id} />
        ))}
      </div>

      {introDone && (
        <HUD active={active} progress={progress} onNavigate={navigate} show={introDone} />
      )}

      <Scenes active={introDone ? active : -1} onOpenProject={setModalId} />

      <ProjectModal id={modalId} onClose={() => setModalId(null)} />

      {!introDone && <IglooIntro onFinish={finishIntro} />}
    </>
  );
}
