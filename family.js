// The family as a team. Mom and Dad can give everyone a job; the jobs get done while you do something else.
const TEAM = { dad: ['rose', 'ben', 'mom'], mom: ['dad', 'rose', 'ben'], rose: ['dad', 'ben', 'mom'], ben: ['dad', 'rose', 'mom'] };
const isParent = () => state.who === 'dad' || state.who === 'mom', nameOf = n => n === 'josie' ? 'Josie' : WHO[n][0];
const JOBS = { follow: 'Come with me', stay: 'Stay by the house', chop: 'Cut firewood', haul: 'Carry wood', garden: 'Garden', barn: 'Eggs and milk', forage: 'Gather food', supper: 'Make supper', josie: 'Watch Josie' };
const YES = { follow: ['Coming!', 'Right behind you.'], stay: ['Okay, I’ll be here.', 'Good, my feet hurt.'], chop: ['Stand back!', 'I’ll get the maul.'], haul: ['I can carry four.', 'On it!'], garden: ['Can I pick the seeds?', 'I’ll get my boots.'], barn: ['The hens like me best.', 'Come on, Dorcas.'], forage: ['I know a good spot.', 'Bring a basket!'], supper: ['No peeking.', 'I hope you’re hungry.'], josie: ['Josie, where are your shoes?', 'We’re going to look at bugs.'] };
function setJob(k, job) { k.job = job; k.home = job !== 'follow'; k.tm = 0; k.go = null; }
function makeTeam() { const g = state, T = TEAM[g.who]; T.forEach((n, i) => { const k = g.kids[i] ||= { x: HOUSE.x + 30 + i * 24, y: HOUSE.y + 100, a: 1.57 }; k.n = n; k.bag ||= []; if (!k.job) setJob(k, i < 2 ? 'follow' : 'stay'); }); g.kids.length = 3; }
const canDo = (n, job) => job === 'chop' ? n === 'dad' || n === 'mom' : true;
function tellPanel() {
  const g = state;
  if (!isParent()) return toast('Only Mom and Dad can hand out jobs. You can be Mom or Dad at the wardrobe.');
  const tell = (k, job) => () => { setJob(k, job); tellSay = `${nameOf(k.n)}: “${YES[job][Math.floor(Math.random() * 2)]}”`; panelN++; AudioFX.playPickup(); };
  tellSay = 'Pick a job for each person. They keep working while you do something else.';
  open(() => ({ t: 'Tell everybody', b: tellSay, rows: g.kids.map(k => ({ label: nameOf(k.n), opts: Object.keys(JOBS).filter(j => canDo(k.n, j)).map(j => ({ text: JOBS[j], on: k.job === j, fn: tell(k, j) })) })),
    c: [['Okay, go!', '', close], ['Everybody, come with me!', '', () => { g.kids.forEach(k => setJob(k, 'follow')); close(); toast('Everybody comes running.'); }], ['Everybody, back to the house!', '', () => { g.kids.forEach(k => setJob(k, 'stay')); close(); toast('Boots on the porch, everybody.'); }]] }));
}
let tellSay = '';
function walkTo(k, x, y, dt, near = 14, v = 165) { const d = dist(k.x, k.y, x, y); if (d <= near) { k.m = 0; return true; } k.a = Math.atan2(y - k.y, x - k.x); k.x += Math.cos(k.a) * Math.min(d, v * dt); k.y += Math.sin(k.a) * Math.min(d, v * dt); k.m = 1; return false; }
function finished(k, t) { setJob(k, 'stay'); toast(`${nameOf(k.n)}: “${t}”`); }
function tendKids(dt) {
  const g = state, out = g.scene === 'out', p = g.p, close1 = (a, k) => a.reduce((b, o) => !b || dist(o.x, o.y, k.x, k.y) < dist(b.x, b.y, k.x, k.y) ? o : b, null), wait = (k, s) => { k.tm = (k.tm || 0) + dt; k.m = 0; if (k.tm < s) return false; k.tm = 0; return true; };
  g.kids.forEach((k, i) => {
    if (k.job === 'follow') { if (!out) return; const d = dist(k.x, k.y, p.x, p.y), back = p.cool > -0.6 ? 105 : 44 + i * 26; if (Math.abs(d - back) > 8) { const a = Math.atan2(p.y - k.y, p.x - k.x) + [-0.35, 0.35, 0.1][i], s = d > back ? Math.min(260, (d - back) * 3.2) : -90; k.x += Math.cos(a) * s * dt; k.y += Math.sin(a) * s * dt; k.a = Math.atan2(p.y - k.y, p.x - k.x); k.m = 1; } else k.m = 0; return; }
    const atShed = () => walkTo(k, SHED.x - 20 + i * 24, SHED.y + 74, dt), put = () => { for (const q of k.bag) g[{ dry: 'dry', green: 'green', cedar: 'bolts', pole: 'poles' }[q]]++; k.bag = []; };
    if (k.job === 'stay') { if (walkTo(k, HOUSE.x + 44 + i * 22, HOUSE.y + 90 + (i % 2) * 14, dt)) k.a = 1.57; }
    else if (k.job === 'chop') {
      if (k.bag.length) { if (atShed()) put(); return; }
      const t = k.go && g.trees.includes(k.go) ? k.go : k.go = close1(g.trees.filter(t => t.type === 'snag' && !g.kids.some(q => q !== k && q.go === t)), k); if (!t) return finished(k, 'That’s the last of the dry trees.');
      if (walkTo(k, t.x, t.y + 34, dt)) { k.a = -1.57; t.wob = Math.max(t.wob, 0.1); if (wait(k, 14)) { g.trees.splice(g.trees.indexOf(t), 1); g.stumps.push({ x: t.x, y: t.y, a: t.a }); k.go = null; k.bag = Array(4).fill('dry'); } } }
    else if (k.job === 'haul') {
      const it = k.bag.length < 4 && close1(g.items.filter(o => !EDIBLE[o.k]), k); if (it) { if (walkTo(k, it.x, it.y, dt, 12)) { g.items.splice(g.items.indexOf(it), 1); k.bag.push(it.k); } } else if (k.bag.length) { if (atShed()) put(); } else finished(k, 'No more wood on the ground.'); }
    else if (k.job === 'forage') {
      const it = close1(g.items.filter(o => EDIBLE[o.k]), k); if (it) { if (walkTo(k, it.x, it.y, dt, 12)) { g.items.splice(g.items.indexOf(it), 1); stock(it.k, 1); } } else if (g.apples > 0 && fruit()) { if (walkTo(k, APPLE.x + 30, APPLE.y + 26, dt) && wait(k, 2)) { g.apples--; stock('apple', 1); } } else finished(k, 'I think that’s all of it.'); }
    else if (k.job === 'garden') {
      const grow = !asleep() || g.built.frame, o = k.go && g.plots.includes(k.go) ? k.go : k.go = close1(g.plots.filter(o => o.weed || ripe(o) || !o.crop && grow), k); if (!o) return finished(k, 'The garden’s all caught up.');
      if (walkTo(k, o.x, o.y + 16, dt) && wait(k, 1.8)) { if (o.weed) o.weed = false; else if (o.crop === 'potato') { if (o.own) g.newPotato = 1; stock('potato', o.own ? 3 : 2); o.crop = null; o.own = 0; } else if (TAKE[o.crop]) { if (o.crop === 'garlic') g.ownGarlic = 1; gather(o); } else if (o.crop) { o.age = 0; stock('kale', 1); } else { Object.assign(o, { crop: asleep() ? 'kale' : g.seed, age: 0, eat: 0, own: 1 }); g.sprouts++; } k.go = null; } }
    else if (k.job === 'barn') {
      if (g.ruin || !(g.nest || g.goat && !g.milked)) return finished(k, 'Nothing to gather in the barn.'); const d = ROOMS.barn.at(); if (walkTo(k, d.x + i * 14, d.y, dt) && wait(k, 5)) { const e = g.nest; if (e) { stock('egg', e); g.nest = 0; } if (g.goat && !g.milked) { stock('milk', 2); g.milked = true; } finished(k, e ? `${e} eggs, and I didn’t drop any!` : 'Milk’s in the kitchen.'); } }
    else if (k.job === 'supper') {
      if (g.meals.length > 1) return finished(k, 'There’s already supper made.'); const r = RECIPES.filter(canCook).sort((a, b) => (a.n === g.lastMeal) - (b.n === g.lastMeal))[0]; if (!r) return finished(k, 'There’s nothing to cook with.');
      if (walkTo(k, DOOR.x, DOOR.y, dt) && wait(k, 16)) { for (const q in r.u) stock(q, -r.u[q]); g.cooked[r.n] = 1; g.meals.push({ n: r.n, q: 1 }); finished(k, `${r.n}’s on the stove.`); } }
    else if (k.job === 'josie') { if (walkTo(k, JOSIE.x + 30, JOSIE.y + 6, dt)) { k.a = 3.14; if (g.minded !== g.w && wait(k, 14)) { g.minded = g.w; peace(1); toast(`${nameOf(k.n)} and Josie found a very good beetle. +1 peace`); } } }
  });
}
