// Mumbai Metro: draw lines between stations and carry people before the platforms are full. An own small game about lines, made up from start to end.
export const W = 100, H = 70, KINDS = ['circle', 'square', 'triangle', 'star', 'drop'], NAMES = ['Vada Pav Chowk', 'Traffic Naka', 'Chai Junction', 'Monsoon Road', 'Cutting Corner', 'Selfie Point', 'Khau Galli', 'Lost Umbrella', 'Jugaad Nagar', 'Two More Minutes', 'Cricket Maidan', 'Broken Lift', 'Samosa Circle', 'Old Cinema', 'New Cinema', 'Sea Breeze', 'Pigeon Square', 'Late Again', 'Window Seat', 'Last Stop'];
export const FULL = 7, PATIENCE = 24, SEATS = 6, SPEED = 9, WEEK = 45, STOPS = 20;
// tall: the same city, turned for a phone
export function city(r = Math.random, tall = false) { const g = { r, tall, t: 0, stops: [], lines: [[], [], []], trains: [], spare: 1, tunnels: 3, carried: 0, news: [], over: false, id: 0, gift: null, week: 1, born: 0, come: 0, names: [...NAMES].sort(() => r() - 0.5) }; for (const [k, x, y] of [[0, 34, 26], [1, 62, 28], [2, 48, 50]]) put(g, k, ...flip(g, x + (r() - 0.5) * 8, y + (r() - 0.5) * 6)); return g; }
const flip = (g, x, y) => (g.tall ? [y, x] : [x, y]);
const put = (g, kind, x, y) => { g.stops.push({ i: g.stops.length, kind, x, y, west: bank(g, x, y) < 0, wait: [], hot: 0, name: g.names[g.stops.length] }); };
// The creek runs across the whole map. bank: how far a point is from its middle
export const creek = (y) => 72 + Math.sin(y / 9) * 5;
export const bank = (g, x, y) => (g.tall ? y - creek(x) : x - creek(y));
export const crosses = (a, b) => a.west !== b.west;
export const bridges = (g) => g.lines.reduce((s, l) => s + pairs(l).filter(([a, b]) => crosses(g.stops[a], g.stops[b])).length, 0);
export const pairs = (l) => l.slice(1).map((b, i) => [l[i], b]);
export function grow(g) { for (let k = 0; k < 60; k++) { const n = g.stops.length, wide = Math.min(1, 0.45 + n * 0.05), [x, y] = flip(g, 50 + (g.r() - 0.5) * 90 * wide, 35 + (g.r() - 0.5) * 60 * wide); if (Math.abs(bank(g, x, y)) < 5 || g.stops.some((s) => Math.hypot(s.x - x, s.y - y) < 11.5)) continue; const u = g.r(), kind = n === 6 ? 3 : n === 11 ? 4 : u < 0.5 ? 0 : u < 0.78 ? 1 : u < 0.94 ? 2 : n > 6 ? 3 : 1; put(g, kind, x, y); g.news.push(['stop', n]); return true; } return false; }
// A line is a list of stations. A line that ends where it began is a ring.
export function draw(g, i, path) { const l = path.filter((s, k) => s !== path[k - 1]); if (l.length < 2 || i >= g.lines.length) return 'short'; const ring = l.length > 3 && l[0] === l.at(-1); if (new Set(l).size !== l.length - (ring ? 1 : 0)) return 'twice'; const old = g.lines[i]; g.lines[i] = l; if (bridges(g) > g.tunnels) { g.lines[i] = old; return 'bridge'; } for (const t of g.trains.filter((t) => t.line === i)) empty(g, t); if (!g.trains.some((t) => t.line === i)) { if (g.spare) add(g, i); } else for (const t of g.trains.filter((t) => t.line === i)) Object.assign(t, { k: 0, p: 0, d: 1, stay: 0.5 }); return 'ok'; }
export function wipe(g, i) { for (const t of g.trains.filter((t) => t.line === i)) { empty(g, t); g.spare++; } g.trains = g.trains.filter((t) => t.line !== i); g.lines[i] = []; }
const empty = (g, t) => { const s = g.stops[t.seen ?? 0]; s.wait.push(...t.on); t.on = []; };
export function add(g, i) { if (!g.spare || g.lines[i].length < 2) return false; const n = g.trains.filter((t) => t.line === i).length; if (n >= 4) return false; g.spare--; const l = g.lines[i], k = n % 2 && !isRing(l) ? l.length - 1 : 0; g.trains.push({ id: g.id++, line: i, k, p: 0, d: k ? -1 : 1, on: [], stay: 0.5, seen: l[k] }); return true; }
export const isRing = (l) => l.length > 3 && l[0] === l.at(-1);
// Which kinds of station can be reached from a line, and after how many changes
export function ways(g) { const kinds = g.lines.map((l) => new Set(l.map((s) => g.stops[s].kind))), out = g.lines.map((l, i) => KINDS.map((_, k) => (kinds[i].has(k) ? 0 : 9))); for (let n = 1; n < g.lines.length + 1; n++) for (let i = 0; i < g.lines.length; i++) for (let j = 0; j < g.lines.length; j++) if (i !== j && g.lines[i].some((s) => g.lines[j].includes(s))) KINDS.forEach((_, k) => { if (out[j][k] + 1 < out[i][k]) out[i][k] = out[j][k] + 1; }); return out; }
function stop(g, t) {
  const l = g.lines[t.line], s = g.stops[l[t.k]], w = (g.map ??= ways(g)); t.seen = s.i; let moved = 0; const stay = [];
  for (const p of t.on) { if (s.kind === p) { g.carried++; moved++; } else if (w[t.line][p] > 0 && g.lines.some((q, j) => j !== t.line && q.includes(s.i) && w[j][p] < w[t.line][p])) { s.wait.push(p); moved++; } else stay.push(p); } t.on = stay;
  const left = []; for (const p of s.wait) { if (t.on.length < SEATS && w[t.line][p] < 9 && !g.lines.some((q, j) => j !== t.line && q.includes(s.i) && w[j][p] < w[t.line][p])) { t.on.push(p); moved++; } else left.push(p); } s.wait = left; t.stay = 0.35 + moved * 0.12; if (moved) g.news.push(['stopat', s.i]);
}
export function step(g, dt) {
  if (g.over || g.gift) return g; g.t += dt; g.map = ways(g); g.born -= dt; g.come -= dt;
  if (g.born <= 0 && g.stops.length < STOPS) { if (g.t > 1) grow(g); g.born = 15 + g.stops.length * 0.7; }
  if (g.come <= 0) { const s = g.stops[Math.floor(g.r() * g.stops.length)], ks = [...new Set(g.stops.map((q) => q.kind))].filter((k) => k !== s.kind); s.wait.push(ks[Math.floor(g.r() * ks.length)]); g.come = Math.max(0.1, 2.8 * Math.exp(-g.t / 170)) * (0.6 + g.r() * 0.8); }
  for (const s of g.stops) { if (s.wait.length > FULL) s.hot += dt * (1 + (s.wait.length - FULL) * 0.06); else s.hot = Math.max(0, s.hot - dt * 1.5); if (s.hot >= PATIENCE) { g.over = true; g.full = s.i; } }
  for (const t of g.trains) { if (t.stay > 0) { t.stay -= dt; if (t.stay <= 0) turn(g, t); continue; } const l = g.lines[t.line], a = g.stops[l[t.k]], b = g.stops[l[t.k + t.d]], d = Math.hypot(a.x - b.x, a.y - b.y); t.p += (SPEED * dt) / d; if (t.p >= 1) { t.k += t.d; t.p = 0; if (isRing(l)) { if (t.k === l.length - 1) t.k = 0; else if (t.k < 0) t.k = l.length - 2; } stop(g, t); } }
  if (g.t >= g.week * WEEK) { g.week++; g.spare++; g.gift = g.lines.length < 6 && g.week % 2 === 0 ? ['line', 'tunnel'] : ['train', 'tunnel']; g.news.push(['week']); } return g;
}
const turn = (g, t) => { const l = g.lines[t.line]; if (isRing(l)) { if (t.d < 0 && t.k === 0) t.k = l.length - 1; return; } if (t.k + t.d < 0 || t.k + t.d >= l.length) t.d = -t.d; };
export function take(g, k) { if (!g.gift?.includes(k)) return false; g.gift = null; if (k === 'line') g.lines.push([]); if (k === 'tunnel') g.tunnels += 2; if (k === 'train') g.spare++; return true; }
export const place = (g, t) => { const l = g.lines[t.line], a = g.stops[l[t.k]], b = g.stops[l[t.k + t.d]] ?? a; return [a.x + (b.x - a.x) * t.p, a.y + (b.y - a.y) * t.p, Math.atan2(b.y - a.y, b.x - a.x)]; };
