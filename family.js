// The family: names, ages, clothes, and who does what. Mom and Dad hand out the jobs; the jobs get done while you do something else.
const TEAM = { dad: ['rose', 'ben', 'mom'], mom: ['dad', 'rose', 'ben'], rose: ['dad', 'ben', 'mom'], ben: ['dad', 'rose', 'mom'] };
const isParent = () => state.who === 'dad' || state.who === 'mom';
// A name somebody typed in is marked so that say() never swaps it for another one
const own2 = n => n[0] + '\u2060' + n.slice(1), kid = k => (state.littles || []).find(b => 'c' + b.id === k);
const plainName = n => n === 'dad' ? 'Dad' : n === 'mom' ? 'Mom' : (state.names || {})[n] || (kid(n) || {}).n || n, nameOf = n => own2(plainName(n));
const yearsOf = n => { const y = state.year || 1, b = kid(n); return n === 'rose' ? 11 + y : n === 'ben' ? 9 + y : n === 'josie' ? 3 + y : b ? ageOf(b) / 24 : 35; };
const childKeys = () => ['rose', 'ben', 'josie', ...state.littles.map(b => 'c' + b.id)], girl = n => n === 'rose' || n === 'josie' || n === 'mom' || (kid(n) || {}).sex === 'g', helper = n => yearsOf(n) >= 6;
const GIRLS = ['Lucy', 'Agnes', 'Clare', 'Cecilia', 'Rita', 'Tess', 'Monica', 'Felicity', 'Bridget', 'Helen'], BOYS = ['Joseph', 'Thomas', 'Peter', 'Martin', 'Luke', 'Isaac', 'Patrick', 'Simon', 'Leo', 'Max'];
const freeName = sex => { const used = childKeys().map(plainName), L = sex === 'g' ? GIRLS : BOYS; return L.find(n => !used.includes(n)) || (sex === 'g' ? 'Mary' : 'John'); };
const HAIR = ['#caa04c', '#8a4a22', '#5a3a22', '#b5652a', '#3a2618', '#d8b068'], KTOP = ['#7fae8a', '#c98ab0', '#7a9fc8', '#d9a24a', '#c8455a', '#8a7fc0', '#5f9f98'], KBOT = ['#5a4a3a', '#34507a', '#4f6a48', '#7a4058'];
function addChild(sex, years, n) {
  const g = state, id = g.nextId = (g.nextId || 0) + 1, b = { id, sex, n: n || freeName(sex), born: g.year - (years * 24 - g.w + 8) / 24, hair: HAIR[(id * 5 + (sex === 'g' ? 1 : 0)) % 6] }; g.littles.push(b); fitChild(b); return b;
}
function fitChild(b) { const k = 'c' + b.id, i = b.id; BODY[k] = ['#f2c6a0', b.hair, b.sex === 'g' ? { long: 1 } : {}]; state.looks[k] ||= b.sex === 'g' ? { top: KTOP[(i * 3 + 1) % 7], bottom: KTOP[(i * 3 + 1) % 7], skirt: true, style: 'none', hatColor: '#c8553f' } : { top: KTOP[(i * 3) % 7], bottom: KBOT[i % 4], skirt: false, style: 'none', hatColor: '#4a6a8a' }; }
const sizeFor = y => Math.min(2.05, 0.86 + y * 0.092);
function fitFamily() {
  const g = state; g.names ||= { rose: 'Rose', ben: 'Ben', josie: 'Josie' }; g.looks.josie ||= { top: '#e6b84a', bottom: '#e6b84a', skirt: true, style: 'none', hatColor: '#c8553f' };
  g.littles.forEach((b, i) => { if (!b.id) { b.id = g.nextId = (g.nextId || 0) + 1; b.sex = /^(Lucy|Agnes|Clare|Cecilia|Rita)$/.test(b.n) ? 'g' : 'b'; b.hair = HAIR[i % 6]; } fitChild(b); SIZE['c' + b.id] = sizeFor(yearsOf('c' + b.id)); }); SIZE.josie = josieSize();
}
// Everyone old enough to help is on the team
function makeTeam() {
  const g = state; if (!g.littles) return; fitFamily(); const want = [...TEAM[g.who], ...childKeys().filter(k => k !== 'rose' && k !== 'ben' && helper(k))], had = g.kids || [];
  g.kids = want.map((n, i) => { const k = had.find(k => k.n === n) || { n, x: HOUSE.x + 30 + i * 20, y: HOUSE.y + 100 + (i % 3) * 14, a: 1.57 }; k.bag ||= []; if (!k.job || !JOBS[k.job]) setJob(k, i < 2 ? 'follow' : 'stay'); return k; });
}

// ---------- names ----------
const cleanName = (v, was) => { const t = v.replace(/[^\p{L}\p{M}'’ .-]/gu, '').trim().slice(0, 14); return t || was; };
const nameRow = k => { const y = Math.floor(yearsOf(k)), b = kid(k); return { label: `${girl(k) ? 'Girl' : 'Boy'}, ${y < 1 ? 'the baby' : 'age ' + y}`, face: y < 1 ? 0 : k, value: plainName(k), set: v => { const t = cleanName(v, plainName(k)); if (b) b.n = t; else state.names[k] = t; } }; };
let added = [];
function famPanel(done = close) {
  const g = state; g.named = 1; added = []; const more = (sex, y) => () => { const b = addChild(sex, y); added.push(b.id); makeTeam(); dressAll(); famPanel2(done); }; famPanel2(done, more);
}
function famPanel2(done, more = (sex, y) => () => { const b = addChild(sex, y); added.push(b.id); makeTeam(); dressAll(); famPanel2(done); }) {
  const g = state, full = g.littles.length >= 12;
  open(() => ({ t: 'Our family', b: 'Tap a name to change it. You can add as many children as you like, up to fifteen.', inputs: childKeys().map(nameRow), c: [['These are our names', '', () => { makeTeam(); done(); }]],
    rows: full ? [] : [{ label: 'Add a girl', opts: [['Little, 3', 3], ['Middle, 7', 7], ['Big, 10', 10]].map(([t, y]) => ({ text: t, fn: more('g', y + 0.2) })) }, { label: 'Add a boy', opts: [['Little, 3', 3], ['Middle, 7', 7], ['Big, 10', 10]].map(([t, y]) => ({ text: t, fn: more('b', y + 0.2) })) }, ...(added.length ? [{ label: 'Changed your mind?', opts: added.slice(-1).map(id => ({ text: 'Take back the last one', fn: () => { g.littles = g.littles.filter(b => b.id !== id); added = added.filter(x => x !== id); makeTeam(); famPanel2(done); } })) }] : [])] }));
}
function newBaby(sexes) {
  const g = state, B = sexes.map(s => addChild(s, 0)); g.baby = B[0].n; g.newborn = g.year; g.expecting = 0; peace(2); dressAll(); if (friends()) g.meals.push({ n: 'Marge’s casserole', q: 1 }); AudioFX.playFanfare();
  open(() => ({ t: B.length > 1 ? 'Two of them!' : sexes[0] === 'g' ? 'It’s a girl!' : 'It’s a boy!', b: B.length > 1 ? 'One is asleep. The other one has noticed. What are their names?' : 'Ten fingers, ten toes, and a very good yell. What is the name?', inputs: B.map(b => nameRow('c' + b.id)), c: [['Welcome to the family', '', () => { g.baby = B[0].n; close(); }]] }));
}

// ---------- jobs ----------
const JOBS = { follow: 'Come with me', stay: 'Stay by the house', chop: 'Cut firewood', haul: 'Carry wood', garden: 'Vegetable garden', flowers: 'Flower garden', stand: 'Run the flower stand', barn: 'Eggs and milk', forage: 'Gather food', supper: 'Make supper', josie: 'Watch Josie', mow: 'Mow the grass' };
const DOES = { follow: 'walks with you and helps carry', stay: 'rests at home', chop: 'cuts dead trees, 4 dry wood a trip', haul: 'picks wood up off the ground', garden: 'weeds, picks and plants', flowers: 'cuts flowers and plants more', stand: 'sells to people who honk', barn: 'brings in eggs and milk', forage: 'apples, nuts and mushrooms', supper: 'cooks one supper', josie: 'keeps the little ones happy', mow: 'pushes the mower up and down' };
const NOW = { follow: 'Walking with you', stay: 'At home, no job', chop: 'Cutting firewood', haul: 'Carrying wood', garden: 'In the vegetable garden', flowers: 'In the flower garden', stand: 'At the flower stand', barn: 'Doing barn chores', forage: 'Gathering food', supper: 'Making supper', josie: 'Watching Josie', mow: 'Mowing the grass' };
const YES = { follow: ['Coming!', 'Right behind you.'], stay: ['Okay, I’ll be here.', 'Good, my feet hurt.'], chop: ['Stand back!', 'I’ll get the maul.'], haul: ['I can carry four.', 'On it!'], garden: ['Can I pick the seeds?', 'I’ll get my boots.'], flowers: ['Can I keep one?', 'I’ll bring the big scissors.'], stand: ['I’m good at money.', 'I’ll listen for the honk.'], barn: ['The hens like me best.', 'Come on, Dorcas.'], forage: ['I know a good spot.', 'Bring a basket!'], supper: ['No peeking.', 'I hope you’re hungry.'], josie: ['Shoes on, everybody.', 'We’re going to look at bugs.'], mow: ['I’ll do stripes!', 'Can I go fast?'] };
const needed = j => { const g = state, eat2 = g.items.some(o => EDIBLE[o.k]); return { chop: g.dry < need() + 2, haul: g.items.filter(o => !EDIBLE[o.k]).length > 2, garden: g.plots.some(o => o.weed || ripe(o) || !o.crop && !asleep()), flowers: g.beds.some(o => blooming(o) || !o.k), stand: stemsN() > 0, barn: !g.ruin && (g.nest > 0 || g.goat && !g.milked || herdNeeds()), forage: eat2 || g.apples > 0 && fruit(), supper: !g.meals.length, josie: g.minded !== g.w, mow: mowTime() && mownPart() < 0.6 }[j]; };
function setJob(k, job) { k.job = job; k.home = job !== 'follow'; k.tm = 0; k.go = null; k.idle = 0; }
const canDo = (n, job) => job === 'mow' ? yearsOf(n) >= 10 : job === 'chop' ? yearsOf(n) >= 14 : job === 'stand' || job === 'supper' ? yearsOf(n) >= 8 : job === 'josie' ? n !== 'josie' : true;
const did = (k, w, n = 1) => { (k.tally ||= {})[w] = (k.tally[w] || 0) + n; }, tallyOf = k => Object.entries(k.tally || {}).map(([w, n]) => w === '$' ? `$${n} of flowers` : `${n} ${n === 1 ? w.replace(/s$/, '') : w}`).join(', ');
let tellSay = '';
function tellPanel(first = true) {
  const g = state; if (!isParent()) return toast('Only Mom and Dad can hand out jobs. You can be Mom or Dad at the wardrobe.'); if (first) tellSay = 'Tap a person to give them a job. They keep working while you do something else.';
  open(() => { const idle = g.kids.filter(k => k.job === 'stay').length; return { t: 'Who does what?', b: tellSay + (idle ? `\n${idle} ${idle === 1 ? 'person has' : 'people have'} no job yet.` : '\nEverybody has something to do.'), small: 1, faces: g.kids.map(k => ({ n: k.n, label: nameOf(k.n), text: (k.idle ? 'Finished! Needs a new job' : NOW[k.job]) + (tallyOf(k) ? `. So far: ${tallyOf(k)}` : ''), on: k.job !== 'stay', fn: () => jobPanel(k) })),
    c: [['Okay, go!', '', close], ['Everybody, come with me!', '', () => { g.kids.forEach(k => setJob(k, 'follow')); close(); toast('Everybody comes running.'); }], ['Everybody, back to the house!', '', () => { g.kids.forEach(k => setJob(k, 'stay')); close(); toast('Boots on the porch, everybody.'); }]] }; });
}
function jobPanel(k) {
  const L = Object.keys(JOBS).filter(j => canDo(k.n, j)).sort((a, b) => (needed(b) ? 1 : 0) - (needed(a) ? 1 : 0));
  open(() => ({ t: `What should ${nameOf(k.n)} do?`, b: `Right now: ${NOW[k.job].toLowerCase()}. The jobs with a star need doing today.`, c: [...L.map(j => [`${needed(j) ? '★ ' : ''}${JOBS[j]}: ${DOES[j]}`, k.job === j && !k.idle ? 'doing it now' : '', () => { setJob(k, j); tellSay = `${nameOf(k.n)}: “${YES[j][Math.floor(Math.random() * 2)]}”`; AudioFX.playPickup(); tellPanel(false); }]), ['Go back', '', () => tellPanel(false)]] }));
}
// A little tag over each helper, so you can see who is doing what
const tagText = k => k.job === 'follow' ? '' : k.job === 'stay' ? k.idle ? `${plainName(k.n)}: all done!` : plainName(k.n) : `${plainName(k.n)}: ${{ chop: 'firewood', haul: 'carrying wood', garden: 'garden', flowers: 'flowers', stand: 'flower stand', barn: 'barn', forage: 'gathering', supper: 'supper', josie: 'little ones', mow: 'mowing' }[k.job]}`;
function jobTags(c, at3) { for (const k of state.kids) { const t = tagText(k), q = t && at3(k); if (!q) continue; c.font = '700 12px Inter, system-ui, sans-serif'; const w = c.measureText(t).width + 14; rr(c, q[0] - w / 2, q[1] - 19, w, 19, 7, k.idle ? '#ffd77aee' : '#0e1c16c8'); c.textAlign = 'center'; c.fillStyle = k.idle ? '#22281f' : '#eef5ef'; c.fillText(t, q[0], q[1] - 5); } }

function walkTo(k, x, y, dt, near = 14, v = 165) { const d = dist(k.x, k.y, x, y); if (d <= near) { k.m = 0; return true; } k.a = Math.atan2(y - k.y, x - k.x); k.x += Math.cos(k.a) * Math.min(d, v * dt); k.y += Math.sin(k.a) * Math.min(d, v * dt); k.m = 1; return false; }
function finished(k, t) { setJob(k, 'stay'); k.idle = 1; toast(`${nameOf(k.n)}: “${t}”`); }
function tendKids(dt) {
  const g = state, out = g.scene === 'out', p = g.p, close1 = (a, k) => a.reduce((b, o) => !b || dist(o.x, o.y, k.x, k.y) < dist(b.x, b.y, k.x, k.y) ? o : b, null), wait = (k, s) => { k.tm = (k.tm || 0) + dt; k.m = 0; if (k.tm < s) return false; k.tm = 0; return true; };
  let f = 0; g.kids.forEach((k, i) => {
    if (k.job === 'follow') { const q = f++; if (!out) return; const row = Math.floor(q / 3), d = dist(k.x, k.y, p.x, p.y), back = (p.cool > -0.6 ? 105 : 48) + row * 34 + (q % 3) * 12; if (Math.abs(d - back) > 8) { const a = Math.atan2(p.y - k.y, p.x - k.x) + [-0.35, 0.35, 0.05][q % 3], s = d > back ? Math.min(260, (d - back) * 3.2) : -90; k.x += Math.cos(a) * s * dt; k.y += Math.sin(a) * s * dt; k.a = Math.atan2(p.y - k.y, p.x - k.x); k.m = 1; } else k.m = 0; return; }
    const atShed = () => walkTo(k, SHED.x - 20 + (i % 4) * 20, SHED.y + 74, dt), put = () => { did(k, 'pieces of wood', k.bag.length); for (const q of k.bag) g[{ dry: 'dry', green: 'green', cedar: 'bolts', pole: 'poles' }[q]]++; k.bag = []; };
    if (k.job === 'stay') { const j = k.n === 'josie'; if (walkTo(k, j ? JOSIE.x : HOUSE.x + 44 + (i % 5) * 22, j ? JOSIE.y : HOUSE.y + 88 + (i % 3) * 16, dt)) k.a = 1.57; }
    else if (k.job === 'chop') {
      if (k.bag.length) { if (atShed()) put(); return; }
      const t = k.go && g.trees.includes(k.go) ? k.go : k.go = close1(g.trees.filter(t => t.type === 'snag' && !g.kids.some(q => q !== k && q.go === t)), k); if (!t) return finished(k, 'That’s the last of the dry trees.');
      if (walkTo(k, t.x, t.y + 34, dt)) { k.a = -1.57; t.wob = Math.max(t.wob, 0.1); if (wait(k, 14)) { g.trees.splice(g.trees.indexOf(t), 1); g.stumps.push({ x: t.x, y: t.y, a: t.a }); k.go = null; k.bag = Array(4).fill('dry'); } } }
    else if (k.job === 'haul') {
      const it = k.bag.length < 4 && close1(g.items.filter(o => !EDIBLE[o.k]), k); if (it) { if (walkTo(k, it.x, it.y, dt, 12)) { g.items.splice(g.items.indexOf(it), 1); k.bag.push(it.k); } } else if (k.bag.length) { if (atShed()) put(); } else finished(k, 'No more wood on the ground.'); }
    else if (k.job === 'forage') {
      const it = close1(g.items.filter(o => EDIBLE[o.k]), k); if (it) { if (walkTo(k, it.x, it.y, dt, 12)) { g.items.splice(g.items.indexOf(it), 1); stock(it.k, 1); did(k, 'foods'); } } else if (g.apples > 0 && fruit()) { if (walkTo(k, APPLE.x + 30, APPLE.y + 26, dt) && wait(k, 2)) { g.apples--; stock('apple', 1); did(k, 'foods'); } } else finished(k, 'I think that’s all of it.'); }
    else if (k.job === 'garden') {
      const grow = !asleep() || g.built.frame, o = k.go && g.plots.includes(k.go) ? k.go : k.go = close1(g.plots.filter(o => (o.weed || ripe(o) || !o.crop && grow) && !g.kids.some(q => q !== k && q.go === o)), k); if (!o) return finished(k, 'The garden’s all caught up.');
      if (walkTo(k, o.x, o.y + 16, dt) && wait(k, 1.8)) { did(k, 'garden rows'); if (o.weed) o.weed = false; else if (o.crop === 'potato') { if (o.own) g.newPotato = 1; stock('potato', o.own ? 3 : 2); o.crop = null; o.own = 0; } else if (TAKE[o.crop]) { if (o.crop === 'garlic') g.ownGarlic = 1; gather(o); } else if (o.crop) { o.age = 0; stock('kale', 1); } else { Object.assign(o, { crop: asleep() ? 'kale' : g.seed, age: 0, eat: 0, own: 1 }); g.sprouts++; } k.go = null; } }
    else if (k.job === 'flowers') {
      const o = k.go && g.beds.includes(k.go) ? k.go : k.go = close1(g.beds.filter(o => (blooming(o) || !o.k) && !g.kids.some(q => q !== k && q.go === o)), k); if (!o) return finished(k, 'All the flowers are cut.');
      if (walkTo(k, o.x, o.y + 15, dt) && wait(k, 1.8)) { if (o.k) { cutBed(o); did(k, 'flowers', 3); } else plantBed(o); k.go = null; } }
    else if (k.job === 'stand') { if (walkTo(k, STAND.x + 30, STAND.y - 26, dt)) { k.a = 3.14; const q = g.cust; if (q && q.st === 'wait' && wait(k, 4)) { const n = Math.min(q.n, g.stems[q.k] || 0), $ = n * FLOW[q.k].v; if (n) { sell(q, n, $); did(k, '$', $); toast(`${nameOf(k.n)} sold ${n} ${FLOW[q.k].n} for $${$}.`); } else q.st = 'go'; } } }
    else if (k.job === 'barn') {
      if (g.ruin || !(g.nest || g.goat && !g.milked || herdNeeds())) return finished(k, 'Nothing to gather in the barn.'); const d = ROOMS.barn.at(); if (walkTo(k, d.x + (i % 3) * 14, d.y, dt) && wait(k, 5)) { const e = g.nest; if (e) { stock('egg', e); g.nest = 0; did(k, 'eggs', e); } if (g.goat && !g.milked) { stock('milk', 2); g.milked = true; did(k, 'milk', 2); } const fed = hungry().filter(q => feedPen(q, 1)).length, cows = (g.herd || []).filter(a => canMilk(a) && fedNow('cow')); for (const a of cows) { a.got = wkN(); stock('milk', 3); did(k, 'milk', 3); } if (!e && !fed && !cows.length && hungry().length) return finished(k, 'The animals need hay, and we’re out.'); finished(k, e ? `${e} eggs, and I didn’t drop any!` : fed ? 'Everybody’s fed!' : 'Milk’s in the kitchen.'); } }
    else if (k.job === 'supper') {
      if (g.meals.length > 1) return finished(k, 'There’s already supper made.'); const r = RECIPES.filter(canCook).sort((a, b) => (a.n === g.lastMeal) - (b.n === g.lastMeal))[0]; if (!r) return finished(k, 'There’s nothing to cook with.');
      if (walkTo(k, DOOR.x, DOOR.y, dt) && wait(k, 16)) { for (const q in r.u) stock(q, -r.u[q]); g.cooked[r.n] = 1; g.meals.push({ n: r.n, q: 1 }); did(k, 'suppers'); finished(k, `${r.n}’s on the stove.`); } }
    else if (k.job === 'mow') { if (!mowTime()) return finished(k, 'The grass is asleep.'); const t = k.go && k.go.length && !cutHere(...k.go) ? k.go : k.go = lawnCells().filter(q => !cutHere(...q)).reduce((b, q) => { const d = Math.abs(q[0] - k.x) * 2 + Math.abs(q[1] - k.y); return d < b[1] ? [q, d] : b; }, [null, 1e9])[0]; if (!t) return finished(k, 'It’s all mowed!'); if (walkTo(k, t[0], t[1], dt, 9, 150)) { cutAt(t[0], t[1], 12); k.go = null; if ((k.rows2 = (k.rows2 || 0) + 1) % 25 === 0) did(k, 'stripes of grass'); } }
    else if (k.job === 'josie') { if (walkTo(k, JOSIE.x + 30, JOSIE.y + 6, dt)) { k.a = 3.14; if (g.minded !== g.w && wait(k, 14)) { g.minded = g.w; peace(1); did(k, 'very good beetles'); toast(`${nameOf(k.n)} and Josie found a very good beetle. +1 peace`); } } }
  });
  tendStand(dt); tendMail(dt); tendHerd(dt); tendFire(dt);
}
