// Every claim here comes from the private audit. Do not add numbers or skills without evidence.
export const profile = {
  name: "Rajul Gupta",
  role: "Junior SOC Analyst candidate",
  line: "MSc Cybersecurity and Digital Forensics student in London with CompTIA Security+. I build small labs, generate activity and investigate what the logs show.",
  availability: "Looking for full-time roles from February 2027.",
  email: "rajul.gupta.security@gmail.com",
  linkedin: "https://linkedin.com/in/rajulgupta-cybersecurity/",
  github: "https://github.com/rajul97",
  cv: "/Rajul_Gupta_CV.pdf",
};

export const projects = [
  {
    title: "Reducing false positives in Sentinel identity rules",
    status: "MSc project, in progress",
    body: [
      ["Question", "How does tuning a password spray rule change what an analyst has to triage, and can an exclusion hide a real attack?"],
      ["Set-up", "My own test tenant with synthetic users, sign-in logs in Log Analytics and a UTC ground-truth record."],
      ["Method", "A simplified Microsoft baseline rule and tuned versions are replayed over the same stored logs."],
      ["Results", "Not published until the project is submitted."],
      ["Note", "Synthetic data only. AI assistance is recorded in the project log."],
    ],
  },
  {
    title: "Home SOC lab",
    status: "Completed lab",
    link: "https://github.com/rajul97/home-soc-lab",
    shots: [
      { src: "/shots/nmap.webp", w: 1200, h: 430, caption: "Nmap port scan from Kali against the lab target" },
      { src: "/shots/metasploit.webp", w: 1102, h: 520, caption: "Root shell through the vsftpd backdoor on the lab target" },
      { src: "/shots/splunk.webp", w: 1200, h: 445, caption: "Splunk dashboard built from forwarded Wazuh events" },
    ],
    body: [
      ["Built", "Wazuh 4.7 forwarding to Splunk, with Kali Linux attacking deliberately vulnerable targets."],
      ["Ran", "A port scan, SSH and FTP password guessing, a vsftpd backdoor exploit and SQL injection."],
      ["Detection", "Four custom Wazuh rules, MITRE ATT&CK mapping and a five-panel Splunk dashboard."],
      ["Limit", "A laboratory on one laptop. The rules match single events and do not correlate by frequency."],
    ],
  },
  {
    title: "SecureLab Lite",
    status: "Completed lab",
    link: "https://github.com/rajul97/SecureLab-Lite-1",
    shots: [{ src: "/shots/ssh.webp", w: 824, h: 612, caption: "SSH hardening: root login and password authentication turned off" }],
    body: [
      ["Built", "Three virtual machines in VMware Workstation."],
      ["Did", "Found a misconfiguration with Nmap, hardened Ubuntu and Windows 10, then scanned again to confirm the fix."],
    ],
  },
  {
    title: "Two-site firewall lab",
    status: "Coursework lab",
    body: [
      ["Built", "A virtual two-site network with Check Point R81.20 and central management."],
      ["Policy", "A ten-rule base with a written reason for each rule group."],
      ["Protection", "Threat Prevention set to the Strict profile."],
    ],
  },
  {
    title: "ThreatIQ",
    status: "In development",
    link: "https://github.com/rajul97/ThreatIQ",
    body: [
      ["Idea", "A Python tool that takes an indicator, checks threat-intelligence sources and drafts a report with ATT&CK mapping."],
      ["Limit", "Not yet covered by automated tests. It calls a paid AI API."],
    ],
  },
];

export const experience = [
  { org: "Tesco", role: "Customer Assistant, part-time", when: "Started May 2026", what: "Customer service in a UK workplace: following procedures and handling problems under pressure." },
  { org: "Seth Champaran House", role: "Associate Security Consultant, internship", when: "July to September 2025", what: "Security consulting internship covering web security checks and hardening." },
  { org: "Diaas", role: "Associate Security Consultant, internship", when: "April to June 2025", what: "Security consulting internship focused on identity and access management." },
  { org: "WebMobril Gaming Studioz", role: "Frontend Developer", when: "From February 2024", what: "App development with React Native." },
  { org: "Relay Human Cloud", role: "Data Associate", when: "July to December 2023", what: "Data work before moving into security." },
];

export const education = [
  { title: "MSc Cybersecurity and Digital Forensics", place: "UWTSD London", when: "February 2026 to 2027 (expected)" },
  { title: "B.Tech Computer Science (CTIS)", place: "Medi-Caps University, India", when: "2019 to 2023, CGPA 7.9 out of 10" },
];

const credly = (id: string) => `https://www.credly.com/badges/${id}/public_url`;
export const certifications = [
  { name: "CompTIA Security+ ce", by: "CompTIA", url: credly("61460226-5414-44fa-b831-ebbf1159ea6a") },
  { name: "Fortinet Certified Associate Cybersecurity", by: "Fortinet", url: credly("3a3bc86c-b8ff-4362-84d7-55bc0cc5d548") },
  { name: "Security Analyst I", by: "KC7 Foundation", url: "https://kc7cyber.com/badges/earned/108392" },
  { name: "Junior Cybersecurity Analyst Career Path", by: "Cisco", url: credly("891c341c-8efa-4ed8-84e9-0e0cbefc1f38") },
  { name: "Ethical Hacker", by: "Cisco", url: credly("26e7c481-f835-4761-afcf-979f4bf630f6") },
  { name: "Introduction to Critical Infrastructure Protection", by: "OPSWAT", url: credly("819d0d94-d49c-401a-8e4c-d253017925b0") },
];

export const skills = {
  "Used hands-on in labs": ["Microsoft Sentinel and Log Analytics", "KQL on sign-in logs", "Wazuh and Splunk", "Kali Linux and Nmap", "Check Point R81.20", "Windows and Linux hardening", "Python"],
  "Studied or used in coursework": ["Active Directory and DNS", "Cloud security concepts", "Digital forensics", "MITRE ATT&CK mapping", "Docker"],
  "Learning now": ["SC-200 material", "TryHackMe SOC Level 1", "Detection tuning"],
};

export const narration =
  "Hi, I'm Rajul Gupta. I'm studying cybersecurity and digital forensics in London, and I'm looking for a junior security operations role. This page shows the labs I've built and what I learned from them.";
