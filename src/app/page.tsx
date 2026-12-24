import Replay from "@/components/Replay";
import Room from "@/components/Room";
import { certifications, education, experience, profile, projects } from "@/content";

const Rows = ({ items }: { items: { role: string; org: string; when: string; what?: string }[] }) => (
  <ul className="rows">{items.map(e => <li key={e.org}><div><strong>{e.role}</strong><span>{e.org}{e.what && `. ${e.what}`}</span></div><span className="muted">{e.when}</span></li>)}</ul>
);

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header><div className="wrap bar-top">
        <nav aria-label="Main">
          <a href="#projects">Projects</a><a href="#certifications">Certifications</a><a href="#experience">Experience</a><a href="#contact">Contact</a>
        </nav>
      </div></header>

      <main id="main">
        <section className="hero" aria-label="Introduction">
          <Room />
          <div className="wrap hero-text">
            <h1>{profile.name}</h1>
            <p className="headline">{profile.headline}</p>
            <p>{profile.line}</p>
            <div className="actions">
              <a className="btn primary" href={profile.cv} download>Download CV</a>
              <a className="btn" href={`mailto:${profile.email}`}>Email me</a>
            </div>
          </div>
        </section>

        <section id="projects" className="wrap" aria-labelledby="p">
          <h2 id="p">Projects</h2>
          {projects.map(p => (
            <article key={p.title} className={p.shot ? "project with-shot" : "project"}>
              <div>
                <h3>{p.title}</h3>
                <p className="muted">{p.status}</p>
                <p>{p.text}</p>
                <p className="muted">{p.tools}</p>
                {p.link && <p><a href={p.link}>See it on GitHub<span className="sr-only">: {p.title}</span></a></p>}
              </div>
              {p.shot && <img src={p.shot.src} width={p.shot.w} height={p.shot.h} alt={p.shot.alt} loading="lazy" />}
            </article>
          ))}
        </section>

        <section className="wrap" aria-labelledby="r">
          <h2 id="r">How I read an attack</h2>
          <p>A password spray in five steps. The accounts and address are made up.</p>
          <Replay />
        </section>

        <section id="certifications" className="wrap" aria-labelledby="c">
          <h2 id="c">Certifications</h2>
          <ul className="rows">{certifications.map(c => <li key={c.name}><div><strong>{c.name}</strong><span>{c.by}</span></div><a href={c.url}>Verify<span className="sr-only"> {c.name}</span></a></li>)}</ul>
          <p className="muted">Studying now: Microsoft SC-200 and TryHackMe SOC Level 1.</p>
        </section>

        <section id="experience" className="wrap" aria-labelledby="e">
          <h2 id="e">Experience</h2>
          <Rows items={experience} />
          <h2 className="second">Education</h2>
          <Rows items={education} />
        </section>

        <section id="contact" className="wrap contact" aria-labelledby="k">
          <h2 id="k">Let&apos;s talk</h2>
          <p><a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a></p>
          <div className="actions"><a className="btn" href={profile.linkedin}>LinkedIn</a><a className="btn" href={profile.github}>GitHub</a><a className="btn" href={profile.cv} download>Download CV</a></div>
        </section>
      </main>
    </>
  );
}
