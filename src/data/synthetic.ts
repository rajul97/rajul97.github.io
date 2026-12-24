// Invented data for demonstration. example.com users and documentation IP ranges only.
export type SignIn = { time: string; user: string; ip: string; result: "0" | "50126" };

const u = (n: number) => `user${String(n).padStart(2, "0")}@example.com`;
export const SPRAY_IP = "203.0.113.45";
export const OFFICE_IP = "198.51.100.20";

export const signIns: SignIn[] = [
  { time: "08:52:10", user: u(1), ip: OFFICE_IP, result: "0" },
  ...Array.from({ length: 10 }, (_, i): SignIn => ({
    time: `09:0${Math.floor((i * 52) / 60)}:${String((i * 52) % 60).padStart(2, "0")}`,
    user: u(i + 1), ip: SPRAY_IP, result: i === 6 ? "0" : "50126",
  })),
  { time: "09:12:04", user: u(3), ip: OFFICE_IP, result: "50126" },
  { time: "09:12:31", user: u(3), ip: OFFICE_IP, result: "50126" },
  { time: "09:13:02", user: u(3), ip: OFFICE_IP, result: "0" },
  { time: "09:20:45", user: u(5), ip: OFFICE_IP, result: "0" },
];

/** Failed sign-ins grouped by source IP. All failures here fall in one 10-minute bin per IP. */
export function failuresByIp() {
  const m = new Map<string, { accounts: Set<string>; attempts: number }>();
  for (const s of signIns) {
    if (s.result !== "50126") continue;
    const e = m.get(s.ip) ?? { accounts: new Set<string>(), attempts: 0 };
    e.accounts.add(s.user); e.attempts++; m.set(s.ip, e);
  }
  return [...m].map(([ip, e]) => ({ ip, accounts: e.accounts.size, attempts: e.attempts }));
}

export const sprayIps = (threshold: number) => failuresByIp().filter(r => r.accounts >= threshold).map(r => r.ip);

export type Severity = "High" | "Medium" | "Low";
export type Incident = { id: string; title: string; severity: Severity; time: string; account: string; ip: string; source: string; summary: string; events: [string, string][]; related: string[]; verdict: string };
export const incidents: Incident[] = [
  { id: "DEMO-104", title: "Password spray with one success", severity: "High", time: "09:07", account: "user07@example.com", ip: SPRAY_IP, source: "Sign-in logs",
    summary: "One address tried ten accounts in under eight minutes. Nine failed and user07 signed in.",
    events: [["09:00:00", "First failure: user01, wrong password"], ["09:05:12", "Successful sign-in: user07"], ["09:07:48", "Last failure: user10"], ["09:08:10", "Rule fires: 9 failing accounts, threshold 5"]],
    related: ["DEMO-105"], verdict: "True positive. Escalate, reset the password, revoke sessions and block the address." },
  { id: "DEMO-105", title: "Inbox forwarding rule created", severity: "High", time: "09:16", account: "user07@example.com", ip: SPRAY_IP, source: "Mailbox audit",
    summary: "The account from DEMO-104 created a rule that forwards mail outside the organisation.",
    events: [["09:05:12", "Successful sign-in from the spray address"], ["09:16:03", "New inbox rule: forward all mail"]],
    related: ["DEMO-104"], verdict: "True positive. Remove the rule and treat both incidents as one compromise." },
  { id: "DEMO-106", title: "Repeated failures, one user", severity: "Low", time: "09:13", account: "user03@example.com", ip: OFFICE_IP, source: "Sign-in logs",
    summary: "Two wrong passwords and then a success from the usual office address.",
    events: [["09:12:04", "Wrong password"], ["09:12:31", "Wrong password"], ["09:13:02", "Successful sign-in"]],
    related: [], verdict: "Benign. A typing mistake; close with a note." },
  { id: "DEMO-107", title: "Port scan against a lab server", severity: "Medium", time: "10:02", account: "none", ip: "192.0.2.44", source: "Firewall",
    summary: "One internal host contacted 60 ports on a server in 20 seconds.",
    events: [["10:02:00", "First connection attempt, port 21"], ["10:02:20", "60 distinct ports reached"], ["10:05:00", "Host owner confirms a scheduled scan"]],
    related: [], verdict: "Benign true positive. The activity was real but authorised; record the scan window." },
  { id: "DEMO-108", title: "Office document started a script host", severity: "Medium", time: "11:31", account: "user09@example.com", ip: "192.0.2.61", source: "Process events",
    summary: "A word processor launched a script host with a long encoded command.",
    events: [["11:29:40", "Attachment opened from an external sender"], ["11:31:07", "Script host started by the word processor"], ["11:31:30", "Outbound connection blocked by the proxy"]],
    related: [], verdict: "Needs investigation. Isolate the device, keep the attachment and check who else received it." },
];
