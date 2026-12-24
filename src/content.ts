// Every claim here needs evidence. Do not add numbers, skills or results without it.
export const profile = {
  name: "Rajul Gupta",
  headline: "I'm looking for my first SOC analyst job.",
  line: "MSc Cybersecurity student in London, CompTIA Security+ certified. I build security labs and investigate what the logs show. Available from February 2027.",
  email: "rajul.gupta.security@gmail.com",
  linkedin: "https://linkedin.com/in/rajulgupta-cybersecurity/",
  github: "https://github.com/rajul97",
  cv: "/Rajul_Gupta_CV.pdf",
};

export const projects = [
  {
    title: "Fewer false alarms in Microsoft Sentinel",
    status: "MSc project, in progress",
    text: "Password spray rules can flood an analyst with alerts. I replay Microsoft's rule and tuned versions over the same sign-in logs from my own test tenant, to see what tuning removes and what it might hide.",
    tools: "Microsoft Sentinel, KQL, Entra ID",
  },
  {
    title: "Home SOC lab",
    status: "Completed lab",
    text: "I attacked practice machines from Kali Linux, sent the alerts from Wazuh to Splunk, wrote four detection rules and built a dashboard.",
    tools: "Splunk, Wazuh, Kali Linux, MITRE ATT&CK",
    link: "https://github.com/rajul97/home-soc-lab",
    shot: { src: "/shots/splunk.webp", w: 1200, h: 445, alt: "Splunk dashboard built from Wazuh alerts" },
  },
  {
    title: "Find it, fix it, check it again",
    status: "Completed lab",
    text: "I scanned three virtual machines, found that SSH accepted passwords, hardened Ubuntu and Windows 10, then scanned again to confirm the fix.",
    tools: "Nmap, Ubuntu, Windows 10, VMware",
    link: "https://github.com/rajul97/SecureLab-Lite-1",
    shot: { src: "/shots/ssh.webp", w: 824, h: 612, alt: "Terminal showing SSH password login turned off" },
  },
];

export const experience = [
  { role: "Customer Assistant, part-time", org: "Tesco", when: "May to Oct 2026" },
  { role: "Associate Security Consultant, internship", org: "Seth Champaran House", when: "Jul to Sep 2025", what: "Web security checks and hardening" },
  { role: "Associate Security Consultant, internship", org: "Diaas", when: "Apr to Jun 2025", what: "Identity and access management" },
  { role: "Frontend Developer", org: "WebMobril Gaming Studioz", when: "Feb to Sep 2024", what: "React Native apps" },
  { role: "Data Associate", org: "Relay Human Cloud", when: "Jul to Dec 2023" },
];

export const education = [
  { role: "MSc Cybersecurity and Digital Forensics", org: "University of Wales Trinity Saint David, London", when: "Feb 2026 to Feb 2027" },
  { role: "B.Tech, Cloud Technology and Information Security", org: "Medi-Caps University, India", when: "2019 to 2023", what: "CGPA 7.9 out of 10" },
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
