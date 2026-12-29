// Sprite stacks for the triangle: people, barn, house, train and the rest.
// Same method as Paul Bunyan: each layer is a small picture, piled bottom to top. +x is forward.
function makePerson(skin, hair, top, bottom, o = {}) {
  const C = drawCirclePixels, H = shadeHex;
  return buildSpriteStack(18, 18, 18, (c, z) => {
    c.translate(1, 1); const l = 0.8 + z / 17 * 0.35, hc = o.hatColor || o.hat;
    if (z < 2) { px(c, 7, 4, '#3a2618', 4, 3); px(c, 7, 9, '#3a2618', 4, 3); }
    else if (z < 7) { if (o.skirt) C(c, 8, 8, 4.4 - z * 0.25, H(bottom, l)); else { px(c, 6, 4, H(bottom, l), 4, 3); px(c, 6, 9, H(bottom, l), 4, 3); } }
    else if (z < 12) { px(c, 6, 4, H(top, l), 5, 8); if (z > 8) { px(c, 6, 2, H(top, l), 4, 2); px(c, 6, 12, H(top, l), 4, 2); } if (z === 7) px(c, 5, 4, o.skirt ? H(bottom, l) : '#3a2618', 6, 8); if (o.long && z > 8) px(c, 4, 5, H(hair, l), 2, 6); if (o.baby && z > 8) { C(c, 11, o.baby > 1 ? 6 : 8, 2, '#f6ead0'); if (o.baby > 1) C(c, 11, 10, 2, '#dfe8f0'); } }
    else if (z < 15) { C(c, 8, 8, 3.1, H(skin, l)); C(c, 6.6, 8, o.long ? 3.3 : 2.9, H(hair, l)); if (o.beard && z === 12) px(c, 9, 6, H(hair, l), 3, 5); if (z === 13) { px(c, 10, 6, '#1b1410'); px(c, 10, 9, '#1b1410'); } if (o.style === 'kerchief' && z > 12) C(c, 6.4, 8, 3.4, H(hc, l)); }
    else if (!hc || o.style === 'none') { if (z < 17) C(c, 7.5, 8, z === 15 ? 3.1 : 2.2, H(hair, l)); }
    else if (o.style === 'straw') { if (z === 15) C(c, 8, 8, 5.6, H(hc, l)); else C(c, 8, 8, z === 16 ? 3 : 2.5, H(z === 16 ? '#6a4a2a' : hc, l)); }
    else if (o.style === 'knit') { C(c, 7.7, 8, [3.5, 2.9, 1.6][z - 15], H(z === 15 ? '#f4ead2' : hc, l)); }
    else if (o.style === 'kerchief') { if (z < 17) C(c, 7.4, 8, z === 15 ? 3.4 : 2.4, H(hc, l)); }
    else if (z < 17) { C(c, 7.5, 8, z === 15 ? 3.3 : 2.4, H(hc, l)); if (z === 15) px(c, 10, 6, H(hc, l), 3, 5); }
  });
}
let houseOf = null;
function initHomeStacks() {
  const B = buildSpriteStack, C = drawCirclePixels, H = shadeHex;
  const person = makePerson;
  Stacks.josie = person('#f2c6a0', '#caa04c', '#e6b84a', '#e6b84a', { skirt: 1 });
  Stacks.walt = person('#eebc94', '#d8d8d2', '#4a6a52', '#4a5568', { hat: '#3b4a5a', beard: 1 });
  Stacks.marge = person('#f2c6a0', '#e4e2dc', '#9a4f6e', '#54456a', { skirt: 1 });
  Stacks.linh = person('#dba982', '#201a18', '#d9713f', '#3d4b5c');
  Stacks.mai = person('#dba982', '#201a18', '#7a5fb0', '#39466a', { skirt: 1 });
  Stacks.goat = B(20, 12, 13, (c, z) => { const l = 0.82 + z / 13 * 0.3; if (z < 4) for (const [x, y] of [[4, 3], [12, 3], [4, 7], [12, 7]]) px(c, x, y, H('#8a7358', l), 2, 2); else if (z < 9) { px(c, 3, 3, H('#f1e8d6', l), 11, 6); if (z === 4) px(c, 5, 5, '#e8b0a0', 3, 2); if (z > 6) px(c, 13, 4, H('#f1e8d6', l), 3, 4); } else if (z < 12) { px(c, 14, 4, H('#e6d9c0', l), 4, 4); if (z === 9) px(c, 18, 5, '#c9a48c', 1, 2); if (z === 10) { px(c, 16, 3, '#1b1410'); px(c, 16, 8, '#1b1410'); } if (z === 11) { px(c, 14, 2, '#b79a78', 2, 1); px(c, 14, 9, '#b79a78', 2, 1); } } else { px(c, 13, 4, '#8a7a64', 2, 1); px(c, 13, 7, '#8a7a64', 2, 1); } });
  const lump = (a, b, r = 2.4) => B(8, 8, 4, (c, z) => { C(c, 4, 4, z === 3 ? r - 0.8 : r, H(a, 0.85 + z * 0.07)); if (z === 3) px(c, 3, 3, b, 2, 2); });
  Stacks.fApple = lump('#cf3b28', '#6a8a3a'); Stacks.fNut = lump('#9a6234', '#c9945a', 1.9); Stacks.fEgg = lump('#f3e6cf', '#ffffff', 2);
  Stacks.fMush = B(10, 10, 6, (c, z) => { for (const [x, y] of [[3, 3], [7, 5], [4, 7]]) C(c, x, y, z < 3 ? 0.8 : z - 1.6, H('#f0a22e', 0.85 + z * 0.05)); });
  const leafy = (n, a, b) => B(14, 14, n, (c, z) => { for (let i = 0; i < 8; i++) { const t = i * 0.785 + z * 0.35, d = 1 + z * 0.6; px(c, 7 + Math.cos(t) * d, 7 + Math.sin(t) * d, H(i % 2 ? a : b, 0.78 + z * 0.06), 2, 2); } });
  Stacks.kale = leafy(8, '#3f7f5c', '#5a9a6a'); Stacks.fKale = leafy(4, '#4f9568', '#6fb07c'); Stacks.beans = leafy(9, '#7fae6a', '#5f9450');
  Stacks.garlic = B(12, 12, 9, (c, z) => { for (const [x, y] of [[3, 3], [8, 4], [5, 8]]) px(c, x + z * 0.2, y, H('#8fc15f', 0.8 + z * 0.05), 1, 1); });
  Stacks.sprout = B(8, 8, 4, (c, z) => { px(c, 3, 4, '#7dbb58', 2, 1); if (z > 1) px(c, 2, 3, '#8fcf66', 4, 2); });
  Stacks.stake2 = B(5, 5, 10, (c, z) => px(c, 1, 1, H('#a8814f', 0.75 + z * 0.05), 3, 3));
  Stacks.crate = B(14, 10, 6, (c, z) => { px(c, 0, 0, H(z % 2 ? '#a87c4a' : '#8f6638', 0.85 + z * 0.05), 14, 10); if (z > 3) { px(c, 1, 1, '#4a3626', 12, 8); for (let i = 0; i < 4; i++) px(c, 2 + i * 3, 2, ['#e6d7a8', '#d6472a', '#6fa045', '#e0a83a'][i], 2, 6); } });

  Stacks.nana = person('#f0c4a0', '#dcdad4', '#8a5a86', '#4a5a6a', { skirt: 1 });
  Stacks.papa = person('#e8b48c', '#cfcdc6', '#6d5a3a', '#4a4f58', { hat: '#5a4632' });
  // Inside the house
  const box = (w, h, n, f) => B(w, h, n, (c, z) => f(c, z, 0.82 + z / n * 0.28));
  Stacks.stove = box(26, 18, 26, (c, z, l) => { if (z < 13) { px(c, 1, 1, H(z % 6 === 5 ? '#6a7076' : '#33373b', l), 24, 16); if (z > 3 && z < 9) px(c, 5, 17, '#ff8a2a', 9, 1); } else if (z === 13) { px(c, 0, 0, '#5a6066', 26, 18); C(c, 7, 10, 3.5, '#24272a'); C(c, 18, 10, 3.5, '#24272a'); } else px(c, 11, 1, H('#2c3034', l), 4, 4); });
  Stacks.pot = box(12, 12, 7, (c, z, l) => { C(c, 6, 6, 4.6, H('#4a6a8a', l)); if (z > 4) C(c, 6, 6, 3.8, z === 6 ? '#e2b15a' : '#2a3a4a'); });
  Stacks.counter = box(36, 16, 13, (c, z, l) => { if (z < 11) { px(c, 1, 1, H('#e9dfc4', l), 34, 14); if (z > 1 && z < 10) for (const x of [12, 23]) px(c, x, 15, '#a89a78', 1, 1); } else px(c, 0, 0, H('#a5713f', l), 36, 16); if (z === 12) { px(c, 6, 4, '#d9a968', 12, 8); px(c, 25, 4, '#8fb3bd', 8, 8); } });
  Stacks.shelf = box(26, 10, 28, (c, z, l) => { px(c, 0, 0, H('#8a5f38', l), 26, 2); px(c, 0, 0, H('#8a5f38', l), 1, 10); px(c, 25, 0, H('#8a5f38', l), 1, 10); if (z % 9 === 0) px(c, 0, 0, H('#a5713f', l), 26, 10); else if (z % 9 < 6 && z < 27) for (let i = 0; i < 5; i++) px(c, 2 + i * 5, 3, H(['#c94f3a', '#e0b04a', '#6f9a4a', '#e6d7b8', '#8a5a8a'][(i + (z / 9 | 0) * 2) % 5], l), 3, 5); });
  Stacks.table = box(46, 28, 12, (c, z, l) => { if (z < 10) for (const [x, y] of [[3, 3], [40, 3], [3, 22], [40, 22]]) px(c, x, y, H('#7a5030', l), 3, 3); else px(c, 0, 0, H('#b67f49', l), 46, 28); });
  Stacks.plate = box(8, 8, 2, (c, z) => { C(c, 4, 4, 3.4, z ? '#ffffff' : '#c9d2d4'); if (z) C(c, 4, 4, 2, '#e2b15a'); });
  Stacks.chair = box(10, 10, 14, (c, z, l) => { if (z < 6) for (const [x, y] of [[1, 1], [7, 1], [1, 7], [7, 7]]) px(c, x, y, H('#6b4a30', l), 2, 2); else if (z === 6) px(c, 1, 1, H('#a5713f', l), 8, 8); else px(c, 1, 1, H('#7a5030', l), 1, 8); });
  Stacks.wardrobe = box(28, 14, 30, (c, z, l) => { px(c, 0, 0, H(z > 27 ? '#6b4a30' : '#8f6238', l), 28, 13); if (z > 2 && z < 27) { px(c, 13, 13, '#4a3220', 1, 1); if (z > 13 && z < 16) { px(c, 11, 13, '#e6c25a', 1, 1); px(c, 16, 13, '#e6c25a', 1, 1); } } });
  Stacks.desk = box(30, 18, 13, (c, z, l) => { if (z < 10) { px(c, 1, 1, H('#6f4a2c', l), 7, 15); px(c, 22, 1, H('#6f4a2c', l), 7, 15); } else px(c, 0, 0, H('#94643a', l), 30, 18); if (z === 12) { px(c, 5, 3, '#cfe0ea', 18, 11); px(c, 7, 5, '#4a7a9a', 8, 1); px(c, 7, 5, '#4a7a9a', 1, 6); px(c, 7, 10, '#4a7a9a', 12, 1); } });
  Stacks.larder = box(28, 16, 20, (c, z, l) => { px(c, 0, 0, H('#7a5a3c', l), 28, 2); px(c, 0, 0, H('#7a5a3c', l), 1, 16); px(c, 27, 0, H('#7a5a3c', l), 1, 16); if (z % 9 === 0 || z === 19) px(c, 0, 0, H('#94643a', l), 28, 16); else if (z % 9 < 7) for (let i = 0; i < 5; i++) { px(c, 2 + i * 5, 9, z % 9 === 6 ? '#c9a24a' : H(['#e0b35a', '#4f8a52', '#d98a2a', '#f1e6cc', '#7a2348'][(i + (z / 9 | 0) * 2) % 5], l), 4, 5); } });
  for (const [n, a, b, t] of [['wallB', '#67503e', '#4d3a2c', '#8a6a4c'], ['wallG', '#c9c2ae', '#aea68f', '#f3ecd9']]) { Stacks[n + 'N'] = box(60, 3, 15, (c, z, l) => px(c, 0, 0, H(z === 14 ? t : z % 3 ? a : b, l), 60, 3)); Stacks[n + 'E'] = box(3, 60, 15, (c, z, l) => px(c, 0, 0, H(z === 14 ? t : z % 3 ? a : b, l), 3, 60)); }
  Stacks.benchObj = box(38, 16, 15, (c, z, l) => { if (z < 12) { for (const x of [2, 32]) px(c, x, 2, H('#6b4a30', l), 4, 12); if (z === 4) px(c, 2, 2, H('#7a5a3c', l), 34, 12); } else if (z < 14) px(c, 0, 0, H('#b67f49', l), 38, 16); else { px(c, 30, 9, '#59666e', 6, 5); px(c, 5, 4, '#aab4b8', 9, 2); px(c, 18, 8, '#d9a13a', 7, 2); } });
  Stacks.nests = box(32, 12, 16, (c, z, l) => { px(c, 0, 0, H('#8a5f38', l), 32, 2); for (const x of [0, 10, 21, 31]) px(c, x, 0, H('#8a5f38', l), 1, 12); if (z < 8) px(c, 0, 0, H('#7a5232', l), 32, 11); else if (z === 8) px(c, 1, 2, '#d8b85a', 30, 9); if (z > 13) px(c, 0, 0, H('#a64a2c', l), 32, 12); });
  Stacks.stall = box(38, 32, 14, (c, z, l) => { if (z < 1) px(c, 1, 1, '#c9a548', 36, 30); for (const [x, y] of [[0, 0], [35, 0], [0, 29], [35, 29]]) px(c, x, y, H('#6b4a30', l), 3, 3); if (z % 5 > 2 && z < 13) { px(c, 0, 0, H('#a5713f', l), 38, 2); px(c, 0, 0, H('#a5713f', l), 2, 32); px(c, 36, 0, H('#a5713f', l), 2, 32); px(c, 0, 30, H('#a5713f', l), 20, 2); } });
  Stacks.hay = box(38, 38, 18, (c, z, l) => { const r = 18 * Math.sqrt(1 - (z / 19) ** 2); C(c, 19, 19, r, H(z % 3 ? '#d8b85a' : '#c9a548', l)); for (let i = 0; i < 10; i++) { const a = i * 0.63 + z; px(c, 19 + Math.cos(a) * r * 0.9, 19 + Math.sin(a) * r * 0.9, H('#eccf78', l), 3, 1); } });
  Stacks.postb = box(16, 16, 36, (c, z, l) => { px(c, 5 + (z * 0.12), 5, H(z % 6 ? '#67503e' : '#4d3a2c', l), 6, 6); if (z < 3) px(c, 2, 2, H('#8a8272', l), 12, 12); });
  Stacks.block = box(16, 14, 9, (c, z, l) => { C(c, 8, 7, 6.4, H(z === 8 ? '#d9b078' : '#7a5236', l)); if (z === 8) C(c, 8, 7, 3, '#c0925a'); });
  Stacks.shakes = box(16, 12, 3, (c, z, l) => { for (let i = 0; i < 4; i++) px(c, i * 4, 0, H((i + z) % 2 ? '#c97f56' : '#b0623f', l), 4, 12); });
  Stacks.radio = box(14, 8, 9, (c, z, l) => { px(c, 0, 0, H('#8a4a2c', l), 14, 7); if (z > 1 && z < 7) { px(c, 1, 7, '#e2c27a', 6, 1); px(c, 9, 7, z === 5 ? '#ffd46a' : '#3a2618', 4, 1); } });
  Stacks.bike = box(26, 8, 14, (c, z, l) => { for (const x of [5, 20]) { const d = Math.sqrt(Math.max(0, 25 - (z - 5) ** 2)); if (z < 11) { px(c, x - d, 4, '#2a2a2c', 1, 1); px(c, x + d, 4, '#2a2a2c', 1, 1); } } if (z > 4 && z < 9) { px(c, 5 + z - 5, 4, '#c8455a', 2, 1); px(c, 13 + (z - 5), 4, '#c8455a', 2, 1); } if (z === 9) px(c, 8, 4, '#c8455a', 11, 1); if (z === 11) px(c, 7, 3, '#3a2618', 4, 3); if (z === 12) px(c, 18, 1, '#aab4b8', 1, 7); });
  Stacks.truck = box(46, 20, 17, (c, z, l) => { if (z < 5) for (const [x, y] of [[6, 0], [34, 0], [6, 16], [34, 16]]) { const d = z === 0 || z === 4 ? 1 : 0; px(c, x + d, y, '#1f1f22', 7 - d * 2, 4); if (z === 2) px(c, x + 2, y, '#c9c9c4', 3, 4); } if (z > 2 && z < 10) { px(c, 1, 2, H('#4a7f86', l), 44, 16); if (z > 4) px(c, 3, 4, H('#3a666c', l), 17, 12); if (z === 7) { px(c, 44, 3, '#fff3b0', 1, 3); px(c, 44, 14, '#fff3b0', 1, 3); px(c, 44, 7, '#c9c9c4', 1, 6); } if (z === 4) { px(c, 45, 2, '#c9c9c4', 1, 16); px(c, 0, 2, '#c9c9c4', 1, 16); } } if (z > 9 && z < 16) { px(c, 21, 3, H('#4a7f86', l), 12, 14); if (z < 15) { px(c, 32, 4, '#cfe5ea', 1, 12); px(c, 21, 5, '#cfe5ea', 1, 10); px(c, 23, 3, '#cfe5ea', 8, 1); px(c, 23, 16, '#cfe5ea', 8, 1); } } if (z === 16) px(c, 21, 3, H('#f1ead8', l), 12, 14); });
  Stacks.church = B(34, 48, 44, (c, z) => { const l = 0.82 + z / 44 * 0.26, w = '#f7f3e6'; if (z < 14) { px(c, 4, 4, H(w, z % 2 ? l : l * 0.95), 26, 34); px(c, 6, 6, '#4a3626', 22, 30); if (z > 3 && z < 11) for (const y of [9, 17, 25]) { px(c, 4, y, z > 7 ? '#e0b04a' : '#4a6fae', 1, 4); px(c, 29, y, z > 7 ? '#c8455a' : '#4a6fae', 1, 4); } } else if (z < 25) { const k = Math.floor((z - 14) * 1.2); px(c, 3 + k, 3, H(z % 2 ? '#6b7378' : '#5d656a', l), Math.max(2, 28 - k * 2), 36); }
    if (z < 28) { px(c, 12, 36, H('#fffdf4', z % 2 ? l : l * 0.96), 10, 10); if (z < 9) px(c, 15, 45, '#8b3a24', 4, 1); if (z > 19 && z < 25) { px(c, 14, 45, '#3b2c22', 6, 1); if (z < 23) px(c, 16, 45, '#d9a13a', 2, 1); } } else if (z < 38) { const k = Math.floor((z - 28) * 0.5); px(c, 12 + k, 36 + k, H('#5d656a', l), 10 - k * 2, 10 - k * 2); } else { px(c, 16, 40, '#e0b04a', 2, 2); if (z === 41) px(c, 14, 40, '#e0b04a', 6, 2); } });
  const shop = (wall, aw, sign) => B(44, 32, 22, (c, z) => { const l = 0.82 + z / 22 * 0.26; if (z < 19) { px(c, 2, 3, H(wall, z % 3 ? l : l * 0.9), 40, 24); px(c, 4, 5, '#4a3626', 36, 20); if (z > 1 && z < 9) { px(c, 5, 26, '#cfe5ea', 12, 1); px(c, 27, 26, '#cfe5ea', 12, 1); } if (z < 9) px(c, 19, 26, '#5b2616', 6, 1); if (z === 10 || z === 9) for (let x = 2; x < 42; x += 4) px(c, x, 27, x % 8 === 2 ? aw : '#fff6e2', 4, z === 9 ? 5 : 3); if (z > 11 && z < 17) { px(c, 8, 27, sign, 28, 1); if (z > 12 && z < 16) for (let x = 11; x < 33; x += 3) px(c, x, 27, '#fff6e2', 2, 1); } } else px(c, z === 21 ? 1 : 2, z === 21 ? 2 : 3, H(z === 21 ? '#f3ecd9' : '#8a8c88', l), z === 21 ? 42 : 40, z === 21 ? 26 : 24); });
  Stacks.shopStore = shop('#b0623f', '#2f5a46', '#2f5a46'); Stacks.shopLibrary = shop('#8f9a86', '#4a6fae', '#3a4f78'); Stacks.shopBakery = shop('#e8c79a', '#d98ab0', '#8a3a4a');
  Stacks.boathouse = B(30, 24, 20, (c, z) => { const l = 0.8 + z / 20 * 0.3; if (z < 12) { px(c, 2, 2, H(z % 2 ? '#8a7a66' : '#7a6b58', l), 26, 18); px(c, 4, 4, '#2a221a', 22, 14); if (z < 9) px(c, 9, 19, '#2a221a', 12, 1); } else { const k = Math.floor((z - 12) * 1.2); px(c, 1, 1 + k, H(z % 2 ? '#5d656a' : '#525a5f', l), 28, Math.max(2, 20 - k * 2)); } });
  Stacks.bench2 = B(26, 12, 12, (c, z) => { const l = 0.85 + z * 0.03; if (z < 5) { px(c, 2, 4, H('#6b4a30', l), 2, 6); px(c, 22, 4, H('#6b4a30', l), 2, 6); } else if (z === 5) px(c, 0, 3, H('#a5713f', l), 26, 8); else if (z > 7) px(c, 0, 2, H('#a5713f', l), 26, 2); });
  const beast = (a, b, n) => B(24, 14, 16, (c, z) => { const l = 0.82 + z / 16 * 0.28; if (z < 5) for (const [x, y] of [[4, 3], [14, 3], [4, 9], [14, 9]]) px(c, x, y, H(b, l), 2, 2); else if (z < 11) { px(c, 3, 3, H(a, l), 14, 8); if (!n) { px(c, 6, 3, '#2a2622', 4, z % 3 + 2); px(c, 12, 8, '#2a2622', 4, 3); } } if (z > (n ? 8 : 7) && z < (n ? 16 : 12)) { px(c, n ? 15 + Math.floor((z - 9) * 0.5) : 17, 5, H(n && z < 14 ? b : a, l), n ? 3 : 5, 4); if (z === (n ? 14 : 10)) { px(c, 20, 4, '#1b1410'); px(c, 20, 9, '#1b1410'); } } });
  Stacks.cow = beast('#f3efe4', '#d8cdb8', 0); Stacks.horse = beast('#8a5230', '#4a2a18', 1);
  Stacks.seal = B(18, 10, 7, (c, z) => { C(c, 12, 5, Math.max(0.8, 4 - z * 0.45), H('#6d757a', 0.85 + z * 0.05)); if (z < 4) C(c, 7, 5, 3.4 - z * 0.7, '#5f676c'); if (z === 4) { px(c, 14, 3, '#101214'); px(c, 14, 6, '#101214'); } });
  Stacks.heron = B(14, 8, 20, (c, z) => { if (z < 8) px(c, 5, 3 + (z > 3 ? 1 : 0), '#d9a13a'); else if (z < 13) px(c, 2, 2, H('#7a8fa3', 0.85 + z * 0.02), 8, 4); else if (z < 18) px(c, 9, 3, '#8fa3b5', 2, 2); else { px(c, 8, 3, '#5a6f83', 3, 2); if (z === 18) px(c, 11, 3, '#e0a43a', 3, 1); } });
  Stacks.paints = box(26, 10, 24, (c, z, l) => { px(c, 0, 0, H('#8a5f38', l), 26, 2); if (z % 8 === 0) px(c, 0, 0, H('#a5713f', l), 26, 10); else if (z % 8 < 6) for (let i = 0; i < 5; i++) px(c, 1 + i * 5, 3, z % 8 > 1 && z % 8 < 5 ? ['#c8451f', '#e0b04a', '#4a6fae', '#5f8f4a', '#d98ab0', '#8a5fb0', '#e0823a'][(i + (z / 8 | 0) * 2) % 7] : H('#c9c9c4', l), 4, 5); });
  Stacks.garage = B(32, 32, 24, (c, z) => { const l = 0.82 + z / 24 * 0.28; if (z < 13) { px(c, 2, 3, H('#cfc6ae', z % 2 ? l : l * 0.93), 28, 26); px(c, 4, 5, '#3a342c', 24, 22); if (z < 11) px(c, 6, 28, H(z % 3 ? '#f3ecd9' : '#c9bfa4', l), 20, 1); if (z === 5) px(c, 15, 28, '#4a4a48', 2, 1); } else { const k = Math.floor((z - 13) * 1.45), w = Math.max(2, 32 - k * 2); px(c, k, 1, H(z % 2 ? '#6b7378' : '#5d656a', l), w, 30); } });
  Stacks.ladder = B(14, 8, 30, (c, z) => { const y = 6 - z * 0.15; px(c, 1, y, '#c9a05e', 2, 2); px(c, 11, y, '#c9a05e', 2, 2); if (z % 4 === 2) px(c, 1, y, '#b08a4a', 12, 1); });
  Stacks.bed = box(30, 46, 9, (c, z, l) => { if (z < 4) px(c, 1, 1, H('#7a5030', l), 28, 44); else { px(c, 1, 1, H('#f3ead6', l), 28, 44); if (z > 5) for (let y = 16; y < 45; y += 7) for (let x = 1; x < 29; x += 7) px(c, x, y, H((x + y) % 2 ? '#c4583e' : '#5a7fa6', l), 7, 7); if (z > 6) px(c, 5, 3, '#ffffff', 20, 9); } });
  Stacks.rocker = box(14, 14, 16, (c, z, l) => { if (z < 6) { px(c, 1, 2, H('#6b4a30', l), 12, 2); px(c, 1, 10, H('#6b4a30', l), 12, 2); } else if (z < 8) px(c, 2, 2, H('#8a5f38', l), 10, 10); else px(c, 1, 2, H('#8a5f38', l), 2, 10); });
  Stacks.altar = box(16, 8, 24, (c, z, l) => { if (z < 12) px(c, 1, 1, H('#8f6238', l), 14, 6); else if (z === 12) px(c, 0, 0, '#f6efe0', 16, 8); else { if (z < 16) { px(c, 2, 4, '#f6efe0', 1, 2); px(c, 13, 4, '#f6efe0', 1, 2); } if (z === 16) { px(c, 2, 4, '#ffb83a', 1, 2); px(c, 13, 4, '#ffb83a', 1, 2); } px(c, 7, 3, H('#5a3a22', l), 2, 2); if (z === 20) px(c, 4, 3, '#5a3a22', 8, 2); } });
  Stacks.wallN = box(60, 3, 15, (c, z, l) => px(c, 0, 0, H(z < 2 ? '#b8935f' : z === 14 ? '#fff6e2' : '#dfe3c4', l), 60, 3)); Stacks.wallE = box(3, 60, 15, (c, z, l) => px(c, 0, 0, H(z < 2 ? '#b8935f' : z === 14 ? '#fff6e2' : '#d3d9b6', l), 3, 60));
  Stacks.swingTree = B(34, 34, 34, (c, z) => { const l = 0.75 + z / 34 * 0.45; if (z < 15) C(c, 17, 17, z < 2 ? 4.4 : 3.2, H('#6b5340', l)); if (z > 12) { const r = Math.sin((z - 11) / 24 * Math.PI) * 14; C(c, 17, 17, r, H(z % 3 ? '#8f9f3c' : '#7c8f36', l)); for (let i = 0; i < 9; i++) { const a = i * 0.7 + z * 0.8; px(c, 17 + Math.cos(a) * r * 0.8, 17 + Math.sin(a) * r * 0.8, H(i % 2 ? '#e0a43a' : '#c4c25a', l), 3, 3); } } });
  Stacks.swingBare = B(34, 34, 34, (c, z) => { const l = 0.75 + z / 34 * 0.45; if (z < 15) C(c, 17, 17, z < 2 ? 4.4 : 3.2, H('#6b5340', l)); else for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, d = (z - 14) * 0.7; px(c, 17 + Math.cos(a) * d, 17 + Math.sin(a) * d, H('#7a614c', l), z < 24 ? 3 : 1, z < 24 ? 3 : 1); } });
  Stacks.swingSeat = B(14, 6, 26, (c, z) => { if (z === 0) px(c, 0, 1, '#a5713f', 14, 4); else { px(c, 1, 2, '#e6d3a4', 1, 1); px(c, 12, 2, '#e6d3a4', 1, 1); } });
  Stacks.coop = box(22, 16, 16, (c, z, l) => { if (z < 4) for (const [x, y] of [[2, 2], [17, 2], [2, 12], [17, 12]]) px(c, x, y, H('#6b4a30', l), 3, 3); else if (z < 11) { px(c, 1, 1, H('#c9583a', l), 20, 14); if (z < 9) px(c, 9, 14, '#241a13', 4, 1); } else px(c, 0, 0, H('#6b4a30', l), 22, 16 - (z - 11) * 2); });
  Stacks.wagon = box(24, 14, 8, (c, z, l) => { if (z < 4) for (const [x, y] of [[3, 0], [17, 0], [3, 12], [17, 12]]) px(c, x, y, '#2a2420', 4, 2); else { px(c, 1, 1, H('#4f7a4a', l), 22, 12); if (z > 4) px(c, 2, 2, H('#3a5a38', l), 20, 10); } });

  Stacks.snag = B(16, 16, 24, (c, z) => {
    const l = 0.75 + z / 24 * 0.45;
    C(c, 8, 8, Math.max(0.9, 2.9 - z * 0.09), H(z % 5 ? '#a99e8c' : '#8d8272', l));
    if (z === 9) px(c, 9, 7, H('#a99e8c', l), 5, 1); if (z === 13) px(c, 2, 8, H('#a99e8c', l), 5, 1);
    if (z === 16) px(c, 8, 9, H('#a99e8c', l), 1, 5); if (z === 19) px(c, 8, 3, H('#a99e8c', l), 1, 4);
  });
  const maple = leaf => B(26, 26, 24, (c, z) => {
    const l = 0.75 + z / 24 * 0.45;
    if (z < 9) C(c, 13, 13, z ? 2.2 : 3, H('#6b5340', l));
    else if (leaf) { const r = Math.sin((z - 7) / 18 * Math.PI) * 11; C(c, 13, 13, r, H(z % 3 ? '#e08a2a' : '#c96f22', l)); for (let i = 0; i < 7; i++) { const a = i * 0.9 + z * 0.8; px(c, 13 + Math.cos(a) * r * 0.8, 13 + Math.sin(a) * r * 0.8, H('#f5bc4a', l), 2, 2); } }
    else for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4, d = (z - 8) * 0.62; px(c, 13 + Math.cos(a) * d, 13 + Math.sin(a) * d, H('#7a614c', l), z < 16 ? 2 : 1, z < 16 ? 2 : 1); }
  });
  Stacks.maple = maple(true); Stacks.mapleBare = maple(false);
  const hazel = leaf => B(20, 20, 14, (c, z) => {
    const l = 0.78 + z / 14 * 0.4;
    for (let i = 0; i < 7; i++) { const a = i * 0.9, d = 1.4 + z * 0.42; px(c, 10 + Math.cos(a) * d, 10 + Math.sin(a) * d, H('#8f6a45', l), 1, 1); }
    if (leaf && z > 4) for (let i = 0; i < 16; i++) { const a = i * 2.4 + z, d = (i % 5) * 1.5 + 1; px(c, 10 + Math.cos(a) * d, 10 + Math.sin(a) * d, H(i % 3 ? '#c9ab3c' : '#8fa03c', l), 2, 2); }
    if (leaf && z === 10) for (let i = 0; i < 5; i++) px(c, 5 + i * 2.4, 6 + (i * 5) % 9, '#7a4520', 2, 2);
  });
  Stacks.hazel = hazel(true); Stacks.hazelBare = hazel(false);
  Stacks.stool = B(12, 12, 4, (c, z) => { for (let i = 0; i < 7; i++) px(c, 6 + Math.cos(i * 0.9) * 2.5, 6 + Math.sin(i * 0.9) * 2.5, z === 3 ? '#e2c08a' : '#7a5a3a'); });
  const apple = (leaf, fruit) => B(22, 22, 17, (c, z) => {
    const l = 0.78 + z / 17 * 0.38;
    if (z < 6) C(c, 11, 11, 1.8, H('#6b5140', l));
    else if (leaf) { const r = Math.sin((z - 4) / 14 * Math.PI) * 8.6; C(c, 11, 11, r, H(z % 2 ? '#7a9440' : '#8ca64a', l)); if (fruit) for (let i = 0; i < 5; i++) { const a = i * 1.3 + z; px(c, 11 + Math.cos(a) * r * 0.85, 11 + Math.sin(a) * r * 0.85, '#d63f26', 2, 2); } }
    else for (let i = 0; i < 6; i++) { const a = i * 1.05, d = (z - 5) * 0.7; px(c, 11 + Math.cos(a) * d, 11 + Math.sin(a) * d, H('#75604c', l), 1, 1); }
  });
  Stacks.apple = apple(true, true); Stacks.appleLeaf = apple(true, false); Stacks.appleBare = apple(false, false);
  Stacks.potato = B(12, 12, 5, (c, z) => { for (let i = 0; i < 6; i++) { const a = i * 1.05 + z * 0.3; px(c, 6 + Math.cos(a) * (1 + z * 0.7), 6 + Math.sin(a) * (1 + z * 0.7), H('#6fa045', 0.8 + z * 0.08), 2, 2); } });
  Stacks.seedling = B(10, 10, 9, (c, z) => C(c, 5, 5, z < 2 ? 0.8 : Math.max(0.6, 3.4 - z * 0.36), H(z % 2 ? '#6db35a' : '#4f9348', 0.85 + z * 0.03)));
  Stacks.hen = B(10, 8, 7, (c, z) => {
    if (z < 2) { px(c, 4, 3, '#d9942c'); px(c, 4, 5, '#d9942c'); }
    else if (z < 5) { px(c, 2, 2, H('#f4e8cf', 0.85 + z * 0.04), 5, 4); if (z === 4) px(c, 1, 3, '#d8c8a8', 2, 2); }
    else { px(c, 6, 3, '#fff6e2', 2, 2); if (z === 5) px(c, 8, 3, '#e08a2a', 1, 2); if (z === 6) px(c, 6, 3, '#d23c20', 2, 2); }
  });
  Stacks.barrow = B(16, 12, 6, (c, z) => { if (z < 2) px(c, 12, 5, '#22201e', 3, 2); else { px(c, 4, 2, '#8a3a2a', 9, 8); if (z > 2) px(c, 5, 3, '#5d251b', 7, 6); if (z === 4) { px(c, 0, 2, '#b08a5a', 5, 1); px(c, 0, 9, '#b08a5a', 5, 1); } } });
  Stacks.mail = B(10, 8, 9, (c, z) => { if (z < 6) px(c, 4, 3, '#8a6a4a', 2, 2); else px(c, 2, 2, z === 8 ? '#c8c8c0' : '#aab0b0', 6, 4); if (z > 5) px(c, 3, 1, '#c8451f', 1, 1); });

  // The house: cream clapboard, gable roof, brick chimney; a tarp until the cedar shakes go on
  Stacks.paintcan = B(12, 8, 7, (c, z) => { C(c, 4, 4, 3.3, z === 6 ? '#f1e4c8' : H('#b9c0c2', 0.85 + z * 0.04)); if (z < 2) px(c, 7, 3, z ? '#a5713f' : '#c8453a', 5, 2); });
  Stacks.paintbox = B(16, 10, 12, (c, z) => { const l = 0.85 + z * 0.02; if (z < 7) px(c, 0, 0, H(z === 6 ? '#a5713f' : '#8a5f38', l), 16, 10); else for (const [x, k] of [[1, '#c8453a'], [6, '#e8b44a'], [11, '#6f98b0']]) if (z < 10) px(c, x, 2, H(k, l), 4, 6); else if (x === 6) px(c, 7, 4, z < 12 ? '#a5713f' : '#fff', 1, 2); });
  const house = houseOf = (roof, wall = '#efe2c4', shingle = ['#a5673a', '#8f5530'], door = '#a8381f', D = 0) => B(40, 32, 26, (c, z) => {
    const l = 0.82 + z / 26 * 0.26;
    if (z < 13) {
      px(c, 3, 4, H(wall, z % 2 ? l : l * 0.93), 34, 24); px(c, 5, 6, '#4a3626', 30, 20);
      if (z < 9) px(c, 17, 27, door, 5, 1);
      if (z > 4 && z < 10) { px(c, 8, 27, '#ffd46a', 5, 1); px(c, 27, 27, '#ffd46a', 5, 1); px(c, 3, 13, '#ffd46a', 1, 6); px(c, 36, 13, '#ffd46a', 1, 6); px(c, 14, 4, '#ffd46a', 5, 1); if (D.shut) for (const x of [7, 13, 26, 32]) px(c, x, 27, D.shut, 1, 1); }
      if (D) { px(c, 3, 27, H(D.trim, l), 1, 1); px(c, 36, 27, H(D.trim, l), 1, 1); if (z === 4 || z === 10) { px(c, 8, 27, D.trim, 5, 1); px(c, 27, 27, D.trim, 5, 1); } if (z === 9) px(c, 16, 27, D.trim, 7, 1); if (z < 9) { px(c, 16, 27, D.trim, 1, 1); px(c, 22, 27, D.trim, 1, 1); } }
    } else {
      const k = Math.floor((z - 13) * 1.25), h = Math.max(2, 28 - k * 2);
      if (z < 25) { px(c, 1, 2 + k, H(roof ? shingle[z % 2] : '#59636a', l), 38, h); if (!roof && z < 21) px(c, 9, 2 + k, H('#2f6fa8', l), 10, 2); }
    }
    px(c, 29, 9, H(z % 2 ? '#94503a' : '#7f4230', l), 5, 5);
    if (z === 25) px(c, 30, 10, '#1d1815', 3, 3);
  });
  Stacks.house = house(false); Stacks.houseRoof = house(true);
  Stacks.houseWalt = house(true, '#7f9aa6', ['#4d5257', '#43484d'], '#e8dcc0'); Stacks.cottage = house(true, '#a9bd94', ['#a5673a', '#8f5530'], '#d9a13a'); Stacks.houseNg = house(true, '#d9a648', ['#5e6b52', '#535f49'], '#2f5f78');
  Stacks.houseCousins = house(true, '#e8c9c0', ['#8e4630', '#7b3a28'], '#3f7f5c');
  // Grandpa's barn, laid up from old railroad ties, dark and creosoted
  const barn = o => B(38, 34, 27, (c, z) => {
    const l = 0.8 + z / 27 * 0.32;
    if (z < 15) {
      px(c, 3, 3, H(z % 3 === 2 ? '#3b2c22' : '#67503e', l), 32, 28); px(c, 6, 6, '#241a13', 26, 22);
      if (z < 11) { px(c, 13, 30, o.open ? '#1a120c' : '#8b5a34', 12, 1); if (!o.open && z % 4 === 1) px(c, 13, 30, '#c79a5e', 12, 1); }
      if (o.brace) for (const x of [2, 33]) for (const y of [2, 16, 29]) px(c, x, y, H('#d3a261', l), 3, 3);
    } else { const k = Math.floor((z - 15) * 1.35), w = Math.max(2, 36 - k * 2); px(c, 1 + k, 1, H(z % 2 ? '#8e4630' : '#7b3a28', l), w, 32); }
  });
  Stacks.barn = barn({}); Stacks.barnOpen = barn({ open: 1 }); Stacks.barnBrace = barn({ open: 1, brace: 1 });
  Stacks.ruin = B(38, 34, 6, (c, z) => { for (let i = 0; i < 9; i++) { c.save(); c.translate(19, 17); c.rotate(i * 0.7 + z * 0.12); px(c, -15 + i, -9 + i * 2, H(i % 3 ? '#5c4636' : '#8e4630', 0.8 + z * 0.06), 24, 3); c.restore(); } });
  Stacks.shed = B(34, 18, 17, (c, z) => {
    const l = 0.8 + z / 17 * 0.35;
    if (z < 12) { px(c, 2, 1, H(z % 3 ? '#7a5638' : '#65452c', l), 30, 2); px(c, 2, 1, H('#7a5638', l), 2, 14); px(c, 30, 1, H('#7a5638', l), 2, 14); px(c, 16, 14, H('#8a6444', l), 2, 2); }
    else px(c, 0, 0, H(z % 2 ? '#8b4a35' : '#7a3f2d', l), 34, 18 - (z - 12) * 2);
  });
  Stacks.split = B(12, 7, 5, (c, z) => { const l = 0.85 + z * 0.06; px(c, 1, 1, H('#b8864f', l), 10, 5); px(c, 1, 1, '#f0cf96', 1, 5); px(c, 10, 1, '#f0cf96', 1, 5); if (z === 4) px(c, 2, 2, H('#e0b27a', l), 8, 3); });
  Stacks.greenLog = B(12, 7, 5, (c, z) => { const l = 0.8 + z * 0.06; px(c, 1, 1, H('#5d5234', l), 10, 5); px(c, 1, 1, '#d9cf7c', 1, 5); px(c, 10, 1, '#d9cf7c', 1, 5); });
  Stacks.shake = B(12, 7, 5, (c, z) => { const l = 0.85 + z * 0.06; px(c, 1, 1, H('#b0583a', l), 10, 5); px(c, 1, 1, '#f0b48c', 1, 5); px(c, 10, 1, '#f0b48c', 1, 5); });
  Stacks.pole = B(18, 5, 4, (c, z) => px(c, 0, 1, H('#a8814f', 0.85 + z * 0.08), 18, 3));
  Stacks.food = B(8, 8, 5, (c, z) => { C(c, 4, 4, z < 3 ? 2.8 : 2.2, z < 3 ? '#a77a45' : '#d8a55a'); if (z === 4) px(c, 3, 3, '#d6472a', 2, 2); });
  // The log train
  Stacks.loco = B(64, 20, 22, (c, z) => {
    const l = 0.82 + z / 22 * 0.3;
    if (z < 4) { for (const x of [6, 13, 20, 40, 47, 54]) { px(c, x, 2, '#23201e', 5, 3); px(c, x, 15, '#23201e', 5, 3); } px(c, 3, 6, '#2c2926', 58, 8); }
    else if (z < 7) px(c, 1, 2, H(z === 6 ? '#f2e6c8' : '#c2421f', l), 62, 16);
    else if (z < 15) { px(c, 3, 5, H('#c2421f', l), 40, 10); px(c, 43, 2, H('#c2421f', l), 13, 16); px(c, 56, 5, H('#d2512c', l), 6, 10); if (z > 10) { px(c, 55, 3, '#bfe3e6', 1, 14); px(c, 45, 2, '#bfe3e6', 8, 1); px(c, 45, 17, '#bfe3e6', 8, 1); } if (z === 12) px(c, 61, 8, '#fff3a8', 2, 4); if (z === 9) px(c, 3, 4, '#f2e6c8', 40, 12); }
    else if (z < 18) { px(c, 42, 1, H('#8e2f18', l), 15, 18); if (z === 15) px(c, 6, 7, '#7a2814', 34, 6); }
    else if (z < 21) px(c, 20, 8, '#3a3431', 5, 4);
  });
  Stacks.logcar = B(60, 18, 18, (c, z) => {
    const l = 0.8 + z / 18 * 0.35;
    if (z < 4) for (const x of [6, 13, 42, 49]) { px(c, x, 1, '#23201e', 5, 3); px(c, x, 14, '#23201e', 5, 3); }
    else if (z < 6) px(c, 0, 5, '#3a342d', 60, 8);
    if (z >= 4) for (const x of [6, 28, 51]) { px(c, x, 1, '#4b443b', 2, 1); px(c, x, 16, '#4b443b', 2, 1); }
    if (z > 5 && z < 17) { const row = Math.floor((z - 6) / 4), n = 4 - row, y0 = 1 + row * 2; for (let i = 0; i < n; i++) { px(c, 3 + (i + row) % 3, y0 + i * 4, H((i + row) % 2 ? '#8b5a36' : '#764a2b', l), 53, 4); px(c, 3 + (i + row) % 3, y0 + i * 4, '#e3bd84', 1, 3); px(c, 55 + (i + row) % 3, y0 + i * 4, '#e3bd84', 1, 3); } }
  });
}
