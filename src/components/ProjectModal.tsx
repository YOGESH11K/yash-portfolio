import { useEffect } from 'react';
import { projects } from '../data/content';

export default function ProjectModal({
  id,
  onClose,
}: {
  id: string | null;
  onClose: () => void;
}) {
  const project = projects.find((p) => p.id === id) ?? null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  return (
    <div
      className={`modal-wrap ${project ? 'open' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-hidden={!project}
    >
      {project && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={project.title}>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
          <div className="m-idx">PROJECT {project.index}</div>
          <h3>{project.title}</h3>
          <div className="m-sub">{project.subtitle}</div>
          <p>{project.description}</p>

          <div className="m-label">Technologies</div>
          <div className="tech-row">
            {project.technologies.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>

          <div className="modal-actions">
            {project.link ? (
              <a
                className="btn"
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {project.linkLabel ?? 'Visit project'} ↗
              </a>
            ) : null}
            <button className="btn ghost" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
