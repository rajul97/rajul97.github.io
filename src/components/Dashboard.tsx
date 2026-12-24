import { failuresByIp, signIns, SPRAY_IP } from "@/data/synthetic";

export default function Dashboard() {
  const failed = signIns.filter(s => s.result === "50126").length;
  const max = Math.max(...failuresByIp().map(r => r.accounts));
  return (
    <div className="panel">
      <p className="flag">Synthetic demo. Not real alerts and not my statistics.</p>
      <dl className="tiles">
        <div><dt>Sign-in events</dt><dd>{signIns.length}</dd></div>
        <div><dt>Failed</dt><dd>{failed}</dd></div>
        <div><dt>Succeeded</dt><dd>{signIns.length - failed}</dd></div>
      </dl>
      <h3>Failing accounts per source address</h3>
      {failuresByIp().map(r => (
        <div key={r.ip} className="bar">
          <span>{r.ip}</span>
          <i style={{ width: `${(r.accounts / max) * 100}%`, background: r.ip === SPRAY_IP ? "#ffb454" : "#7cacff" }} />
          <b>{r.accounts}</b>
        </div>
      ))}
      <h3>Alert queue</h3>
      <p><strong className="warn">High:</strong> password spray from {SPRAY_IP}, followed by a successful sign-in for user07@example.com.</p>
    </div>
  );
}
