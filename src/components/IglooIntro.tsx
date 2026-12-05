import { useEffect, useRef, useState } from 'react';
import { IglooIntroScene } from '../three/IglooIntroScene';

export default function IglooIntro({ onFinish }: { onFinish: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<IglooIntroScene | null>(null);
  const [fading, setFading] = useState(false);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    setFading(true);
    setTimeout(onFinish, 900);
  };

  useEffect(() => {
    if (!hostRef.current) return;
    const scene = new IglooIntroScene(hostRef.current, finish);
    sceneRef.current = scene;
    scene.start();
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`igloo-intro ${fading ? 'fading' : ''}`} ref={hostRef}>
      <button
        className="igloo-skip"
        onClick={() => sceneRef.current?.skip()}
        aria-label="Skip intro"
      >
        Skip intro →
      </button>
    </div>
  );
}
