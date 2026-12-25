"use client";
import { useState, type ReactNode } from "react";

/** Every clue comes from the practice email and headers in my GitHub write-up. */
const CLUES = {
  sender: ["The sender", "paypa1.com uses the number 1 in place of the letter l. The name says PayPal, the address doesn’t."],
  checks: ["The email checks", "SPF, DKIM and DMARC all failed. The server wasn’t allowed to send for this domain, and there was no valid signature."],
  grammar: ["The grammar", "“On suspended” is a slip you wouldn’t expect in a real account notice."],
  hurry: ["The deadline", "A 24-hour limit pushes people to act before they think."],
  link: ["The link", "It goes to secure-paypa1.com, another look-alike, and it isn’t even encrypted."],
} as const;
type Clue = keyof typeof CLUES;
const ALL = Object.keys(CLUES) as Clue[];

export default function Investigate() {
  const [found, setFound] = useState<Clue[]>([]), [answer, setAnswer] = useState<"phishing" | "safe" | null>(null);
  const find = (id: Clue) => setFound(f => f.includes(id) ? f : [id, ...f]);
  const Spot = ({ id, children }: { id: Clue; children: ReactNode }) => <button type="button" className="spot" aria-pressed={found.includes(id)} onClick={() => find(id)}>{children}</button>;
  const left = ALL.length - found.length;
  return (
    <div className="case">
      <div className="email" role="group" aria-label="Practice phishing email">
        <dl>
          <div><dt>From</dt><dd>PayPal Security {Spot({ id: "sender", children: "support@paypa1.com" })}</dd></div>
          <div><dt>Subject</dt><dd>Urgent Action Required: Account Suspension Notice</dd></div>
          <div><dt>Checks</dt><dd>{Spot({ id: "checks", children: "spf=fail; dkim=fail; dmarc=fail" })}</dd></div>
        </dl>
        <p>Dear Customer,</p>
        <p>We have detected unusual activity in your PayPal account. For your security, your account is {Spot({ id: "grammar", children: "temporarily on suspended" })}.</p>
        <p>To restore access, please verify your account information {Spot({ id: "hurry", children: "within 24 hours" })} by clicking the link below:</p>
        <p>Verify Now: {Spot({ id: "link", children: "http://secure-paypa1.com/account-update" })}</p>
        <p>PayPal Security Team</p>
      </div>
      <div className="notes">
        <h4>{found.length ? left ? `${found.length} of ${ALL.length} clues found` : "You found all five" : "Can you spot what’s wrong?"}</h4>
        {!found.length && <p>There are five clues. The link in this copy is safe to click.</p>}
        <ul aria-live="polite">{found.map(id => <li key={id}><strong>{CLUES[id][0]}</strong><span>{CLUES[id][1]}</span></li>)}</ul>
        {left > 0 && <button type="button" className="reveal" onClick={() => setFound(f => [...f, ...ALL.filter(id => !f.includes(id))])}>Show me the clues</button>}
        <div className="verdict">
          <p id="verdict-q">So, what’s your verdict?</p>
          <div role="group" aria-labelledby="verdict-q">
            <button type="button" className="pill" aria-pressed={answer === "phishing"} onClick={() => setAnswer("phishing")}>Phishing</button>
            <button type="button" className="pill" aria-pressed={answer === "safe"} onClick={() => setAnswer("safe")}>Looks fine</button>
          </div>
          <div role="status">{answer && <p>{answer === "phishing" ? "I agree." : "I’d say phishing."} I would block both domains, find and remove the email from other inboxes, and reset the password of anyone who clicked.</p>}</div>
        </div>
      </div>
    </div>
  );
}
