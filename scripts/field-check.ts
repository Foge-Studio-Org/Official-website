// Self-check for src/lib/field.ts: a stirred field must settle without overshooting (no "bounce").
// Run: node scripts/field-check.ts
import { Field } from "../src/lib/field.ts";

function run(params?: [number, number, number]) {
  const f = new Field();
  f.resize(400, 200, 10, 10);
  for (let i = 0; i < 6; i++) f.inject(150 + i * 10, 100, 25, 0, 60, 2); // a quick sideways stroke
  const i = f.at(20, 10);
  let peak = 0, crossings = 0, prev = 0, settled = -1;
  for (let t = 0; t < 600; t++) {
    params ? f.step(1, ...params) : f.step(1);
    const x = f.ox[i];
    if (Math.abs(x) > Math.abs(peak)) peak = x;
    if (t > 0 && Math.sign(x) !== Math.sign(prev) && Math.abs(prev) > Math.abs(peak) * 0.02) crossings++;
    if (settled < 0 && t > 10 && Math.abs(x) < Math.abs(peak) * 0.02) settled = t;
    prev = x;
  }
  return { peak: +peak.toFixed(2), crossings, settleMs: Math.round(settled * 16.7) };
}

const now = run();
const old = run([0.03, 0.085, 0.2]);
console.log("new tuning", now, "| old tuning", old);
console.assert(now.crossings === 0, "new tuning overshoots");
console.assert(old.crossings > now.crossings, "old tuning should bounce more");
