import {
  profile,
  experience,
  education,
  certifications,
  skillGroups,
  projects,
  photoMap,
} from '../data/content';

function Overlay({
  id,
  active,
  className,
  children,
}: {
  id: string;
  active: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={`overlay ${className ?? ''} ${active ? 'is-active' : ''}`}
      aria-hidden={!active}
    >
      {children}
    </section>
  );
}

export default function Scenes({
  active,
  onOpenProject,
}: {
  active: number;
  onOpenProject: (id: string) => void;
}) {
  return (
    <>
      {/* ---------- 01 HERO ---------- */}
      <Overlay id="scene-intro" active={active === 0} className="hero">
        <div className="hero-portrait fade-up d1" aria-hidden="true">
          <img src={photoMap.hero} alt="" loading="eager" />
          <span>YK / 2026</span>
        </div>
        <div className="content">
          <div className="hero-roles fade-up">
            {profile.roles.join('  ·  ')}
          </div>
          <h1 className="hero-name">
            <span className="reveal-line">
              <span>YOGESH</span>
            </span>
            <span className="reveal-line">
              <span className="thin">KUMAR</span>
            </span>
          </h1>
          <p className="hero-tag fade-up d3">
            <b>{profile.tagline}</b> {profile.tagline2}
          </p>
          <div className="hero-sub fade-up d4">{profile.identity}</div>
        </div>
      </Overlay>

      {/* ---------- 02 ABOUT ---------- */}
      <Overlay id="scene-about" active={active === 1} className="about">
        <div className="content">
          <div className="about-photo fade-up">
            <img src={photoMap.about} alt="Portrait of Yogesh Kumar" loading="lazy" />
            <span className="frame" />
            <span className="tag">Yogesh Kumar — 2026</span>
          </div>
          <div className="about-body">
            <div className="eyebrow fade-up">02 — About Me</div>
            <h2>
              <span className="reveal-line">
                <span>Software Developer</span>
              </span>
              <span className="reveal-line">
                <span>
                  & <em>AI Developer</em>
                </span>
              </span>
            </h2>
            <p className="fade-up d2">{profile.about}</p>
            <p className="fade-up d3">{profile.about2}</p>
            <p className="fade-up d4">{profile.about3}</p>
            <div className="about-facts fade-up d5">
              <span className="fact">
                Location <b>{profile.location}</b>
              </span>
              <span className="fact">
                Focus <b>Agentic AI</b>
              </span>
              <span className="fact">
                Status <b>Open to work</b>
              </span>
            </div>
          </div>
        </div>
      </Overlay>

      {/* ---------- 03 EXPERIENCE ---------- */}
      <Overlay id="scene-experience" active={active === 2} className="experience">
        <div className="content">
          <div className="exp-photo fade-up">
            <img src={photoMap.speaking} alt="Yogesh Kumar presenting" loading="lazy" />
            <span className="badge">{experience.period}</span>
          </div>
          <div>
            <div className="eyebrow fade-up">03 — Experience</div>
            <div className="exp-head">
              <h2 className="reveal-line">
                <span>{experience.role}</span>
              </h2>
              <div className="company fade-up d1">
                {experience.company} · {experience.place}
              </div>
            </div>
            <ul className="exp-list">
              {experience.points.map((p, i) => (
                <li key={i} className={`fade-up d${Math.min(i + 2, 6)}`}>
                  <span className="no">{String(i + 1).padStart(2, '0')}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Overlay>

      {/* ---------- 04 PROJECTS ---------- */}
      <Overlay id="scene-projects" active={active === 3} className="projects">
        <div className="content">
          <div className="projects-head">
            <div>
              <div className="eyebrow fade-up">04 — Featured Projects</div>
              <h2 className="reveal-line">
                <span>Selected Work</span>
              </h2>
            </div>
            <div className="count fade-up d2">
              {String(projects.length).padStart(2, '0')} projects · click to expand
            </div>
          </div>
          <div className="project-grid">
            {projects.map((p, i) => (
              <button
                key={p.id}
                className={`project-card fade-up d${Math.min(i + 1, 6)}`}
                style={{ ['--accent' as string]: p.accent }}
                onClick={() => onOpenProject(p.id)}
              >
                {p.link && <span className="link-tag">Live</span>}
                <span className="idx">PROJECT {p.index}</span>
                <h3>{p.title}</h3>
                <span className="sub">{p.subtitle}</span>
                <p>{p.description}</p>
                <span className="more">
                  View details <span className="arrow">→</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </Overlay>

      {/* ---------- 05 SKILLS ---------- */}
      <Overlay id="scene-skills" active={active === 4} className="skills">
        <div className="content">
          <div className="skills-head">
            <div className="eyebrow fade-up">05 — Technical Skills</div>
            <h2 className="reveal-line">
              <span>Capabilities</span>
            </h2>
          </div>
          <div className="skill-groups">
            {skillGroups.map((g, i) => (
              <div key={g.label} className={`skill-group fade-up d${i + 1}`}>
                <div className="g-head">
                  <h3>{g.label}</h3>
                  <span className="g-tag">{g.tag}</span>
                </div>
                <div className="skill-cloud">
                  {g.skills.map((s) => (
                    <span key={s} className="skill-chip">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Overlay>

      {/* ---------- 06 EDUCATION ---------- */}
      <Overlay id="scene-education" active={active === 5} className="education">
        <div className="content">
          <div className="edu-head">
            <div className="eyebrow fade-up">06 — Education & Certifications</div>
            <h2 className="reveal-line">
              <span>Learning Journey</span>
            </h2>
            <div className="timeline">
              {education.map((e, i) => (
                <div key={i} className={`tl-item fade-up d${i + 1}`}>
                  <div className="tl-period">{e.period}</div>
                  <h4>{e.degree}</h4>
                  <div className="tl-school">{e.school}</div>
                  <span className="tl-result">{e.result}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Overlay>

      {/* ---------- 07 CERTIFICATIONS ---------- */}
      <Overlay id="scene-certifications" active={active === 6} className="certifications">
        <div className="content">
          <div className="certs-head">
            <div className="eyebrow fade-up">07 — Certifications</div>
            <h2 className="reveal-line">
              <span>Credentials</span>
            </h2>
            <p className="fade-up d2">
              Continuous learning across AI, data and productivity.
            </p>
          </div>
          <div className="certs-grid">
            {certifications.map((c, i) => (
              <div key={i} className={`cert-card fade-up d${Math.min(i + 1, 6)}`}>
                <span className="c-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{c.title}</h3>
                <div className="c-issuer">{c.issuer}</div>
                <span className="c-date">{c.date}</span>
              </div>
            ))}
          </div>
        </div>
      </Overlay>

      {/* ---------- 08 CONTACT ---------- */}
      <Overlay id="scene-contact" active={active === 7} className="contact">
        <div className="content">
          <div className="contact-photo fade-up">
            <img src={photoMap.editorial} alt="Yogesh Kumar" loading="lazy" />
          </div>
          <div className="eyebrow fade-up" style={{ justifyContent: 'center' }}>
            08 — Contact
          </div>
          <h2>
            <span className="reveal-line">
              <span>Let&apos;s build</span>
            </span>
            <span className="reveal-line">
              <span>
                something <em>intelligent.</em>
              </span>
            </span>
          </h2>
          <p className="lead fade-up d2">
            I&apos;m always open to discussing new projects, creative ideas or
            opportunities to be part of something meaningful.
          </p>

          <div className="contact-links fade-up d3">
            <a href={`mailto:${profile.email}`}>
              <span className="k">Email</span> {profile.email}
            </a>
            <a href={profile.phoneHref}>
              <span className="k">Call</span> {profile.phone}
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
              <span className="k">LinkedIn</span> Profile ↗
            </a>
          </div>

          <div className="contact-info fade-up d4">
            <span>
              Name <b>{profile.name}</b>
            </span>
            <span>
              Location <b>{profile.location}</b>
            </span>
          </div>

          <div className="footer-line fade-up d5">
            <span>© 2026 {profile.name}</span>
            <span>Built with Three.js · GSAP · React</span>
          </div>
        </div>
      </Overlay>
    </>
  );
}
