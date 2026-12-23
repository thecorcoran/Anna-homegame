// The engine from Paul Bunyan: Timber Country: sound, sprite stacks, camera and stack drawing.
// Taken over unchanged, so work done on either game can move to the other.
const AudioFX = {
  ctx: null,
  muted: false,
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  },
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
  playChop(heavy) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Woody thump
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(heavy ? 150 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    // Crisp bark crack (filtered noise)
    const bufLen = Math.floor(this.ctx.sampleRate * 0.06);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = heavy ? 900 : 1350;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.22, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(now);
  },
  playFall() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.55);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  },
  playPickup() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  },
  playCleave() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.28);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.28);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  },
  playGrowl() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.28);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  },
  playCaw() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    filter.Q.value = 3;
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  },
  playSplash() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const bufLen = Math.floor(this.ctx.sampleRate * 0.12);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.12);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  },
  playBellow() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(185, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.45);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  },
  playRumble() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const bufLen = Math.floor(this.ctx.sampleRate * 1.1);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + 1.05);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  },
  playFanfare() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }
};

// ============================================================
// 2. SPRITE STACKING VOXEL-SLICE GENERATOR
// ============================================================
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function shadeHex(hex, factor) {
  const num = parseInt(hex.slice(1), 16);
  let r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
  let g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
  let b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

// Build an array of 2D slice canvases from a procedural drawSlice(ctx, z, w, h, totalZ)
function buildSpriteStack(w, h, layers, drawSliceFn) {
  const slices = [];
  for (let z = 0; z < layers; z++) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    drawSliceFn(ctx, z, w, h, layers);
    slices.push(c);
  }
  return { w, h, layers, slices };
}

function px(ctx, x, y, color, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function drawCirclePixels(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  const r2 = r * r;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

const Stacks = {};

function initSpriteStacks() {
  // --- PAUL BUNYAN (18 slices, 18x18) ---
  Stacks.paul = buildSpriteStack(18, 18, 18, (ctx, z) => {
    const cx = 9, cy = 9;
    const light = 0.8 + (z / 18) * 0.35;
    if (z <= 2) {
      // Heavy brown leather boots
      px(ctx, 5, 7, shadeHex('#4a2c18', light), 3, 4);
      px(ctx, 10, 7, shadeHex('#4a2c18', light), 3, 4);
      if (z === 0) {
        px(ctx, 5, 10, '#2a180c', 3, 2);
        px(ctx, 10, 10, '#2a180c', 3, 2);
      }
    } else if (z <= 6) {
      // Blue denim jeans
      px(ctx, 5, 7, shadeHex('#2c568a', light), 3, 4);
      px(ctx, 10, 7, shadeHex('#2c568a', light), 3, 4);
      if (z >= 5) px(ctx, 6, 7, shadeHex('#264b78', light), 6, 4);
    } else if (z <= 11) {
      // Red & black buffalo-plaid flannel torso
      for (let y = 6; y <= 11; y++) {
        for (let x = 4; x <= 13; x++) {
          const isBlack = ((x + z) % 2 === 0 && (y + z) % 2 === 0);
          px(ctx, x, y, shadeHex(isBlack ? '#231515' : '#c9322c', light));
        }
      }
      // Leather belt at z=7
      if (z === 7) {
        px(ctx, 4, 6, '#3a2214', 10, 6);
        px(ctx, 8, 11, '#f0c048', 2, 1);
      }
      // Broad shoulders & arms
      if (z >= 9 && z <= 11) {
        px(ctx, 2, 7, shadeHex('#b82823', light), 2, 4);
        px(ctx, 14, 7, shadeHex('#b82823', light), 2, 4);
      }
    } else if (z <= 14) {
      // Head + thick dark brown lumberjack beard
      drawCirclePixels(ctx, cx, cy, 3.2, shadeHex('#f2be96', light));
      // Beard on front (+y)
      px(ctx, 6, 10, shadeHex('#3d2314', light), 6, 3);
      if (z === 12) px(ctx, 7, 12, shadeHex('#2e190d', light), 4, 2);
      // Eyes on z=14
      if (z === 14) {
        px(ctx, 7, 11, '#1b1410', 1, 1);
        px(ctx, 10, 11, '#1b1410', 1, 1);
      }
    } else {
      // Classic red knit beanie / toque
      const r = z === 15 ? 3.6 : (z === 16 ? 3.0 : 2.0);
      drawCirclePixels(ctx, cx, cy, r, shadeHex(z === 15 ? '#9e1c1c' : '#d6332c', light));
      if (z === 17) px(ctx, 8, 8, '#f5e8d0', 2, 2); // pom-pom
    }
  });

  // --- BABE THE BLUE OX (14 slices, 22x16) ---
  Stacks.babe = buildSpriteStack(22, 16, 14, (ctx, z) => {
    const light = 0.78 + (z / 14) * 0.36;
    if (z <= 3) {
      // 4 sturdy legs & hooves
      const c = z === 0 ? '#1e2736' : shadeHex('#2e6fb8', light);
      px(ctx, 4, 4, c, 3, 3);
      px(ctx, 15, 4, c, 3, 3);
      px(ctx, 4, 9, c, 3, 3);
      px(ctx, 15, 9, c, 3, 3);
    } else if (z <= 9) {
      // Muscular blue ox body (facing +X)
      px(ctx, 3, 4, shadeHex('#2e78cc', light), 14, 8);
      px(ctx, 4, 3, shadeHex('#3b8be3', light), 12, 10);
      // Tail at back (-X)
      if (z >= 6 && z <= 8) px(ctx, 1, 7, '#1d4f8a', 2, 2);
      // Head protruding (+X)
      if (z >= 6) {
        px(ctx, 16, 5, shadeHex('#3b8be3', light), 4, 6);
        if (z === 7) px(ctx, 19, 6, '#8ac4ff', 2, 4); // snout
      }
    } else if (z <= 12) {
      // Broad back ridge + head + curved ivory horns
      if (z === 10) px(ctx, 5, 5, shadeHex('#4ea0f5', light), 10, 6);
      px(ctx, 16, 5, shadeHex('#3b8be3', light), 4, 6);
      if (z === 10) {
        px(ctx, 19, 5, '#111', 1, 1);
        px(ctx, 19, 10, '#111', 1, 1);
      }
      if (z >= 11) {
        // Iconic wide curved ivory horns
        px(ctx, 17, 2, '#f5eedc', 2, 3);
        px(ctx, 17, 11, '#f5eedc', 2, 3);
        if (z === 12) {
          px(ctx, 18, 1, '#fffaf0', 2, 2);
          px(ctx, 18, 13, '#fffaf0', 2, 2);
        }
      }
    } else {
      // Horn tips
      px(ctx, 19, 1, '#fffdf5', 1, 1);
      px(ctx, 19, 14, '#fffdf5', 1, 1);
    }
  });

  // --- DOUGLAS FIR (22 slices, 20x20) ---
  Stacks.fir = buildSpriteStack(20, 20, 22, (ctx, z) => {
    const cx = 10, cy = 10;
    const light = 0.72 + (z / 22) * 0.48;
    if (z < 6) {
      const tr = z === 0 ? 2.8 : 2.1;
      drawCirclePixels(ctx, cx, cy, tr, shadeHex('#6b4226', light));
    } else {
      // Trunk core
      drawCirclePixels(ctx, cx, cy, 1.4, '#54331d');
      // Tiered boughs
      const t = (z - 6) / 15;
      const tierWave = ((z - 6) % 4 === 0) ? 1.2 : 0;
      const radius = Math.max(1.2, (1 - t) * 7.5 + tierWave);
      const baseCol = z % 3 === 0 ? '#2b6b3e' : '#1f5430';
      drawCirclePixels(ctx, cx, cy, radius, shadeHex(baseCol, light));
      // Mossy PNW branch tips
      if (radius > 2.5) {
        const tipCol = shadeHex('#4ca358', light);
        const step = 6;
        for (let i = 0; i < step; i++) {
          const ang = (i / step) * Math.PI * 2 + z * 0.7;
          px(ctx, cx + Math.cos(ang) * (radius - 0.6), cy + Math.sin(ang) * (radius - 0.6), tipCol, 2, 2);
        }
      }
    }
  });

  // --- WESTERN RED CEDAR (26 slices, 22x22) ---
  Stacks.cedar = buildSpriteStack(22, 22, 26, (ctx, z) => {
    const cx = 11, cy = 11;
    const light = 0.70 + (z / 26) * 0.5;
    if (z < 7) {
      const tr = z <= 1 ? 3.5 : 2.6;
      drawCirclePixels(ctx, cx, cy, tr, shadeHex('#7d3e24', light));
      if (z === 0) drawCirclePixels(ctx, cx, cy, 4.1, '#4c2617');
    } else {
      drawCirclePixels(ctx, cx, cy, 1.8, '#66311b');
      const t = (z - 7) / 18;
      const tier = ((z - 7) % 5 === 0) ? 1.5 : 0;
      const radius = Math.max(1.3, (1 - t * 0.92) * 8.6 + tier);
      const col = z % 2 === 0 ? '#1b5c42' : '#267350';
      drawCirclePixels(ctx, cx, cy, radius, shadeHex(col, light));
      if (radius > 3) {
        const accent = shadeHex('#58b878', light);
        for (let i = 0; i < 7; i++) {
          const ang = (i / 7) * Math.PI * 2 + z * 0.5;
          px(ctx, cx + Math.cos(ang) * (radius - 0.8), cy + Math.sin(ang) * (radius - 0.8), accent, 2, 2);
        }
      }
    }
  });

  // --- GIANT SITKA SPRUCE (30 slices, 24x24) ---
  Stacks.spruce = buildSpriteStack(24, 24, 30, (ctx, z) => {
    const cx = 12, cy = 12;
    const light = 0.68 + (z / 30) * 0.54;
    if (z < 9) {
      const tr = z <= 1 ? 4.3 : 3.2;
      drawCirclePixels(ctx, cx, cy, tr, shadeHex('#5c3c2e', light));
      // Moss patches on lower trunk
      if (z <= 4) px(ctx, cx - 3, cy - 1, '#4f8c42', 2, 3);
    } else {
      drawCirclePixels(ctx, cx, cy, 2.0, '#4f3225');
      const t = (z - 9) / 20;
      const tier = ((z - 9) % 4 === 0) ? 1.6 : 0;
      const radius = Math.max(1.4, (1 - t * 0.92) * 9.8 + tier);
      const col = z % 3 === 0 ? '#2b6e5f' : '#1b4f45';
      drawCirclePixels(ctx, cx, cy, radius, shadeHex(col, light));
      if (radius > 3.2) {
        const silverTip = shadeHex('#6ec4a8', light);
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + z * 0.6;
          px(ctx, cx + Math.cos(ang) * (radius - 0.7), cy + Math.sin(ang) * (radius - 0.7), silverTip, 2, 2);
        }
      }
    }
  });

  // --- LEGENDARY GOLDEN SPRUCE (34 slices, 26x26) ---
  Stacks.goldenSpruce = buildSpriteStack(26, 26, 34, (ctx, z) => {
    const cx = 13, cy = 13;
    const light = 0.78 + (z / 34) * 0.45;
    if (z < 10) {
      const tr = z <= 1 ? 4.6 : 3.4;
      drawCirclePixels(ctx, cx, cy, tr, shadeHex('#8a5a2b', light));
      if (z <= 3) drawCirclePixels(ctx, cx, cy, 4.9 - z * 0.4, '#6e461f');
      if (z >= 4 && z <= 8) px(ctx, cx - 2, cy - 2, '#a8c8e6', 2, 2);
    } else {
      drawCirclePixels(ctx, cx, cy, 2.0, '#784c22');
      const t = (z - 10) / 23;
      const tier = ((z - 10) % 4 === 0) ? 1.8 : 0;
      const radius = Math.max(1.5, (1 - t * 0.92) * 10.6 + tier);
      const col = z % 3 === 0 ? '#9cc3e6' : (z % 2 === 0 ? '#6f97bd' : '#84aed3');
      drawCirclePixels(ctx, cx, cy, radius, shadeHex(col, light));
      if (radius > 3.0) {
        const gleam = shadeHex('#e8f4ff', light);
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + z * 0.65;
          px(ctx, cx + Math.cos(ang) * (radius - 0.8), cy + Math.sin(ang) * (radius - 0.8), gleam, 2, 2);
        }
      }
      if (z >= 32) {
        drawCirclePixels(ctx, cx, cy, 1.8, '#f2f8ff');
      }
    }
  });

  // --- TREE STUMP (5 slices, 14x14) ---
  Stacks.stump = buildSpriteStack(14, 14, 5, (ctx, z) => {
    const cx = 7, cy = 7;
    const r = z === 0 ? 4.2 : 3.2;
    drawCirclePixels(ctx, cx, cy, r, '#5c3820');
    if (z === 4) {
      drawCirclePixels(ctx, cx, cy, 2.4, '#e6bd7a');
      drawCirclePixels(ctx, cx, cy, 1.1, '#c49352');
    }
  });

  // --- STACKED TIMBER LOG (6 slices, 14x10) ---
  Stacks.log = buildSpriteStack(14, 10, 6, (ctx, z) => {
    const light = 0.82 + (z / 6) * 0.3;
    if (z >= 1 && z <= 4) {
      px(ctx, 2, 3, shadeHex('#784828', light), 10, 4);
      px(ctx, 2, 3, '#e8c484', 1, 4);
      px(ctx, 11, 3, '#e8c484', 1, 4);
    } else {
      px(ctx, 3, 4, shadeHex('#633a1f', light), 8, 2);
    }
  });

  // --- MOSSY BOULDER (9 slices, 16x16) ---
  Stacks.rock = buildSpriteStack(16, 16, 9, (ctx, z) => {
    const cx = 8, cy = 8;
    const r = Math.max(1.5, 5.5 - z * 0.45);
    const col = z >= 6 ? '#4e9649' : shadeHex('#6c7573', 0.78 + z * 0.04);
    drawCirclePixels(ctx, cx, cy, r, col);
  });

  // --- SWORD FERN (5 slices, 12x12) ---
  Stacks.fern = buildSpriteStack(12, 12, 5, (ctx, z) => {
    const cx = 6, cy = 6;
    const col = shadeHex('#42a852', 0.8 + z * 0.08);
    const len = 2 + z * 0.7;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + z * 0.25;
      for (let d = 1; d <= len; d++) {
        px(ctx, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, col, 1, 1);
      }
    }
  });

  // --- ZONE BOUNDARY STAKE (10 slices, 8x8) ---
  Stacks.stake = buildSpriteStack(8, 8, 10, (ctx, z) => {
    if (z < 7) {
      px(ctx, 3, 3, '#7a4b2a', 2, 2);
    } else {
      px(ctx, 3, 3, '#f5a623', 4, 2);
    }
  });

  // --- OLYMPIC BLACK BEAR (13 slices, 20x14) ---
  Stacks.bear = buildSpriteStack(20, 14, 13, (ctx, z) => {
    const light = 0.78 + (z / 13) * 0.36;
    if (z <= 3) {
      // Sturdy dark paws & legs
      const c = z === 0 ? '#121010' : shadeHex('#26201e', light);
      px(ctx, 3, 3, c, 3, 3);
      px(ctx, 13, 3, c, 3, 3);
      px(ctx, 3, 8, c, 3, 3);
      px(ctx, 13, 8, c, 3, 3);
    } else if (z <= 9) {
      // Broad hunched bear torso (facing +X)
      px(ctx, 2, 3, shadeHex('#241e1c', light), 13, 8);
      px(ctx, 3, 2, shadeHex('#2f2724', light), 11, 10);
      // Head + tan snout (+X)
      if (z >= 5) {
        px(ctx, 14, 4, shadeHex('#2a2320', light), 4, 6);
        if (z >= 6 && z <= 8) px(ctx, 17, 5, shadeHex('#9e7452', light), 2, 4);
        if (z === 7) px(ctx, 19, 6, '#141110', 1, 2); // nose
      }
    } else if (z <= 11) {
      // Shoulder hump & head top
      if (z === 10) px(ctx, 5, 4, shadeHex('#382e2b', light), 8, 6);
      px(ctx, 14, 4, shadeHex('#2f2724', light), 3, 6);
      if (z === 10) {
        px(ctx, 17, 5, '#0c0a0a', 1, 1);
        px(ctx, 17, 8, '#0c0a0a', 1, 1);
      }
      if (z === 11) {
        // Rounded bear ears
        px(ctx, 14, 3, '#1f1a18', 2, 2);
        px(ctx, 14, 9, '#1f1a18', 2, 2);
      }
    } else {
      px(ctx, 14, 3, '#332a27', 1, 1);
      px(ctx, 14, 10, '#332a27', 1, 1);
    }
  });

  // --- PACIFIC SALMON (7 slices, 14x8) ---
  Stacks.salmon = buildSpriteStack(14, 8, 7, (ctx, z) => {
    const light = 0.82 + (z / 7) * 0.35;
    if (z >= 1 && z <= 5) {
      // Crimson-silver sockeye salmon body (facing +X)
      const bodyCol = z === 3 ? '#e84c3d' : (z === 2 || z === 4 ? '#d95b4a' : '#89a8b2');
      px(ctx, 4, 2, shadeHex(bodyCol, light), 7, 4);
      px(ctx, 11, 3, shadeHex('#4f7a65', light), 2, 2); // olive-green head
      // Forked tail (-X)
      px(ctx, 1, 2, '#627d87', 3, 1);
      px(ctx, 2, 3, '#728f99', 2, 2);
      px(ctx, 1, 5, '#627d87', 3, 1);
    } else {
      px(ctx, 5, 3, '#9ec2cc', 5, 2);
    }
  });

  // --- OLYMPIC RAVEN (wing-up & wing-down, 6 slices, 14x14) ---
  Stacks.ravenUp = buildSpriteStack(14, 14, 6, (ctx, z) => {
    const light = 0.8 + (z / 6) * 0.4;
    if (z === 2 || z === 3) {
      px(ctx, 4, 6, shadeHex('#1c1e26', light), 7, 2); // body
      px(ctx, 11, 6, '#383b45', 2, 2); // beak
      px(ctx, 2, 5, '#14161c', 2, 4); // tail fan
    }
    if (z >= 3 && z <= 5) {
      // Swept wings up
      const span = z === 3 ? 3 : (z === 4 ? 5 : 6);
      px(ctx, 6, 6 - span, shadeHex('#232736', light), 3, span);
      px(ctx, 6, 8, shadeHex('#232736', light), 3, span);
    }
  });

  Stacks.ravenDown = buildSpriteStack(14, 14, 6, (ctx, z) => {
    const light = 0.8 + (z / 6) * 0.4;
    if (z === 3 || z === 4) {
      px(ctx, 4, 6, shadeHex('#1c1e26', light), 7, 2);
      px(ctx, 11, 6, '#383b45', 2, 2);
      px(ctx, 2, 5, '#14161c', 2, 4);
    }
    if (z >= 1 && z <= 3) {
      // Swept wings down
      const span = z === 3 ? 3 : (z === 2 ? 5 : 6);
      px(ctx, 6, 6 - span, shadeHex('#181a24', light), 3, span);
      px(ctx, 6, 8, shadeHex('#181a24', light), 3, span);
    }
  });

  // --- ROOSEVELT ELK (14 slices, 20x14) ---
  Stacks.elk = buildSpriteStack(20, 14, 14, (ctx, z) => {
    const light = 0.8 + (z / 14) * 0.35;
    if (z <= 4) {
      // Slender legs
      const c = z === 0 ? '#2b1e14' : shadeHex('#7a5334', light);
      px(ctx, 4, 4, c, 2, 2);
      px(ctx, 13, 4, c, 2, 2);
      px(ctx, 4, 8, c, 2, 2);
      px(ctx, 13, 8, c, 2, 2);
    } else if (z <= 8) {
      // Tan elk body & dark chestnut neck mane (+X)
      px(ctx, 3, 4, shadeHex('#b88c5a', light), 11, 6);
      px(ctx, 13, 5, shadeHex('#4f311c', light), 3, 4);
      if (z === 6) px(ctx, 2, 5, '#e8dcc5', 1, 4); // pale rump patch
    } else if (z <= 11) {
      // Neck & head
      px(ctx, 14, 5, shadeHex('#5c3921', light), 3, 4);
      if (z >= 10) px(ctx, 16, 5, shadeHex('#9c7246', light), 3, 4);
    } else {
      // Wide branching antlers
      px(ctx, 14, 2, '#e3d4b8', 2, 3);
      px(ctx, 14, 9, '#e3d4b8', 2, 3);
      if (z === 13) {
        px(ctx, 12, 1, '#f0e4cc', 3, 2);
        px(ctx, 12, 11, '#f0e4cc', 3, 2);
      }
    }
  });

  // --- MOUNT RAINIER (46 slices, 44x44 snow-capped glacier peak) ---
  Stacks.rainier = buildSpriteStack(44, 44, 46, (ctx, z) => {
    const cx = 22, cy = 22;
    const t = z / 45;
    const r = Math.max(2.2, (1 - t * 0.9) * 20.5);
    const light = 0.72 + t * 0.42;
    let col = '#4a5459';
    if (z < 8) col = '#2a4d34'; // evergreen foothills
    else if (z < 20) col = '#535e63'; // dark alpine rock
    else if (z < 28) col = '#7a878f'; // upper crags
    else col = '#eef6fa'; // permanent glacier snowcap
    drawCirclePixels(ctx, cx, cy, r, shadeHex(col, light));
    // Glacier tongues radiating down rock slopes
    if (z >= 14 && z < 32) {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const gx = cx + Math.cos(ang) * (r - 1.5);
        const gy = cy + Math.sin(ang) * (r - 1.5);
        drawCirclePixels(ctx, gx, gy, 2.2, '#dbeff7');
      }
    }
    if (z >= 43) {
      drawCirclePixels(ctx, cx, cy, 2.4, '#ffffff');
    }
  });

  // --- MOUNT ST. HELENS (38 slices, 44x44 cratered volcano) ---
  Stacks.stHelens = buildSpriteStack(44, 44, 38, (ctx, z) => {
    const cx = 22, cy = 22;
    const t = z / 37;
    const r = Math.max(5.5, (1 - t * 0.74) * 20.5);
    const light = 0.72 + t * 0.36;
    let col = z < 8 ? '#3d453b' : (z < 25 ? '#594e4a' : '#786c67');
    drawCirclePixels(ctx, cx, cy, r, shadeHex(col, light));
    // Snow-dusted flanks
    if (z >= 22 && z < 34) {
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2 + 1.1;
        px(ctx, cx + Math.cos(ang) * (r - 1.6), cy + Math.sin(ang) * (r - 1.6), '#d8e3e8', 3, 3);
      }
    }
    // Iconic horseshoe blast crater & glowing magma vent at the top
    if (z >= 28) {
      const cr = Math.max(3.2, r * 0.52);
      drawCirclePixels(ctx, cx, cy - 1, cr, z < 32 ? '#ff6a26' : '#2e2220');
      if (z === 31 || z === 32) {
        drawCirclePixels(ctx, cx, cy - 1, cr * 0.58, '#ffaa38');
      }
      // Open north breach of the horseshoe rim
      ctx.clearRect(cx - 4, cy - Math.ceil(r) - 1, 8, Math.ceil(r * 0.85));
    }
  });

  // --- OLD-GROWTH GRIZZLY MATRIARCH BOSS (17 slices, 24x18) ---
  Stacks.grizzly = buildSpriteStack(24, 18, 17, (ctx, z) => {
    const light = 0.76 + (z / 17) * 0.4;
    if (z <= 4) {
      const c = z === 0 ? '#1c120b' : shadeHex('#4f321e', light);
      px(ctx, 4, 3, c, 4, 4);
      px(ctx, 15, 3, c, 4, 4);
      px(ctx, 4, 11, c, 4, 4);
      px(ctx, 15, 11, c, 4, 4);
    } else if (z <= 12) {
      px(ctx, 2, 3, shadeHex('#5c3921', light), 16, 12);
      px(ctx, 4, 2, shadeHex('#73492b', light), 13, 14);
      if (z >= 10) px(ctx, 7, 4, shadeHex('#9e7b5c', light), 8, 10);
      if (z >= 6) {
        px(ctx, 17, 5, shadeHex('#5c3921', light), 5, 8);
        if (z >= 7 && z <= 10) px(ctx, 21, 6, shadeHex('#bd946c', light), 2, 6);
        if (z === 9) px(ctx, 23, 8, '#140e0a', 1, 2);
      }
    } else {
      if (z <= 14) px(ctx, 17, 5, shadeHex('#6e4629', light), 4, 8);
      if (z === 13) {
        px(ctx, 21, 6, '#ff4526', 1, 1);
        px(ctx, 21, 11, '#ff4526', 1, 1);
      }
      if (z >= 14) {
        px(ctx, 17, 4, '#3d2515', 2, 2);
        px(ctx, 17, 12, '#3d2515', 2, 2);
      }
    }
  });

  // --- SAWMILL & WATERWHEEL (16 slices, 24x20) ---
  Stacks.sawmill = buildSpriteStack(24, 20, 16, (ctx, z) => {
    const light = 0.8 + (z / 16) * 0.35;
    if (z < 9) {
      px(ctx, 4, 4, shadeHex('#85502c', light), 15, 12);
      px(ctx, 6, 6, '#382010', 11, 8);
      if (z >= 1 && z <= 7) {
        px(ctx, 1, 6, shadeHex('#5e371d', light), 3, 8);
        if (z % 2 === 0) px(ctx, 1, 5, '#9ce8ff', 2, 10);
      }
    } else {
      const inset = Math.floor((z - 9) * 1.1);
      const rh = Math.max(2, 14 - inset * 2);
      px(ctx, 3, 3 + inset, shadeHex('#523525', light), 17, rh);
    }
  });

  // --- FIRE LOOKOUT TOWER (28 slices, 18x18) ---
  Stacks.lookout = buildSpriteStack(18, 18, 28, (ctx, z) => {
    const light = 0.8 + (z / 28) * 0.35;
    if (z < 18) {
      const c = shadeHex('#784826', light);
      px(ctx, 3, 3, c, 2, 2);
      px(ctx, 13, 3, c, 2, 2);
      px(ctx, 3, 13, c, 2, 2);
      px(ctx, 13, 13, c, 2, 2);
      if (z % 5 === 0) {
        px(ctx, 3, 3, c, 12, 1);
        px(ctx, 3, 14, c, 12, 1);
        px(ctx, 3, 3, c, 1, 12);
        px(ctx, 14, 3, c, 1, 12);
      }
    } else if (z < 24) {
      px(ctx, 2, 2, shadeHex('#966036', light), 14, 14);
      if (z >= 20 && z <= 22) {
        px(ctx, 3, 3, '#ffe38a', 12, 12);
        px(ctx, 5, 5, '#473020', 8, 8);
      }
    } else {
      const inset = (z - 24) * 2;
      const s = Math.max(2, 16 - inset * 2);
      px(ctx, 1 + inset, 1 + inset, shadeHex('#425948', light), s, s);
    }
  });

  // --- GIANT FLAPJACK GRIDDLE (10 slices, 18x18) ---
  Stacks.griddle = buildSpriteStack(18, 18, 10, (ctx, z) => {
    const cx = 9, cy = 9;
    if (z < 4) {
      drawCirclePixels(ctx, cx, cy, 6.5, '#68706e');
      drawCirclePixels(ctx, cx, cy, 4.2, z % 2 === 0 ? '#ff6a1f' : '#ffaa2e');
    } else if (z < 7) {
      drawCirclePixels(ctx, cx, cy, 7.2, '#24272b');
    } else {
      const r = z === 9 ? 2.0 : 5.4;
      drawCirclePixels(ctx, cx, cy, r, z === 9 ? '#fff28c' : '#e6a84c');
    }
  });

  // --- LOG BRIDGE (5 slices, 28x14) ---
  Stacks.bridge = buildSpriteStack(28, 14, 5, (ctx, z) => {
    const light = 0.85 + z * 0.05;
    if (z < 3) {
      for (let x = 1; x < 27; x += 3) {
        px(ctx, x, 2, shadeHex('#8c5630', light), 2, 10);
      }
    } else {
      px(ctx, 1, 1, shadeHex('#693e20', light), 26, 2);
      px(ctx, 1, 11, shadeHex('#693e20', light), 26, 2);
    }
  });

  // --- STEAM DONKEY LOGGING CART (11 slices, 18x12) ---
  Stacks.steamDonkey = buildSpriteStack(18, 12, 11, (ctx, z) => {
    const light = 0.8 + (z / 11) * 0.35;
    if (z < 3) {
      px(ctx, 3, 2, '#2b2e33', 3, 2);
      px(ctx, 12, 2, '#2b2e33', 3, 2);
      px(ctx, 3, 8, '#2b2e33', 3, 2);
      px(ctx, 12, 8, '#2b2e33', 3, 2);
    } else if (z < 7) {
      px(ctx, 2, 2, shadeHex('#8f3926', light), 14, 8);
      px(ctx, 10, 3, '#d9a45b', 5, 6);
    } else {
      px(ctx, 4, 4, shadeHex('#363b42', light), 4, 4);
      if (z >= 9) px(ctx, 5, 5, '#1d2024', 2, 2);
    }
  });

  // --- RIVER BEAVER LOG JAM (8 slices, 22x14) ---
  Stacks.logJam = buildSpriteStack(22, 14, 8, (ctx, z) => {
    const light = 0.78 + (z / 8) * 0.35;
    px(ctx, 2, 3, shadeHex('#6e4223', light), 18, 8);
    px(ctx, 5, 1, shadeHex('#85522d', light), 12, 12);
    if (z >= 5) px(ctx, 7, 4, '#c99b5d', 8, 5);
  });

  // --- LUMBER CAMP CABIN (18 slices, 26x22) ---
  Stacks.cabin = buildSpriteStack(26, 22, 18, (ctx, z) => {
    const light = 0.8 + (z / 18) * 0.3;
    if (z < 10) {
      // Log walls
      px(ctx, 3, 4, shadeHex('#7d4927', light), 20, 14);
      px(ctx, 5, 6, '#3b2110', 16, 10);
      // Warm glowing cabin windows & door
      if (z >= 3 && z <= 7) {
        px(ctx, 11, 17, '#ffcf5c', 4, 1); // front window/door glow
        px(ctx, 3, 9, '#ffcf5c', 1, 4);   // side window
      }
      // Stone chimney
      px(ctx, 19, 2, shadeHex('#7d8582', light), 4, 4);
    } else {
      // Pitched cedar-shake roof
      const inset = Math.floor((z - 10) * 1.1);
      const roofH = Math.max(2, 16 - inset * 2);
      if (roofH > 0) {
        px(ctx, 2, 3 + inset, shadeHex('#4c3022', light), 22, roofH);
      }
      if (z < 16) {
        px(ctx, 19, 2, shadeHex('#8f9996', light), 4, 4);
      }
    }
  });
}

function worldToScreen(wx, wy, cx, cy, cosA, sinA, zoom) {
  const dx = wx - state.camX;
  const dy = wy - state.camY;
  const rx = dx * cosA - dy * sinA;
  const ry = dx * sinA + dy * cosA;
  // Squash Y slightly (0.76) for crisp isometric/2.5D top-down depth
  return {
    sx: cx + rx * zoom,
    sy: cy + ry * 0.76 * zoom,
    depth: ry
  };
}

function drawStackObject(stack, sx, sy, rotAngle, scale, sliceGap, zoom, opts = {}) {
  const drawW = stack.w * scale * zoom;
  const drawH = stack.h * scale * zoom;
  const halfW = drawW / 2;
  const halfH = drawH / 2;
  const gap = sliceGap * zoom;

  // Ground shadow
  if (!opts.noShadow) {
    ctx.save();
    ctx.fillStyle = 'rgba(6, 14, 10, 0.32)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2 * zoom, halfW * 0.78, halfH * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const wobble = opts.wobble || 0;
  const wobbleX = opts.wobbleX || 0;
  const wobbleY = opts.wobbleY || 0;
  const zOffset = (opts.zOffset || 0) * zoom;

  ctx.imageSmoothingEnabled = false;
  for (let z = 0; z < stack.layers; z++) {
    const layerFrac = z / stack.layers;
    const ox = sx + wobbleX * wobble * layerFrac * 18 * zoom;
    const oy = sy - zOffset - z * gap + wobbleY * wobble * layerFrac * 8 * zoom;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(rotAngle);
    ctx.drawImage(stack.slices[z], -halfW, -halfH, drawW, drawH);
    ctx.restore();
  }

  // Hit flash overlay
  if (opts.hitFlash && opts.hitFlash > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 245, 210, ${Math.min(0.65, opts.hitFlash * 4)})`;
    ctx.beginPath();
    ctx.arc(sx, sy - stack.layers * gap * 0.5, halfW * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFallingTree(ft, sx, sy, cosA, sinA, zoom) {
  const spec = TREE_SPECS[ft.type];
  const stack = Stacks[spec.stack];
  const drawW = stack.w * spec.scale * zoom;
  const drawH = stack.h * spec.scale * zoom;
  const halfW = drawW / 2;
  const halfH = drawH / 2;
  const gap = spec.sliceGap * zoom;

  // Ease-in gravity fall
  const tilt = Math.min(1, ft.progress * ft.progress) * (Math.PI / 2);
  const dirScreenX = Math.cos(ft.fallDir) * cosA - Math.sin(ft.fallDir) * sinA;
  const dirScreenY = (Math.cos(ft.fallDir) * sinA + Math.sin(ft.fallDir) * cosA) * 0.76;

  const rotAngle = ft.angle + state.cameraAngle;
  ctx.imageSmoothingEnabled = false;

  for (let z = 0; z < stack.layers; z++) {
    const distAlong = z * gap;
    const horiz = Math.sin(tilt) * distAlong * 1.45;
    const vert = Math.cos(tilt) * distAlong;
    const ox = sx + dirScreenX * horiz;
    const oy = sy + dirScreenY * horiz - vert;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(rotAngle);
    ctx.drawImage(stack.slices[z], -halfW, -halfH, drawW, drawH);
    ctx.restore();
  }
}
