// Who you are, what you wear, and everything inside the house.
const LOOKS = {
  dad: { top: '#a8763a', bottom: '#34507a', skirt: false, style: 'cap', hatColor: '#7c2f26' },
  mom: { top: '#5b7fae', bottom: '#33456b', skirt: true, style: 'none', hatColor: '#c8553f' },
  rose: { top: '#c8455a', bottom: '#3f5a86', skirt: true, style: 'none', hatColor: '#e0b04a' },
  ben: { top: '#3f8a5c', bottom: '#5a4a3a', skirt: false, style: 'cap', hatColor: '#e0a83a' } };
const BODY = { dad: ['#eebc94', '#5a3a22', { beard: 1 }], mom: ['#eebc94', '#6a3f24', { long: 1 }], rose: ['#f2c6a0', '#8a4a22', { long: 1 }], ben: ['#f2c6a0', '#caa04c', {}], josie: ['#f2c6a0', '#caa04c', {}] };
const SIZE = { dad: 2.1, mom: 2, rose: 1.82, ben: 1.8 }, WHO = { dad: ['Dad', 'He knows where the tools were kept.'], mom: ['Mom', 'She has had plans for this place for years.'], rose: ['Rose', 'The oldest girl. She names everything.'], ben: ['Ben', 'The oldest boy. He is here for the train.'] };
const dress = n => { const l = state.looks[n], b = BODY[n]; if (!b) return; Stacks['me_' + n] = makePerson(b[0], b[1], l.top, l.bottom, { ...b[2], skirt: l.skirt, style: l.style, hatColor: l.hatColor, baby: n === 'mom' ? inArms() : 0 }); if (n === 'josie') Stacks.josie = Stacks.me_josie; };
const dressAll = () => Object.keys(state.looks).forEach(dress);
const atHome = () => (state.kids.find(k => k.job === 'stay') || {}).n;
const toyFor = () => ({ rose: ['Ben', 'Josie', 'the baby'], ben: ['Rose', 'Josie', 'the baby'] })[state.who] || ['Rose', 'Ben', 'Josie'];
function become(n) { const g = state, k = (g.kids || []).find(k => k.n === n), was = g.who; g.who = n; if (k) { k.n = was; if (!canDo(was, k.job)) setJob(k, 'stay'); } makeTeam(); }
function portrait(n, W = 84, H = 104) { const c = makeCanvas(W, H), x = c.getContext('2d'), old = ctx; ctx = x; drawStackObject(Stacks['me_' + n], W / 2, H - 24, 1.25, 4.1, 4.1, 1); ctx = old; return c.toDataURL(); }
function chooseWho(done) { open(() => ({ t: 'Who will you be?', b: 'You can change your mind later at the wardrobe in the house.', faces: Object.keys(WHO).map(n => ({ n, label: nameOf(n), text: WHO[n][1], fn: () => { become(n); done(); } })), c: [] })); }

const TOPS = ['#a8763a', '#c8455a', '#e88aa8', '#e0703a', '#7fc0c8', '#9fc47a', '#3f8a5c', '#5b7fae', '#7a5fb0', '#e0b04a', '#f1ead8', '#3a3f48'], BOTTOMS = ['#34507a', '#5a4a3a', '#33456b', '#7a4058', '#4f6a48', '#2f3238', '#c8455a', '#8a7fc0', '#a8834f'], HATS = ['#7c2f26', '#e0a83a', '#4a6a8a', '#c8553f', '#5a7a4a', '#e6d3a0'];
let wearer = '';
function wardrobe() {
  const g = state, mom = g.who === 'mom', them = childKeys().filter(k => yearsOf(k) >= 0.7); if (!mom || !them.includes(wearer) && wearer !== 'mom') wearer = g.who;
  open(() => { const n = wearer, l = g.looks[n], fem = girl(n), set = o => () => { Object.assign(l, o); dress(n); panelN++; }, best = k => Object.assign(g.looks[k], girl(k) ? { top: '#f1ead8', bottom: '#33456b', skirt: true, style: 'kerchief', hatColor: '#4a6a8a' } : { top: '#f1ead8', bottom: '#2f3238', skirt: false, style: 'none' });
    return { t: n === g.who ? 'The wardrobe' : `Clothes for ${nameOf(n)}`, b: mom ? 'You pick the clothes for everybody. Tap a name to dress them.' : '', preview: 'me_' + n, rows: [
      ...(mom ? [{ label: 'Who are you dressing?', opts: ['mom', ...them].map(k => ({ text: k === 'mom' ? 'Me' : nameOf(k), on: k === n, fn: () => { wearer = k; panelN++; } })) }] : []),
      { label: fem ? 'Blouse' : 'Shirt', opts: TOPS.map(c => ({ color: c, on: l.top === c, fn: set({ top: c }) })) },
      ...(fem ? [{ label: 'Wear', opts: [{ text: 'Trousers', on: !l.skirt, fn: set({ skirt: false }) }, { text: 'Skirt', on: l.skirt, fn: set({ skirt: true }) }, { text: 'A dress, all one color', on: l.skirt && l.top === l.bottom, fn: set({ skirt: true, bottom: l.top }) }] }] : []),
      { label: fem && l.skirt ? 'Skirt color' : 'Trouser color', opts: BOTTOMS.map(c => ({ color: c, on: l.bottom === c, fn: set({ bottom: c }) })) },
      { label: 'Hat', opts: [['none', 'None'], ['cap', 'Cap'], ['knit', 'Knit hat'], ['straw', 'Straw hat'], ...(fem ? [['kerchief', 'Kerchief']] : [])].map(([k, t]) => ({ text: t, on: l.style === k, fn: set({ style: k }) })) },
      ...(l.style === 'none' ? [] : [{ label: 'Hat color', opts: HATS.map(c => ({ color: c, on: l.hatColor === c, fn: set({ hatColor: c }) })) }])],
      c: [[n === g.who ? 'Wear this' : 'Looking good', '', close], ['Sunday best', '', () => { best(n); dress(n); panelN++; }], ...(mom ? [['Sunday best for all the children', '', () => { them.forEach(best); dressAll(); panelN++; toast('Six minutes of clean shirts. Enjoy it.'); }]] : []), ['Names of the family', '', () => famPanel(close)], ['Be someone else', '', () => chooseWho(close)]] }; });
}


// Things to build, paid for from the woodshed
const PLANS = [
  { id: 'roof', n: 'Patch the roof', shakes: 6, d: 'The hallway stops dripping, and the stove burns 1 less wood a week.', done: 'New shakes on the roof. The pot in the hallway is just a pot again.' },
  { id: 'fence', n: 'A deer fence', stakes: 8, d: 'Keeps the deer out of the garden for good. You can also build it a side at a time, out at the garden.', done: 'All the way around, with a gate that sticks. The deer stood and looked at it.' },
  { id: 'frame', n: 'A cold frame', stakes: 4, d: 'Old windows on a cedar box. Plant and pick kale all winter.', done: 'It is ten degrees warmer in there. Josie wants to live in it.' },
  { id: 'wagon', n: 'A proper wagon', logs: 6, d: 'Carry 5 more.', done: 'Painted green, because there was green paint.' },
  { id: 'windows', n: 'Shutters for the windows', shakes: 6, d: 'The stove burns 1 less wood a week.', done: 'The curtains have stopped moving when the wind blows.' },
  { id: 'coop', n: 'A bigger henhouse', logs: 4, shakes: 3, d: 'Two more eggs a week.', done: 'The hens inspected it for an hour and then argued over the best spot.', need: g => g.hensIn ? '' : 'needs hens first' },
  { id: 'attic', n: 'An attic playroom', logs: 6, shakes: 4, d: 'A ladder upstairs, a floor, and a window. It is all for the children.', done: 'The ladder is at the end of the upstairs hall. Josie has already moved in.' },
  { id: 'porch', n: 'A front porch', logs: 8, d: '+1 peace every week.', done: 'Everyone sat on it that same night, in coats.' }];
const isBuilt = p => p.id === 'roof' ? state.roof >= 6 : p.id === 'fence' ? state.fence >= 4 : !!state.built[p.id];
const cost = p => ({ logs: p.logs || 0, shakes: p.id === 'roof' ? 6 - state.roof : p.shakes || 0, stakes: p.id === 'fence' ? 8 - state.fence * 2 : p.stakes || 0 });
const short = p => { const g = state, c = cost(p); return (p.need && p.need(g)) || (g.green < c.logs ? `${c.logs - g.green} more green logs` : g.shakes < c.shakes ? `${c.shakes - g.shakes} more shakes` : g.stakes < c.stakes ? `${c.stakes - g.stakes} more posts` : ''); };
function build(p) { const g = state, c = cost(p); g.green -= c.logs; g.shakes -= c.shakes; g.stakes -= c.stakes; if (p.id === 'roof') g.roof = 6; else if (p.id === 'fence') { g.fence = 4; g.fenced = true; } else if (p.id === 'newbarn') { Object.assign(g, { ruin: false, braced: true, barnOpen: true, posts: 8 }); peace(2); } else g.built[p.id] = p.id === 'orchard' ? g.year : 1; if (p.id === 'little') { g.trees = g.trees.filter(t => dist(t.x, t.y, LITTLE.x, LITTLE.y) > 95); peace(2); } AudioFX.playFanfare(); }
function plans() {
  const g = state; planI %= PLANS.length;
  open(() => { const p = PLANS[planI], c = cost(p), why = short(p), needs = [c.logs && c.logs + ' green logs', c.shakes && c.shakes + ' cedar shakes', c.stakes && c.stakes + ' fence posts'].filter(Boolean).join(' and ');
    return { t: p.n, pic: picPlans, picH: 262, b: p.d + (isBuilt(p) ? '' : `\nTakes ${needs}. In the woodshed: ${g.green} logs, ${g.shakes} shakes, ${g.stakes} posts.${c.shakes > g.shakes || c.stakes > g.stakes ? ' Split cedar in the woodshed to make more.' : ''}`), c: [
      ...(isBuilt(p) ? [] : [['Build it', why && (why.startsWith('needs') ? why : 'needs ' + why), () => { build(p); open(() => ({ t: p.n, pic: picPlans, picH: 262, b: p.done, c: [['Done', '', close]] })); }]]),
      [`Next drawing (${planI + 1} of ${PLANS.length})`, '', () => { planI = (planI + 1) % PLANS.length; panelN++; AudioFX.playPickup(); }], ['Look at the pencil marks', '', famBook], ['Close the drawer', '', close]] }; });
}
// Kneel at the crucifix: light the candles, then pray for someone
function kneel() {
  const g = state; candles = [!!g.prayedIn, !!g.prayedIn]; const light = i => { if (candles[i]) return; candles[i] = true; panelN++; tone([[784], [988, 0.12]], 0.7, 'sine', 0.04); };
  const pray = (who, end) => () => { const first = !g.prayedIn; g.prayedIn = true; if (first) peace(1); tone([[523], [659, 0.3], [784, 0.6]], 1.4, 'sine', 0.045); open(() => ({ t: who, pic: picCrucifix, picH: 340, b: end + (first ? '\n+1 peace' : ''), c: [['Amen', '', close]] })); };
  open(() => { const all = candles.every(Boolean); return { t: 'Kneel down', pic: picCrucifix, picH: 340, picTap: (x, y) => { if (y > 0.5) light(x < 0.5 ? 0 : 1); }, b: all ? 'The room goes quiet. Who will you pray for?' : 'Tap a candle to light it.', c: all ? [
    ['For our family', '', pray('For our family', 'Everyone by name, and the baby too.')], ['For the neighbors', '', pray('For the neighbors', 'For Walt’s knees, and Marge, and the Nguyens, and whoever is driving the train tonight.')], ['For those who have died', '', pray('For those who have died', 'Eternal rest grant unto them, O Lord, and let perpetual light shine upon them.')], ['Just stay a while', '', pray('A while', 'You don’t say anything. That is allowed.')], ['Get up', '', close]] : [['Light the candles', '', () => { light(0); light(1); }], ['Get up', '', close]] }; });
}

// ---------- the room ----------
// Each building you can enter is a room: its size, where things stand, what blocks you, and where a tap puts you.
const ROOMS = { house: { w: 240, h: 170, H: 98, wall: 'wall', dark: '#1d1712', at: () => DOOR, lamp: [12, -92, 26, 330], glow: [0.55, 0.34, 0.12], amb: [0.86, 0.82, 0.74],
  F: { shelf: [-190, -138], counter: [-92, -134], stove: [12, -132], altar: [100, -146], wardrobe: [186, -138], table: [-50, 14], desk: [190, 40], bed: [186, 122], rocker: [-196, 26], larder: [-210, 112], paintbox: [66, 146], door: [0, 160] },
  hit: [['shelf', 38, 22], ['counter', 50, 28], ['stove', 38, 30], ['altar', 26, 20], ['wardrobe', 42, 26], ['table', 60, 40], ['desk', 42, 30], ['bed', 40, 46], ['rocker', 22, 22], ['larder', 26, 40], ['paintbox', 16, 10]],
  spots: { shelf: [-190, -92, 36], counter: [-92, -88, 22], stove: [12, -84, 30], altar: [100, -106, 34], wardrobe: [186, -94, 38], table: [-50, 72, 14], desk: [140, 40, 18], larder: [-164, 112, 26], rocker: [-150, 34, 24], bed: [132, 122, 22], paintbox: [66, 108, 12], door: [0, 142, 0] } } };
let ROOM = ROOMS.house, F = ROOM.F;
const setRoom = r => { state.room = r; ROOM = ROOMS[r]; F = ROOM.F; };
function goIn(r = 'house') { const g = state; setRoom(r); g.scene = 'in'; Object.assign(g.p, { x: 0, y: ROOM.h - 42, vx: 0, vy: 0, a: -1.57 }); g.camX = 0; g.camY = 70; g.targetCameraAngle = g.cameraAngle = 0.18; if (g.pov) facePOV(-1.57); AudioFX.playChop(false); if (r === 'house' && g.load.some(k => EDIBLE[k])) { g.load = g.load.filter(k => !(EDIBLE[k] && (stock(k, 1), true))); AudioFX.playPickup(); } if (r === 'shed') deliver0(); g.p.sit = null; g.mow = 0; if (ROOM.crew) gatherCrew(); const seen = g.beenIn ||= {}; if (r === 'house' && !seen.big) { seen.big = seen.house = 1; toast('There are more rooms now! The door on the right goes to the sitting room, and the stairs.'); } else if (!seen[r]) { seen[r] = 1; toast(GREET[r] || 'Start at the pantry shelf to make supper. The larder is on the left. The wardrobe and the plans are on the right. The door on the right goes to the sitting room, and the stairs.'); } }
const deliver0 = () => { const g = state, to = { dry: 'dry', green: 'green', cedar: 'bolts', pole: 'poles' }; g.load = g.load.filter(k => to[k] ? (g[to[k]]++, false) : true); };
function goOut() { state.p.sit = null; if (ROOM.town) return leaveTown(); const g = state, d = ROOM.at(); g.scene = 'out'; Object.assign(g.p, { x: d.x, y: d.y + 24, vx: 0, vy: 0, a: 1.57 }); setRoom('house'); g.camX = g.p.x; g.camY = g.p.y; g.targetCameraAngle = g.cameraAngle = 0.3; if (g.pov) facePOV(1.57); g.kids.forEach((k, i) => { if (k.job !== 'follow') return; k.x = g.p.x - 60 + (i % 4) * 44; k.y = g.p.y + 30 + Math.floor(i / 4) * 30; }); AudioFX.playChop(false); }
const by = (k, r = 74) => dist(state.p.x, state.p.y, F[k][0], F[k][1]) < r;
const STAGE = { chop: 'counter', cook: 'stove', serve: 'table' };
function insideContext() {
  const g = state, c = g.cook;
  if (g.p.sit) return sitContext();
  if (F.door && by('door', 46)) return { label: 'Go outside', fn: goOut };
  if (ROOM.context) return ROOM.context();
  { const f = feastContext(); if (f) return f; }
  if (g.room !== 'house') return homeContext();
  if (c && by(STAGE[c.stage], c.stage === 'serve' ? 90 : 74)) return { label: { chop: 'Get it ready', cook: c.oven ? 'Bake it' : 'Cook it', serve: 'Set the table' }[c.stage], fn: () => ({ chop: startChop, cook: startStove, serve: startServe })[c.stage]() };
  if (by('shelf')) return { label: c ? 'Put it all back' : 'Choose a supper', fn: () => { if (c) { if (c.stage === 'chop') { const r = RECIPES.find(r => r.n === c.n); for (const k in r.u) stock(k, r.u[k]); g.cook = null; toast('Back on the shelf.'); } else toast('Too late now. Finish it!'); } else pantry(); } };
  if (g.xmas && by('xtree', 62)) return { label: 'Trim the tree', fn: trimTree };
  { const d = doorNear(); if (d) return d; }
  if (by('paintbox', 50)) return { label: 'Decorate the house', fn: decorate };
  if (g.book && by('rocker', 60)) return { label: 'Read aloud', fn: () => readBook(g.bookI || 0) };
  if (by('larder')) return { label: 'Open the larder', fn: larder };
  if (by('wardrobe')) return { label: 'Change clothes', fn: wardrobe };
  if (by('desk')) return { label: 'Look at the plans', fn: plans };
  if (by('altar', 56)) return { label: 'Kneel at the crucifix', fn: kneel };
  if (!c && by('counter')) return { label: 'Make something', fn: pantry };
  if (!c && by('stove')) return { label: 'Warm your hands', fn: () => daily('warm', 'The iron ticks and the kettle mutters. Your fingers come back one at a time.') };
  if (by('rocker', 60)) return { label: 'Rock a while', fn: () => daily('rock', 'Creak, creak. Josie climbs up too, and brings a wooden spoon.') };
  return homeContext();
}
function pantry() {
  const g = state;
  open(() => ({ t: 'The pantry', pic: picPantry, picH: Math.max(304, 44 + 86 * Math.ceil(shelfNow().length / 5)), b: (food() ? 'What will you make?' : 'Nothing but salt.') + (Object.values(g.larder).some(Boolean) ? `\nIn the larder: ${Object.entries(g.larder).filter(x => x[1]).map(([k, n]) => some(n, k)).join(', ')}.` : '') + (g.meals.length ? `\nAlready made: ${g.meals.map(m => m.n.toLowerCase()).join(', ')}.` : ''), c: [
    ...RECIPES.filter(r => !r.bread || g.starter).map(r => [`${r.n}: ${Object.entries(r.u).map(([k, n]) => some(n, k)).join(', ')}`, g.meals.length >= 3 ? 'you have plenty made' : canCook(r) ? '' : 'not enough yet', () => { for (const k in r.u) stock(k, -r.u[k]); g.cook = { n: r.n, stage: 'chop', oven: /crisp|pie|Sourdough|toast|Pancakes|Biscuits|dumplings/.test(r.n), score: 0, things: Object.entries(r.u).flatMap(([k, n]) => Array(n).fill(k)).slice(0, 4) }; if (r.bread) g.cook.things.unshift('dough'); close(); toast('Take it to the counter.'); }]).sort((a, b) => !!a[1] - !!b[1]), ['Never mind', '', close]] }));
}
function finishCook() { const g = state, c = g.cook, q = c.score >= 1.1 ? 2 : 1; g.cook = null; g.cooked[c.n] = 1; g.meals.push({ n: c.n, q }); AudioFX.playFanfare(); note(c.n, q > 1 ? 'Everyone went quiet, which is the best sound there is at supper. Worth 2 peace tonight, or carry it to a neighbor.' : 'A little lopsided, and all of it eaten. Worth 1 peace tonight, or carry it to a neighbor.'); }

function updateInside(dt) {
  const g = state, p = g.p, K = g.keys; g.t += dt * (g.room === 'house' || ROOM.town ? 0.25 : 0.5); if (p.hop > 0) p.hop = Math.max(0, p.hop - dt * 1.6); g.time = (g.time || 0) + dt; if (p.sit) { updateSit(dt); g.camX += (p.x * 0.8 - g.camX) * dt * 4; g.camY += (p.y * 0.75 - 25 - g.camY) * dt * 4; if (g.t >= g.dayLen) dusk(); return; }
  const side = g.pov ? -1 : 1; if (K.KeyQ) g.targetCameraAngle -= dt * 1.9 * side; if (K.KeyE) g.targetCameraAngle += dt * 1.9 * side;
  let ix = g.joy.x, iy = g.joy.y; if (K.KeyW || K.ArrowUp) iy--; if (K.KeyS || K.ArrowDown) iy++; if (K.KeyA || K.ArrowLeft) ix--; if (K.KeyD || K.ArrowRight) ix++;
  if (g.pov) { g.targetCameraAngle -= Math.max(-1, Math.min(1, ix)) * dt * 2; ix = 0; }
  const len = Math.hypot(ix, iy); p.moving = len > 0.08; p.cool -= dt;
  if (p.moving) { tapF = null; ix /= Math.max(1, len); iy /= Math.max(1, len); const c = Math.cos(-g.cameraAngle), s = Math.sin(-g.cameraAngle), wx = ix * c - iy * s, wy = ix * s + iy * c; p.a = Math.atan2(wy, wx); p.walk += dt * 11; p.x += wx * 140 * dt; p.y += wy * 140 * dt; }
  if (g.pov) p.a = povYaw();
  p.x = Math.max(-ROOM.w + 18, Math.min(ROOM.w - 18, p.x)); p.y = Math.max(-ROOM.h + 18, Math.min(ROOM.h - 14, p.y));
  for (const [k, hw, hh] of ROOM.hit) { const dx = p.x - F[k][0], dy = p.y - F[k][1], ox = hw + 6 - Math.abs(dx), oy = hh + 6 - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox < oy) p.x += ox * Math.sign(dx || 1); else p.y += oy * Math.sign(dy || 1); } }
  p.x = Math.max(-ROOM.w + 18, Math.min(ROOM.w - 18, p.x)); p.y = Math.max(-ROOM.h + 18, Math.min(ROOM.h - 14, p.y));
  if (ROOM.town || ROOM.crew) moveCrew(dt, o => { for (const [k, hw, hh] of ROOM.hit) { const dx = o.x - F[k][0], dy = o.y - F[k][1], ox = hw + 6 - Math.abs(dx), oy = hh + 6 - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox < oy) o.x += ox * Math.sign(dx || 1); else o.y += oy * Math.sign(dy || 1); } } o.x = Math.max(-ROOM.w + 18, Math.min(ROOM.w - 18, o.x)); o.y = Math.max(-ROOM.h + 18, Math.min(ROOM.h - 14, o.y)); });
  const a = 1 - Math.exp(-dt * 5); g.camX += (p.x * 0.8 - g.camX) * a; g.camY += (p.y * 0.75 - 25 - g.camY) * a;
  if (!g.warned && g.t > g.dayLen - 18) { g.warned = true; toast('It’s getting dark out.'); }
  if (g.t >= g.dayLen) dusk();
}
function paintFloor() {
  if (ROOM.floor) return ROOM.floor(); if (ROOM.home && state.room !== 'house') return homeFloor();
  ctx.fillStyle = '#b98a56'; ctx.fillRect(-ROOM.w, -ROOM.h, ROOM.w * 2, ROOM.h * 2); ctx.fillStyle = '#a97b49'; for (let i = 0; i < 17; i++) { ctx.fillRect(-ROOM.w, -ROOM.h + i * 20, ROOM.w * 2, 2); for (let j = 0; j < 4; j++) ctx.fillRect(-ROOM.w + ((i * 77 + j * 130) % 480), -ROOM.h + i * 20, 2, 20); }
  ctx.fillStyle = '#d9d2bd'; ctx.fillRect(-ROOM.w, -ROOM.h, 300, 92); ctx.fillStyle = '#b8c4b0'; for (let x = 0; x < 13; x++) for (let y = 0; y < 4; y++) if ((x + y) % 2) ctx.fillRect(-ROOM.w + x * 23, -ROOM.h + y * 23, 23, 23);
  { const D = DEC(); if (D.rug === 'oval') { ctx.fillStyle = D.rugC; ctx.beginPath(); ctx.ellipse(108, 78, 62, 44, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#e2c27a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(108, 78, 50, 34, 0, 0, 7); ctx.stroke(); } else if (D.rug === 'stripe') for (let i = 0; i < 12; i++) { ctx.fillStyle = [D.rugC, '#f1e4c8', shadeHex(D.rugC, 0.75)][i % 3]; ctx.fillRect(48 + i * 10, 38, 10, 80); } } ctx.fillStyle = '#6a5a44'; ctx.fillRect(-34, 142, 68, 24); ctx.fillRect(214, 90, 18, 44);
}
const addMe = add => { const g = state, p = g.p; add('me_' + g.who, p.x, p.y, p.a, SIZE[g.who], SIZE[g.who], { zOffset: p.sit ? 9 : p.moving ? Math.abs(Math.sin(p.walk)) * 4 : Math.sin((p.hop || 0) * 3.14) * 30, d: p.sit ? 3 : 0 }); };
function sceneIn(add) {
  if (ROOM.scene) { ROOM.scene(add); if (ROOM.town || ROOM.crew) drawCrew(add); const g = state, p = g.p; add('me_' + g.who, p.x, p.y, p.a, SIZE[g.who], SIZE[g.who], { zOffset: p.moving ? Math.abs(Math.sin(p.walk)) * 4 : Math.sin((p.hop || 0) * 3.14) * 30 }); return; }
  if (state.room !== 'house') { sceneHome(add); return addMe(add); }
  const g = state, T = g.time || 0;
  const put = (k, s, sc, gap, a = 0, o) => add(s || k, F[k][0], F[k][1], a, sc, gap, o); put('shelf', 0, 2.8, 2.6); put('counter', 0, 2.7, 2.5); put('stove', 0, 2.7, 2.5); put('altar', 0, 2.3, 2.2); put('wardrobe', 0, 2.8, 2.6); put('table', 0, 2.5, 2.2); put('desk', 0, 2.6, 2.4); put('larder', 0, 2.8, 2.6, -1.57); put('rocker', 0, 2.4, 2.2, 0.3 + Math.sin(T * 1.6) * 0.06);
  for (const [x, y, a] of [[-88, 58, -1.57], [-46, 60, -1.57], [-88, -32, 1.57], [-46, -32, 1.57], [-122, 14, 0]]) add('chair', x, y, a, 2.1, 2);
  if (g.meals.length || g.cook && g.cook.stage === 'serve') add('pot', F.table[0], F.table[1], 0, 2, 2, { zOffset: 26, noShadow: 1, d: 2 }); if (g.cook && g.cook.stage === 'cook') add('pot', F.stove[0] - 14, F.stove[1], 0, 2, 2, { zOffset: 34, noShadow: 1, d: 2 });
  if (g.meals.length) for (const [x, y] of [[-92, -6], [-92, 34], [-8, -6], [-8, 34]]) add('plate', x, y, 0, 1.8, 1.6, { zOffset: 26, noShadow: 1, d: 2 });
  put('paintbox', 0, 2, 2); addPics(add); addXmas(add); addFurn(add); addGifts(add); addPets(add); drawCrew(add);
  const n = atHome(); if (n) add('me_' + n, F.rocker[0] + 6, F.rocker[1], 0.2, SIZE[n], SIZE[n], { zOffset: 8, d: 2 }); if (josieHere() && n !== 'josie') add('josie', 108 + Math.sin(T * 0.6) * 18, 78, Math.cos(T * 0.6) > 0 ? 0 : 3.1, josieSize(), josieSize() + 0.1); addLittles(add, 100, 84, 1);
  const p = g.p; addMe(add); if (g.cook) add('pot', p.x, p.y, p.a, 1.3, 1.3, { zOffset: 40, noShadow: 1, d: 1 });
}
function renderInside() {
  const g = state, w = innerWidth, h = innerHeight, cx = w / 2, cy = h * (w < 600 ? 0.6 : 0.54), zoom = g.zoom * 1.3, A = g.cameraAngle, co = Math.cos(A), si = Math.sin(A), T = g.time || 0;
  if (ROOM.wall === 'rw') wallsNow(); ctx.fillStyle = ROOM.dark; ctx.fillRect(0, 0, w, h); ctx.save(); ctx.translate(cx, cy); ctx.scale(zoom, zoom * 0.76); ctx.rotate(A); ctx.translate(-g.camX, -g.camY);
  paintFloor();
  const ring = (k, r) => { ctx.beginPath(); ctx.ellipse(F[k][0], F[k][1], r[0], r[1], 0, 0, 7); ctx.setLineDash([10, 8]); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]); };
  if (g.room !== 'house'); else if (g.cook) ring(STAGE[g.cook.stage], g.cook.stage === 'serve' ? [84, 62] : [62, 46]); else if (!g.meals.length) ring('shelf', [54, 40]);
  ctx.restore();
  const R = [], add = (s, x, y, a, sc, gap, o = {}) => { const q = worldToScreen(x, y, cx, cy, co, si, zoom); R.push([q.depth + (o.d || 0), () => drawStackObject(Stacks[s], q.sx, q.sy, a + A, sc, gap, zoom, o)]); };
  const far = (x, y) => x * si + y * co < 0; // cut away the walls nearest you
  const nx = Math.ceil(ROOM.w / 60), ny = Math.ceil(ROOM.h / 57), sx = ROOM.w * 2 / nx, sy = ROOM.h * 2 / ny; for (let i = 0; i < nx; i++) { const x = -ROOM.w + sx * (i + 0.5); if (far(0, -1)) add(ROOM.wall + 'N', x, -ROOM.h - 3, 0, 2, 3, { noShadow: 1, d: -90 }); if (far(0, 1)) add(ROOM.wall + 'N', x, ROOM.h + 3, 0, 2, 3, { noShadow: 1, d: -90 }); }
  for (let i = 0; i < ny; i++) { const y = -ROOM.h + sy * (i + 0.5); if (far(-1, 0) || Math.abs(A) < 0.3) add(ROOM.wall + 'E', -ROOM.w - 3, y, 0, 1.9, 3, { noShadow: 1, d: -90 }); if (far(1, 0)) add(ROOM.wall + 'E', ROOM.w + 3, y, 0, 1.9, 3, { noShadow: 1, d: -90 }); }
  sceneIn(add);
  R.sort((a, b) => a[0] - b[0]); for (const r of R) r[1]();
  const q = worldToScreen(ROOM.lamp[0], ROOM.lamp[1], cx, cy, co, si, zoom), gl = ctx.createRadialGradient(q.sx, q.sy, 5, q.sx, q.sy, 230 * zoom); gl.addColorStop(0, `rgba(255,160,60,${0.26 + Math.sin(T * 9) * 0.02})`); gl.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
  const dk = Math.max(0, Math.min(1, (20 - g.dayLen + g.t) / 20)); ctx.fillStyle = `rgba(30,20,50,${0.35 * dk})`; ctx.fillRect(0, 0, w, h);
}
