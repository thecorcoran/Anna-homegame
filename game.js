// First Winter, a game by Anna: walk the triangle, keep the stove lit, cook, plant, visit, and get home by dark.
const DAY = 220, WEEKS = [
  ['Michaelmas', 'Sep 29'], ['St. Teresa of Ávila', 'Oct 15'], ['All Souls', 'Nov 2'], ['Martinmas', 'Nov 11'], ['St. Cecilia', 'Nov 22'], ['First Sunday of Advent', 'Nov 29'],
  ['St. Nicholas', 'Dec 6'], ['Christmas', 'Dec 25'], ['Holy Innocents', 'Dec 28'], ['Epiphany', 'Jan 6'], ['St. Anthony of the Desert', 'Jan 17'], ['Conversion of St. Paul', 'Jan 25']];
const BURN = [2, 2, 3, 3, 4, 5, 5, 6, 6, 8, 7, 6];   // dry logs the stove wants each week
const DRAIN = [1, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5];  // the long dark
// The place, traced from a sketch. Points are in sketch pixels; at() turns them into game units.
const at = q => q.map(([x, y]) => [(x - 400) * 2.6, (y - 900) * 2.6]);
const LAND = [[-274, -1315], [-97, -941], [84, -579], [262, -147], [417, 396], [611, 992], [745, 1480], [-697, 1480], [-665, 1046], [-608, 527], [-551, 6], [-510, -511], [-422, -978], [-369, -1449]]; // the road down one side, the tracks down the other
const RAIL = at([[-1420, -2542], [-420, -700], [170, 60], [332, 376], [400, 520], [470, 660], [540, 830], [600, 1040], [675, 1270], [730, 1490], [900, 2300], [1290, 4300], [1500, 5500]]);
const ROAD = at([[290, -300], [232, 340], [212, 520], [178, 700], [162, 900], [140, 1100], [118, 1300], [60, 2100]]), CROSS = at([[-700, -330], [170, 235], [370, 394], [1300, 1000]]);
const HOUSE = { x: -265, y: 510, r: 58 }, SHED = { x: -90, y: 330, r: 40 }, BARN = { x: 215, y: 610, r: 60 }, GARDEN = { x: -40, y: 760 }, APPLE = { x: -300, y: 760, r: 14 }, GATE = { x: -440, y: 690 };
const nearOn = (path, x, y, closed) => { let b = { d: 1e9 }, run = 0; for (let i = 0; i < path.length - (closed ? 0 : 1); i++) { const [ax, ay] = path[i], [bx, by] = path[(i + 1) % path.length], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (L * L))), px = ax + dx * t, py = ay + dy * t, d = Math.hypot(x - px, y - py); if (d < b.d) b = { d, x: px, y: py, s: run + t * L, nx: -dy / L, ny: dx / L }; run += L; } return b; };
const inLand = (x, y) => { let c = false; for (let i = 0, j = LAND.length - 1; i < LAND.length; j = i++) { const [ax, ay] = LAND[i], [bx, by] = LAND[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) c = !c; } return c; };
const inside = (x, y, pad) => inLand(x, y) && nearOn(LAND, x, y, true).d >= pad;
const keepIn = (x, y, pad) => { for (let i = 0; i < 4 && !inside(x, y, pad - 0.5); i++) { const e = nearOn(LAND, x, y, true); x = e.x + e.nx * pad; y = e.y + e.ny * pad; } return [x, y]; };
const onRail = s => { for (let i = 0; i < RAIL.length - 1; i++) { const [ax, ay] = RAIL[i], [bx, by] = RAIL[i + 1], L = Math.hypot(bx - ax, by - ay); if (s <= L || i === RAIL.length - 2) return { x: ax + (bx - ax) * s / L, y: ay + (by - ay) * s / L, a: Math.atan2(by - ay, bx - ax) }; s -= L; } };
const railGap = p => nearOn(RAIL, p.x, p.y).d, TRAIN_IN = nearOn(RAIL, LAND[0][0], LAND[0][1]).s - 700, TRAIN_OUT = nearOn(RAIL, 520, 1020).s + 2100;
const trainNear = () => { const g = state; if (!g.train) return false; for (let i = 0; i < 7; i++) { const c = onRail(g.train.s - i * 188); if (dist(c.x, c.y, g.p.x, g.p.y) < 520) return true; } return false; };
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const KIND = {
  fir: { hp: 8, scale: 2.7, gap: 2.8, r: 17, stack: 'fir', gives: 'green', n: 5, name: 'green fir' },
  snag: { hp: 6, scale: 2.8, gap: 3.4, r: 13, stack: 'snag', gives: 'dry', n: 6, name: 'dead fir' },
  cedar: { hp: 7, scale: 2.6, gap: 2.6, r: 18, stack: 'cedar', gives: 'cedar', n: 3, name: 'cedar' },
  maple: { hp: 7, scale: 2.7, gap: 2.9, r: 16, stack: 'maple', gives: 'green', n: 4, name: 'maple' },
  hazel: { hp: 2, scale: 2.5, gap: 2.5, r: 14, stack: 'hazel', gives: 'pole', n: 2, name: 'hazel' } };
const TREE_SPECS = {}; for (const k in KIND) TREE_SPECS[k] = { stack: KIND[k].stack, scale: KIND[k].scale, sliceGap: KIND[k].gap };
const ITEM = { dry: 'split', green: 'greenLog', cedar: 'shake', pole: 'pole', potato: 'food', apple: 'fApple', nut: 'fNut', mushroom: 'fMush', kale: 'fKale', egg: 'fEgg' };
const EDIBLE = { potato: 'potatoes', apple: 'apples', nut: 'hazelnuts', garlic: 'garlic', mushroom: 'chanterelles', kale: 'kale', egg: 'eggs', squash: 'squash', milk: 'milk', jam: 'jam', orange: 'oranges', flour: 'flour', bean: 'dry beans', ham: 'ham', clam: 'clams' };
// The neighbors, and the ground you can walk on outside the fence: [x1, y1, x2, y2, width]
const WALT = { x: -980, y: 640, r: 58, dx: -980, dy: 722 }, NG = { x: -1060, y: 1330, r: 58, dx: -1060, dy: 1412 };
const PATHS = [[-480, 722, -940, 755, 28], [-676, 520, -733, 1040, 44], [-733, 1040, -755, 1340, 44], [-960, 765, -930, 770, 90], [-690, 1340, -1000, 1420, 28], [-1040, 1430, -1010, 1434, 90]];
const DOOR = { x: HOUSE.x, y: HOUSE.y + 82 }, BENCH = { x: BARN.x, y: BARN.y + 88 }, SEEDBOX = { x: GARDEN.x + 100, y: GARDEN.y + 20 }, JOSIE = { x: HOUSE.x + 84, y: HOUSE.y + 104 }, GOAT = { x: BARN.x - 120, y: BARN.y + 40 }, SWING = { x: -390, y: 370, r: 20 }, LITTLE = { x: 110, y: 330, r: 46 }, GARAGE = { x: -418, y: 588, r: 42 }, LADDER = { x: HOUSE.x + 86, y: HOUSE.y - 4 }, STAKES = { x: GARDEN.x - 104, y: GARDEN.y - 24 };
const segD = (q, x, y) => { const dx = q[2] - q[0], dy = q[3] - q[1], t = Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / (dx * dx + dy * dy || 1))), px = q[0] + dx * t, py = q[1] + dy * t; return { d: Math.hypot(x - px, y - py), x: px, y: py }; };
const walkable = (x, y) => { if (inside(x, y, 15.5) || PATHS.some(q => segD(q, x, y).d <= q[4])) return [x, y]; let [bx, by] = keepIn(x, y, 16), bd = dist(x, y, bx, by); for (const q of PATHS) { const e = segD(q, x, y), k = (q[4] - 0.1) / e.d, qx = e.x + (x - e.x) * k, qy = e.y + (y - e.y) * k, d = dist(x, y, qx, qy); if (d < bd) { bd = d; bx = qx; by = qy; } } return [bx, by]; };
let state = null;
const near = (o, r, p = state.p) => dist(p.x, p.y, o.x, o.y) < r;

function newGame() {
  let s = 41; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const trees = [], spot = (y0, y1, pad) => { for (;;) { const y = y0 + rnd() * (y1 - y0), x = -520 + rnd() * 1040; if (inside(x, y, pad)) return [x, y]; } };
  const put = (type, n, y0, y1, edge) => { for (let i = 0, t = 0; i < n && t < 4000; t++) {
    const [x, y] = spot(y0, y1, 34); if (edge && (x < 0 || nearOn(LAND, x, y, true).d > 105)) continue;
    if (trees.some(k => dist(x, y, k.x, k.y) < 80) || [HOUSE, SHED, BARN, GARDEN, APPLE, GATE, SWING, LITTLE, GARAGE].some(b => dist(x, y, b.x, b.y) < 135)) continue;
    trees.push({ type, x, y, hp: KIND[type].hp, a: rnd() * 6.28, wob: 0, fl: 0, wx: 0, wy: 0, nut: type === 'hazel' }); i++; } };
  put('snag', 9, -850, 130); put('maple', 5, -500, 190); put('hazel', 8, -200, 230); put('cedar', 8, -900, 120); put('fir', 8, 150, 1000, 1); put('fir', 28, -960, 150);
  const far = []; while (far.length < 80) { const x = -1100 + rnd() * 2300, y = -1500 + rnd() * 2900; if (!inLand(x, y) && nearOn(LAND, x, y, true).d > 40 && nearOn(RAIL, x, y).d > 85 && nearOn(ROAD, x, y).d > 85 && nearOn(CROSS, x, y).d > 85 && !PATHS.some(q => segD(q, x, y).d < q[4] + 50) && dist(x, y, WALT.x, WALT.y) > 170 && dist(x, y, NG.x, NG.y) > 170 && !far.some(f => dist(f.x, f.y, x, y) < 90)) far.push({ x, y, a: rnd() * 6 }); }
  const sticks = []; for (let i = 0; i < 9; i++) { const [x, y] = spot(-700, 150, 40); sticks.push({ k: 'dry', x, y, a: rnd() * 6 }); }
  state = { v: 7, car: { t: 'pickup', c: '#4a7f86', x: 'none' }, gps: '', spd: 0, room: 'house', cash: 10, jars: 4, larder: {}, bolts: 0, stakes: 0, nest: 0, pov: povReady(), pitch: 0, who: 'dad', looks: JSON.parse(JSON.stringify(LOOKS)), scene: 'out', cook: null, built: {}, shakes: 0, swung: false, highest: 0, swungWeek: -1, mode: 'title', w: 0, t: 0, dayLen: DAY, cameraAngle: 0.3, targetCameraAngle: 0.3, camX: HOUSE.x, camY: HOUSE.y, zoom: 1, shake: 0,
    p: { x: HOUSE.x, y: HOUSE.y + 95, a: 1.57, vx: 0, vy: 0, swing: 0, cool: 0, walk: 0 }, kids: [{ n: 'rose', x: HOUSE.x - 45, y: HOUSE.y + 110, a: 0 }, { n: 'ben', x: HOUSE.x - 65, y: HOUSE.y + 130, a: 0 }],
    trees, far, stumps: [], seedlings: [], falling: [], items: sticks, load: [], parts: [], plots: Array.from({ length: 12 }, (_, i) => ({ crop: 'potato', age: 9, x: GARDEN.x - 54 + (i % 4) * 36, y: GARDEN.y - 36 + Math.floor(i / 4) * 36, eat: 0, weed: false })),
    apples: 6, deer: [{ x: -200, y: -200, a: 0, t: 0 }, { x: 60, y: -350, a: 2, t: 2 }], hens: [],
    dry: 5, green: 0, pantry: { potato: 3, apple: 1 }, meals: [], cooked: {}, seed: 'kale', fence: 0, starter: false, goat: false, milked: false, fr: { walt: 0, ng: 0 }, seen: { walt: 0, ng: 0 }, visited: {}, toys: 0, hide: null, played: false, breadWeek: -1, sprouts: 0, peace: 6, roof: 0, posts: 0, poles: 0, barnOpen: false, braced: false, hensIn: false, ruin: false, feasts: 0, sundays: 0, waves: 0, angelus: 0, suppers: 0, smoke: 0, baby: '', names: { rose: 'Rose', ben: 'Ben', josie: 'Josie' }, littles: [], year: 1,
    train: null, trainAt: 12, waved: false, bell: 0, still: 0, prayed: false, wind: 0, rain: [], keys: {}, joy: { x: 0, y: 0 }, held: false, q: ['intro'], over: '' };
  setRoom('house'); makeTeam(); dressCar(); ensure(); mushrooms();
}
const some = (n, k) => `${n} ${n === 1 ? ({ potato: 'potato', apple: 'apple', nut: 'hazelnut', mushroom: 'chanterelle', egg: 'egg', orange: 'orange' }[k] || EDIBLE[k]) : EDIBLE[k]}`;
const total = k => (state.pantry[k] || 0) + (state.larder[k] || 0), food = () => Object.keys(EDIBLE).reduce((a, k) => a + total(k), 0), has = (k, n = 1) => total(k) >= n;
// Taking food uses the shelf first and the larder after
const stock = (k, n) => { const p = state.pantry; if (n >= 0) { p[k] = (p[k] || 0) + n; return; } const a = Math.min(-n, p[k] || 0); p[k] = (p[k] || 0) - a; if (-n > a) state.larder[k] = Math.max(0, (state.larder[k] || 0) + n + a); };
const RAW = Object.keys(EDIBLE).filter(k => k !== 'flour' && k !== 'bean' && k !== 'garlic');
const eat = n => { let got = 0; while (got < n) { const k = RAW.filter(k => total(k)).sort((a, b) => (state.pantry[b] || 0) - (state.pantry[a] || 0))[0]; if (!k) break; stock(k, -1); got++; } return got; };
const friends = () => state.fr.walt + state.fr.ng;
const mushrooms = () => { if (state.w > 5) return; const t = state.trees.filter(t => t.type === 'fir' && t.y < 100); for (let i = 0; i < 5 && t.length; i++) { const f = t[(i * 11 + state.w * 5) % t.length], [x, y] = keepIn(f.x + 34, f.y + 26, 24); state.items.push({ k: 'mushroom', x, y, a: i }); } };
const cap = () => 4 + Math.min(4, state.kids.filter(k => !k.home).length) * 2 + (state.barnOpen ? 4 : 0) + (state.built.wagon ? 5 : 0);
const peace = n => { state.peace = Math.max(0, Math.min(10, state.peace + n)); };
const need = (w = state.w) => BURN[w] + (state.roof < 6 && w > 1 ? 1 : 0) - (state.built.windows ? 1 : 0);
const burst = (x, y, z, c, n, v = 80) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = Math.random() * v; state.parts.push({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 40 + Math.random() * 90, c, l: 0.5 + Math.random() * 0.4 }); } };
// The words change with who is telling it
const say = t => { const w = state.who, N = state.names || {}, as = k => N[k] ? own2(N[k]) : k[0].toUpperCase() + k.slice(1); return String(t).replace(/\b(Rose|Ben|Josie)\b/g, m => as(m === 'Rose' && w === 'rose' ? 'ben' : m === 'Ben' && w === 'ben' ? 'rose' : m.toLowerCase())).replace(/MOM/g, w === 'dad' ? 'Clare' : 'Mom'); };
let toastFn = () => {}; const toast = m => toastFn(say(m));

function tone(freqs, len, type = 'sine', vol = 0.12) {
  if (AudioFX.muted || !AudioFX.ctx) return; const c = AudioFX.ctx, now = c.currentTime;
  for (const [f, d = 0] of freqs) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, now + d); g.gain.linearRampToValueAtTime(vol, now + d + 0.03); g.gain.exponentialRampToValueAtTime(0.0008, now + d + len); o.connect(g); g.connect(c.destination); o.start(now + d); o.stop(now + d + len + 0.05); }
}
const whistle = () => { tone([[311], [370], [466]], 1.5, 'triangle', 0.05); tone([[311, 1.8], [370, 1.8], [466, 1.8]], 0.5, 'triangle', 0.05); };
const bells = () => tone([0, 1, 2].flatMap(i => [[523, i * 1.1], [1046, i * 1.1], [1318, i * 1.1]]), 1.6, 'sine', 0.05);

// What the one button does right here, nearest and most useful first
function context() {
  if (state.scene === 'in') return insideContext();
  if (state.scene === 'drive') return driveContext();
  if (state.mow) return yardContext();
  const g = state, p = g.p, fx = p.x + Math.cos(p.a) * 24, fy = p.y + Math.sin(p.a) * 24;
  { const h = prayContext(); if (h) return h; }
  if (!g.waved && railGap(p) < 300 && trainNear()) return { label: 'Wave!', fn: wave };
  let best = null, bd = 1e9;
  for (const t of g.trees) { const d = dist(fx, fy, t.x, t.y) - KIND[t.type].r; if (d < 40 && d < bd) { if (t.type === 'hazel' && g.w < 3 && !t.nut) continue; bd = d; best = t; } }
  if (best) { if (best.type === 'hazel' && g.w < 3) return { label: 'Shake down nuts', fn: () => { best.nut = false; best.wob = 0.4; drop('nut', best.x, best.y, 2); swing(false); } }; return { label: 'Chop ' + KIND[best.type].name, fn: () => chop(best), rep: true }; }
  if (g.hide && near(g.hide, 48)) return { label: 'Found you!', fn: () => { g.hide = null; peace(1); AudioFX.playFanfare(); toast('Josie shrieks, laughs, and asks to go again. +1 peace'); } };
  if (near(SEEDBOX, 34)) { const S = Object.keys(CROPS).filter(inSeason); return { label: `Seeds: ${CROPS[g.seed].name}. Tap to change`, fn: () => { g.seed = S[(S.indexOf(g.seed) + 1) % S.length]; AudioFX.playPickup(); toast(CROPS[g.seed].tip); } }; }
  const po = g.plots.filter(o => near(o, 30)).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0];
  if (po) {
    if (po.weed) return { label: 'Pull the weeds', rep: true, fn: () => { po.weed = false; burst(po.x, po.y, 4, '#8aa04a', 8); swing(false); } };
    if (TAKE[po.crop] && ripe(po)) return { label: { garlic: 'Pull the garlic', beans: 'Pick the beans', squash: 'Pick the squash' }[po.crop], rep: true, fn: () => { if (po.crop === 'garlic') g.ownGarlic = 1; toast(`${gather(po)} for the kitchen.`); swing(false); } };
    if (po.crop === 'potato' && ripe(po)) return { label: 'Dig potatoes', rep: true, fn: () => { const own = po.own; if (own) g.newPotato = 1; po.crop = null; po.own = 0; drop('potato', po.x, po.y, own ? 3 : 2); burst(po.x, po.y, 4, '#7a5a38', 8); swing(false); } };
    if (po.crop === 'kale' && po.age >= 2) return { label: 'Pick kale', rep: true, fn: () => { po.age = 0; drop('kale', po.x, po.y, 1); if (deepWinter()) g.snowKale = true; swing(false); if (g.w > 7 && g.w < 12) toast('Sweeter after the frost. Grandma was right.'); } };
    if (!po.crop) return asleep() && !(g.built.frame && g.seed === 'kale') ? { label: 'Plant something', fn: () => toast(g.built.frame ? 'Only kale will grow in the cold frame now. Change your seeds.' : 'The ground is asleep until spring. A cold frame would help. See Grandpa’s plans.') } : { label: `Plant ${CROPS[g.seed].name}`, rep: true, fn: () => { Object.assign(po, { crop: g.seed, age: 0, eat: 0, own: 1 }); g.sprouts++; burst(po.x, po.y, 4, '#6db35a', 6); swing(false); if (g.sprouts === 1) toast(CROPS[g.seed].tip); } };
  }
  if (g.apples > 0 && fruit() && near(APPLE, 66)) return { label: 'Pick apples', rep: true, fn: () => { g.apples -= 2; drop('apple', APPLE.x, APPLE.y + 20, 2); swing(false); } };
  if (dist(p.x, p.y, WALT.dx, WALT.dy) < 60) return g.visited.walt ? null : { label: 'Knock at the Lindgrens’', fn: () => visit('walt') };
  if (dist(p.x, p.y, NG.dx, NG.dy) < 60) return g.visited.ng ? null : { label: 'Knock at the Nguyens’', fn: () => visit('ng') };
  if (g.goat && !g.milked && near(GOAT, 60)) return { label: 'Milk Dorcas', fn: milk };
  if (!g.played && !g.hide && josieHere() && near(JOSIE, 40)) return { label: 'Hide and seek with Josie', fn: () => { g.played = true; const S = [[SHED.x + 70, SHED.y - 20], [APPLE.x - 40, APPLE.y - 20], [GARDEN.x + 30, GARDEN.y + 95], [BARN.x + 95, BARN.y + 40], [HOUSE.x - 85, HOUSE.y - 40], [SHED.x - 10, SHED.y - 75], [BARN.x - 60, BARN.y - 95]], q = S[(g.w * 3 + Math.floor(Math.random() * 3)) % 7]; g.hide = { x: q[0], y: q[1] }; toast('You count to ten. Go and find Josie! Listen for giggling.'); } };
  if (!g.barnOpen && !g.ruin && near(BARN, 135)) return { label: 'Open the barn', fn: () => { g.barnOpen = true; AudioFX.playFanfare(); toast('Behind the paint cans: Grandpa’s maul and a wheelbarrow. Trees come down faster, and you can carry 4 more.'); } };
  if (g.barnOpen && !g.ruin && near(ROOMS.barn.at(), 46)) return { label: 'Go in the barn', fn: () => goIn('barn') };
  if (near(ROOMS.shed.at(), 38)) return { label: 'Go in the woodshed', fn: () => goIn('shed') };
  if (near(ROOMS.garage.at(), 42)) return { label: 'Go in the garage', fn: () => goIn('garage') };
  { const f = standContext(); if (f) return f; }
  if (near(PAINTCAN, 30)) return { label: 'Paint the house', fn: () => paintPick(true) };
  if (dist(p.x, p.y, LITTLE.x, LITTLE.y + 68) < 40) return { label: 'Go in Nana and Papa’s house', fn: () => goIn('nana') };
  if (near(DOOR, 50)) return { label: 'Go inside', fn: () => goIn() };
  if (g.roof < 6 && near(LADDER, 46)) return { label: `Patch the roof: ${g.shakes}/${6 - g.roof} shakes`, fn: () => { const p = PLANS[0]; if (short(p)) toast('You need cedar shakes. Fell a cedar, carry it to the woodshed, and split it on the block.'); else { build(p); toast(p.done); } } };
  if (g.fence < 4 && near(STAKES, 46)) return { label: `Deer fence: side ${g.fence + 1} of 4`, fn: () => { if (g.stakes + g.poles < 2) return toast('Each side takes 2 fence posts. Split cedar posts in the woodshed, or use hazel poles.'); const a = Math.min(2, g.stakes); g.stakes -= a; g.poles -= 2 - a; g.fence++; AudioFX.playChop(true); fenceDone(); } };
  { const m = mailContext(); if (m) return m; }
  { const h = herdContext() || fowlContext(); if (h) return h; }
  { const y = yardContext(); if (y) return y; }
  if (near(SWING, 74)) return { label: 'Get on the swing', fn: startSwing };
  if (g.w > 1 || g.year > 1) { const s = g.stumps.find(o => !o.stool && near(o, 48)); if (s) return { label: 'Plant a fir seedling', fn: () => { g.stumps.splice(g.stumps.indexOf(s), 1); g.seedlings.push({ x: s.x, y: s.y, a: s.a }); burst(s.x, s.y, 4, '#6db35a', 8); AudioFX.playPickup(); if (g.seedlings.length === 1) toast('Rose stamped the dirt down and told it to be good.'); } }; }
  return petContext();
}
const NANA = ['Nana is rolling out noodles on every flat thing in the house. You are sent home with a jar of jam.', 'Papa has the piano open and is looking for a mouse. The mouse is watching from the lamp. Jam for the road.', 'Nana shows you a photograph of this same field with a horse in it. Then she finds you some jam.', 'Papa says the little house is the best one he ever lived in, because he can hear children. Take the jam.'];
function nana() { const g = state; g.went.nana = g.w; peace(1); stock('jam', 1); note('Nana and Papa’s house', NANA[(g.w + g.year) % 4] + '\n+1 peace, +1 jam', 'Kiss them goodbye'); }
function swing(hit) { const p = state.p; p.swing = 0.22; p.cool = state.barnOpen ? 0.27 : 0.36; AudioFX.playChop(hit); }
function act() { if (state.mode !== 'play' || state.p.cool > 0) return; AudioFX.init(); const c = context(); if (c) { c.fn(); state.p.cool = Math.max(state.p.cool, 0.3); } else swing(false); }
function drop(k, x, y, n, a) { for (let i = 0; i < n; i++) { const r = a === undefined ? 20 + Math.random() * 28 : 26 + i * 15, b = a === undefined ? Math.random() * 6.28 : a; let ix = x + Math.cos(b) * r, iy = y + Math.sin(b) * r; [ix, iy] = keepIn(ix, iy, 24); state.items.push({ k, x: ix, y: iy, a: b + (Math.random() - 0.5), w: 0.35 }); } }
function chop(t) {
  const p = state.p; p.a = Math.atan2(t.y - p.y, t.x - p.x); swing(true); t.hp -= state.sharp === state.w ? 1.5 : 1; t.wob = 0.24; t.fl = 0.1; t.wx = Math.cos(p.a); t.wy = Math.sin(p.a); state.shake = 3; burst(t.x, t.y, 16, '#e3b876', 6);
  if (t.hp <= 0) fell(t, p.a);
}
function fell(t, a) {
  const g = state; g.trees.splice(g.trees.indexOf(t), 1); g.stumps.push({ x: t.x, y: t.y, a: t.a, stool: t.type === 'hazel' });
  if (t.type === 'hazel') { drop('pole', t.x, t.y, 2); return; }
  AudioFX.playFall(); g.falling.push({ type: t.type, x: t.x, y: t.y, angle: t.a, fallDir: a, progress: 0 });
}
function wave() { const g = state; g.waved = true; g.waves++; whistle(); peace(1); if (g.waves === 3) toast('The engineer whistled back, two short. Ben talks of nothing else.'); else if (g.waves === 6) { stock('orange', 4); toast('A crate of oranges at the gate: For the kids at the triangle.'); } else toast('Everyone waved. +1 peace'); }

const fenceDone = () => { const g = state; if (g.fence >= 4 && !g.fenced) { g.fenced = true; AudioFX.playFanfare(); toast('A deer fence all the way around the garden. The deer stood and looked at it.'); } };
// All the wood goes to the woodshed and all the food goes to the house. What you make of it comes after.
function deliver() {
  const g = state, n0 = g.load.length, take = (k, f) => { g.load = g.load.filter(i => { if (i !== k) return true; f(); return false; }); };
  if (near(HOUSE, 118)) for (const k in EDIBLE) take(k, () => stock(k, 1));
  if (near(SHED, 100)) { take('dry', () => g.dry++); take('green', () => g.green++); take('cedar', () => { g.bolts++; if (!g.toldCedar) { g.toldCedar = 1; toast('Cedar bolts. Go in the woodshed and split them into shakes or fence posts.'); } }); take('pole', () => g.poles++); }
  if (g.load.length < n0) { AudioFX.playPickup(); g.p.puff = 0.3; }
}

const tasty = o => o.crop === 'potato' || o.crop === 'kale';
function update(dt) {
  const g = state, p = g.p; g.cameraAngle += (g.targetCameraAngle - g.cameraAngle) * Math.min(1, dt * 8);
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 26);
  if (g.mode === 'title') g.targetCameraAngle += dt * 0.12;
  if (g.mode !== 'play') return;
  if (g.scene === 'drive') return updateDrive(dt);
  if (g.scene === 'in') { tendKids(dt); return updateInside(dt); }
  const side = g.pov ? -1 : 1; if (g.keys.KeyQ) g.targetCameraAngle -= dt * 1.9 * side; if (g.keys.KeyE) g.targetCameraAngle += dt * 1.9 * side;
  g.t += dt; g.time = (g.time || 0) + dt;
  let ix = g.joy.x, iy = g.joy.y; const K = g.keys;
  if (K.KeyW || K.ArrowUp) iy--; if (K.KeyS || K.ArrowDown) iy++; if (K.KeyA || K.ArrowLeft) ix--; if (K.KeyD || K.ArrowRight) ix++;
  if (g.pov) { g.targetCameraAngle -= Math.max(-1, Math.min(1, ix)) * dt * 2; ix = 0; }
  const len = Math.hypot(ix, iy); p.moving = len > 0.08;
  if (p.moving) { ix /= Math.max(1, len); iy /= Math.max(1, len); const c = Math.cos(-g.cameraAngle), s = Math.sin(-g.cameraAngle), wx = ix * c - iy * s, wy = ix * s + iy * c, v = 190 - g.load.length * 3; p.vx = wx * v; p.vy = wy * v; p.a = Math.atan2(wy, wx); p.walk += dt * 11; } else { p.vx *= 0.7; p.vy *= 0.7; }
  if (g.pov) p.a = povYaw();
  let nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
  const push = (o, r) => { const d = dist(nx, ny, o.x, o.y); if (d < r && d > 0.01) { nx = o.x + (nx - o.x) / d * r; ny = o.y + (ny - o.y) / d * r; } };
  for (const t of g.trees) { push(t, 13 + KIND[t.type].r * 0.7); if (t.wob > 0) t.wob = Math.max(0, t.wob - dt * 1.3); if (t.fl > 0) t.fl -= dt; }
  push(HOUSE, HOUSE.r + 13); push({ x: HOUSE.x + 72, y: HOUSE.y + 4 }, 44); if (g.yard) for (const k in g.yard) if (YARD[k] && !YARD[k].hop) push(YARD[k], k === 'sand' ? 34 : 12); push(SHED, SHED.r + 10); push(BARN, g.ruin ? 40 : BARN.r + 13); push(APPLE, 26); push(SWING, 28); if (g.built.little) push(LITTLE, 56); push(GARAGE, 54); push(WALT, 72); push(NG, 72); push(STAND, 30); push(XT, 15);
  [nx, ny] = penWalls(p.x, p.y, nx, ny); [nx, ny] = walkable(nx, ny); p.x = nx; p.y = ny; p.swing = Math.max(0, p.swing - dt); p.cool -= dt; if (p.puff > 0) p.puff -= dt;
  if (g.held && p.cool <= 0) { const c = context(); if (c && c.rep) act(); }
  tendKids(dt); tendPets(dt); tendMow(dt); tendHunt(); if (p.hop > 0) p.hop = Math.max(0, p.hop - dt * 1.4);
  // Falling trees leave their logs on the ground where they land
  for (const f of g.falling) { f.progress += dt * 1.15; if (f.progress >= 1.1) { f.done = 1; g.shake = 7; const s = KIND[f.type]; drop(s.gives, f.x, f.y, s.n + (g.barnOpen ? 1 : 0), f.fallDir); burst(f.x + Math.cos(f.fallDir) * 60, f.y + Math.sin(f.fallDir) * 60, 5, '#5f9a5a', 16, 130); } }
  g.falling = g.falling.filter(f => !f.done);
  const C = cap(); g.items = g.items.filter(it => { if (it.w > 0) { it.w -= dt; return true; } if (g.load.length < C && (near(it, 40) || g.kids.some(k => !k.home && near(it, 30, k)))) { g.load.push(it.k); AudioFX.playPickup(); return false; } return true; });
  if (g.load.length) deliver();
  // Deer browse the wood, and the garden if you let them
  for (const d of g.deer) { d.t -= dt; const scared = near(d, 150); if (scared) { d.a = Math.atan2(d.y - p.y, d.x - p.x); d.run = 1.2; } else if (d.t <= 0) { d.t = 2 + Math.random() * 3; const po = g.fenced ? null : g.plots.find(tasty); d.a = po && g.t > 30 && Math.random() < 0.7 ? Math.atan2(po.y - d.y, po.x - d.x) : Math.random() * 6.28; d.go = Math.random() < 0.75; }
    d.run = Math.max(0, (d.run || 0) - dt); const v = d.run ? 270 : d.go ? 62 : 0; d.x += Math.cos(d.a) * v * dt; d.y += Math.sin(d.a) * v * dt; if (!inside(d.x, d.y, 30)) { [d.x, d.y] = keepIn(d.x, d.y, 32); d.a += 2; }
    if (!d.run) { const po = g.fenced ? null : g.plots.find(o => tasty(o) && near(o, 30, d)); if (po && (po.eat += dt) > 2.5) { po.crop = null; po.eat = 0; toast('A deer is in the garden! Run it off.'); } } }
  for (const c of g.hens) { c.t -= dt; if (c.t < 0) { c.t = 0.6 + Math.random() * 2; c.a = Math.random() * 6.28; c.go = Math.random() < 0.6; } if (c.go) { c.x += Math.cos(c.a) * 26 * dt; c.y += Math.sin(c.a) * 26 * dt; if (dist(c.x, c.y, BARN.x, BARN.y + 105) > 75) c.a = Math.atan2(BARN.y + 105 - c.y, BARN.x - c.x); } }
  if (g.hide && Math.random() < dt * 0.25) tone([[1200], [1500, 0.09], [1350, 0.18]], 0.09, 'sine', near(g.hide, 260) ? 0.07 : 0.02);
  // The train, once a week, in no hurry
  if (!g.train && !g.trained && g.t > g.trainAt) { g.trained = true; g.train = { s: TRAIN_IN }; whistle(); toast('The log train! Run to the tracks and wave.'); }
  if (g.train) { g.train.s += 125 * dt; if (g.train.s > TRAIN_OUT) g.train = null; }
  // Noon: the Angelus. Put the tools down and stand still.
  if (!g.bell && g.t > g.dayLen * 0.5) { g.bell = g.t; bells(); toast('Noon bells. Stand still and pray the Angelus.'); }
  if (g.bell && !g.prayed && g.t < g.bell + 13) { if (!p.moving && p.cool < 0) { g.still += dt; if (g.still >= 3) { g.prayed = true; g.angelus++; peace(1); tone([[784], [1046]], 1.4, 'sine', 0.05); toast('Behold the handmaid of the Lord. +1 peace'); } } else g.still = 0; } else g.still = 0;
  if (!g.warned && g.t > g.dayLen - 18) { g.warned = true; toast('Light’s going. Be home for supper.'); tone([[660], [660, 0.35], [660, 0.7]], 0.5, 'sine', 0.06); }
  for (const q of g.parts) { q.l -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= 300 * dt; if (q.z < 0) q.z = 0; } g.parts = g.parts.filter(q => q.l > 0);
  if (g.w === 4 && Math.random() < dt * 0.6) { const t = g.trees[Math.floor(Math.random() * g.trees.length)]; t.wob = 0.5; t.wx = 1; t.wy = 0; }
  const a = 1 - Math.exp(-dt * 5); g.camX += (p.x + p.vx * 0.25 - g.camX) * a; g.camY += (p.y + p.vy * 0.25 - 15 - g.camY) * a;
  if (g.t >= g.dayLen) dusk();
}

function dusk() {
  const g = state, out = []; g.mode = 'card'; let n = need(); const home = g.scene === 'drive' ? false : g.scene === 'in' ? g.room === 'nana' || near(HOUSE, 210, ROOMS[g.room].at()) : near(HOUSE, 210); g.scene = 'out'; g.p.sit = null; g.mow = 0;
  if (home) { peace(1); g.suppers++; out.push(['Home for supper', '+1 peace']); } else out.push(['Supper went cold without you', '']);
  const d = Math.min(g.dry, n); g.dry -= d; n -= d; out.push([`Burned ${d} dry wood`, `${g.dry} left`]);
  if (n) { const k = Math.min(n, Math.floor(g.green / 2)); g.green -= k * 2; n -= k; if (k) { g.smoke++; peace(-1); out.push([`Burned ${k * 2} green wood, all hiss and smoke`, '−1 peace']); } }
  if (n) { peace(-3); out.push(['The stove went out. Everyone slept in one bed', '−3 peace']); }
  if (g.meals.length) { const i = Math.max(0, g.meals.findIndex(m => m.n !== g.lastMeal)), m = g.meals.splice(i, 1)[0], again = m.n === g.lastMeal, q = again ? m.q - 1 : m.q; g.lastMeal = m.n; peace(q); eat(2); out.push([again ? `${m.n}. Again` : `Supper: ${m.n.toLowerCase()}`, q ? `+${q} peace` : '']); }
  else { g.lastMeal = ''; const e = eat(4); if (e < 4) { peace(-1); out.push(['Nothing cooked, and the cupboard was thin', '−1 peace']); } else out.push(['Nothing cooked. Everyone picked at the pantry', `${food()} food left`]); }
  if (g.book && home) { peace(1); out.push([`Read aloud: ${g.book}`, '+1 peace']); g.book = ''; }
  { const lost = spoil(); if (lost.length) out.push([`Went soft on the shelf: ${lost.join(', ')}`, 'put some up']); }
  if (g.built.hives && g.w > 16) { g.cash += 3; out.push(['Honey money', '+$3']); }
  g.cash += 8; out.push(['Paycheck', `+$8, $${g.cash} in all`]);
  peace(-DRAIN[g.w]); out.push([g.w < 4 || g.w > 11 ? 'A tiring week' : 'The long dark', `−${DRAIN[g.w]} peace`]);
  if (g.w === 4) { if (g.ruin) out.push(['The big wind had no barn to knock down', '']); else if (!g.braced) { g.ruin = true; g.hens = []; peace(-2); out.push(['The big wind took the barn', '−2 peace']); } else out.push(['The big wind. The barn stood', '']); if (friends()) { g.dry += 6; out.push(['Neighbors came with saws', '+6 dry wood']); } for (let i = 0; i < 3; i++) { const f = g.trees.filter(t => t.type === 'fir'); if (f.length) { const t = f[(i * 7) % f.length]; g.trees.splice(g.trees.indexOf(t), 1); g.stumps.push({ x: t.x, y: t.y, a: t.a }); drop('green', t.x, t.y, 5, 0.6); } } }
  for (const k of g.kids) { const t = tallyOf(k); if (t) out.push([`${nameOf(k.n)} did a good job`, t]); }
  g.report = out; if (g.peace <= 0) g.over = 'town';
}
function sunday(work) {
  const g = state; if (work) peace(-2); else { peace(g.built.shrine ? 2 : 1); g.sundays++; }
  if (g.peace <= 0) { g.over = 'town'; return; }
  g.report = null; g.w++; if (g.w === 12) { g.over = 'home'; g.workSun = work; marks(); return; } if (g.w >= WEEKS.length) newYear(); startWeek(work);
}
function startWeek(work) {
  const g = state; setRoom('house'); Object.assign(g, { foot: null, basket: {}, carry: null, lit: Math.max(0, (g.lit || 0) - 3), newborn: g.w > 10 ? 0 : g.newborn, scene: 'out', cook: null, prayedIn: false, t: 0, dayLen: DAY + (work ? 44 : 0), train: null, trained: false, trainAt: 20 + (g.w * 37) % 110, visited: {}, milked: false, played: false, hide: null, waved: false, bell: 0, prayed: false, still: 0, warned: false, held: false });
  Object.assign(g.p, { x: HOUSE.x, y: HOUSE.y + 95, vx: 0, vy: 0, a: 1.57 }); if (g.pov) facePOV(1.57); g.gone = false; g.kids.forEach((k, i) => { k.bag = []; k.tm = 0; k.go = null; k.tally = {}; if (k.job === 'follow') { k.x = g.p.x - 60 + (i % 4) * 44; k.y = g.p.y + 30 + Math.floor(i / 4) * 30; } });
  g.items = g.items.filter(i => i.k !== 'mushroom'); mushrooms();
  g.plots.forEach((o, i) => { if (o.crop === 'potato' && g.w > 5 && g.w < 12) o.crop = null; o.eat = 0; if (!o.weed) o.age++; if (o.crop && o.crop !== 'potato' && (g.w < 8 || g.w > 13)) o.weed = o.weed || (i * 7 + g.w * 5) % 4 === 0; if (g.fr.ng >= 4) o.weed = false; });
  if (g.built.little) { g.dry += 2; if (g.w % 2 === 0 && g.meals.length < 3) g.meals.push({ n: ['Nana’s pot roast', 'Nana’s pierogi', 'Nana’s chicken and dumplings'][(g.w / 2) % 3], q: 2 }); }
  if (g.built.porch) peace(1);
  if (g.hensIn) g.nest = Math.min(12, g.nest + (g.built.coop ? 5 : 3) + (g.flock || 0) / 2);
  if (food() < 4 && friends() && g.w - (g.boxed || -9) > 2) { g.boxed = g.w; g.q.push('box'); }
  g.fireOn = 0; g.stick = null; if (g.hunt && g.hunt.w !== g.w) g.hunt = null; g.cut = {}; g.cutN = 0; sodKey = ''; if (g.w === 14 && g.oldLooks) { const o = JSON.parse(g.oldLooks); for (const k in o) if (g.looks[k] && greens.includes(g.looks[k].top)) g.looks[k] = o[k]; g.oldLooks = null; } if (g.w === 7 && !g.xmas) g.xmas = { s: 0.7, orn: [], star: 0, lights: 0 }; if (g.w === 13) g.q.push('patrick');
  growWeek(); growFlowers(); sortMail(); fitRooms(); applyAges(); makeTeam(); marks(); const c = WHEN[g.w]; if (c && CARDS[c](g)) g.q.push(c); if (g.w === 7 && g.toys) peace(Math.min(3, g.toys)); if (!g.q.length) g.mode = 'play';
}
const feast = (g, n, up) => { eat(n); peace(up); g.feasts++; }, dish = (g, up) => g.meals.length ? [[`Serve the ${g.meals[0].n.toLowerCase()}. +${up} peace`, '', () => { g.meals.shift(); peace(up); g.feasts++; }]] : [];
const CARDS = {
  intro: g => ({ t: 'Grandpa’s keys', b: 'Three acres in a triangle, a barn made of railroad ties, and a woodshed that is mostly empty. ' + (g.who === 'mom' ? 'You are expecting a baby after Christmas.' : 'MOM is expecting a baby after Christmas.') + '\n\nIt is Michaelmas. Chop the grey dead firs first, because they are dry enough to burn. Carry the wood to the shed, and be home when the light goes. There is a garden to dig, a kitchen to cook in, and a workbench in the barn. Nana and Papa are in the little house behind the woodshed.\n\nThere are flowers by the road, and a stand. When a car honks, run out and make a deal.\n\nYou can go inside to cook and change your clothes, and there is a swing in the big maple.\n\nGet everyone to Candlemas, warm and still fond of each other.', c: [['Unlock the door']] }),
  souls: () => ({ t: 'All Souls', b: 'The cemetery is across town, and there are two names there that you know. It would take a piece of the day.', c: [['Go and pray for them. Shorter day, +2 peace', '', () => { state.t = 16; peace(2); }], ['Remember them at supper']] }),
  martin: g => ({ t: 'Martinmas', b: 'Lanterns down the driveway, and soup for whoever follows them.' + (g.braced ? '' : '\n\nThe forecast says real wind next week, and the barn still leans. It wants 8 green logs for posts.'), c: [...dish(g, 3), ['Invite the road. 3 food, +2 peace', food() < 3 ? 'needs 3 food' : '', () => { feast(g, 3, 2); g.fr.walt++; }], ['Just the lanterns this year']] }),
  wind: g => ({ t: 'Wind warning', b: 'It is coming up the inlet tonight. ' + (g.braced ? 'The barn is braced. You keep looking at it anyway.' : 'The barn will not stand unless 8 green logs go in as posts before dark. Carry them to the woodshed, then set them in the barn.'), c: [['Get to it']] }),
  thanks: g => ({ t: 'Thanksgiving', b: (g.year > 1 ? 'Everyone knows their chair by now.' : 'Your first in this kitchen.') + ' The table is the same table.', c: [...dish(g, 3), ['Set every leaf in it. 3 food, +2 peace', food() < 3 ? 'needs 3 food' : '', () => feast(g, 3, 2)], ['Keep it small']] }),
  xmas: g => ({ t: 'Christmas', b: 'Midnight Mass, then home, then the stove. The log train has colored lights on it this week.' + (g.toys >= 3 ? '\n\nThree carved toys under the tree, and three children who will not put them down.' : g.toys ? '\n\nYou meant to carve one for everybody. They are sharing, more or less.' : ''), c: [...dish(g, 4), ['Keep the feast. 4 food, +3 peace', food() < 4 ? 'needs 4 food' : '', () => feast(g, 4, 3)], ['Keep it quietly. +1 peace', '', () => peace(1)]] }),
  baby: g => ({ t: 'The baby', b: 'Before dawn, a little early, and loud.' + (friends() ? ' The neighbors have left supper on the porch.' : '') + `\n\n${g.who === 'dad' ? 'Rose' : 'Dad'} will stay close to the house for two weeks. What is the baby’s name?`, c: ['Lucy', 'Joseph', 'Agnes'].map(n => [n, '', () => { g.baby = n; peace(2); if (friends()) g.meals.push({ n: 'Marge’s casserole', q: 1 }); }]) }),
  ice: () => ({ t: 'Epiphany, and ice', b: 'You chalked the door, and by nightfall every twig had a glass sleeve. The power is out. The stove is not. This is the hungriest it will get.', c: [['Bring in more wood']] }),
  box: g => ({ t: 'A box on the porch', b: 'No note. Six potatoes, a squash, a jar of jam and a loaf in a dish towel. It is Marge’s dish towel.', c: [['Carry it in', '', () => { stock('potato', 6); stock('squash', 1); stock('jam', 2); }]] }),
  abbot: g => g.hensIn ? { t: 'Blessing of the animals', b: 'Six hens went to church in a dog crate. One laid an egg during the prayers.', c: [['Amen. +1 peace', '', () => peace(1)]] } : null };
const WHEN = { 2: 'souls', 3: 'martin', 4: 'wind', 5: 'thanks', 7: 'xmas', 8: 'baby', 9: 'ice', 10: 'abbot' };
function marks0() { const g = state, k = n => g.trees.filter(t => t.type === n).length, c = n => g.plots.filter(o => o.crop === n).length; return [['The barn is standing', g.braced], ['The roof is tight', g.roof >= 6], ['Hens behind a hazel fence', g.hensIn], ['A deer fence around the garden', !!g.fenced], ['Garlic or beans in for spring', c('garlic') + c('beans') >= 4], ['Kale picked from the snow', !!g.snowKale], ['Twelve foods put up in the larder', (g.putUp || 0) >= 12], ['Four different suppers cooked', Object.keys(g.cooked).length >= 4], ['A carved toy for every child', g.toys >= 3], ['Good friends with the Lindgrens', g.fr.walt >= 4], ['Good friends with the Nguyens', g.fr.ng >= 4], ['20 big firs left for the grandchildren', k('fir') >= 20], ['Three seedlings planted', g.seedlings.length >= 3], ['A room painted and a picture hung', !!(g.painted && g.hung)], ['A Christmas tree grown and trimmed', !!g.trimmed], ['Thirty flowers sold at the stand', (g.sold || 0) >= 30], ['Swung as high as the rope goes', g.highest > 0.99], ['Every place on the map visited', Object.keys(g.seenPlaces || {}).length >= PLACES.length], ['Three feasts kept', g.feasts >= 3], ['Nine Sundays kept', g.sundays >= 9], ['Eight Angelus bells', g.angelus >= 8], ['The engineer waves first', g.waves >= 6]]; }
function jobs() {
  const g = state, o = [], P = (c, t) => c && o.push(t), n = k => g.plots.filter(k).length;
  P(g.hunt && g.hunt.L.length, g.hunt && `${g.hunt.k === 'egg' ? 'Find the eggs' : 'Find the shamrocks'}: ${g.hunt.L.length} left`); P(g.w === 7 && g.xmas && g.gifts !== g.year, 'Open the presents!'); P(g.w >= 7 && g.w < 10 && g.crib !== g.year, 'Put the baby in the manger'); P((g.w === 14 || g.w === 15) && !(g.eggBowl || []).length, 'Dye Easter eggs in the kitchen'); P(g.cust && g.cust.st === 'wait', 'Honk! Run to the flower stand'); P(g.dry < need(), 'Dry wood for tonight'); P(g.cook, `Finish making the ${g.cook && g.cook.n.toLowerCase()}`); P(!g.meals.length && !g.cook, RECIPES.some(canCook) ? 'Go in and make supper' : 'Find something to cook'); P(!g.barnOpen && !g.ruin, 'See what’s in the barn'); P(!g.braced && !g.ruin && g.w > 1, `Barn posts: ${g.posts}/8 green logs`);
  P(g.beds.some(blooming), 'Cut flowers for the stand'); P(g.w < 5 && g.xt.wet !== g.w, 'Water the Christmas tree'); P(g.w > 4 && g.w < 9 && !g.xmas, 'Cut your Christmas tree'); P(g.xmas && !g.xmas.orn.length, 'Trim the Christmas tree'); P(!g.visited.walt && !g.visited.ng, 'Visit a neighbor'); P(n(x => x.crop !== 'kale' && ripe(x)), 'Harvest the garden'); P(n(x => x.crop === 'kale' && x.age >= 2), 'Pick kale'); P(n(x => x.weed), 'Weed the garden'); P(n(x => !x.crop) && !asleep(), 'Plant the empty rows'); P(g.goat && !g.milked, 'Milk Dorcas');
  P(g.nest, 'Gather the eggs'); P(g.roof < 6, g.shakes >= 6 - g.roof ? 'Patch the roof' : g.bolts ? 'Split shakes in the woodshed' : 'Fell a cedar for roof shakes'); P(g.fence < 4, g.stakes + g.poles > 1 ? `Build the deer fence ${g.fence}/4` : 'Split posts for a deer fence'); P(Object.keys(SOFT).some(k => g.pantry[k] > 3), 'Put food up in the larder'); P(g.braced && !g.hensIn && g.w > 2, `Hazel poles for a hen pen ${Math.min(4, g.poles)}/4`); P(g.barnOpen && !g.ruin && g.toys < 3 && (g.w < 7 || g.w > 16), `Carve toys for Christmas ${g.toys}/3`); P(!g.built.little && g.roof >= 6 && g.w > 1, `Little house for Nana and Papa: ${Math.min(14, g.green)}/14 logs`); P(food() < 6, 'Drive to the store'); P(Object.keys(g.seenPlaces || {}).length < PLACES.length, `Places visited: ${Object.keys(g.seenPlaces || {}).length}/${PLACES.length}`); P(mailN(), `Check the mail (${mailN()})`); P(g.herd && hungry().length, `Feed the ${PENS[hungry()[0] || 'cow'].n}`); P((g.herd || []).some(canMilk), 'Milk the cow'); P((g.herd || []).some(canShear), 'Shear the sheep'); P(!(g.herd || []).length && g.cash > 11 && g.w % 2, 'Pick an animal at the feed barn'); P(!(g.saleN) && g.cash > 2, 'Stop at a garage sale'); P(g.w > 12 && g.w % 3 === 2 && !(g.tripN) && g.cash > 9, 'Go on a road trip, from the garage'); P(mowTime() && g.mowWeek !== g.year * 24 + g.w && g.w % 3 === 1, 'Mow the grass'); P(!g.played, 'Play with Josie'); P(!g.swung, 'Try the swing'); P(g.w < 6 && g.items.some(i => i.k === 'mushroom'), 'Chanterelles under the firs'); P(g.w > 1 && g.seedlings.length < 3, `Plant seedlings ${g.seedlings.length}/3`);
  return o.slice(0, 4);
}

// ---------- the kitchen, the garden, the bench and the neighbors ----------
const CROPS = { kale: { name: 'kale', tip: 'Kale: ready in two weeks, and it keeps giving, even in snow.' }, garlic: { name: 'garlic', tip: 'Garlic: pointy end up. It sleeps all winter for summer.' }, beans: { name: 'fava beans', tip: 'Fava beans: in now, up by Lent, good for the soil.' } };
const RECIPES = [
  { n: 'Potato soup', u: { potato: 3 }, s: ['Chop the potatoes', 'Keep it at a simmer', 'Salt it'] },
  { n: 'Chanterelle hash', u: { mushroom: 2, potato: 1 }, s: ['Clean the mushrooms', 'Hot pan, do not stir', 'Flip it'] },
  { n: 'Apple hazelnut crisp', u: { apple: 2, nut: 1 }, s: ['Slice the apples', 'Crack the nuts', 'Out before it burns'] },
  { n: 'Kale and egg pie', u: { kale: 2, egg: 2 }, s: ['Roll the crust', 'Whisk the eggs', 'Out when it sets'] },
  { n: 'Squash and milk soup', u: { squash: 1, milk: 1 }, s: ['Split the squash', 'Stir slowly', 'Taste it'] },
  { n: 'Goat cheese on toast', u: { milk: 2 }, s: ['Warm the milk', 'Cut the curd', 'Toast the bread'] },
  { n: 'Colcannon', u: { potato: 2, kale: 1 }, s: ['Boil the potatoes', 'Wilt the kale', 'Mash it'] },
  { n: 'Sourdough and jam', u: { jam: 1 }, bread: true, s: [] },
  { n: 'Ham and beans', u: { ham: 1, bean: 2 } }, { n: 'Pancakes', u: { flour: 1, egg: 1, milk: 1 } }, { n: 'Apple dumplings', u: { flour: 1, apple: 2 } }, { n: 'Biscuits and jam', u: { flour: 1, jam: 1 } }, { n: 'Clam chowder', u: { clam: 3, potato: 1, milk: 1 } }, { n: 'Garlic soup', u: { garlic: 2, potato: 2 } }];
const canCook = r => Object.entries(r.u).every(([k, n]) => has(k, n)) && (!r.bread || state.starter);
// panel: a card opened in the middle of a day. Time stops while it is up.
let panel = null, panelN = 0;
let doneLabel = () => state.scene === 'drive' ? 'Okay' : state.scene === 'in' ? 'Done' : 'Back outside';
const open = f => { panel = f; panelN++; state.mode = 'card'; state.held = false; state.keys = {}; }, close = () => { panel = null; state.mode = state.q.length ? 'card' : 'play'; };
const note = (t, b, l = doneLabel()) => open(() => ({ t, b, c: [[l, '', close]] }));
function bench() {
  const g = state, who = toyFor()[g.toys];
  open(() => ({ t: 'Grandpa’s workbench', pic: picBench, picH: 250, b: 'The vise still works. Every tool has a pencil outline on the wall where it belongs.', c: [
    ...(who ? [[`Carve a wooden ${['horse', 'locomotive', 'hen'][g.toys]} for ${who}. 1 dry wood`, g.dry < 1 ? 'no dry wood in the shed' : '', () => { g.dry--; g.t = Math.min(g.dayLen - 1, g.t + 6); playMini('Carving for ' + who, ['Rough it out', 'Mind the grain', 'Smooth it'], n => { if (n < 2) return 'It split along the grain. Kindling, then. Try another.'; g.toys++; if (deepWinter()) peace(1); return !deepWinter() ? 'Hidden behind the paint cans until Christmas.' : `Late for Christmas. ${who} did not mind at all. +1 peace`; }); }]] : []),
    ['Sharpen the axe', g.sharp === g.w ? 'done this week' : '', () => playMini('Sharpening', ['Coarse stone', 'Fine stone', 'Strop'], n => { if (n > 1) g.sharp = g.w; return n > 1 ? 'It shaves the hair on your arm. Trees fall in fewer strokes this week.' : 'Duller than when you started. It happens.'; })], ['Back outside', '', close]] }));
}
// Three chances to stop the marker in the gold
let mini = null;
function playMini(t, steps, done, then = close) { mini = { t, steps, i: 0, hits: 0, z: 0.25 + Math.random() * 0.5, at: performance.now(), said: '' }; open(() => ({ t, mini: true, b: `${mini.said}${mini.steps[mini.i]}: stop it in the gold.`, c: [['Now', '', () => { const ok = Math.abs(miniPos() - mini.z) < 0.115; mini.hits += ok; mini.said = ok ? 'Good. ' : 'Missed it. '; AudioFX.playPickup(); if (++mini.i >= steps.length) { const n = mini.hits; mini = null; if (n > 1) AudioFX.playFanfare(); { const b = done(n); open(() => ({ t, b, c: [[then === close ? doneLabel() : 'Next', '', then]] })); }; } else { mini.z = 0.2 + Math.random() * 0.6; mini.at = performance.now(); panelN++; } }]] })); }
const miniPos = () => { const u = ((performance.now() - mini.at) / (1500 - mini.i * 170)) % 2; return u < 1 ? u : 2 - u; };
const FOLK = {
  walt: { name: 'The Lindgrens', talk: ['Walt knew your grandfather. He says so twice, and the second time he means it. Marge has coffee on.', 'Walt shows you the plum he and your grandfather grafted in 1971. Half of it is still alive.', 'Marge asks after everyone at home, by name, in order.', 'Walt says the train used to stop here if you hung a lantern out. He is probably lying.', 'You sit in the kitchen and nobody says much. It is the good kind.'],
    job: ['Stack Walt’s wood for him', 'His knees are not what they were. Neither is his stacking, which he corrects from the porch.'], gifts: { 1: ['Marge sends you home with three jars of plum jam.', () => stock('jam', 3)], 2: ['Marge hands you a jar of sourdough starter older than you are. You can bake now.', () => { state.starter = true; }], 4: ['Walt lends you Dorcas, his milk goat. “She’s bored,” he says. She will be at your barn.', () => { state.goat = true; }] } },
  ng: { name: 'The Nguyens', talk: ['Linh is putting the garden to bed. Duc is losing an argument with a gutter. Mai and Tess want to meet Rose.', 'Tess and Ben have built something in the ditch. Nobody will say what it is for.', 'Duc asks how you split cedar so straight. You admit it is mostly the cedar.', 'Linh is learning about soil and wants to see yours. You trade a bucket.', 'Mai plays you the piece she has been practicing. The left hand is nearly there.'],
    job: ['Help Duc with the gutter', 'It takes two people, a ladder, and one short disagreement.'], gifts: { 1: ['Linh loads your arms with three squash.', () => stock('squash', 3)], 2: ['A bag of herbs and a dozen eggs, and no arguing about it.', () => stock('egg', 6)], 4: ['Mai and Tess will come by every week to weed your garden. They are saving for a trampoline.', () => { state.plots.forEach(o => { o.weed = false; }); }] } } };
function befriend(who, n) { const f = FOLK[who], out = []; for (let i = 0; i < n; i++) { const q = f.gifts[++state.fr[who]]; if (q) { q[1](); out.push(q[0]); } } return out.length ? '\n\n' + out.join('\n\n') : ''; }

// ---------- drawing ----------
let canvas, ctx, reduced = false, renderScale = 1;
function resizeCanvas() { const d = Math.min(window.devicePixelRatio || 1, 1.5) * renderScale; canvas.width = innerWidth * d; canvas.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
// The ground, painted from above. The walking view uses the same painting as its floor.
function paintGround(snow, vs) {
  const g = state;
  const poly = (...q) => { ctx.beginPath(); q.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
  const tri = () => poly(...LAND), line = (q, c, lw, dash) => { ctx.beginPath(); q.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]); };
  // the neighbors' ground, the road, the railroad
  ctx.fillStyle = snow ? '#8fa596' : '#3a6b3c'; ctx.fillRect(-16000, -16000, 32000, 32000); paintCounty(snow, line, poly);
  const box = vs > 1e6 ? null : [g.camX - vs, g.camY - vs, vs * 2, vs * 2]; mottled(3.4, 0.5, box || [-16000, -16000, 32000, 32000]);
  tri(); ctx.fillStyle = '#46603a'; ctx.fill(); ctx.save(); tri(); ctx.clip();
  const lawn = [[-700, 200], [-560, 172], [-420, 160], [-330, 150], [-240, 176], [-150, 196], [-80, 210], [20, 196], [90, 172], [170, 178], [250, 214], [330, 250], [366, 350], [390, 480], [470, 590], [900, 700], [900, 1600], [-900, 1600]]; for (const [o, a] of [[-26, 0.25], [-12, 0.45], [0, 1]]) { ctx.globalAlpha = a; poly(...lawn.map(([x, y]) => [x, y + o])); ctx.fillStyle = '#82964a'; ctx.fill(); } ctx.globalAlpha = 1;
  mottled(2.6, 0.62, box || [-800, -1480, 1620, 3000]); mottled(0.7, 0.4, box || [-800, -1480, 1620, 3000]); paintPasture(snow);
  if (!snow && vs < 1e6 && g.cut) { ctx.fillStyle = 'rgba(178,206,98,.6)'; for (const k in g.cut) { const [i, j] = k.split(',').map(Number); ctx.fillRect(i * MC, j * MC, MC + 0.5, MC + 0.5); } ctx.fillStyle = 'rgba(80,110,40,.13)'; for (const k in g.cut) { const [i, j] = k.split(',').map(Number); if (i % 2) ctx.fillRect(i * MC, j * MC, MC, MC + 0.5); } }
  const cur = (a, b, c) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });
  worn(cur([-600, 730], [-380, 700], [HOUSE.x, HOUSE.y + 100]), 46, '#a18a64'); worn(cur([HOUSE.x + 20, HOUSE.y + 100], [-120, 560], [SHED.x, SHED.y + 70]), 20, '#93805b'); worn(cur([HOUSE.x + 20, HOUSE.y + 105], [20, 600], [BARN.x - 20, BARN.y + 110]), 20, '#93805b');
  worn([[-420, 716], [-390, 760], [-378, 812]], 16, '#93805b'); ctx.fillStyle = '#54402c'; ctx.fillRect(BEDS.x - 74, BEDS.y - 48, 148, 96); ctx.fillStyle = '#6a5036'; for (let i = 0; i < 3; i++) ctx.fillRect(BEDS.x - 68, BEDS.y - 37 + i * 30, 136, 13);
  ctx.fillStyle = '#5b4029'; ctx.fillRect(GARDEN.x - 78, GARDEN.y - 58, 156, 116); ctx.fillStyle = '#6f5034'; for (let i = 0; i < 3; i++) ctx.fillRect(GARDEN.x - 72, GARDEN.y - 43 + i * 36, 144, 14);
  if (g.built.porch) { ctx.fillStyle = '#9a6f42'; ctx.fillRect(HOUSE.x - 66, HOUSE.y + 40, 132, 34); ctx.fillStyle = '#7f5832'; for (let i = 0; i < 9; i++) ctx.fillRect(HOUSE.x - 66 + i * 15, HOUSE.y + 40, 2, 34); }
  if (snow) { ctx.fillStyle = `rgba(232,242,248,${0.62 * snow})`; ctx.fillRect(-800, -1480, 1620, 3000); }
  ctx.restore();
  for (const [x, y, rx, ry] of [[-985, 690, 200, 170], [-1065, 1380, 210, 160]]) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = snow ? '#b9cbb8' : '#6f9446'; ctx.fill(); }
  worn([[-500, 722], [-655, 738]], 34, '#a18a64'); worn([[-640, 742], [-622, 790], [-616, 850]], 30, '#a18a64'); worn([[-600, 806], [-650, 806]], 46, '#8f8a7c'); worn([[-770, 745], [-970, 755]], 34, '#a18a64'); worn([[-690, 1340], [-800, 1368], [-1000, 1420], [-1060, 1420]], 34, '#a18a64');
  line(RAIL, '#80776a', 68); line(RAIL, '#46352a', 50, [11, 15]); line(RAIL, '#d3cec2', 32); line(RAIL, '#5b4d40', 24); line(RAIL, '#46352a', 24, [11, 15]);
  tri(); ctx.strokeStyle = '#a3845a'; ctx.lineWidth = 4; ctx.stroke();
}
// Everything standing on the land. Each view brings its own way to add a thing.
function sceneOut(add, co, si) {
  const g = state, L = g.load;
  for (const t of g.trees) { const k = KIND[t.type]; const s = leafOf(k.stack); add(s, t.x, t.y, t.a, k.scale, k.gap, { wobble: t.wob, wobbleX: t.wx * co - t.wy * si, wobbleY: t.wx * si + t.wy * co, hitFlash: t.fl }); }
  addFlowers(add); if (g.scene !== 'drive') addYard(add); addMail(add); addHerd(add); addLine(add); addFire(add); if (g.scene === 'drive') addSales(add); add('paintcan', PAINTCAN.x, PAINTCAN.y, 0, 1.8, 1.8);
  for (const t of g.far) add('fir', t.x, t.y, t.a, 2.9, 3);
  for (const t of g.stumps) add(t.stool ? 'stool' : 'stump', t.x, t.y, t.a, 2.3, 1.8); for (const t of g.seedlings) { const a = t.age || 0; a < 7 ? add('seedling', t.x, t.y, t.a, 2 + a * 0.12, 2 + a * 0.12) : add('fir', t.x, t.y, t.a, 0.7 + a * 0.075, 0.7 + a * 0.078); } addYears(add);
  for (const t of g.items) add(ITEM[t.k], t.x, t.y, t.a, 2, 1.6); for (const t of g.plots) { if (t.crop) add(t.crop !== 'potato' && t.age < 2 || t.age < 1 ? 'sprout' : t.crop === 'squash' ? 'squashP' : t.crop, t.x, t.y, t.x, 2, 2); if (t.weed) add('fern', t.x + 9, t.y + 8, t.y, 1.5, 1.6); }
  if (g.fence) { const n = g.fence * 6; for (let i = 0; i < n; i++) { const u = i / 24 * 4, e = Math.floor(u), f = u - e, x = [-88 + f * 176, 88, 88 - f * 176, -88][e], y = [-68, -68 + f * 136, 68, 68 - f * 136][e]; add('stake2', GARDEN.x + x, GARDEN.y + y, 0, 1.7, 1.9); } }
  add('crate', SEEDBOX.x, SEEDBOX.y, 0.2, 2, 2); add('houseWalt', WALT.x, WALT.y, 0, 3.2, 3); add('houseNg', NG.x, NG.y, 0, 3.2, 3); add('walt', WALT.x + 50, WALT.y + 86, 1.57, 2, 2); add('marge', WALT.x + 78, WALT.y + 90, 1.8, 1.9, 1.9); add('linh', NG.x + 52, NG.y + 86, 1.57, 1.9, 1.9); add('mai', NG.x + 84 + Math.sin((g.time || 0) * 0.9) * 14, NG.y + 104, 1, 1.55, 1.6);
  if (g.goat) add('goat', GOAT.x, GOAT.y, 0.6 + Math.sin((g.time || 0) * 0.4) * 0.4, 1.9, 2);
  add(g.roof >= 6 ? 'houseRoof' : 'house', HOUSE.x, HOUSE.y, 0, 3.2, 3); add(g.ruin ? 'ruin' : g.braced ? 'barnBrace' : g.barnOpen ? 'barnOpen' : 'barn', BARN.x, BARN.y, 0.12, 3.3, 3, g.braced || g.ruin ? {} : { wobble: 0.35, wobbleX: 1, wobbleY: 0 });
  add('shed', SHED.x, SHED.y, 0, 3, 2.7); add('garage', GARAGE.x, GARAGE.y, 0, 2.7, 2.7); if (g.roof < 6) add('ladder', LADDER.x - 12, LADDER.y, 0, 2.4, 2.4); if (g.fence < 4) for (let i = 0; i < 4; i++) add('pole', STAKES.x, STAKES.y - 12 + i * 8, 0.1, 1.6, 1.5, { noShadow: 1 }); add(appleOf(g.apples), APPLE.x, APPLE.y, 0, 2.6, 2.6);
  for (let i = 0; i < Math.min(30, g.dry); i++) add('split', SHED.x - 32 + (i % 5) * 16, SHED.y + 6, 1.57, 1.5, 1.4, { zOffset: Math.floor(i / 5) * 7, noShadow: 1, d: 1 }); for (let i = 0; i < Math.min(24, g.green); i++) add('greenLog', SHED.x - 56 + (i % 8) * 16, SHED.y + 46, 1.57, 1.5, 1.4, { zOffset: Math.floor(i / 8) * 7, noShadow: i > 7 });
  for (const d of g.deer) add('elk', d.x, d.y, d.a, 1.7, 2, {}); for (const c of g.hens) add('hen', c.x, c.y, c.a, 1.8, 1.8);
  const bob = (m, t) => m ? Math.abs(Math.sin(t)) * 4 : 0, T = g.time || 0;
  if (g.scene === 'drive') sceneCounty(add); for (const k of g.kids) if ((g.scene !== 'drive' || k.job !== 'follow') && !(g.hide && k.n === 'josie')) add('me_' + k.n, k.x, k.y, k.a, SIZE[k.n], SIZE[k.n], { zOffset: g.waved && g.train && railGap(g.p) < 330 ? Math.abs(Math.sin(T * 9 + k.x)) * 14 : bob(k.m, T * 12 + k.x) });
  add(bare(4) ? 'swingBare' : green() ? 'swingGreen' : 'swingTree', SWING.x, SWING.y, 0, 3.1, 3.1); add('swingSeat', SWING.x + 34, SWING.y + 34 + (reduced ? 0 : Math.sin((g.time || 0) * 1.8) * 9), 0, 1.8, 2, { zOffset: 14 });
  if (g.built.little) { add('cottage', LITTLE.x, LITTLE.y, 0, 2.5, 2.4); add('nana', LITTLE.x + 40, LITTLE.y + 66, 1.4, 1.9, 1.9); add('papa', LITTLE.x - 42, LITTLE.y + 68, 1.8, 2, 2); }
  if (g.built.coop) add('coop', BARN.x + 98, BARN.y + 92, -0.3, 2.2, 2.2); if (g.hide) add('josie', g.hide.x, g.hide.y, 1, josieSize(), josieSize() + 0.1, { zOffset: Math.max(0, Math.sin(T * 5)) * 4 }); else if (!josieHelps()) add('josie', JOSIE.x + Math.sin(T * 0.7) * 8, JOSIE.y, 1 + Math.sin(T * 0.7), josieSize(), josieSize() + 0.1);
  const p = g.p; if (g.scene !== 'drive') add('me_' + g.who, p.x, p.y, p.a + (p.swing > 0 ? Math.sin(p.swing * 28) * 0.7 : 0), SIZE[g.who], SIZE[g.who], { zOffset: bob(p.moving, p.walk) + Math.sin((p.hop || 0) * 3.14) * 34 });
  if (g.scene === 'drive'); else if (g.barnOpen && g.pov && !L.length); else if (g.barnOpen) { const bx = p.x + Math.cos(p.a) * (g.pov ? 62 : 34), by = p.y + Math.sin(p.a) * (g.pov ? 62 : 34); add(g.built.wagon ? 'wagon' : 'barrow', bx, by, p.a, 2, 1.8); L.slice(0, 14).forEach((k, i) => add(ITEM[k], bx, by, p.a, 1.4, 1.3, { zOffset: 9 + Math.floor(i / 2) * 5 + i % 2, noShadow: 1, d: 0.5 })); } else L.slice(0, 10).forEach((k, i) => add(ITEM[k], p.x, p.y, p.a + 1.57, 1.5, 1.3, { zOffset: 38 + i * 6, noShadow: 1, d: 0.5 }));
  if (g.train) for (let i = 0; i < 7; i++) { const c = onRail(g.train.s - i * 188); add(i ? 'logcar' : 'loco', c.x, c.y, c.a, 3, 2.6, { wide: 100, noShadow: 1 }); }
}
function render() {
  if (closeup) return closeup.draw(ctx, innerWidth, innerHeight);
  if (glOn()) return renderPOV();
  if (state.scene === 'in') return renderInside();
  const g = state, w = innerWidth, h = innerHeight, sk = reduced ? 0 : g.shake, cx = w / 2 + (Math.random() - 0.5) * sk, cy = h * 0.52 + (Math.random() - 0.5) * sk, zoom = g.zoom * (g.scene === 'drive' && !g.foot ? 0.62 : 1), A = g.cameraAngle, co = Math.cos(A), si = Math.sin(A), snow = snowy();
  ctx.fillStyle = '#17331f'; ctx.fillRect(0, 0, w, h); ctx.save(); ctx.translate(cx, cy); ctx.scale(zoom, zoom * 0.76); ctx.rotate(A); ctx.translate(-g.camX, -g.camY);
  paintGround(snow, Math.max(w, h) / zoom);
  const ring = (o, r, c) => { ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, 7); ctx.setLineDash([12, 10]); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]); };
  const L = g.load; if (L.some(k => !EDIBLE[k])) ring(SHED, 95, '#ffd77a'); if (L.some(k => EDIBLE[k])) ring(HOUSE, 114, '#ffd77a');
  if (g.t > g.dayLen - 18 && g.mode === 'play') ring(HOUSE, 205, '#ffb347');
  if (g.still > 0) { ctx.beginPath(); ctx.arc(g.p.x, g.p.y, 36, -1.57, -1.57 + g.still / 3 * 6.28); ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 7; ctx.stroke(); }
  ctx.restore();

  const R = [], add = (s, x, y, a, sc, gap, o = {}) => { const q = worldToScreen(x, y, cx, cy, co, si, zoom), m = 220 + (o.wide || 0); if (q.sx < -m || q.sx > w + m || q.sy < -60 || q.sy > h + m) return; R.push([q.depth + (o.d || 0), () => drawStackObject(Stacks[s], q.sx, q.sy, a + A, sc, gap, zoom, o)]); };
  const T = g.time || 0; sceneOut(add, co, si);
  for (const f of g.falling) { const q = worldToScreen(f.x, f.y, cx, cy, co, si, zoom); R.push([q.depth, () => drawFallingTree(f, q.sx, q.sy, co, si, zoom)]); }
  R.sort((a, b) => a[0] - b[0]); for (const r of R) r[1]();
  if (g.train && g.w === 7) for (let i = 0; i < 60; i++) { const c = onRail(g.train.s + 90 - i * 20), q = worldToScreen(c.x - Math.sin(c.a) * 26, c.y + Math.cos(c.a) * 26, cx, cy, co, si, zoom); ctx.fillStyle = ['#ff5a4a', '#ffd24a', '#5fe07a', '#6ab8ff'][(i + Math.floor(T * 2)) % 4]; ctx.beginPath(); ctx.arc(q.sx, q.sy - 32 * zoom, 3.4 * zoom, 0, 7); ctx.fill(); }
  for (const q of g.parts) { const s = worldToScreen(q.x, q.y, cx, cy, co, si, zoom); ctx.fillStyle = q.c; ctx.fillRect(s.sx - 2, s.sy - q.z * zoom - 2, 5 * zoom, 5 * zoom); }
  const ch = worldToScreen(HOUSE.x + 38, HOUSE.y - 14, cx, cy, co, si, zoom); for (let i = 0; i < 5; i++) { const f = ((T * 0.25 + i / 5) % 1); ctx.fillStyle = `rgba(235,235,230,${0.4 * (1 - f)})`; ctx.beginPath(); ctx.arc(ch.sx + f * 26 + Math.sin(f * 6 + i) * 5, ch.sy - (80 + f * 70) * zoom, (5 + f * 12) * zoom, 0, 7); ctx.fill(); }
  // weather, then the light going
  const wet = g.w >= 2 && g.w < 7 && g.w !== 5 || g.w === 13, sn = snowy() === 1; if ((wet || sn) && !reduced) { ctx.strokeStyle = 'rgba(200,220,230,.34)'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let i = 0; i < 80; i++) { const v = sn ? 60 + i % 30 : 620, y = (i * 97 + T * v) % (h + 40) - 20, x = (i * 173 - T * (g.w === 4 ? 500 : 40) + (sn ? Math.sin(T + i) * 20 : 0)) % w, X = x < 0 ? x + w : x; if (sn) ctx.fillRect(X, y, 3, 3); else { ctx.moveTo(X, y); ctx.lineTo(X - (g.w === 4 ? 14 : 3), y + 14); } } ctx.stroke(); }
  const left = g.dayLen - g.t, dk = g.mode === 'title' ? 0 : Math.max(0, Math.min(1, (20 - left) / 20)); if (g.report) ctx.fillStyle = 'rgba(14,18,46,.66)'; else ctx.fillStyle = `rgba(20,20,54,${0.6 * dk})`; ctx.fillRect(0, 0, w, h);
  if (g.scene === 'drive') { for (const q of [HOME, ...PLACES]) { const e = worldToScreen(q.bx ?? HOUSE.x, q.by ?? HOUSE.y, cx, cy, co, si, zoom); if (e.sx > 30 && e.sx < w - 30 && e.sy > 60 && e.sy < h - 40) { ctx.font = '700 15px Inter, system-ui, sans-serif'; const W = ctx.measureText(q.n).width + 18, Y = e.sy - 118 * zoom; rr(ctx, e.sx - W / 2, Y - 14, W, 25, 8, '#ffd77aee'); ctx.textAlign = 'center'; ctx.fillStyle = '#22281f'; ctx.fillText(q.n, e.sx, Y + 3); } } gpsBanner(ctx, w, h); }
  if (g.scene === 'out' && g.mode === 'play') jobTags(ctx, k => { const e = worldToScreen(k.x, k.y, cx, cy, co, si, zoom); return e.sx > 0 && e.sx < w && e.sy > 0 && e.sy < h ? [e.sx, e.sy - 19 * SIZE[k.n] * zoom] : null; });
  if (dk > 0.15) { const q = worldToScreen(HOUSE.x, HOUSE.y + 30, cx, cy, co, si, zoom), gr = ctx.createRadialGradient(q.sx, q.sy - 20, 5, q.sx, q.sy - 20, 190 * zoom); gr.addColorStop(0, `rgba(255,196,92,${0.5 * dk})`); gr.addColorStop(1, 'rgba(255,196,92,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); }
}
function renderMap(m) {
  if (state.scene === 'drive') return renderGPS(m);
  const g = state, s = 118, X = x => 60 + x * 0.038, Y = y => 57 + y * 0.038, way = (q, c, lw) => { m.beginPath(); q.forEach(([x, y], i) => i ? m.lineTo(X(x), Y(y)) : m.moveTo(X(x), Y(y))); m.strokeStyle = c; m.lineWidth = lw; m.stroke(); };
  m.clearRect(0, 0, s, s); way(CROSS, '#777a76', 4); way(ROAD, '#777a76', 4); way(RAIL, '#c9c4b8', 2); m.beginPath(); LAND.forEach(([x, y], i) => i ? m.lineTo(X(x), Y(y)) : m.moveTo(X(x), Y(y))); m.closePath(); m.fillStyle = '#3f6f42'; m.fill();
  const dot = (o, c, r) => { m.fillStyle = c; m.beginPath(); m.arc(X(o.x), Y(o.y), r, 0, 7); m.fill(); };
  for (const t of g.trees) dot(t, { snag: '#e0d6c4', cedar: '#e08a5c', hazel: '#e5cf5a', maple: '#f0a03c', fir: '#234c30' }[t.type], t.type === 'fir' ? 1.6 : 2); dot(HOUSE, '#fff', 4); dot(BARN, '#b5523a', 4); dot(SHED, '#c79a5e', 3); dot(GARAGE, '#c9c2ae', 3); dot(SWING, '#ffb0c8', 3); if (g.built.little) dot(LITTLE, '#fff', 3); dot(WALT, g.visited.walt ? '#8f9a92' : '#7fc4ff', 3.5); dot(NG, g.visited.ng ? '#8f9a92' : '#7fc4ff', 3.5); dot(GARDEN, '#a9d36a', 3);
  if (g.train) for (let i = 0; i < 14; i++) dot(onRail(g.train.s - i * 90), '#ff6a3c', 2.4); dot(g.scene === 'in' ? HOUSE : g.p, '#ffe27a', 4);
}

function moveOldSave(o) { newGame(); const g = state; for (const k of ['w', 'dry', 'green', 'peace', 'roof', 'posts', 'poles', 'barnOpen', 'braced', 'hensIn', 'ruin', 'feasts', 'sundays', 'waves', 'angelus', 'suppers', 'smoke', 'baby', 'apples', 'report', 'q', 'over', 'mode']) if (k in o) g[k] = o[k]; g.shakes = 0; g.poles = 0; g.pantry = { potato: o.food || 0 }; g.fr.walt = Math.min(3, o.friends || 0); g.starter = g.fr.walt > 1; const n = (o.potatoes || []).length; g.plots.forEach((p, i) => { if (i >= n) p.crop = null; }); if (g.hensIn) g.hens = Array.from({ length: 6 }, (_, i) => ({ x: BARN.x - 60 + i * 24, y: BARN.y + 95, a: i, t: i * 0.4 })); }
// Saves from the last version keep everything and gain the new parts
function growSave(o) { newGame(); Object.assign(state, { pov: true, pitch: 0, land2: 0 }, o, { v: 7, scene: 'out', room: 'house', cook: null }); const g = state; makeTeam(); g.shakes = (o.shakes || 0) * 3; g.poles = o.hensIn ? 0 : o.poles || 0; g.items = g.items.filter(i => i.k !== 'egg'); g.nest = o.hensIn ? 3 : 0; if (o.scene === 'in') { g.p.x = DOOR.x; g.p.y = DOOR.y + 24; } state.kids.forEach(k => { if (!LOOKS[k.n]) k.n = 'ben'; }); state.trees = state.trees.filter(t => dist(t.x, t.y, SWING.x, SWING.y) > 95 && dist(t.x, t.y, LITTLE.x, LITTLE.y) > 95 && dist(t.x, t.y, GARAGE.x, GARAGE.y) > 95); dressAll(); }
// The last version, before driving
function addDriving(o) { newGame(); Object.assign(state, o, { v: 7 }); makeTeam(); dressCar(); dressAll(); setRoom(state.room); }
