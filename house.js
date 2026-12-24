// Who you are, what you wear, and everything inside the house.
const LOOKS = {
  dad: { top: '#a8763a', bottom: '#34507a', skirt: false, style: 'cap', hatColor: '#7c2f26' },
  mom: { top: '#5b7fae', bottom: '#33456b', skirt: true, style: 'none', hatColor: '#c8553f' },
  rose: { top: '#c8455a', bottom: '#3f5a86', skirt: true, style: 'none', hatColor: '#e0b04a' },
  ben: { top: '#3f8a5c', bottom: '#5a4a3a', skirt: false, style: 'cap', hatColor: '#e0a83a' } };
const BODY = { dad: ['#eebc94', '#5a3a22', { beard: 1 }], mom: ['#eebc94', '#6a3f24', { long: 1 }], rose: ['#f2c6a0', '#8a4a22', { long: 1 }], ben: ['#f2c6a0', '#caa04c', {}] };
const SIZE = { dad: 2.1, mom: 2, rose: 1.82, ben: 1.8 }, WHO = { dad: ['Dad', 'He knows where the tools were kept.'], mom: ['Mom', 'She has had plans for this place for years.'], rose: ['Rose', 'The oldest girl. She names everything.'], ben: ['Ben', 'The oldest boy. He is here for the train.'] };
const dress = n => { const l = state.looks[n], b = BODY[n]; Stacks['me_' + n] = makePerson(b[0], b[1], l.top, l.bottom, { ...b[2], skirt: l.skirt, style: l.style, hatColor: l.hatColor, baby: n === 'mom' && state.baby }); };
const dressAll = () => Object.keys(LOOKS).forEach(dress);
const atHome = () => ({ dad: 'mom', mom: 'ben', rose: 'mom', ben: 'mom' })[state.who];
const toyFor = () => ({ rose: ['Ben', 'Josie', 'the baby'], ben: ['Rose', 'Josie', 'the baby'] })[state.who] || ['Rose', 'Ben', 'Josie'];
function become(n) { const g = state; g.who = n; const two = { dad: ['rose', 'ben'], mom: ['dad', 'rose'], rose: ['dad', 'ben'], ben: ['dad', 'rose'] }[n]; g.kids.forEach((k, i) => { k.n = two[i]; }); }
function portrait(n, W = 84, H = 104) { const c = makeCanvas(W, H), x = c.getContext('2d'), old = ctx; ctx = x; drawStackObject(Stacks['me_' + n], W / 2, H - 24, 1.25, 4.1, 4.1, 1); ctx = old; return c.toDataURL(); }
function chooseWho(done) { open(() => ({ t: 'Who will you be?', b: 'You can change your mind later at the wardrobe in the house.', faces: Object.keys(WHO).map(n => ({ n, label: WHO[n][0], text: WHO[n][1], fn: () => { become(n); done(); } })), c: [] })); }

const TOPS = ['#a8763a', '#c8455a', '#3f8a5c', '#5b7fae', '#7a5fb0', '#e0b04a', '#f1ead8', '#3a3f48'], BOTTOMS = ['#34507a', '#5a4a3a', '#33456b', '#7a4058', '#4f6a48', '#2f3238'], HATS = ['#7c2f26', '#e0a83a', '#4a6a8a', '#c8553f', '#5a7a4a', '#e6d3a0'];
function wardrobe() {
  const g = state, n = g.who, l = g.looks[n], set = o => () => { Object.assign(l, o); dress(n); panelN++; };
  open(() => ({ t: 'The wardrobe', b: '', preview: true, rows: [
    { label: n === 'mom' || n === 'rose' ? 'Blouse' : 'Shirt', opts: TOPS.map(c => ({ color: c, on: l.top === c, fn: set({ top: c }) })) },
    { label: 'Wear', opts: [{ text: 'Trousers', on: !l.skirt, fn: set({ skirt: false }) }, ...(n === 'mom' || n === 'rose' ? [{ text: 'Skirt', on: l.skirt, fn: set({ skirt: true }) }] : [])] },
    { label: 'Color', opts: BOTTOMS.map(c => ({ color: c, on: l.bottom === c, fn: set({ bottom: c }) })) },
    { label: 'Hat', opts: [['none', 'None'], ['cap', 'Cap'], ['knit', 'Knit hat'], ['straw', 'Straw hat'], ...(n === 'mom' || n === 'rose' ? [['kerchief', 'Kerchief']] : [])].map(([k, t]) => ({ text: t, on: l.style === k, fn: set({ style: k }) })) },
    ...(l.style === 'none' ? [] : [{ label: 'Hat color', opts: HATS.map(c => ({ color: c, on: l.hatColor === c, fn: set({ hatColor: c }) })) }])],
    c: [['Wear this', '', close], ['Sunday best', '', set(n === 'mom' || n === 'rose' ? { top: '#f1ead8', bottom: '#33456b', skirt: true, style: 'kerchief', hatColor: '#4a6a8a' } : { top: '#f1ead8', bottom: '#2f3238', skirt: false, style: 'none' })], ['Be someone else', '', () => chooseWho(close)]] }));
}

// Things to build, paid for from the woodshed
const PLANS = [
  { id: 'little', n: 'A little house for Nana and Papa', logs: 14, shakes: 3, d: 'They move in. Papa splits wood every week, and Nana sends over supper.', done: 'Two trucks, one piano, and an argument about the piano. Nana and Papa are home. Josie has already moved half her things over there.' },
  { id: 'wagon', n: 'A proper wagon', logs: 6, shakes: 0, d: 'Carry 5 more.', done: 'Painted green, because there was green paint.' },
  { id: 'windows', n: 'Shutters for the windows', logs: 0, shakes: 3, d: 'The stove burns 1 less wood a week.', done: 'The curtains have stopped moving when the wind blows.' },
  { id: 'coop', n: 'A bigger henhouse', logs: 4, shakes: 1, d: 'Two more eggs a week.', done: 'The hens inspected it for an hour and then argued over the best spot.', need: g => g.hensIn ? '' : 'needs hens first' },
  { id: 'porch', n: 'A front porch', logs: 8, shakes: 0, d: '+1 peace every week.', done: 'Everyone sat on it that same night, in coats.' }];
function plans() {
  const g = state; planI %= PLANS.length;
  open(() => { const p = PLANS[planI], short = (p.need && p.need(g)) || (g.green < p.logs || g.shakes < p.shakes ? 'not enough yet' : '');
    return { t: p.n, pic: picPlans, picH: 262, b: `${p.d}\nTakes ${[p.logs && p.logs + ' green logs', p.shakes && p.shakes + ' cedar shakes'].filter(Boolean).join(' and ')}. In the woodshed: ${g.green} logs, ${g.shakes} shakes.${g.roof < 6 ? ' Cedar goes to the roof first.' : ''}`, c: [
      ...(g.built[p.id] ? [] : [['Build it', short, () => { g.green -= p.logs; g.shakes -= p.shakes; g.built[p.id] = 1; if (p.id === 'little') { g.trees = g.trees.filter(t => dist(t.x, t.y, LITTLE.x, LITTLE.y) > 95); peace(2); } AudioFX.playFanfare(); open(() => ({ t: p.n, pic: picPlans, picH: 262, b: p.done, c: [['Done', '', close]] })); }]]),
      [`Next drawing (${planI + 1} of ${PLANS.length})`, '', () => { planI = (planI + 1) % PLANS.length; panelN++; AudioFX.playPickup(); }], ['Close the drawer', '', close]] }; });
}
// Kneel at the crucifix: light the candles, then pray for someone
function kneel() {
  const g = state; candles = [!!g.prayedIn, !!g.prayedIn]; const light = i => { if (candles[i]) return; candles[i] = true; panelN++; tone([[784], [988, 0.12]], 0.7, 'sine', 0.04); };
  const pray = (who, end) => () => { const first = !g.prayedIn; g.prayedIn = true; if (first) peace(1); tone([[523], [659, 0.3], [784, 0.6]], 1.4, 'sine', 0.045); open(() => ({ t: who, pic: picCrucifix, picH: 340, b: end + (first ? '\n+1 peace' : ''), c: [['Amen', '', close]] })); };
  open(() => { const all = candles.every(Boolean); return { t: 'Kneel down', pic: picCrucifix, picH: 340, picTap: (x, y) => { if (y > 0.5) light(x < 0.5 ? 0 : 1); }, b: all ? 'The room goes quiet. Who will you pray for?' : 'Tap a candle to light it.', c: all ? [
    ['For our family', '', pray('For our family', 'Everyone by name, and the baby too.')], ['For the neighbors', '', pray('For the neighbors', 'For Walt’s knees, and Marge, and the Nguyens, and whoever is driving the train tonight.')], ['For those who have died', '', pray('For those who have died', 'Eternal rest grant unto them, O Lord, and let perpetual light shine upon them.')], ['Just stay a while', '', pray('A while', 'You don’t say anything. That is allowed.')], ['Get up', '', close]] : [['Light the candles', '', () => { light(0); light(1); }], ['Get up', '', close]] }; });
}

// ---------- the room ----------
const ROOM = { w: 240, h: 170 }, F = { shelf: [-190, -138], counter: [-92, -134], stove: [12, -132], altar: [100, -146], wardrobe: [186, -138], table: [-50, 14], desk: [190, 40], bed: [186, 122], rocker: [-190, 40], door: [0, 160] };
function goIn() { const g = state; g.scene = 'in'; Object.assign(g.p, { x: 0, y: 128, vx: 0, vy: 0, a: -1.57 }); g.camX = 0; g.camY = 70; g.targetCameraAngle = g.cameraAngle = 0.18; if (g.pov) facePOV(-1.57); AudioFX.playChop(false); if (g.load.some(k => EDIBLE[k])) { g.load = g.load.filter(k => !(EDIBLE[k] && (stock(k, 1), true))); AudioFX.playPickup(); } if (!g.wasIn) { g.wasIn = true; toast('Start at the pantry shelf to make supper. The wardrobe and Grandpa’s plans are to the right.'); } }
function goOut() { const g = state; g.scene = 'out'; Object.assign(g.p, { x: DOOR.x, y: DOOR.y + 24, vx: 0, vy: 0, a: 1.57 }); g.camX = g.p.x; g.camY = g.p.y; g.targetCameraAngle = g.cameraAngle = 0.3; if (g.pov) facePOV(1.57); g.kids.forEach((k, i) => { k.x = g.p.x - 30 + i * 60; k.y = g.p.y + 30; }); AudioFX.playChop(false); }
const by = (k, r = 74) => dist(state.p.x, state.p.y, F[k][0], F[k][1]) < r;
const STAGE = { chop: 'counter', cook: 'stove', serve: 'table' };
function insideContext() {
  const g = state, c = g.cook;
  if (by('door', 46)) return { label: 'Go outside', fn: goOut };
  if (c && by(STAGE[c.stage], c.stage === 'serve' ? 90 : 74)) return { label: { chop: 'Get it ready', cook: c.oven ? 'Bake it' : 'Cook it', serve: 'Set the table' }[c.stage], fn: () => ({ chop: startChop, cook: startStove, serve: startServe })[c.stage]() };
  if (by('shelf')) return { label: c ? 'Put it all back' : 'Choose a supper', fn: () => { if (c) { if (c.stage === 'chop') { const r = RECIPES.find(r => r.n === c.n); for (const k in r.u) stock(k, r.u[k]); g.cook = null; toast('Back on the shelf.'); } else toast('Too late now. Finish it!'); } else pantry(); } };
  if (by('wardrobe')) return { label: 'Change clothes', fn: wardrobe };
  if (by('desk')) return { label: 'Look at the plans', fn: plans };
  if (by('altar', 56)) return { label: 'Kneel at the crucifix', fn: kneel };
  return null;
}
function pantry() {
  const g = state;
  open(() => ({ t: 'The pantry', pic: picPantry, picH: 254, b: (food() ? 'What will you make?' : 'Nothing but salt.') + (g.meals.length ? `\nAlready made: ${g.meals.map(m => m.n.toLowerCase()).join(', ')}.` : ''), c: [
    ...RECIPES.filter(r => !r.bread || g.starter).map(r => [`${r.n}: ${Object.entries(r.u).map(([k, n]) => some(n, k)).join(', ')}`, g.meals.length >= 3 ? 'you have plenty made' : canCook(r) ? '' : 'not enough yet', () => { for (const k in r.u) stock(k, -r.u[k]); g.cook = { n: r.n, stage: 'chop', oven: /crisp|pie|Sourdough|toast/.test(r.n), score: 0, things: Object.entries(r.u).flatMap(([k, n]) => Array(n).fill(k)).slice(0, 4) }; if (r.bread) g.cook.things.unshift('dough'); close(); toast('Take it to the counter.'); }]).sort((a, b) => !!a[1] - !!b[1]), ['Never mind', '', close]] }));
}
function finishCook() { const g = state, c = g.cook, q = c.score >= 1.1 ? 2 : 1; g.cook = null; g.cooked[c.n] = 1; g.meals.push({ n: c.n, q }); AudioFX.playFanfare(); note(c.n, q > 1 ? 'Everyone went quiet, which is the best sound there is at supper. Worth 2 peace tonight, or carry it to a neighbor.' : 'A little lopsided, and all of it eaten. Worth 1 peace tonight, or carry it to a neighbor.'); }

function updateInside(dt) {
  const g = state, p = g.p, K = g.keys; g.t += dt * 0.25; g.time = (g.time || 0) + dt;
  const side = g.pov ? -1 : 1; if (K.KeyQ) g.targetCameraAngle -= dt * 1.9 * side; if (K.KeyE) g.targetCameraAngle += dt * 1.9 * side;
  let ix = g.joy.x, iy = g.joy.y; if (K.KeyW || K.ArrowUp) iy--; if (K.KeyS || K.ArrowDown) iy++; if (K.KeyA || K.ArrowLeft) ix--; if (K.KeyD || K.ArrowRight) ix++;
  if (g.pov) { g.targetCameraAngle -= Math.max(-1, Math.min(1, ix)) * dt * 2; ix = 0; }
  const len = Math.hypot(ix, iy); p.moving = len > 0.08; p.cool -= dt;
  if (p.moving) { ix /= Math.max(1, len); iy /= Math.max(1, len); const c = Math.cos(-g.cameraAngle), s = Math.sin(-g.cameraAngle), wx = ix * c - iy * s, wy = ix * s + iy * c; p.a = Math.atan2(wy, wx); p.walk += dt * 11; p.x += wx * 140 * dt; p.y += wy * 140 * dt; }
  if (g.pov) p.a = povYaw();
  p.x = Math.max(-ROOM.w + 18, Math.min(ROOM.w - 18, p.x)); p.y = Math.max(-ROOM.h + 18, Math.min(ROOM.h - 14, p.y));
  for (const [k, hw, hh] of [['shelf', 38, 22], ['counter', 50, 28], ['stove', 38, 30], ['altar', 26, 20], ['wardrobe', 42, 26], ['table', 60, 40], ['desk', 42, 30], ['bed', 40, 46], ['rocker', 22, 22]]) { const dx = p.x - F[k][0], dy = p.y - F[k][1], ox = hw + 6 - Math.abs(dx), oy = hh + 6 - Math.abs(dy); if (ox > 0 && oy > 0) { if (ox < oy) p.x += ox * Math.sign(dx || 1); else p.y += oy * Math.sign(dy || 1); } }
  p.x = Math.max(-ROOM.w + 18, Math.min(ROOM.w - 18, p.x)); p.y = Math.max(-ROOM.h + 18, Math.min(ROOM.h - 14, p.y));
  const a = 1 - Math.exp(-dt * 5); g.camX += (p.x * 0.8 - g.camX) * a; g.camY += (p.y * 0.75 - 25 - g.camY) * a;
  if (!g.warned && g.t > g.dayLen - 18) { g.warned = true; toast('It’s getting dark out.'); }
  if (g.t >= g.dayLen) dusk();
}
function paintFloor() {
  ctx.fillStyle = '#b98a56'; ctx.fillRect(-ROOM.w, -ROOM.h, ROOM.w * 2, ROOM.h * 2); ctx.fillStyle = '#a97b49'; for (let i = 0; i < 17; i++) { ctx.fillRect(-ROOM.w, -ROOM.h + i * 20, ROOM.w * 2, 2); for (let j = 0; j < 4; j++) ctx.fillRect(-ROOM.w + ((i * 77 + j * 130) % 480), -ROOM.h + i * 20, 2, 20); }
  ctx.fillStyle = '#d9d2bd'; ctx.fillRect(-ROOM.w, -ROOM.h, 300, 92); ctx.fillStyle = '#b8c4b0'; for (let x = 0; x < 13; x++) for (let y = 0; y < 4; y++) if ((x + y) % 2) ctx.fillRect(-ROOM.w + x * 23, -ROOM.h + y * 23, 23, 23);
  ctx.fillStyle = '#8f3f34'; ctx.beginPath(); ctx.ellipse(108, 78, 62, 44, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#e2c27a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(108, 78, 50, 34, 0, 0, 7); ctx.stroke(); ctx.fillStyle = '#6a5a44'; ctx.fillRect(-34, 142, 68, 24);
}
function sceneIn(add) {
  const g = state, T = g.time || 0;
  const put = (k, s, sc, gap, a = 0, o) => add(s || k, F[k][0], F[k][1], a, sc, gap, o); put('shelf', 0, 2.8, 2.6); put('counter', 0, 2.7, 2.5); put('stove', 0, 2.7, 2.5); put('altar', 0, 2.3, 2.2); put('wardrobe', 0, 2.8, 2.6); put('table', 0, 2.5, 2.2); put('desk', 0, 2.6, 2.4); put('bed', 0, 2, 2.2, 1.57); put('rocker', 0, 2.4, 2.2, 0.3 + Math.sin(T * 1.6) * 0.06);
  for (const [x, y, a] of [[-88, 58, -1.57], [-46, 60, -1.57], [-88, -32, 1.57], [-46, -32, 1.57], [-122, 14, 0]]) add('chair', x, y, a, 2.1, 2);
  if (g.meals.length || g.cook && g.cook.stage === 'serve') add('pot', F.table[0], F.table[1], 0, 2, 2, { zOffset: 26, noShadow: 1, d: 2 }); if (g.cook && g.cook.stage === 'cook') add('pot', F.stove[0] - 14, F.stove[1], 0, 2, 2, { zOffset: 34, noShadow: 1, d: 2 });
  if (g.meals.length) for (const [x, y] of [[-92, -6], [-92, 34], [-8, -6], [-8, 34]]) add('plate', x, y, 0, 1.8, 1.6, { zOffset: 26, noShadow: 1, d: 2 });
  const n = atHome(); if (n) add('me_' + n, -150, 80, 0.4, SIZE[n], SIZE[n]); add('josie', 108 + Math.sin(T * 0.6) * 18, 78, Math.cos(T * 0.6) > 0 ? 0 : 3.1, 1.3, 1.4);
  const p = g.p; add('me_' + g.who, p.x, p.y, p.a, SIZE[g.who], SIZE[g.who], { zOffset: p.moving ? Math.abs(Math.sin(p.walk)) * 4 : 0 }); if (g.cook) add('pot', p.x, p.y, p.a, 1.3, 1.3, { zOffset: 40, noShadow: 1, d: 1 });
}
function renderInside() {
  const g = state, w = innerWidth, h = innerHeight, cx = w / 2, cy = h * (w < 600 ? 0.6 : 0.54), zoom = g.zoom * 1.3, A = g.cameraAngle, co = Math.cos(A), si = Math.sin(A), T = g.time || 0;
  ctx.fillStyle = '#1d1712'; ctx.fillRect(0, 0, w, h); ctx.save(); ctx.translate(cx, cy); ctx.scale(zoom, zoom * 0.76); ctx.rotate(A); ctx.translate(-g.camX, -g.camY);
  paintFloor();
  const ring = (k, r) => { ctx.beginPath(); ctx.ellipse(F[k][0], F[k][1], r[0], r[1], 0, 0, 7); ctx.setLineDash([10, 8]); ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]); };
  if (g.cook) ring(STAGE[g.cook.stage], g.cook.stage === 'serve' ? [84, 62] : [62, 46]); else if (!g.meals.length) ring('shelf', [54, 40]);
  ctx.restore();
  const R = [], add = (s, x, y, a, sc, gap, o = {}) => { const q = worldToScreen(x, y, cx, cy, co, si, zoom); R.push([q.depth + (o.d || 0), () => drawStackObject(Stacks[s], q.sx, q.sy, a + A, sc, gap, zoom, o)]); };
  const far = (x, y) => x * si + y * co < 0; // cut away the walls nearest you
  for (let i = 0; i < 4; i++) { const x = -180 + i * 120; if (far(0, -1)) add('wallN', x, -ROOM.h - 3, 0, 2, 3, { noShadow: 1, d: -90 }); if (far(0, 1)) add('wallN', x, ROOM.h + 3, 0, 2, 3, { noShadow: 1, d: -90 }); }
  for (let i = 0; i < 3; i++) { const y = -113 + i * 113; if (far(-1, 0) || Math.abs(A) < 0.3) add('wallE', -ROOM.w - 3, y, 0, 1.9, 3, { noShadow: 1, d: -90 }); if (far(1, 0)) add('wallE', ROOM.w + 3, y, 0, 1.9, 3, { noShadow: 1, d: -90 }); }
  sceneIn(add);
  R.sort((a, b) => a[0] - b[0]); for (const r of R) r[1]();
  const q = worldToScreen(F.stove[0], F.stove[1] + 40, cx, cy, co, si, zoom), gl = ctx.createRadialGradient(q.sx, q.sy, 5, q.sx, q.sy, 230 * zoom); gl.addColorStop(0, `rgba(255,160,60,${0.26 + Math.sin(T * 9) * 0.02})`); gl.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
  const dk = Math.max(0, Math.min(1, (20 - g.dayLen + g.t) / 20)); ctx.fillStyle = `rgba(30,20,50,${0.35 * dk})`; ctx.fillRect(0, 0, w, h);
}
