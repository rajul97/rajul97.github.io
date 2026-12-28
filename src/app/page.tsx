import { ArrowUpRight, Download, Mail } from "lucide-react";
import type { ReactNode } from "react";
import Investigate from "@/components/Investigate";
import { HeroLab } from "@/components/Lab";
import Reveal from "@/components/Reveal";
import Skills from "@/components/Skills";
import { attacks, certifications, education, experience, otherSkills, profile, rules, smaller, tuning } from "@/content";

const Out = ({ href, children }: { href: string; children: ReactNode }) => <a className="out" href={href}>{children}<ArrowUpRight size={18} aria-hidden /></a>;

function Table({ caption, head, rows, strike }: { caption: string; head: string[]; rows: string[][]; strike?: boolean }) {
  return (
    <div className="table"><table>
      <caption>{caption}</caption>
      <thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map(r => <tr key={r[0]}>{r.map((c, i) => i === 0 ? <th key={i} scope="row">{strike ? <s>{c}</s> : c}</th> : <td key={i} className={i === 2 && c === "No" ? "no" : undefined}>{c}</td>)}</tr>)}</tbody>
    </table></div>
  );
}

const Jobs = ({ items }: { items: { role: string; org: string; when: string; what?: string }[] }) => (
  <ul className="jobs">{items.map(j => <li key={j.org}><span className="when">{j.when}</span><div><strong>{j.role}</strong><span>{j.org}{j.what && `. ${j.what}`}</span></div></li>)}</ul>
);

const projects: { id: string; short: string; title: string; status: string; body: ReactNode; visual: ReactNode; field: string }[] = [
  {
    id: "splunk-soc", short: "Splunk detections", field: "mint",
    title: "My Splunk rules caught 11 of 20 malware recordings they had never seen",
    status: "Splunk detection lab, tested on recorded attacks",
    body: <>
      <p>My 18 detections were perfect on logs I had generated myself. Then I ran them on recorded attacks and found real mistakes. An alert for password guessing, for example, pointed at nobody when Windows had not recorded an address.</p>
      <p>I fixed the rules, locked them, then opened 20 malware recordings for the first time. They caught 11, with one false alert. The case page shows what fired, and why nine were missed.</p>
      <p><Out href="/splunk-lab/">Open the case page</Out></p>
      <p><Out href="https://github.com/rajul97/splunk-siem-lab">See the rules and tests</Out></p>
    </>,
    visual: <>
      <figure><img src="/shots/splunk-overview.png" width={1440} height={1390} loading="lazy" alt="Splunk dashboard showing 18 findings, 5 of them critical, from 27,013 events, with the riskiest accounts and computers listed first" /><figcaption>The overview dashboard in Splunk, on a simulated attack. The account with the highest risk score comes first, so an analyst knows where to start.</figcaption></figure>
      <Table caption="Before and after I fixed the rules" head={["Recordings", "First version", "Improved version"]} rows={tuning} />
    </>,
  },
  {
    id: "soc-lab", short: "Home SOC lab", field: "pale",
    title: "I attacked my own lab, then found my detections were wrong",
    status: "Home SOC lab, retest still to do",
    body: <>
      <p>I ran five attacks from Kali Linux against practice machines I own, and built a Splunk dashboard from the Wazuh alerts. My first write-up said Wazuh caught every attack.</p>
      <p>When I went back through my evidence, it did not show that. My four rules also did not do what their names said. I corrected the write-up. Next, I’ll rebuild the lab and retest the rules.</p>
      <p><Out href="https://github.com/rajul97/home-soc-lab">Read the full correction</Out></p>
    </>,
    visual: <>
      <figure><img src="/shots/dashboard.png" width={1400} height={506} loading="lazy" alt="Splunk dashboard with panels for top alerts, alert levels over time, source addresses and rule numbers" /><figcaption>My Splunk dashboard. The two most common rules are configuration checks, not attacks. I first misread them as a port scan.</figcaption></figure>
      <div className="pair">
        <Table caption="What I can prove today" head={["Attack", "Worked?", "Detection shown?"]} rows={attacks} />
        <Table caption="What my rules really matched" head={["My label", "What it matched"]} rows={rules} strike />
      </div>
      <figure><img src="/shots/shell.png" width={1030} height={415} loading="lazy" alt="Metasploit session on the practice machine. The id command returns uid 0, root" /><figcaption>The vsftpd backdoor gave me a root shell on the practice machine.</figcaption></figure>
    </>,
  },
  {
    id: "sentinel", short: "Sentinel tuning", field: "deep",
    title: "Can a password spray rule be quieter without missing attacks?",
    status: "MSc project, in progress. No results published yet",
    body: <>
      <p>Password spray rules can flood an analyst with alerts. I replay Microsoft’s rule and my tuned versions over the same sign-in logs from my own test tenant.</p>
      <p>I want to see what tuning removes, and what it might hide. A quiet rule that misses an attack is worse than a noisy one.</p>
    </>,
    visual: <figure className="kql">
      <pre tabIndex={0} aria-label="Example KQL query"><code>{`SigninLogs
| where ResultType == "50126"
| summarize Accounts = dcount(UserPrincipalName)
    by IPAddress, bin(TimeGenerated, 10m)
| where Accounts >= 5`}</code></pre>
      <figcaption>The basic idea: find one address that fails on many accounts. Code 50126 means a wrong username or password. This is a simplified example, not my project’s rule.</figcaption>
    </figure>,
  },
  {
    id: "securelab", short: "SecureLab", field: "mint",
    title: "Find it, fix it, check it again",
    status: "SecureLab Lite, completed",
    body: <>
      <p>I built three virtual machines on a private network and scanned them. The Ubuntu server accepted passwords over SSH, which leaves it open to guessing.</p>
      <p>I switched it to keys only, blocked root login, limited remote desktop on Windows 10, then scanned again to confirm the fix.</p>
      <p><Out href="https://github.com/rajul97/SecureLab-Lite-1">Read the lab and report</Out></p>
    </>,
    visual: <figure className="change">
      <dl><div><dt>Before</dt><dd>publickey, <s>password</s></dd></div><div><dt>After</dt><dd>publickey</dd></div></dl>
      <figcaption>Ways to log in over SSH, as listed by Nmap before and after the fix.</figcaption>
    </figure>,
  },
  {
    id: "phishing", short: "Phishing analysis", field: "pale",
    title: "A PayPal email that wasn’t from PayPal",
    status: "Practice sample, internship task",
    body: <>
      <p>I took a suspicious email apart line by line, from the sender’s address to the hidden email checks. Now you try: click anything in the email that looks wrong.</p>
      <p>My write-up lists the evidence, gives a verdict and sets out the response, from blocking the domain to checking who else received it.</p>
      <p><Out href="https://github.com/rajul97/task2-phishing-email-analysis">Read the analysis</Out></p>
    </>,
    visual: <Investigate />,
  },
];

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <a className="brand" href="#main">{profile.name}</a>
        <nav aria-label="Main"><a href="#projects">Projects</a><a href="#skills">Skills</a><a href="#certifications">Certifications</a><a href="#experience">Experience</a><a href="#contact">Contact</a></nav>
        <a className="pill" href={profile.cv} download><Download size={16} aria-hidden />CV</a>
      </header>

      <main id="main">
        <section className="hero" aria-label="Introduction">
          <div className="hero-text">
            <h1>{profile.name}</h1>
            <p className="role">{profile.role}</p>
            <p className="line">{profile.line}</p>
            <div className="actions">
              <a className="pill solid" href={profile.cv} download><Download size={18} aria-hidden />Download CV</a>
              <a className="pill" href={`mailto:${profile.email}`}><Mail size={18} aria-hidden />Email me</a>
            </div>
          </div>
          <HeroLab />
        </section>

        <section className="about" aria-labelledby="about-h">
          {profile.photo && <img src={profile.photo} width={800} height={1000} alt="Rajul Gupta" />}
          <div className="story">
            <h2 id="about-h">I’d rather show a mistake I found than a result I can’t prove.</h2>
            <div><p>Before security I wrote React Native apps and worked with data. Now I’m studying cybersecurity and digital forensics in London, and most of my learning happens in labs I build myself.</p>
            <p>The biggest lesson came from my own work. I had written that my lab detected every attack. Checking the evidence line by line showed me it hadn’t. That habit of going back to the log is what I want to bring to a SOC team.</p></div>
          </div>
        </section>

        <section id="projects" className="projects" aria-labelledby="projects-h">
          <h2 id="projects-h">Projects</h2>
          <div className="with-index">
            <nav className="index" aria-label="Projects">{projects.map(p => <a key={p.id} href={`#${p.id}`}>{p.short}</a>)}</nav>
            <div>
              {projects.map(p => (
                <article key={p.id} id={p.id} className="project">
                  <div className="words"><div><h3>{p.title}</h3><p className="status">{p.status}</p></div><div>{p.body}</div></div>
                  <div className={`visual ${p.field}`}>{p.visual}</div>
                </article>
              ))}
              <div className="smaller"><h3>Smaller work</h3><ul>{smaller.map(s => <li key={s.name}><Out href={s.url}>{s.name}</Out><p>{s.text}</p></li>)}</ul></div>
            </div>
          </div>
        </section>

        <section id="skills" className="skills" aria-labelledby="skills-h">
          <Skills />
          <dl className="others">{otherSkills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>

        <section id="certifications" className="certs" aria-labelledby="certs-h">
          <h2 id="certs-h">Certifications</h2>
          <ul>{certifications.map(c => <li key={c.name}><span>{c.by}</span><strong>{c.name}</strong><Out href={c.url}>Verify<span className="sr-only"> {c.name}</span></Out></li>)}</ul>
          <p>Studying now, not yet earned: Microsoft SC-200 and TryHackMe SOC Level 1.</p>
        </section>

        <section id="experience" className="work" aria-labelledby="work-h">
          <div><h2 id="work-h">Experience</h2><Jobs items={experience} /></div>
          <div><h2>Education</h2><Jobs items={education} /></div>
        </section>
      </main>

      <footer id="contact">
        <h2>Hiring for a SOC team?</h2>
        <p>Ask me to walk through anything on this page.</p>
        <a className="mail" href={`mailto:${profile.email}`}>rajul.gupta.security<wbr />@gmail.com</a>
        <p className="links"><Out href={profile.linkedin}>LinkedIn</Out><Out href={profile.github}>GitHub</Out><Out href={profile.cv}>CV</Out></p>
      </footer>
      <Reveal />
    </>
  );
}
