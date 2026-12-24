import Story from "@/components/Story";
import Explorer from "@/components/Explorer";
import Dashboard from "@/components/Dashboard";
import Terminal from "@/components/Terminal";
import Sound from "@/components/Sound";
import { certifications, education, experience, profile, projects, skills } from "@/content";

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <div className="wrap bar-top">
          <a href="#main" className="brand">Rajul Gupta</a>
          <nav aria-label="Main">
            {[["projects", "Projects"], ["lab", "Try the lab"], ["experience", "Experience"], ["certifications", "Certifications"], ["contact", "Contact"]].map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}
          </nav>
          <Sound />
        </div>
      </header>

      <main id="main">
        <Story />

        <section id="projects" className="wrap">
          <h2>Projects</h2>
          {projects.map(p => (
            <article key={p.title} className="case">
              <div><h3>{p.title}</h3><p className="muted">{p.status}</p>{p.link && <a href={p.link}>View the code on GitHub</a>}</div>
              <dl>{p.body.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              {p.shots && (
                <div className="shots">
                  {p.shots.map(s => (
                    <figure key={s.src}>
                      <a href={s.src}><img src={s.src} width={s.w} height={s.h} alt={s.caption} loading="lazy" /></a>
                      <figcaption>{s.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </article>
          ))}
        </section>

        <section id="lab" className="wrap">
          <h2>Try the lab</h2>
          <p>A small teaching exercise on invented sign-in data. It is separate from my MSc project and uses none of its queries or results.</p>
          <div className="two"><Explorer /><Dashboard /></div>
          <h3>Terminal</h3>
          <Terminal />
        </section>

        <section id="experience" className="wrap">
          <h2>Experience</h2>
          <ol className="timeline">
            {experience.map(e => <li key={e.org}><p className="muted">{e.when}</p><h3>{e.role}, {e.org}</h3><p>{e.what}</p></li>)}
          </ol>
          <h2>Education</h2>
          <ol className="timeline">
            {education.map(e => <li key={e.title}><p className="muted">{e.when}</p><h3>{e.title}</h3><p>{e.place}</p></li>)}
          </ol>
        </section>

        <section id="certifications" className="wrap">
          <h2>Certifications</h2>
          <ul className="certs">
            {certifications.map(c => <li key={c.name}><a href={c.url}>{c.name}</a><span className="muted">{c.by}</span></li>)}
          </ul>
          <h2>Skills</h2>
          <div className="skills">
            {Object.entries(skills).map(([k, v]) => <div key={k}><h3>{k}</h3><ul>{v.map(s => <li key={s}>{s}</li>)}</ul></div>)}
          </div>
        </section>

        <section id="contact" className="wrap">
          <h2>Contact</h2>
          <p>{profile.availability} Based in London.</p>
          <div className="actions">
            <a className="btn primary" href={`mailto:${profile.email}`}>Email me</a>
            <a className="btn" href={profile.linkedin}>LinkedIn</a>
            <a className="btn" href={profile.github}>GitHub</a>
            <a className="btn" href={profile.cv} download>Download CV</a>
          </div>
        </section>
      </main>
      <footer className="wrap muted">This site has no analytics, cookies or recording.</footer>
    </>
  );
}
