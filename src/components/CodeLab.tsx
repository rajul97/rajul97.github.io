"use client";
import { useState } from "react";

type Part = { from: number; to: number; plain: string; why: string };
type Sample = { name: string; origin: string; link?: [string, string]; code: string; parts: Part[] };
const samples: Sample[] = [
  { name: "Python", origin: "From my repository, shortened", link: ["Network Traffic Analyzer", "https://github.com/rajul97/Network-Traffic-Analyzer"],
    code: `def detect_suspicious_activity(packet):
    if packet.haslayer(scapy.IP) and packet.haslayer(scapy.TCP):
        src_ip = packet[scapy.IP].src
        dst_port = packet[scapy.TCP].dport
        flags = packet[scapy.TCP].flags

        if flags == 2:  # SYN flag
            syn_count[src_ip] += 1
            if syn_count[src_ip] > config.SYN_THRESHOLD:
                logger.log_suspicious_activity(alert_message)

        port_scans[src_ip].add(dst_port)
        if len(port_scans[src_ip]) > config.PORT_SCAN_THRESHOLD:
            logger.log_suspicious_activity(alert_message)`,
    parts: [
      { from: 2, to: 5, plain: "Keep only TCP packets, then read who sent the packet and which port it wants.", why: "Source and destination port are the minimum needed to describe a connection attempt." },
      { from: 7, to: 10, plain: "Count connection requests from each address and log when there are too many.", why: "A flood of SYN packets can exhaust a server. A limit here: the count never resets, so a busy but honest host would cross it in time." },
      { from: 12, to: 14, plain: "Remember every different port each address has tried.", why: "One address touching many ports is how a port scan looks on the wire." },
    ] },
  { name: "Wazuh rule", origin: "From my home SOC lab", link: ["Home SOC lab", "https://github.com/rajul97/home-soc-lab"],
    code: `<rule id="100001" level="10">
  <if_sid>5716</if_sid>
  <description>SSH Brute Force Attack Detected</description>
</rule>

<rule id="100004" level="12">
  <if_sid>5501</if_sid>
  <description>Root Login Detected</description>
</rule>`,
    parts: [
      { from: 1, to: 4, plain: "Raise a level 10 alert whenever Wazuh's own rule 5716, a failed SSH login, matches.", why: "It makes failed logins stand out. The limit: it fires on a single failure, so it needs a frequency condition before it truly detects brute force." },
      { from: 6, to: 9, plain: "Raise a level 12 alert when a login session is opened.", why: "The name says root, but the parent rule covers any session. Checking for the root user is the next improvement." },
    ] },
  { name: "KQL", origin: "Teaching example written for this page", link: ["Query explorer", "#explorer"],
    code: `SigninLogs_Demo
| where ResultType == "50126"
| summarize Accounts = dcount(UserPrincipalName), Attempts = count()
    by IPAddress, bin(TimeGenerated, 10m)
| where Accounts >= 5`,
    parts: [
      { from: 1, to: 2, plain: "Start from sign-in records and keep wrong-password failures.", why: "Result code 50126 means an invalid user name or password." },
      { from: 3, to: 4, plain: "For each address and ten-minute window, count different accounts and total attempts.", why: "A spray touches many accounts a few times each. Counting accounts, not attempts, is what separates it from one forgetful user." },
      { from: 5, to: 5, plain: "Keep windows where five or more accounts failed.", why: "The threshold is the tuning choice. Lower catches more and creates more noise." },
    ] },
  { name: "PowerShell", origin: "Teaching example, I am still learning this",
    code: `$since = (Get-Date).AddHours(-24)
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = $since } |
  Group-Object { $_.Properties[19].Value } |
  Where-Object Count -ge 10 |
  Sort-Object Count -Descending |
  Select-Object Count, Name`,
    parts: [
      { from: 1, to: 2, plain: "Read failed logons, event 4625, from the last day of the Windows Security log.", why: "Failed logons are the first place to look for password guessing on a Windows host." },
      { from: 3, to: 4, plain: "Group them by source address and keep addresses with ten or more failures.", why: "Grouping turns thousands of events into a short list to check." },
      { from: 5, to: 6, plain: "Show the busiest addresses first.", why: "Analysts work from the top of the list." },
    ] },
  { name: "Network check", origin: "Commands from my SecureLab Lite lab", link: ["SecureLab Lite", "https://github.com/rajul97/SecureLab-Lite-1"],
    code: `# before hardening
nmap -sV -T4 -p 22,3389 192.168.56.10-11
nmap -p 22 --script ssh-auth-methods 192.168.56.10
#  Supported authentication methods: publickey, password

# after hardening: only publickey is offered`,
    parts: [
      { from: 2, to: 2, plain: "Ask two lab machines which service versions answer on SSH and Remote Desktop.", why: "You cannot protect a service you do not know is open. The addresses are private to an isolated lab." },
      { from: 3, to: 4, plain: "Ask the SSH server which login methods it accepts.", why: "Accepting passwords leaves it open to guessing." },
      { from: 6, to: 6, plain: "Run the same check again after the change.", why: "A fix counts only after a second scan confirms it." },
    ] },
];

const TOKEN = /(#.*$)|("[^"]*"|'[^']*')|(\b(?:def|if|and|for|in|return|where|summarize|by|extend|project|rule|if_sid|description)\b|\b(?:Get|Group|Where|Sort|Select)-\w+|\bnmap\b)|(\b\d+m?\b)/g;
function highlight(line: string) {
  const out: React.ReactNode[] = []; let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    out.push(line.slice(last, m.index));
    out.push(<span key={m.index} className={m[1] ? "t-c" : m[2] ? "t-s" : m[3] ? "t-k" : "t-n"}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  return [...out, line.slice(last)];
}

export default function CodeLab() {
  const [s, setS] = useState(0);
  const [p, setP] = useState(0);
  const sample = samples[s], part = sample.parts[p];
  return (
    <div className="codelab">
      <div role="group" aria-label="Code samples" className="tabs">
        {samples.map((x, i) => <button key={x.name} type="button" aria-pressed={i === s} data-sfx="select" onClick={() => { setS(i); setP(0); }}>{x.name}</button>)}
      </div>
      <pre tabIndex={0} aria-label={`${sample.name} code`}><code>{sample.code.split("\n").map((l, i) => <span key={i} className={i + 1 >= part.from && i + 1 <= part.to ? "ln on" : "ln"}><i aria-hidden="true">{i + 1}</i>{highlight(l)}{"\n"}</span>)}</code></pre>
      <div className="explain">
        <p className="muted">{sample.origin}{sample.link && <>. <a href={sample.link[1]}>{sample.link[0]}</a></>}</p>
        <div role="group" aria-label="Parts of this code" className="parts">
          {sample.parts.map((x, i) => <button key={x.from} type="button" aria-pressed={i === p} data-sfx="select" onClick={() => setP(i)}>{x.from === x.to ? `Line ${x.from}` : `Lines ${x.from} to ${x.to}`}</button>)}
        </div>
        <div aria-live="polite"><p><strong>{part.plain}</strong></p><p>{part.why}</p></div>
      </div>
    </div>
  );
}
