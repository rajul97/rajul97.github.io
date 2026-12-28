// Every claim here needs evidence. Do not add numbers, skills or results without it.
export const profile = {
  name: "Rajul Gupta",
  role: "Junior SOC analyst",
  line: "I build security labs, attack them, and check what the logs really show. MSc Cybersecurity student in London, CompTIA Security+ certified.",
  email: "rajul.gupta.security@gmail.com",
  linkedin: "https://linkedin.com/in/rajulgupta-cybersecurity/",
  github: "https://github.com/rajul97",
  cv: "/Rajul_Gupta_CV.pdf",
  // Put a photo in public/ and its path here, for example "/rajul.webp". Nothing shows while this is empty.
  photo: "/rajul.webp",
};

export type Machine = "kali" | "target" | "wazuh" | "splunk" | "windows";
export const machines: Record<Machine, string> = {
  kali: "Kali Linux (attacker)",
  target: "Metasploitable (practice target)",
  wazuh: "Wazuh (alerts)",
  splunk: "Splunk (search)",
  windows: "Windows 11 (sends logs)",
};

export const labTools: { name: string; on: Machine[]; text: string }[] = [
  { name: "Nmap", on: ["kali", "target"], text: "I scanned the target and listed its open services." },
  { name: "Hydra", on: ["kali", "target"], text: "I guessed passwords. It found a weak SSH password. The FTP attempt found nothing." },
  { name: "Metasploit", on: ["kali", "target"], text: "I used the vsftpd 2.3.4 backdoor and got a root shell on the target." },
  { name: "SQLMap", on: ["kali", "target"], text: "I tested a practice web app for SQL injection. It listed seven databases." },
  { name: "Wazuh", on: ["wazuh", "windows"], text: "It collects logs and raises alerts. My evidence shows only the Windows machine reporting, so fixing the target’s link and retesting my rules comes next." },
  { name: "Splunk", on: ["wazuh", "splunk"], text: "Wazuh sends its alerts here. I built a five-panel dashboard to see types, levels, sources and common rules." },
  { name: "Windows 11", on: ["windows", "wazuh"], text: "It runs the Wazuh agent. Its configuration checks were the alerts I first misread as a port scan." },
];

export const otherSkills = [
  ["Cloud detection", "Microsoft Sentinel, KQL, Microsoft Entra ID sign-in logs"],
  ["Network", "Check Point R81.20 firewall, Wireshark, TShark"],
  ["Systems", "Ubuntu and Windows hardening, VMware, VirtualBox, Docker"],
  ["Code", "Python, JavaScript, React Native, Git"],
];

export const attacks = [
  ["Port scan", "Yes", "No"],
  ["SSH password guessing", "Yes", "No"],
  ["FTP password guessing", "No", "No"],
  ["vsftpd backdoor", "Yes", "No"],
  ["SQL injection", "Yes", "No"],
];
export const rules = [
  ["SSH brute force", "Every single failed SSH login"],
  ["Port scan", "A change in the host’s own listening ports"],
  ["FTP brute force", "Events from a different FTP server"],
  ["Root login", "Any user’s login session"],
];

// From the README of splunk-siem-lab: the highest normal values over 200 generated days.
export const tuning = [
  ["One account logging in to many computers", "5 servers in 15 minutes", "8 servers"],
  ["Login after many failures", "11 failed logins in 30 minutes", "20 failures"],
];

export const smaller = [
  { name: "ThreatIQ", url: "https://github.com/rajul97/ThreatIQ", text: "Looks up a suspicious address, file hash or log line and drafts a report with AI help. Python and Flask, in development." },
  { name: "Network Traffic Analyzer", url: "https://github.com/rajul97/Network-Traffic-Analyzer", text: "Watches live traffic for port scans and SYN floods. Python and Scapy." },
  { name: "MFA login", url: "https://github.com/rajul97/MFA", text: "One-time codes, backup codes and rate limiting. Python." },
];

export const experience = [
  { role: "Customer Assistant, part-time", org: "Tesco, London", when: "May 2026 to now" },
  { role: "Associate Security Consultant, internship", org: "Seth Champaran House", when: "Jul to Sep 2025", what: "Web security checks and hardening" },
  { role: "Associate Security Consultant, internship", org: "Diaas", when: "Apr to Jun 2025", what: "Identity and access management" },
  { role: "Frontend Developer", org: "WebMobril Gaming Studioz, India", when: "Feb to Aug 2024", what: "React Native apps" },
  { role: "Data Associate", org: "Relay Human Cloud, India", when: "Jul to Dec 2023" },
];
export const education = [
  { role: "MSc Cybersecurity and Digital Forensics", org: "University of Wales Trinity Saint David, London", when: "Feb 2026 to 2027, expected" },
  { role: "B.Tech Computer Science", org: "Medi-Caps University, India", when: "2019 to 2023", what: "Cloud Technology and Information Security, CGPA 7.9 out of 10" },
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
