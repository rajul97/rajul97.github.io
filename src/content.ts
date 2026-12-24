// Every claim here comes from the private audit. Do not add numbers or skills without evidence.
export const profile = {
  name: "Rajul Gupta",
  role: "Cybersecurity & IT Operations Specialist",
  degree: "MSc Cybersecurity and Digital Forensics",
  tagline: ["Every signal tells a story.", "I investigate the evidence behind it."],
  line: "MSc student in London with CompTIA Security+ and two security consulting internships. I build small labs, generate activity and investigate what the logs show.",
  availability: "Looking for a junior SOC or security analyst role from February 2027.",
  email: "rajul.gupta.security@gmail.com",
  linkedin: "https://linkedin.com/in/rajulgupta-cybersecurity/",
  github: "https://github.com/rajul97",
  cv: "/Rajul_Gupta_CV.pdf",
};

export const projects = [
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
    title: "Phishing email analysis",
    status: "Internship task, sample email",
    link: "https://github.com/rajul97/task2-phishing-email-analysis",
    body: [
      ["Checked", "SPF, DKIM and DMARC results, a look-alike sender domain and a deceptive link in a PayPal impersonation sample."],
      ["Outcome", "Verdict of credential phishing, mapped to ATT&CK T1566.002, with indicators and response actions."],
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
  { org: "Tesco", role: "Customer Assistant, part-time", when: "May to October 2026", what: "Customer service in a UK workplace: following procedures and handling problems under pressure.", adds: "Clear communication, shift work and calm escalation. This was a retail role, not a security one." },
  { org: "Seth Champaran House", role: "Associate Security Consultant, internship", when: "July to September 2025", what: "Security consulting internship covering web security checks and hardening.", adds: "Looking at a system from the outside, then explaining what to fix." },
  { org: "Diaas", role: "Associate Security Consultant, internship", when: "April to June 2025", what: "Security consulting internship focused on identity and access management.", adds: "The identity background behind my MSc project on sign-in detections." },
  { org: "WebMobril Gaming Studioz", role: "Frontend Developer", when: "February to September 2024", what: "App development with React Native.", adds: "Reading, debugging and shipping code with a team." },
  { org: "Relay Human Cloud", role: "Data Associate", when: "July to December 2023", what: "Data work before moving into security.", adds: "Accuracy with large, repetitive records, which is much of log analysis." },
];

export const education = [
  { title: "MSc Cybersecurity and Digital Forensics", place: "University of Wales Trinity Saint David, London", when: "February 2026 to February 2027 (expected)" },
  { title: "B.Tech, Cloud Technology and Information Security", place: "Medi-Caps University, India", when: "2019 to 2023, CGPA 7.9 out of 10" },
];

const credly = (id: string) => `https://www.credly.com/badges/${id}/public_url`;
export const credentials = [
  { name: "CompTIA Security+ ce", by: "CompTIA", group: "Verified professional certifications", about: "Core security: threats, architecture, operations and incident response.", url: credly("61460226-5414-44fa-b831-ebbf1159ea6a") },
  { name: "Fortinet Certified Associate Cybersecurity", by: "Fortinet", group: "Verified professional certifications", about: "Entry-level Fortinet certification in cybersecurity.", url: credly("3a3bc86c-b8ff-4362-84d7-55bc0cc5d548") },
  { name: "Security Analyst I", by: "KC7 Foundation", group: "Completed training", about: "Investigation training with KQL on simulated company logs. Earned 18 December 2026.", url: "https://kc7cyber.com/badges/earned/108392" },
  { name: "Junior Cybersecurity Analyst Career Path", by: "Cisco", group: "Completed training", about: "Cisco Networking Academy path. Issued 17 August 2025.", url: credly("891c341c-8efa-4ed8-84e9-0e0cbefc1f38") },
  { name: "Ethical Hacker", by: "Cisco", group: "Completed training", about: "Cisco Networking Academy course. This is not the EC-Council certification.", url: credly("26e7c481-f835-4761-afcf-979f4bf630f6") },
  { name: "Introduction to Critical Infrastructure Protection", by: "OPSWAT", group: "Completed training", about: "OPSWAT Academy course on protecting critical infrastructure.", url: credly("819d0d94-d49c-401a-8e4c-d253017925b0") },
];
export const learning = {
  "In progress": ["Microsoft SC-200 preparation", "TryHackMe SOC Level 1"],
  "Current learning, no certificate yet": ["Microsoft AZ-900", "Hack The Box CDSA path", "EC-Council ethical hacking v13 material"],
};

export type Level = "Hands-on in labs" | "Coursework, internship or lab familiarity" | "Learning now";
export const skills: { name: string; level: Level; does: string; used: string; proof?: [string, string] }[] = [
  { name: "SOC and SIEM", level: "Hands-on in labs", does: "Collects logs in one place and raises alerts for an analyst to triage.", used: "Built Wazuh forwarding to Splunk, attacked lab targets from Kali and reviewed the alerts on a five-panel dashboard.", proof: ["Home SOC lab", "https://github.com/rajul97/home-soc-lab"] },
  { name: "Microsoft Sentinel and Entra ID", level: "Hands-on in labs", does: "Sentinel is Microsoft's cloud SIEM. Entra ID records who signs in, from where and with what result.", used: "Run my own test tenant with synthetic users, send its sign-in logs to Log Analytics and replay detection rules over them.", proof: ["MSc project", "#investigation"] },
  { name: "KQL", level: "Hands-on in labs", does: "The query language for Sentinel and Defender logs.", used: "Filtering, summarising and time-window queries on sign-in logs. My project queries were written with AI guidance, which the project log declares.", proof: ["Query explorer", "#explorer"] },
  { name: "Log analysis", level: "Hands-on in labs", does: "Turns raw events into a timeline and a conclusion.", used: "Matched attack runs against a UTC ground-truth record, and worked through simulated company logs in KC7 training.", proof: ["KC7 badge", "https://kc7cyber.com/badges/earned/108392"] },
  { name: "Network security", level: "Hands-on in labs", does: "Controls and inspects what may talk to what.", used: "Check Point R81.20 two-site lab with a ten-rule policy, and Nmap scans before and after hardening.", proof: ["Firewall lab", "#projects"] },
  { name: "Linux and Windows", level: "Hands-on in labs", does: "The systems most alerts come from.", used: "Hardened Ubuntu and Windows 10: key-only SSH, restricted RDP, Guest account off, then rescanned.", proof: ["SecureLab Lite", "https://github.com/rajul97/SecureLab-Lite-1"] },
  { name: "Python", level: "Hands-on in labs", does: "Automates checks and small security tools.", used: "Small tools, including a Scapy traffic analyser that flags SYN floods and port scans.", proof: ["Network Traffic Analyzer", "https://github.com/rajul97/Network-Traffic-Analyzer"] },
  { name: "Web development", level: "Hands-on in labs", does: "Knowing how applications are built helps when investigating them.", used: "React Native development at work and in KidLearn, a learning app.", proof: ["KidLearn", "https://github.com/rajul97/KidLearn-course-react-native"] },
  { name: "Identity and access management", level: "Coursework, internship or lab familiarity", does: "Decides who can reach which system and reviews it over time.", used: "The focus of my Diaas internship, including exposure to SailPoint and Active Directory.", proof: ["Experience", "#experience"] },
  { name: "Digital forensics", level: "Coursework, internship or lab familiarity", does: "Preserves and examines evidence so a finding holds up.", used: "Studied on my MSc through coursework reports.", proof: ["Education", "#about"] },
  { name: "TCP/IP, DNS and DHCP", level: "Coursework, internship or lab familiarity", does: "The protocols behind most network evidence.", used: "Wireshark and packet work in coursework, and DHCP relay and DNS in the firewall lab.", proof: ["Firewall lab", "#projects"] },
  { name: "PowerShell", level: "Learning now", does: "Windows administration, and a common attacker tool.", used: "Learning to read Windows security events with it.", proof: ["Code lab", "#code"] },
];

export const narrations: Record<string, { title: string; text: string }> = {
  intro: { title: "Introduction", text: "Hello, I'm Rajul Gupta. I'm pursuing an MSc in Cybersecurity and Digital Forensics, with a growing focus on security operations, log analysis, incident investigation and detection engineering." },
  sentinel: { title: "Sentinel project", text: "My MSc project looks at password spray alerts in Microsoft Sentinel. I replay a Microsoft baseline rule and tuned versions over the same stored sign-in logs, and ask what tuning removes and what it might hide. The data is synthetic and the project is still in progress." },
  soclab: { title: "Home SOC lab", text: "In my home SOC lab I forwarded Wazuh alerts to Splunk, attacked deliberately vulnerable machines from Kali Linux, wrote four custom rules and built a dashboard. It is a lab on one laptop, not a production system." },
  next: { title: "What's next", text: "I'm looking for a junior security operations or analyst role from February 2027. My CV, LinkedIn and email are on this page. The investigation continues." },
};
