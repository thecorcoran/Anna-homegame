// The farm remembers. After Candlemas the year keeps going: spring, summer, and round to Michaelmas again.
// Weeks 0 to 11 are the winter half (game.js). Weeks 12 to 23 are here. Then the year number goes up by one.
WEEKS.push(['St. Peter’s Chair', 'Feb 22'], ['St. Joseph', 'Mar 19'], ['Annunciation', 'Mar 25'], ['Easter', 'April'], ['St. Mark', 'Apr 25'], ['St. Isidore', 'May 15'], ['Sacred Heart', 'June'], ['St. John’s Eve', 'Jun 23'], ['Sts. Joachim and Anne', 'Jul 26'], ['Assumption', 'Aug 15'], ['Nativity of Mary', 'Sep 8'], ['Holy Cross', 'Sep 14']);
BURN.push(5, 4, 4, 3, 3, 2, 1, 1, 1, 1, 1, 2); DRAIN.push(4, 3, 3, 2, 2, 2, 1, 1, 1, 1, 1, 1);
const snowy = (w = state.w) => w > 11 ? 0 : w >= 9 ? 1 : w >= 7 ? 0.45 : 0;
const bare = n => state.w > n && state.w < 15, asleep = () => state.w > 6 && state.w < 13, fruit = () => state.w < 4 || state.w > 20, deepWinter = () => state.w >= 7 && state.w < 12, green = () => state.w >= 15 && state.w < 23;
const leafOf = s => s === 'maple' ? bare(2) ? 'mapleBare' : green() ? 'mapleGreen' : 'maple' : s === 'hazel' && bare(2) ? 'hazelBare' : s;
const appleOf = n => state.w > 3 && state.w < 14 ? 'appleBare' : state.w < 16 && state.w > 13 ? 'appleBloom' : fruit() && n > 0 ? 'apple' : 'appleLeaf';

// ---------- what grows in the garden, and when ----------
Object.assign(CROPS, { potato: { name: 'potatoes', tip: 'Seed potatoes: in the ground in spring, dug three weeks later. New ones are the best.' }, squash: { name: 'squash', tip: 'Squash: plant after the frost. Five weeks, and then more than you can carry.' } });
const SOWN = { kale: () => true, garlic: w => w < 7, beans: w => w < 7 || w === 13, potato: w => w > 12 && w < 20, squash: w => w > 14 && w < 19 };
const inSeason = k => SOWN[k](state.w), RIPE = { kale: 2, potato: 3, squash: 5, beans: 8, garlic: 14 }, ripe = o => o.crop && o.age >= RIPE[o.crop];
const TAKE = { garlic: ['garlic', 2], beans: ['bean', 3], squash: ['squash', 2] };
function gather(o) { const [k, n] = TAKE[o.crop]; o.crop = null; stock(k, n); AudioFX.playPickup(); burst(o.x, o.y, 6, '#8aa04a', 8); return some(n, k); }

// ---------- people grow ----------
const NAMES = ['Lucy', 'Joseph', 'Agnes', 'Thomas', 'Clare', 'Peter', 'Cecilia', 'Martin', 'Rita'];
const ageOf = b => (state.year - b.born) * 24 + state.w - 8, inArms = () => (state.littles || []).some(b => ageOf(b) < 17), josieSize = () => Math.min(1.75, 1.3 + 0.12 * ((state.year || 1) - 1));
function applyAges() { const y = state.year - 1; SIZE.rose = Math.min(2, 1.82 + 0.05 * y); SIZE.ben = Math.min(2.12, 1.8 + 0.08 * y); dressAll(); }
function ensure() { const g = state; g.year ||= 1; g.done ||= {}; g.littles ||= g.baby ? [{ n: g.baby, born: 1 }] : []; g.grown ||= 0; if (!SOWN[g.seed]) g.seed = 'kale'; applyAges(); }
const LITTLES = [['#f2c6a0', '#caa04c', '#7fae8a'], ['#f2c6a0', '#8a4a22', '#c98ab0'], ['#eebc94', '#5a3a22', '#7a9fc8'], ['#f2c6a0', '#caa04c', '#d9a24a']];
LITTLES.forEach((q, i) => { Stacks['little' + i] = makePerson(q[0], q[1], q[2], q[2], { skirt: 1 }); });
function addLittles(add, x, y) { const T = state.time || 0; state.littles.forEach((b, i) => { const a = ageOf(b); if (a >= 17) add('little' + i % 4, x + 26 + i * 24 + Math.sin(T * 0.9 + i * 2) * 10, y + 22 + Math.cos(T * 0.6 + i) * 8, Math.sin(T * 0.8 + i) * 2, Math.min(1.6, 0.85 + a * 0.012), Math.min(1.65, 0.9 + a * 0.012)); }); }

// ---------- trees grow ----------
const SPOTS = () => [HOUSE, SHED, BARN, GARDEN, APPLE, GATE, SWING, LITTLE, GARAGE, ORCHARD, HIVES];
const ORCHARD = { x: 210, y: 930 }, HIVES = { x: 350, y: 950 }, SHRINE = { x: -448, y: 770 };
function sprout(type, n, y0, y1) { const g = state; for (let i = 0, t = 0; i < n && t < 900; t++) { const y = y0 + Math.random() * (y1 - y0), x = -520 + Math.random() * 1040; if (!inside(x, y, 34) || g.trees.some(k => dist(x, y, k.x, k.y) < 72) || g.seedlings.some(k => dist(x, y, k.x, k.y) < 60) || SPOTS().some(b => dist(x, y, b.x, b.y) < 135)) continue; g.trees.push({ type, x, y, hp: KIND[type].hp, a: Math.random() * 6.28, wob: 0, fl: 0, wx: 0, wy: 0, nut: type === 'hazel' }); i++; } }
const count = k => state.trees.filter(t => t.type === k).length, topUp = (k, n, y0 = -900, y1 = 130) => sprout(k, Math.max(0, n - count(k)), y0, y1);
function twigs(n) { for (let i = 0; i < n; i++) { const t = state.trees[Math.floor(Math.random() * state.trees.length)], [x, y] = keepIn(t.x + 30, t.y + 24, 30); state.items.push({ k: 'dry', x, y, a: i }); } }
function growWeek() {
  const g = state; g.seedlings = g.seedlings.filter(s => { s.age = (s.age || 0) + 1; if (s.age < 24 || g.trees.some(t => dist(t.x, t.y, s.x, s.y) < 40)) return true; g.trees.push({ type: 'fir', x: s.x, y: s.y, hp: KIND.fir.hp, a: s.a, wob: 0, fl: 0, wx: 0, wy: 0 }); g.grown++; if (g.grown === 1) g.q.push('firstTree'); return false; });
  g.stumps = g.stumps.filter(s => { s.age = (s.age || 0) + 1; if (s.stool && s.age >= 18 && !g.trees.some(t => dist(t.x, t.y, s.x, s.y) < 40)) { g.trees.push({ type: 'hazel', x: s.x, y: s.y, hp: KIND.hazel.hp, a: s.a, wob: 0, fl: 0, wx: 0, wy: 0, nut: true }); return false; } return s.age < 60; });
  if (g.w === 12) { topUp('snag', 7, -850); twigs(6); } if (g.w === 21) g.apples = 6 + Math.min(6, g.year) + (g.built.orchard ? Math.min(12, (g.year - g.built.orchard + 1) * 4) : 0);
  if (g.w === 15 && g.hensIn) { g.flock = Math.min(6, (g.flock || 0) + 2); for (let i = 0; i < 2 && g.hens.length < 12; i++) g.hens.push({ x: BARN.x - 40 + i * 50, y: BARN.y + 95, a: i, t: i }); }
  if (!inSeason(g.seed) || asleep()) g.seed = 'kale';
}
function newYear() { const g = state; g.year++; g.w = 0; Object.assign(g, { toys: 0, went: {}, swungWeek: -1, breadWeek: -1, boxed: -9, minded: -1, sharp: -1 }); g.trees.forEach(t => { if (t.type === 'hazel') t.nut = true; }); topUp('snag', 9, -850); topUp('hazel', 8, -200, 230); topUp('cedar', 7); topUp('maple', 4, -500, 190); topUp('fir', 16, -960, 150); twigs(9); applyAges(); }
function keepGoing() { const g = state; g.over = ''; startWeek(!!g.workSun); g.workSun = false; }
function comeBack() { const g = state; g.over = ''; g.report = null; g.peace = 5; if (food() < 6) stock('potato', 6); g.dry = Math.max(g.dry, need()); startWeek(false); }

// ---------- the calendar ----------
Object.assign(WHEN, { 0: 'michael', 12: 'thaw', 13: 'joseph', 14: 'kid', 15: 'easter', 17: 'isidore', 19: 'john', 20: 'anne', 21: 'berries', 23: 'cross' });
Object.assign(CARDS, {
  firstTree: () => ({ t: 'A tree you planted', b: 'You went to look at the seedling and had to look up. It is a real fir now, with a bird in it.', c: [['Tell everybody. +1 peace', '', () => peace(1)]] }),
  michael: g => g.year < 2 ? null : { t: `Michaelmas, year ${g.year}`, b: `The same keys, and now they are worn on your side too. Rose and Ben are taller, and Josie wants a job.${g.littles.length ? ` ${g.littles.map(b => b.n).join(' and ')} can say “tractor.”` : ''}\n\nEverything you built is still here. New grey firs are standing in the woods, and there are toys to carve again.` + (g.year % 2 && g.littles.length < 4 ? '\n\nMOM is expecting another baby after Christmas.' : ''), c: [['Start another year']] },
  thaw: g => ({ t: 'The thaw', b: 'Mud, and one frog. The storms brought down branches, and a few more firs have gone grey.' + (g.ruin ? '\n\nThere is a drawing for a new barn in Grandpa’s desk.' : '') + '\n\nIn a week the garden wakes up. Potatoes go in first, then squash.', c: [['Find your boots']] }),
  joseph: g => ({ t: 'St. Joseph’s table', b: 'Bread, beans and oranges on a white cloth, and the door left open.', c: [...dish(g, 3), ['Set the table. 3 food, +2 peace', food() < 3 ? 'needs 3 food' : '', () => feast(g, 3, 2)], ['Just say the prayers']] }),
  kid: g => g.goat && !g.kidGoat ? { t: 'In the barn, at breakfast', b: 'Dorcas has a kid. It stood up, fell down, and stood up again while you watched.', c: [['Bring Josie. +1 peace', '', () => { g.kidGoat = g.year; peace(1); }]] } : null,
  easter: g => ({ t: 'Easter', b: 'The church went from dark to blazing, one candle at a time.' + (g.hensIn ? ' Back home there are two new chicks under the lamp.' : ''), c: [...dish(g, 4), ['Keep the feast. 4 food, +3 peace', food() < 4 ? 'needs 4 food' : '', () => feast(g, 4, 3)], ['Hunt for eggs in the wet grass. +1 peace', '', () => peace(1)]] }),
  isidore: g => ({ t: 'St. Isidore the Farmer', b: 'Father Paul walks the rows with holy water, and gets Ben on purpose.', c: [['Amen. The garden jumps ahead a week', '', () => { g.plots.forEach(o => { if (o.crop) o.age++; }); peace(1); }]] }),
  john: g => ({ t: 'St. John’s Eve', b: 'The longest light of the year. Everyone on the road is looking at your brush pile.', c: [['Light the bonfire. 4 dry wood, +3 peace', g.dry < 4 ? 'needs 4 dry wood' : '', () => { g.dry -= 4; peace(3); g.feasts++; g.bonfires = (g.bonfires || 0) + 1; g.fr.walt++; g.fr.ng++; }], ['Watch the sunset instead']] }),
  anne: g => ({ t: 'Grandparents’ day', b: g.built.little ? 'Nana and Papa pretend to be surprised by the cake.' : 'You call Nana and Papa. Papa asks about the barn first, and then about you.', c: [['Happy feast day. +1 peace', '', () => peace(g.built.little ? 2 : 1)]] }),
  berries: () => ({ t: 'Blackberries', b: 'All along the tracks, warm from the sun. Nobody’s shirt will ever be the same.', c: [['Make jam. +4 jam', '', () => stock('jam', 4)]] }),
  cross: g => ({ t: 'The light is turning', b: `A year ago nobody here knew how to stack wood. There are ${g.dry} dry pieces in the shed. Michaelmas is next, and the stove will be hungry again by All Souls.`, c: [['Get the wood in']] }) });
{ const baby0 = CARDS.baby; CARDS.baby = g => { if (g.year % 2 === 0 || g.littles.length >= 4 || g.littles.some(b => b.born === g.year)) return null; const c = baby0(g), free = NAMES.filter(n => !g.littles.some(b => b.n === n)).slice(0, 3); return { ...c, c: free.map(n => [n, '', () => { g.baby = n; g.littles.push({ n, born: g.year }); g.newborn = g.year; peace(2); dressAll(); if (friends()) g.meals.push({ n: 'Marge’s casserole', q: 1 }); }]) }; }; }

// ---------- more to build ----------
PLANS.push({ id: 'orchard', n: 'An orchard', stakes: 4, d: 'Four little apple trees behind the barn. More apples every fall, and more each year they grow.', done: 'Four sticks in the ground. Papa says you plant pears for your heirs, and apples if you are in a hurry.' },
  { id: 'hives', n: 'Beehives', shakes: 6, d: 'From May to September the honey brings in $3 a week.', done: 'Two hives by the fence. Everyone walks around them politely.' },
  { id: 'shrine', n: 'A shrine by the gate', shakes: 4, logs: 2, d: 'A small roof over Our Lady, where the driveway starts. +1 peace every Sunday you rest.', done: 'Rose brought flowers in a jam jar before the paint was dry.' },
  { id: 'newbarn', n: 'Raise a new barn', logs: 16, shakes: 6, d: 'For after a big wind. The whole road comes to help.', done: 'Forty people, nine pies, and by dark there was a barn. It is straighter than the old one. Nobody says so.', need: g => g.ruin ? '' : 'needs the old one to fall down first' });
const NEWPIC = {
  orchard: (c, L, ring, dim, word) => { for (const x of [84, 172, 260, 348]) { L([[x, 190], [x, 128]], 3); L([[x, 150], [x - 16, 128]], 2); L([[x, 144], [x + 16, 122]], 2); ring(x, 104, 32, 2); for (const [a, b] of [[-12, -6], [10, -14], [4, 10]]) ring(x + a, 104 + b, 4, 1.6); L([[x + 12, 190], [x + 12, 120]], 1.4); } L([[50, 190], [384, 190]], 2); dim(84, 212, 172, 212, '15 ft'); word(c, 'apples, year 3', 216, 54, 12, '#a8cbe4'); },
  hives: (c, L, ring, dim, word) => { for (const x of [120, 250]) { for (let i = 0; i < 4; i++) L([[x, 168 - i * 26], [x + 76, 168 - i * 26], [x + 76, 142 - i * 26], [x, 142 - i * 26]], 2.4, true); L([[x - 8, 64], [x + 84, 64]], 4); L([[x + 24, 164], [x + 52, 164]], 4); L([[x + 8, 168], [x + 8, 192]], 3); L([[x + 68, 168], [x + 68, 192]], 3); } for (const [x, y] of [[222, 90], [232, 120], [90, 110], [352, 100], [364, 140]]) { ring(x, y, 4, 2); L([[x - 6, y - 6], [x, y - 3], [x + 6, y - 6]], 1.4); } word(c, 'walk around, politely', 216, 218, 12, '#a8cbe4'); },
  shrine: (c, L, ring, dim, word) => { L([[210, 196], [210, 150]], 6); L([[160, 150], [160, 84], [262, 84], [262, 150]], 3, true); L([[146, 88], [211, 40], [276, 88]], 3, true); ring(211, 102, 8, 2); L([[203, 112], [194, 144], [228, 144], [219, 112]], 2, true); L([[180, 196], [244, 196]], 2); for (const x of [178, 246]) { ring(x, 138, 5, 1.6); L([[x, 143], [x, 150]], 1.4); } dim(160, 212, 262, 212, '2 ft'); word(c, 'facing the road', 330, 120, 12, '#a8cbe4'); },
  newbarn: (c, L, ring, dim, word) => { L([[90, 190], [90, 104], [140, 62], [292, 62], [342, 104], [342, 190]], 3, true); L([[90, 104], [342, 104]], 2); for (const x of [90, 153, 216, 279, 342]) L([[x, 104], [x, 190]], 4); for (const x of [90, 279]) L([[x, 132], [x + 63, 104]], 2); L([[180, 190], [180, 124], [252, 124], [252, 190]], 2.4); L([[180, 190], [252, 124]], 1.6); L([[252, 190], [180, 124]], 1.6); dim(90, 212, 342, 212, '36 ft'); word(c, 'plumb this time', 216, 50, 12, '#a8cbe4'); } };
function addYears(add) {
  const g = state; if (g.built.orchard) for (let i = 0; i < 4; i++) { const s = Math.min(2.3, 1.1 + ((g.year - g.built.orchard) * 24 + g.w) * 0.018); add(appleOf(s > 1.4 ? g.apples : 0), ORCHARD.x - 62 + (i % 2) * 104, ORCHARD.y - 40 + (i >> 1) * 84, i, s, s); }
  if (g.built.hives) for (let i = 0; i < 2; i++) add('hive', HIVES.x + i * 44, HIVES.y, 0.1, 2.2, 2.2); if (g.built.shrine) add('shrine', SHRINE.x, SHRINE.y, 0, 2.3, 2.5); if (g.kidGoat && g.goat) { const s = Math.min(1.7, 1.05 + ((g.year - g.kidGoat) * 24 + g.w - 14) * 0.02), T = g.time || 0; add('goat', GOAT.x + 34, GOAT.y + 26, 2 + Math.sin(T * 0.7), s, s, { zOffset: s < 1.5 ? Math.max(0, Math.sin(T * 3)) * 7 : 0 }); } addLittles(add, JOSIE.x, JOSIE.y);
}

// ---------- pencil marks: what has been done here, kept for good ----------
const LONG = g => [['A whole year on the farm', g.year > 1], ['A seedling grown into a tree', g.grown > 0], ['Potatoes you planted yourself', !!g.newPotato], ['Garlic pulled in summer', !!g.ownGarlic], ['A bonfire on St. John’s Eve', !!g.bonfires], ['An orchard, hives and a shrine', !!(g.built.orchard && g.built.hives && g.built.shrine)], ['A kid in the barn', !!g.kidGoat], ['Ten seedlings planted', g.seedlings.length + g.grown >= 10], ['Three winters', g.year > 3 || g.year === 3 && g.w > 11]];
function marks() { const g = state, D = g.done ||= {}; return [...marks0(), ...(g.year > 1 || g.w > 11 ? LONG(g) : [])].map(([t, v]) => { if (v) D[t] = 1; return [t, !!D[t]]; }); }
function famBook() {
  const g = state, m = marks(), n = m.filter(x => x[1]).length, y = g.year, kids = [`Rose is ${11 + y}`, `Ben is ${9 + y}`, `Josie is ${3 + y}`, ...g.littles.map(b => { const a = Math.floor(ageOf(b) / 24); return a < 1 ? `${b.n} is the baby` : `${b.n} is ${a}`; })];
  open(() => ({ t: 'The pencil marks', b: `Year ${y}, ${WEEKS[g.w][0]}. ${kids.join(', ')}.\nTrees grown from seedlings: ${g.grown}. Seedlings coming up: ${g.seedlings.length}.\n\n${n} of ${m.length} marks on the wall:\n${m.map(x => `${x[1] ? '✓' : '·'} ${x[0]}`).join('\n')}`, c: [['Close the book', '', close]] }));
}
// Spring and summer colors, made from the fall trees
function initYears() {
  const tint = (s, f) => { const o = Stacks[s]; return { ...o, slices: o.slices.map(q => { const c = makeCanvas(o.w, o.h), x = c.getContext('2d'); x.drawImage(q, 0, 0, o.w, o.h); const d = x.getImageData(0, 0, o.w, o.h); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3]) f(d.data, i); x.putImageData(d, 0, 0); return c; }) }; };
  const leaf = (d, i) => { const [r, g, b] = [d[i], d[i + 1], d[i + 2]]; if (r > 135 && r > b * 1.4) { d[i] = g * 0.62; d[i + 1] = Math.min(200, r * 0.72); d[i + 2] = b * 0.8 + 20; } }; Stacks.mapleGreen = tint('maple', leaf); Stacks.swingGreen = tint('swingTree', leaf);
  Stacks.appleBloom = tint('appleLeaf', (d, i) => { if (d[i + 1] > d[i] && (i / 4) % 3) { d[i] = 250; d[i + 1] = 222 + (i % 20); d[i + 2] = 228; } }); for (const [a, b] of [['mapleGreen', 'maple'], ['swingGreen', 'swingTree'], ['appleBloom', 'apple']]) GROW[a] = GROW[b];
  const H = shadeHex; Stacks.hive = buildSpriteStack(14, 14, 18, (c, z) => { const l = 0.85 + z * 0.012; if (z < 3) for (const [x, y] of [[2, 2], [10, 2], [2, 10], [10, 10]]) px(c, x, y, H('#7a5030', l), 2, 2); else if (z < 16) { px(c, 1, 1, H((z - 3) % 5 === 4 ? '#c9b98a' : '#f3ead0', l), 12, 12); if (z === 4) px(c, 4, 13, '#3a2a1a', 6, 1); } else px(c, 0, 0, H('#a9b4b8', l), 14, 14); });
  Stacks.squashP = buildSpriteStack(16, 16, 7, (c, z) => { const l = 0.85 + z * 0.05; if (z < 2) for (const [x, y] of [[2, 3], [10, 5], [5, 11], [12, 12]]) px(c, x, y, H('#4f8a3f', l), 4, 3); if (z < 5) { drawCirclePixels(c, 5, 7, 3.4 - Math.abs(z - 2) * 0.7, H('#d98a2e', l)); drawCirclePixels(c, 11, 9, 2.8 - Math.abs(z - 2) * 0.6, H('#e59b3c', l)); } else px(c, 5, 7, '#4f7a35', 1, 1); });
  Stacks.shrine = buildSpriteStack(18, 14, 34, (c, z) => { const l = 0.85 + z * 0.008; if (z < 13) px(c, 7, 5, H('#7a5030', l), 4, 4); else if (z < 14) px(c, 1, 1, H('#a5713f', l), 16, 12); else if (z < 28) { px(c, 1, 1, H('#a5713f', l), 16, 2); px(c, 1, 1, H('#a5713f', l), 1, 11); px(c, 16, 1, H('#a5713f', l), 1, 11); if (z < 21) px(c, 6 + (z > 17 ? 1 : 0), 5, '#5f8fd0', z > 17 ? 4 : 6, 4); else if (z < 24) px(c, 7, 5, z === 23 ? '#5f8fd0' : '#f2c6a0', 4, 4); if (z < 17) { px(c, 3, 8, '#e86a8a', 2, 2); px(c, 13, 8, '#ffd24a', 2, 2); } } else { const k = z - 28; px(c, k, 0, H('#8f5530', l), 18 - k * 2, 14); } });
}
