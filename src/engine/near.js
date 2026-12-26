// ============ IS IT WITHIN REACH? ============
// `within(dx, dy, r)` is exactly `Math.hypot(dx, dy) <= r` (r >= 0), without the call: Math.hypot is a slow
// library function in every engine (in WebKit a call out of compiled code), and a late wave asks this tens of
// thousands of times a tick. The squares decide it; only a pair within a hair of the rim is asked the long way,
// so the answer is bit for bit the old one and a battle plays out the same.
export const within = (dx, dy, r) => {
  const q = dx * dx + dy * dy, rr = r * r;
  if (q < rr * 0.999999999999) return true;
  if (q > rr * 1.000000000001) return false;
  return Math.hypot(dx, dy) <= r;
};
