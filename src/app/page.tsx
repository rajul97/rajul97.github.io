import CodeLab from "@/components/CodeLab";
import Credentials from "@/components/Credentials";
import Explorer from "@/components/Explorer";
import Hero from "@/components/Hero";
import Listen from "@/components/Listen";
import Replay from "@/components/Replay";
import Skills from "@/components/Skills";
import Soc from "@/components/Soc";
import Sound from "@/components/Sound";
import Terminal from "@/components/Terminal";
import World from "@/components/World";
import { education, experience, learning, profile, projects } from "@/content";

const nav = [["home", "Home"], ["about", "About"], ["projects", "Projects"], ["skills", "Skills"], ["certifications", "Certifications"], ["experience", "Experience"]];

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header>
        <div className="wrap bar-top">
          <nav aria-label="Main">
            {nav.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}
            <a href={profile.cv} download>CV</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="btn small primary" href="#overview">Recruiter overview</a>
          <Sound />
        </div>
      </header>

      <main id="main">
        <Hero />

        <section id="overview" className="wrap overview" aria-labelledby="overview-title">
          <h2 id="overview-title">Recruiter overview</h2>
          <p className="lead">{profile.line} {profile.availability}</p>
          <dl>
            <div><dt>Focus</dt><dd>Security monitoring, log analysis, identity detections and incident investigation.</dd></div>
            <div><dt>Strongest work</dt><dd><a href="#investigation">Tuning Sentinel password spray rules</a> (MSc project, in progress) and a <a href="#projects">home SOC lab</a> with Wazuh and Splunk.</dd></div>
            <div><dt>Tools used in labs</dt><dd>Microsoft Sentinel, KQL, Splunk, Wazuh, Entra ID, Check Point R81.20, Nmap, Linux, Windows, Python.</dd></div>
            <div><dt>Qualifications</dt><dd>CompTIA Security+, Fortinet Certified Associate, KC7 Security Analyst I. MSc due February 2027.</dd></div>
            <div><dt>Experience</dt><dd>Two security consulting internships in 2025, with frontend and data roles before that. No full-time SOC job yet.</dd></div>
            <div><dt>Contact</dt><dd><a href={`mailto:${profile.email}`}>{profile.email}</a>, <a href={profile.linkedin}>LinkedIn</a>, <a href={profile.cv} download>CV as a PDF</a></dd></div>
          </dl>
        </section>

        <section id="about" className="wrap" aria-labelledby="about-title">
          <h2 id="about-title">From curiosity to investigation, from code to security</h2>
          <div className="split">
            <div>
              <p>I started with a degree in cloud technology and information security, then worked with data and built mobile apps. Knowing how software is built now helps me when I look at how it is attacked.</p>
              <p>Two security internships in 2025 took me towards identity and web security. In 2026 I moved to London for an MSc, where I now spend my time on sign-in logs and the rules that watch them.</p>
              <Listen id="intro" label="Listen to my introduction" />
            </div>
            <ol className="path">
              {[["2019", "Degree in cloud technology and information security"], ["2023", "Data associate, then frontend development in 2024"], ["2025", "Two security consulting internships"], ["2026", "MSc in London, Security+ and home labs"], ["2027", "MSc due to finish in February. Ready for a junior security role"]].map(([y, t]) => <li key={y}><strong>{y}</strong><span>{t}</span></li>)}
            </ol>
          </div>
          <h3>Education</h3>
          <ul className="plain">{education.map(e => <li key={e.title}><strong>{e.title}</strong><span>{e.place}</span><span className="muted">{e.when}</span></li>)}</ul>
        </section>

        <World />

        <section id="soc" className="wrap wide" aria-labelledby="soc-title">
          <h2 id="soc-title">The operations room</h2>
          <p>Five practice incidents, some real and some harmless. Open one, read the timeline, decide what it is and compare your answer with mine.</p>
          <Soc />
        </section>

        <section id="investigation" className="wrap wide" aria-labelledby="inv-title">
          <h2 id="inv-title">The investigation lab</h2>
          <article className="feature">
            <h3>Tuning Microsoft Sentinel identity detection rules to reduce false positives</h3>
            <p className="muted">MSc project, in progress. <Listen id="sentinel" label="Listen to a summary" /></p>
            <p className="lead">Password spray rules can bury an analyst in noise. Tuning cuts the noise, but it can also hide an attack. My project measures both.</p>
            <ol className="flow" aria-label="How the experiment works">
              {[["Generate", "Controlled sign-ins by ten synthetic users in my own test tenant"], ["Record", "Every run written to a UTC ground-truth log"], ["Collect", "Entra ID sign-in logs stored in Log Analytics"], ["Replay", "Baseline and tuned rules run over the same stored logs"], ["Compare", "Alerts checked against the ground truth"]].map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}
            </ol>
            <dl className="facts wide-facts">
              <div><dt>Baseline</dt><dd>Microsoft&apos;s published password spray rule, simplified. The original logic is theirs.</dd></div>
              <div><dt>Tuned versions</dt><dd>Changes to which failures count, and how alert evidence is grouped by time window.</dd></div>
              <div><dt>Limits</dt><dd>Small synthetic sample, one operator and exploratory results. Queries were written with AI assistance, which the project log declares.</dd></div>
              <div><dt>Results and code</dt><dd>Published after the dissertation is submitted.</dd></div>
            </dl>
          </article>

          <h3>Watch a password spray</h3>
          <p>A simplified replay with invented accounts, separate from the project data.</p>
          <Replay />

          <h3 id="explorer">Query the logs yourself</h3>
          <p>A teaching exercise on invented sign-in data. It uses none of my dissertation queries or results.</p>
          <Explorer />

          <div className="note">
            <h3>KC7 investigations</h3>
            <p>I completed the KC7 Security Analyst I path in December 2026. It teaches investigation with KQL across email, process, file and network events from simulated companies. <a href="https://kc7cyber.com/badges/earned/108392">See the badge</a>. My own case write-ups are still in progress.</p>
          </div>
        </section>

        <section id="code" className="wrap wide" aria-labelledby="code-title">
          <h2 id="code-title">The code lab</h2>
          <p>Pick a sample, then a part of it, to see what the lines do and why they matter. Each one says where it came from.</p>
          <CodeLab />
          <h3>Terminal</h3>
          <p>A simulation that answers a few fixed words. Nothing you type is run or sent.</p>
          <Terminal />
        </section>

        <section id="projects" className="wrap" aria-labelledby="projects-title">
          <h2 id="projects-title">Projects and evidence</h2>
          <p>The Sentinel project is in <a href="#investigation">the investigation lab</a>. These are the others, with their limits. <Listen id="soclab" label="Listen to the SOC lab summary" /></p>
          {projects.map(p => (
            <article key={p.title} className="case">
              <div><h3>{p.title}</h3><p className="muted">{p.status}</p>{p.link && <a href={p.link} data-sfx="open">View on GitHub<span className="sr-only">: {p.title}</span></a>}</div>
              <dl>{p.body.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              {p.shots && <div className="shots">{p.shots.map(s => (
                <figure key={s.src}><a href={s.src}><img src={s.src} width={s.w} height={s.h} alt={s.caption} loading="lazy" /></a><figcaption>{s.caption}</figcaption></figure>
              ))}</div>}
            </article>
          ))}
        </section>

        <section id="skills" className="wrap" aria-labelledby="skills-title">
          <h2 id="skills-title">Skills, with evidence</h2>
          <Skills />
        </section>

        <section id="certifications" className="wrap" aria-labelledby="cert-title">
          <h2 id="cert-title">Certifications</h2>
          <Credentials />
          <div className="split">{Object.entries(learning).map(([k, v]) => <div key={k}><h3>{k}</h3><ul className="dots">{v.map(x => <li key={x}>{x}</li>)}</ul></div>)}</div>
        </section>

        <section id="experience" className="wrap" aria-labelledby="exp-title">
          <h2 id="exp-title">Professional experience</h2>
          <ol className="timeline">
            {experience.map(e => <li key={e.org}><p className="muted">{e.when}</p><div><h3>{e.role}, {e.org}</h3><p>{e.what}</p><p className="adds">What I bring from it: {e.adds}</p></div></li>)}
          </ol>
        </section>

        <section id="contact" className="ending" aria-labelledby="contact-title">
          <img className="ending-bg" src="/models/world.webp" width={1600} height={900} alt="" loading="lazy" />
          <div className="wrap ending-in">
            <img className="ending-face" src="/portrait/base.webp" width={1006} height={1128} alt="Rajul Gupta" loading="lazy" />
            <div>
              <h2 id="contact-title">The investigation continues.</h2>
              <p className="lead">{profile.availability} I am interested in SOC, SIEM, detection and identity work, and open to IT support or operations roles that lead there.</p>
              <div className="actions">
                <a className="btn primary" href={`mailto:${profile.email}`}>Email me</a>
                <a className="btn" href={profile.cv} download>Download CV</a>
                <a className="btn" href={profile.linkedin}>LinkedIn</a>
                <a className="btn" href={profile.github}>GitHub</a>
              </div>
              <p><a href="#investigation">See my strongest project</a> <Listen id="next" label="Listen to what's next" /></p>
            </div>
          </div>
        </section>
      </main>
      <footer className="wrap muted">No analytics, cookies, microphone or recording. 3D built in Blender and Three.js. Demo data on this page is invented.</footer>
    </>
  );
}
