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
