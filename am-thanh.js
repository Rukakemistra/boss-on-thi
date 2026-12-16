/* am-thanh.js · Nhạc nền giao hưởng MP3 thật + 51 âm thanh chiến đấu & nguyên tố nghiêm túc chuẩn RPG/Fantasy */
(function () {
'use strict';

let ctx = null;
let master = null;
let limiter = null;
let bgmGain = null;
let sfxGain = null;
let muted = false;
let unlocked = false;
let bossPhase = 0;

let bgmBuffer = null;
let bgmSource = null;
let bgmDecoding = false;
let bgmWantPlay = false;

const sfxCache = Object.create(null);
const sfxPending = Object.create(null);
let preloadStarted = false;

try { muted = localStorage.getItem('bosshoa-mute') === '1'; } catch (e) {}

function dataUrlToArrayBuffer(dataUrl) {
  const b64 = dataUrl.split(',')[1];
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -11;
    limiter.knee.value = 18;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.15;

    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.88;
    limiter.connect(master);
    master.connect(ctx.destination);

    bgmGain = ctx.createGain();
    bgmGain.gain.value = 0.34;
    bgmGain.connect(limiter);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.90;
    sfxGain.connect(limiter);
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  unlocked = true;
  if (!preloadStarted) preloadAllSfx();
  return ctx;
}

function decodeSfxKey(key) {
  if (!ctx) return null;
  if (sfxCache[key]) return Promise.resolve(sfxCache[key]);
  if (sfxPending[key]) return sfxPending[key];
  const bank = window.TAI_NGUYEN_AM_THANH;
  if (!bank || !bank[key]) return null;
  const p = ctx.decodeAudioData(dataUrlToArrayBuffer(bank[key]))
    .then(buf => { sfxCache[key] = buf; delete sfxPending[key]; return buf; })
    .catch(() => { delete sfxPending[key]; return null; });
  sfxPending[key] = p;
  return p;
}

function preloadAllSfx() {
  preloadStarted = true;
  const bank = window.TAI_NGUYEN_AM_THANH;
  if (!bank || !ctx) return;
  Object.keys(bank).forEach((k, idx) => {
    if (idx < 12) decodeSfxKey(k);
    else setTimeout(() => decodeSfxKey(k), 35 + (idx - 12) * 16);
  });
}

function playSfx(key, opts) {
  if (muted) return;
  const c = ensureCtx();
  if (!c) return;
  const o = opts || {};
  const vol = o.vol == null ? 0.72 : o.vol;
  const jitter = o.jitter == null ? 0.06 : o.jitter;
  const rate = (o.rate || 1.0) * (jitter > 0 ? (1 - jitter * 0.5 + Math.random() * jitter) : 1);
  const delay = o.delay || 0;

  const fire = buf => {
    if (!buf || muted || !ctx) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = Math.max(0.5, Math.min(2.0, rate));
      let node = src;
      if (o.lp) {
        const flt = ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = o.lp;
        src.connect(flt);
        node = flt;
      }
      const g = ctx.createGain();
      g.gain.value = vol;
      node.connect(g);
      g.connect(sfxGain);
      src.start(ctx.currentTime + delay, o.offset || 0, o.dur || undefined);
    } catch (e) {}
  };

  if (sfxCache[key]) fire(sfxCache[key]);
  else { const p = decodeSfxKey(key); if (p) p.then(buf => { if (buf) fire(buf); }); }
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function unlockOnGesture() {
  ensureCtx();
  if (bgmWantPlay && !bgmSource && !bgmDecoding) startRealBgm();
  if (bgmWantPlay && bossPhase === 2 && !hacSrc) datNhacHacLong(true);
}

let mainGain = null, hacGain = null, hacBuf = null, hacSrc = null, hacDangGiai = false;
function nhanhChinh() {
  if (!mainGain) { mainGain = ctx.createGain(); mainGain.gain.value = 1; mainGain.connect(bgmGain); }
  return mainGain;
}
function datNhacHacLong(on) {
  const c = ensureCtx();
  const url = window.TAI_NGUYEN_NHAC && window.TAI_NGUYEN_NHAC.hacLong;
  if (!c || !url) return;
  if (!hacGain) { hacGain = c.createGain(); hacGain.gain.value = 0; hacGain.connect(bgmGain); }
  const t = c.currentTime;
  if (on) {
    if (!hacBuf) {
      if (hacDangGiai) return;
      hacDangGiai = true;
      try {
        c.decodeAudioData(dataUrlToArrayBuffer(url)).then(b => { hacBuf = b; hacDangGiai = false; if (bossPhase === 2 && bgmWantPlay) datNhacHacLong(true); }).catch(() => { hacDangGiai = false; });
      } catch (e) { hacDangGiai = false; }
      return;
    }
    if (!hacSrc) { const s = c.createBufferSource(); s.buffer = hacBuf; s.loop = true; s.connect(hacGain); s.start(0); hacSrc = s; }
    hacGain.gain.cancelScheduledValues(t); hacGain.gain.setTargetAtTime(1, t, 0.7);
    nhanhChinh().gain.cancelScheduledValues(t); nhanhChinh().gain.setTargetAtTime(0, t, 0.5);
  } else {
    hacGain.gain.cancelScheduledValues(t); hacGain.gain.setTargetAtTime(0, t, 0.4);
    if (mainGain) { mainGain.gain.cancelScheduledValues(t); mainGain.gain.setTargetAtTime(1, t, 0.4); }
    if (hacSrc) { const s = hacSrc; hacSrc = null; setTimeout(() => { try { s.stop(); } catch (e) {} }, 2500); }
  }
}
window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
window.addEventListener('keydown', unlockOnGesture, { passive: true });

function startRealBgm() {
  const c = ensureCtx();
  if (!c || bgmSource) return;

  if (bgmBuffer) {
    const src = c.createBufferSource();
    src.buffer = bgmBuffer;
    src.loop = true;
    src.playbackRate.value = bossPhase === 2 ? 1.06 : bossPhase === 1 ? 1.03 : 1.0;
    src.connect(nhanhChinh());
    src.start(0);
    bgmSource = src;
    return;
  }

  const mp3Url = (window.TAI_NGUYEN_PHU && window.TAI_NGUYEN_PHU.bgm) || (window.TAI_NGUYEN && window.TAI_NGUYEN.bgmMp3);
  if (mp3Url && !bgmDecoding) {
    bgmDecoding = true;
    try {
      const ab = dataUrlToArrayBuffer(mp3Url);
      c.decodeAudioData(ab).then(buf => {
        bgmBuffer = buf;
        bgmDecoding = false;
        if (bgmWantPlay && !bgmSource) startRealBgm();
      }).catch(() => { bgmDecoding = false; });
    } catch (e) { bgmDecoding = false; }
  }
}

const AmThanh = {
  moKhoa: ensureCtx,
  dangTat() { return muted; },
  batTat() {
    muted = !muted;
    try { localStorage.setItem('bosshoa-mute', muted ? '1' : '0'); } catch (e) {}
    if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.88, ctx.currentTime, 0.03);
    return muted;
  },
  batNhacNen(phase) {
    if (typeof phase === 'number') bossPhase = Math.max(0, Math.min(2, phase));
    bgmWantPlay = true;
    if (unlocked) { startRealBgm(); datNhacHacLong(bossPhase === 2); }
  },
  doiGiaiDoanNhac(phase) {
    const p = Math.max(0, Math.min(2, phase || 0));
    if (p !== bossPhase) {
      bossPhase = p;
      if (bgmSource && ctx) {
        bgmSource.playbackRate.setTargetAtTime(p === 2 ? 1.06 : p === 1 ? 1.03 : 1.0, ctx.currentTime, 0.4);
      }
      if (unlocked) datNhacHacLong(p === 2);
    }
  },
  tamDungNhac(paused) {
    if (!bgmGain || !ctx) return;
    bgmGain.gain.setTargetAtTime(paused ? 0.0 : 0.34, ctx.currentTime, 0.08);
  },
  giamNhacTam(giay) {
    if (!bgmGain || !ctx) return;
    const t = ctx.currentTime;
    bgmGain.gain.setTargetAtTime(0.11, t, 0.08);
    bgmGain.gain.setTargetAtTime(0.34, t + (giay || 3), 0.35);
  },

  /* ==================== GIAO DIỆN & CÂU HỎI (TRANG TRỌNG, GỌN, KHÔNG CHÓI) ==================== */
  click() {
    playSfx('uiTap', { vol: 0.24, rate: 1.15, lp: 4200, jitter: 0.04 });
  },
  chonDapAn() {
    playSfx('uiConfirm', { vol: 0.34, rate: 1.02, lp: 5200, jitter: 0.03 });
  },
  dung() {
    playSfx('correctChime', { vol: 0.54, rate: 1.02, jitter: 0 });
  },
  sai() {
    playSfx('wrongThud', { vol: 0.52, rate: 0.88, lp: 900, jitter: 0 });
  },
  lenCap() {
    playSfx('levelUp', { vol: 0.72, rate: 1.0, jitter: 0 });
  },
  xucXacTick(i) {
    const stepRate = 0.96 + ((i || 0) % 4) * 0.06;
    playSfx((i || 0) % 2 === 0 ? 'diceClack1' : 'diceClack2', { vol: 0.46, rate: stepRate, lp: 3200, jitter: 0.05 });
  },
  xucXacChot() {
    playSfx('diceLock', { vol: 0.56, rate: 1.04, jitter: 0 });
  },

  /* ==================== VŨ KHÍ & NGUYÊN TỐ NGHIÊM TÚC CHUẨN FANTASY ==================== */
  vungKiem(kieu) {
    if (kieu === 'axe') playSfx(pick(['axeSwing1', 'axeSwing2']), { vol: 0.72, rate: 0.94 });
    else if (kieu === 'dagger') playSfx('swordWhoosh1', { vol: 0.58, rate: 1.18 });
    else playSfx(pick(['swordWhoosh1', 'swordWhoosh2', 'swordWhoosh3']), { vol: 0.64 });
  },
  banTen() {
    playSfx(pick(['bowLoose1', 'bowLoose2', 'bowLoose3']), { vol: 0.64 });
  },
  tenTrung() {
    playSfx(pick(['energyHit2', 'metalSpark']), { vol: 0.56, rate: 1.24, jitter: 0.1 });
  },
  danhThuong(loai) {
    if (loai === 'magic') {
      playSfx(pick(['energyHit1', 'energyHit2']), { vol: 0.66, jitter: 0.08 });
      playSfx('iceImpact', { vol: 0.44, delay: 0.02, rate: 1.15, jitter: 0.08 });
    } else if (loai === 'ranged') {
      playSfx('energyHit2', { vol: 0.58, rate: 1.22, jitter: 0.1 });
      playSfx('metalSpark', { vol: 0.46, delay: 0.01, rate: 1.18, jitter: 0.1 });
    } else if (loai === 'axe') {
      playSfx('groundSlam', { vol: 0.74, rate: 1.06 });
      playSfx('steelHit1', { vol: 0.52, delay: 0.02, rate: 0.9 });
    } else if (loai === 'dagger') {
      playSfx(pick(['clawSwipe1', 'clawSwipe2']), { vol: 0.64, rate: 1.16, jitter: 0.08 });
      playSfx('metalSpark', { vol: 0.48, delay: 0.02, rate: 1.12 });
    } else if (loai === 'spear') {
      playSfx('waterImpact', { vol: 0.64, rate: 1.08 });
      playSfx('steelHit2', { vol: 0.52, delay: 0.02 });
    } else {
      playSfx(pick(['steelHit1', 'steelHit2']), { vol: 0.72, jitter: 0.08 });
      playSfx('metalSpark', { vol: 0.44, delay: 0.015, jitter: 0.08 });
    }
  },
  danhHut() {
    playSfx('swordWhoosh2', { vol: 0.48, rate: 0.82, lp: 2200 });
  },
  chiMang() {
    playSfx(pick(['critStrike1', 'critStrike2']), { vol: 0.78, jitter: 0.05 });
  },
  voGiap() {
    playSfx('armorBreak', { vol: 0.86, rate: 0.96, jitter: 0 });
    playSfx('critStrike1', { vol: 0.72, delay: 0.05, rate: 0.92 });
  },
  khien() {
    playSfx(pick(['shieldClang1', 'shieldClang2']), { vol: 0.74 });
  },
  hoiMau() {
    playSfx('holyChime', { vol: 0.66, jitter: 0.03 });
  },
  setDanh() {
    playSfx(pick(['lightningHit1', 'lightningHit2']), { vol: 0.76, jitter: 0.07 });
  },
  datNo() {
    playSfx('stoneSpikes', { vol: 0.76, rate: 0.96 });
    playSfx('groundSlam', { vol: 0.68, delay: 0.03, rate: 0.92 });
  },
  luaNo() {
    playSfx('fireCast1', { vol: 0.72, jitter: 0.06 });
    playSfx('fireBurst', { vol: 0.54, delay: 0.04, jitter: 0.06 });
  },
  bangNo() {
    playSfx('iceSpikes', { vol: 0.74, jitter: 0.06 });
    playSfx('iceImpact', { vol: 0.62, delay: 0.04, jitter: 0.06 });
  },
  thuyNo() {
    playSfx('tidalNova', { vol: 0.76, jitter: 0.05 });
    playSfx('waterImpact', { vol: 0.58, delay: 0.05 });
  },
  locXoay() {
    playSfx('tornado1', { vol: 0.72, jitter: 0.05 });
    playSfx('windBurst', { vol: 0.45, delay: 0.06 });
  },
  tocBien() {
    playSfx('voidWarp', { vol: 0.56, rate: 1.08, jitter: 0.06 });
  },

  /* ==================== TUYỆT KỸ & HỢP KÍCH ==================== */
  chieuCuoiMoDau() {
    this.giamNhacTam(5.0);
    playSfx('voidPortal', { vol: 0.74, rate: 0.96, jitter: 0 });
    playSfx('lightningCast', { vol: 0.52, delay: 0.12, rate: 0.92, jitter: 0 });
  },
  chieuCuoiNo() {
    playSfx('ultExplosion', { vol: 0.88, rate: 0.96, jitter: 0.03 });
    playSfx('thunderBoom', { vol: 0.72, delay: 0.05, jitter: 0.04 });
  },

  /* ==================== BOSS & QUÁI NHỎ ==================== */
  bossGam(phase) {
    const p = phase != null ? phase : bossPhase;
    playSfx(p >= 2 ? 'dragonRoar2' : 'dragonRoar1', { vol: 0.86, rate: p >= 2 ? 0.88 : p === 1 ? 0.95 : 1.0, jitter: 0.03 });
  },
  bossCanhBao() {
    playSfx('monsterGrowl', { vol: 0.66, rate: bossPhase >= 2 ? 0.85 : 0.96, jitter: 0.04 });
  },
  bossDanh(kieu, phase) {
    const heavy = kieu === 'ca';
    const p = phase != null ? phase : bossPhase;
    if (heavy) {
      playSfx('groundSlam', { vol: 0.84, rate: 0.92 });
      if (p === 0) playSfx('iceBlast', { vol: 0.76, delay: 0.04 });
      else if (p === 1) playSfx('fireCast1', { vol: 0.8, delay: 0.04 });
      else playSfx('thunderBoom', { vol: 0.82, delay: 0.04 });
    } else {
      playSfx(pick(['clawSwipe1', 'clawSwipe2']), { vol: 0.78 });
      playSfx(p === 0 ? 'iceImpact' : p === 1 ? 'fireBurst' : 'groundSlam', { vol: 0.64, delay: 0.04 });
    }
  },
  trungDon() {
    playSfx('shieldClang2', { vol: 0.42, rate: 0.82, lp: 1800, jitter: 0.08 });
  },
  quaGiaiDoan() {
    this.giamNhacTam(4.5);
    playSfx('dragonRoar2', { vol: 0.88, rate: 0.9, jitter: 0 });
    playSfx('thunderBoom', { vol: 0.74, delay: 0.16, jitter: 0 });
  },
  thang() {
    this.giamNhacTam(5.5);
    playSfx('victoryFanf', { vol: 0.78, rate: 1.0, jitter: 0 });
    playSfx('holyChime', { vol: 0.64, delay: 0.2, rate: 1.04, jitter: 0 });
  },
  thua() {
    this.giamNhacTam(4.8);
    playSfx('monsterGrowl', { vol: 0.76, rate: 0.8, jitter: 0 });
    playSfx('wrongThud', { vol: 0.62, delay: 0.22, rate: 0.82, lp: 750, jitter: 0 });
  }
};

window.AmThanh = AmThanh;
})();
