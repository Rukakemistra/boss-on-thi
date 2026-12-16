/* san-khau.js · Đấu trường Thánh Địa Bầu Trời rộng 28m mượt 60 FPS · Boss Băng Long Cassandra · Vòng ngắm chọn mục tiêu 3D · Dây khiên Creep · Máy quay cắt góc HSR, Dutch Roll, Slow-Mo, Hitstop & Boss Knockback */
(function () {
'use strict';

const T = window.THREE;
const GLTF = window.GLTFLoader;
const SKEL = window.SkeletonUtils;

const laDiDong = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.innerWidth < 820;

function b64ToBuf(b64) {
  const bin = atob(b64);
  const len = bin.length;
  const arr = new Uint8Array(len);
  for (let i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
  return arr.buffer;
}

function findBone(root, targetName) {
  const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const want = norm(targetName);
  let found = null;
  root.traverse(o => { if (!found && o.name && norm(o.name) === want) found = o; });
  return found;
}

function makeRadialTex(c0, c1, c2) {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, c0);
  g.addColorStop(0.42, c1);
  g.addColorStop(1, c2 || 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeStarburstTex() {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.translate(128, 128);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 118);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.24, 'rgba(255,244,195,0.9)');
  g.addColorStop(0.6, 'rgba(255,180,75,0.22)');
  g.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-128, -128, 256, 256);

  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -126);
    ctx.quadraticCurveTo(9, -12, 16, 0);
    ctx.quadraticCurveTo(9, 12, 0, 126);
    ctx.quadraticCurveTo(-9, 12, -16, 0);
    ctx.quadraticCurveTo(-9, -12, 0, -126);
    ctx.fill();
    ctx.restore();
  }
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeReticleTex(outerHex, innerHex) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.translate(128, 128);
  ctx.strokeStyle = outerHex || '#ff4458';
  ctx.lineWidth = 9;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
    ctx.beginPath();
    ctx.arc(0, 0, 96, -0.35, 0.35);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(72, 0);
    ctx.lineTo(118, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = innerHex || '#ffe38a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 60, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeSlashArcTex(innerHex, outerHex) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.translate(128, 128);
  [
    { w: 46, a: 0.42, col: outerHex || '#ff8833' },
    { w: 22, a: 0.85, col: innerHex || '#ffe688' },
    { w: 9, a: 1.0, col: '#ffffff' }
  ].forEach(l => {
    ctx.save();
    ctx.globalAlpha = l.a;
    ctx.strokeStyle = l.col;
    ctx.lineWidth = l.w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 92, -Math.PI * 0.8, Math.PI * 0.42);
    ctx.stroke();
    ctx.restore();
  });
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeCelestialFloorTex() {
  const cv = document.createElement('canvas');
  cv.width = 1024; cv.height = 1024;
  const ctx = cv.getContext('2d');
  const cx = 512, cy = 512;
  const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
  g.addColorStop(0, '#46415c');
  g.addColorStop(0.45, '#353149');
  g.addColorStop(0.82, '#27233a');
  g.addColorStop(1, '#1a1628');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = 'rgba(255, 224, 150, 0.14)';
  ctx.lineWidth = 2;
  for (let r = 90; r <= 480; r += 65) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); ctx.lineTo(cx + Math.cos(a) * 495, cy + Math.sin(a) * 495); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(248, 210, 118, 0.52)';
  ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 488, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, 320, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 155, 0, Math.PI * 2); ctx.stroke();

  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeSkyDomeTex() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 512;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, '#0a0f26');
  g.addColorStop(0.32, '#1c2852');
  g.addColorStop(0.50, '#4d4a7a');
  g.addColorStop(0.60, '#d89b6a');
  g.addColorStop(0.67, '#ffe0a3');
  g.addColorStop(0.75, '#463259');
  g.addColorStop(1.0, '#120d1f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * 512, y = 260 + Math.random() * 95, rx = 45 + Math.random() * 95, ry = 10 + Math.random() * 22;
    const cg = ctx.createRadialGradient(x, y, 2, x, y, rx);
    cg.addColorStop(0, 'rgba(255,236,194,0.28)'); cg.addColorStop(1, 'rgba(255,200,140,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 200; i++) {
    ctx.fillStyle = `rgba(255,248,224,${0.35 + Math.random() * 0.65})`;
    ctx.beginPath(); ctx.arc(Math.random() * 512, Math.random() * 245, 0.6 + Math.random() * 1.4, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeRuneCircleTex(hexColor) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.strokeStyle = hexColor || '#ffd978';
  ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(128, 128, 92, 0, Math.PI * 2); ctx.stroke();
  for (let off = 0; off < 2; off++) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + off * (Math.PI / 6);
      const r = off === 0 ? 112 : 92;
      if (i === 0) ctx.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
      else ctx.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.stroke();
  }
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeAuraStreakTex() {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext('2d');
  // 18 vertical blazing anime aura flames / ki wisps
  for (let i = 0; i < 20; i++) {
    const x = (i / 20) * 256 + ((i % 3) - 1) * 5;
    const w = 10 + (i % 4) * 5;
    const g = ctx.createLinearGradient(x, 256, x, 0);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.85)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.52)');
    g.addColorStop(0.88, 'rgba(255,255,255,0.14)');
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.5, 256);
    ctx.quadraticCurveTo(x + (i % 2 ? 7 : -7), 130, x, 8 + (i % 5) * 14);
    ctx.quadraticCurveTo(x + (i % 2 ? -4 : 4), 130, x + w * 0.5, 256);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new T.CanvasTexture(cv);
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.ClampToEdgeWrapping;
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function idleClipFor(nvId) {
  if (nvId === 'rogue-hooded') return 'Melee_2H_Idle';
  if (nvId === 'ranger') return 'Ranged_Bow_Idle';
  if (nvId === 'mage') return 'Idle_B';
  return 'Idle_A';
}

// Thời điểm vũ khí chạm trong từng clip (giây của clip), dùng cho boss-chieu.js (rồng, quái nhỏ).
// Đo trên bộ xương: lấy khung tay cầm vũ khí, miệng hay đuôi rồng quét mạnh nhất rồi chạm.
const KHOP_CHAM = {
  Melee_1H_Attack_Slice_Diagonal: 0.44, Melee_1H_Attack_Jump_Chop: 0.74, Melee_2H_Attack_Chop: 0.78,
  Melee_2H_Attack_Stab: 0.52, Melee_2H_Attack_Spin: 0.68, Melee_Dualwield_Attack_Slice: 0.56,
  Melee_Dualwield_Attack_Chop: 0.54, Melee_Dualwield_Attack_Stab: 0.4,
  Ranged_Bow_Draw: 0.64, Ranged_Bow_Release: 0.2, Ranged_Magic_Shoot: 0.27, Ranged_Magic_Raise: 0.3,
  Bite: 0.53, TailSwipe: 0.72, HoverBreath: 0.55, Breath: 0.5, Roar: 0.74, TakeOff: 0.58, Land: 1.13
};
window.KHOP_CHAM = KHOP_CHAM;

function previewFlourishFor(nvId) {
  if (nvId === 'knight') return 'Melee_1H_Attack_Slice_Diagonal';
  if (nvId === 'barbarian') return 'Melee_2H_Attack_Chop';
  if (nvId === 'mage') return 'Ranged_Magic_Raise';
  if (nvId === 'ranger') return 'Ranged_Bow_Draw';
  if (nvId === 'rogue') return 'Melee_Dualwield_Attack_Slice';
  return 'Melee_2H_Attack_Spin';
}

class SanKhau3D {
  constructor() {
    this.ready = false;
    this.mode = 'none';
    this.paused = false;
    this.lowQuality = laDiDong;

    this.chars = {};
    this.skeletonModels = {};
    this.weapons = {};
    this.dungeon = {};
    this.props = {};
    this.bonusItems = {};
    this.tex = {};
    this.dragonTex = {};
    this.pvfx = {};
    this.heroClips = {};
    this.dragonModel = null;
    this.dragonClips = {};

    this.heroes = [];
    this.boss = null;
    this.minions = [];
    this.tethers = [];
    this.reticles = []; // Pool of 5 3D HSR Lock-On Reticles (1 primary + 4 splash/AoE)!
    this.reticle = null;
    this.reticleTarget = null;
    this.reticleTargets = [];
    this.previewGroup = null;
    this.previewChar = null;

    // Cinematic HSR Camera
    this.camPos = new T.Vector3(0, 5.8, 18.2);
    this.camTargetPos = new T.Vector3(0, 5.8, 18.2);
    this.camLook = new T.Vector3(0, 3.4, -4.8);
    this.camTargetLook = new T.Vector3(0, 3.4, -4.8);
    this.camFov = 48;
    this.camTargetFov = 48;
    this.camRoll = 0;
    this.camTargetRoll = 0;
    this.camLerp = 4.6;
    this.shakeAmt = 0;
    this.hitstopTimer = 0;
    this.slowMoTimer = 0;
    this.slowMoScale = 1.0;
    this.camTime = 0;
    this.cinemaMood = false;

    // Boss physical knockback spring!
    this.bossRecoilZ = 0;
    this.bossRecoilPitch = 0;
    this.bossFlashTimer = 0;

    this.activeSprites = [];
    this.activeParticles = [];
    this.activeMeshes = [];
    this.tweens = [];
    this._fxTimers = [];
    this._clipCues = [];
    this.flames = [];
    this.skyRings = [];
    this.motes = null;
    this.motesBase = [];

    this.onDamagePop = null;
    this.onCinemaBars = null;
    this.onImpactFlash = null;
    this.onHitProgress = null;
    this.onCreepChainHit = null;
    this.onBossHeal = null;

    this.fpsFrames = 0;
    this.fpsLast = performance.now();
    this.fpsLowStreak = 0;
    this.currentFps = 60;
  }

  async khoiTao(canvas, onProgress) {
    this.canvas = canvas;
    this.renderer = new T.WebGLRenderer({ canvas, antialias: !laDiDong, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, laDiDong ? 1.0 : 1.35));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = false;

    this.scene = new T.Scene();
    this.scene.background = new T.Color(0x161b33);
    this.scene.fog = new T.FogExp2(0x22203b, 0.011);

    this.camera = new T.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.2, 160);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.warmGlowTex = makeRadialTex('rgba(255,248,210,0.98)', 'rgba(255,168,58,0.48)', 'rgba(255,100,20,0)');
    this.blueGlowTex = makeRadialTex('rgba(225,250,255,0.98)', 'rgba(72,195,255,0.52)', 'rgba(25,85,255,0)');
    this.purpleGlowTex = makeRadialTex('rgba(250,220,255,0.98)', 'rgba(186,78,255,0.52)', 'rgba(90,20,180,0)');
    this.greenGlowTex = makeRadialTex('rgba(224,255,238,0.98)', 'rgba(82,238,154,0.52)', 'rgba(20,140,80,0)');
    this.shadowBlobTex = makeRadialTex('rgba(8,6,14,0.68)', 'rgba(8,6,14,0.28)', 'rgba(8,6,14,0)');
    this.starTex = makeStarburstTex();
    this.reticleTex = makeReticleTex('#ff4458', '#ffe38a');
    this.reticleSubTex = makeReticleTex('#ffaa38', '#fff0b2');
    this.runeTex = makeRuneCircleTex('#ffe082');
    this.auraTex = makeAuraStreakTex();
    this.slashGoldTex = makeSlashArcTex('#ffe484', '#ff8c28');
    this.slashBlueTex = makeSlashArcTex('#9be8ff', '#2e8eff');
    this.slashGreenTex = makeSlashArcTex('#8dffbe', '#22cc77');
    this.slashPinkTex = makeSlashArcTex('#ff8eb8', '#ff2e6d');
    this.slashPurpleTex = makeSlashArcTex('#dca6ff', '#7c2ae8');

    this.arenaRoot = new T.Group();
    this.scene.add(this.arenaRoot);
    this.battleCastRoot = new T.Group();
    this.scene.add(this.battleCastRoot);
    this.previewRoot = new T.Group();
    this.previewRoot.visible = false;
    this.scene.add(this.previewRoot);
    this.vfxRoot = new T.Group();
    this.scene.add(this.vfxRoot);

    this._setupLights();
    await this._loadAllAssets(onProgress);
    this._buildCelestialSkyArena();
    this._buildPreviewPedestal();
    this._buildTargetReticle();

    window.addEventListener('resize', () => this._onResize());
    this.ready = true;
    this.lastFrame = performance.now();
    this._loop();
  }

  _onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    if (this.mode === 'preview') this._framePreviewCam();
    else if (this.mode === 'battle' && !this.cinemaMood) this.datMayQuayMacDinh();
  }

  _setupLights() {
    this.hemi = new T.HemisphereLight(0xffe9c8, 0x3b335c, 1.25);
    this.scene.add(this.hemi);
    this.sunLight = new T.DirectionalLight(0xffdfa6, 2.35);
    this.sunLight.position.set(12, 22, 16);
    this.scene.add(this.sunLight);
    this.rimLight = new T.DirectionalLight(0x88b8ff, 1.05);
    this.rimLight.position.set(-14, 12, -16);
    this.scene.add(this.rimLight);
    // Đèn chiếu cận mặt nhân vật khi quay close-up Tuyệt kỹ / Chiến kỹ!
    this.faceKeyLight = new T.PointLight(0xfff4de, 0, 14);
    this.scene.add(this.faceKeyLight);
  }

  _setCinemaMood(active, hexColor) {
    this.cinemaMood = !!active;
    if (this.onCinemaBars) this.onCinemaBars(!!active, hexColor);
    if (active) {
      this.hemi.intensity = 0.55;
      this.sunLight.intensity = 1.45;
      this.rimLight.color.setHex(hexColor || 0xffd978);
      this.rimLight.intensity = 2.8;
      if (this.skyDomeMat) {
        const dom = new T.Color(0x130e24).lerp(new T.Color(hexColor || 0xffd978), 0.34);
        this.skyDomeMat.color.copy(dom);
      }
    } else {
      this.hemi.intensity = 1.25;
      this.sunLight.intensity = 2.35;
      this.rimLight.color.setHex(0x88b8ff);
      this.rimLight.intensity = 1.05;
      if (this.faceKeyLight) this.faceKeyLight.intensity = 0;
      if (this.skyDomeMat) this.skyDomeMat.color.setHex(0xffffff);
      this.camTargetRoll = 0;
      this.camTargetFov = window.innerWidth < window.innerHeight ? 58 : 48;
    }
  }

  _at(ms, fn) {
    const id = setTimeout(() => {
      const i = this._fxTimers.indexOf(id);
      if (i >= 0) this._fxTimers.splice(i, 1);
      fn();
    }, Math.max(0, ms));
    this._fxTimers.push(id);
    return id;
  }

  _clearFxTimers() {
    while (this._fxTimers.length) clearTimeout(this._fxTimers.pop());
    this._clipCues = [];
  }

  // Gắn sự kiện ĐÚNG KHUNG HÌNH (theo action.time thật của bộ xương — KHÔNG bao giờ lệch do slow-mo hay lag FPS!)
  _onClipTime(entity, clipName, targetClipSec, fn) {
    if (!entity || !entity.actions || !entity.actions[clipName]) {
      fn();
      return;
    }
    this._clipCues.push({
      entity,
      action: entity.actions[clipName],
      target: Math.max(0, targetClipSec),
      fn,
      fired: false,
      cho: 0          // thời gian (giây thật) clip bị thay ngang hoặc dừng trước khi tới khung chạm
    });
  }

  // Như _onClipTime nhưng tự lấy khung chạm trong bảng KHOP_CHAM
  _khiCham(entity, clipName, fn, tClip) {
    this._onClipTime(entity, clipName, tClip != null ? tClip : (KHOP_CHAM[clipName] != null ? KHOP_CHAM[clipName] : 0.4), fn);
  }

  _spawnBonusCrest(itemKey, pos, colorHex, scale = 1.0, lifeSec = 1.4, spinSpeed = 0.08) {
    const src = this.bonusItems && this.bonusItems[itemKey];
    if (!src) return;
    // Mô hình gói vật phẩm to cỡ 5 đến 6 đơn vị: quy về cạnh lớn nhất bằng 1 để tham số scale là kích thước thật
    if (src.userData.quyVe == null) {
      const kt = new T.Box3().setFromObject(src).getSize(new T.Vector3());
      src.userData.quyVe = 1 / Math.max(0.001, kt.x, kt.y, kt.z);
    }
    scale *= src.userData.quyVe;
    const m = src.clone(true);
    m.traverse(o => {
      if (o.isMesh && o.material) {
        o.material = o.material.clone();
        if (colorHex) {
          o.material.emissive = new T.Color(colorHex);
          o.material.emissiveIntensity = 0.65;
        }
      }
    });
    m.position.copy(pos);
    m.scale.setScalar(scale);
    this._addTempMesh(m, lifeSec, (mesh, f) => {
      mesh.rotation.y += spinSpeed;
      mesh.position.y = pos.y + Math.sin(f * Math.PI) * 0.55;
      const sc = f < 0.16 ? (f / 0.16) : f > 0.8 ? Math.max(0.05, (1 - f) / 0.2) : 1.0;
      mesh.scale.setScalar(scale * sc);
    });
  }

  _clearHeroAuras() {
    for (let i = this.activeMeshes.length - 1; i >= 0; i--) {
      const am = this.activeMeshes[i];
      if (am.mesh && am.mesh.userData && am.mesh.userData.isHeroAura) {
        this.vfxRoot.remove(am.mesh);
        this.activeMeshes.splice(i, 1);
      }
    }
  }

  _camCut(pos, look, fov, rollRad) {
    this.camPos.copy(pos);
    this.camTargetPos.copy(pos);
    this.camLook.copy(look);
    this.camTargetLook.copy(look);
    if (fov != null) { this.camFov = this.camTargetFov = fov; this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    if (rollRad != null) { this.camRoll = this.camTargetRoll = rollRad; }
  }

  _triggerSlowMo(scale, durSec) {
    this.slowMoScale = scale;
    this.slowMoTimer = durSec;
  }

  async _loadAllAssets(onProgress) {
    const TN = window.TAI_NGUYEN;
    if (!TN) throw new Error('Thiếu tai-nguyen-goi.js');
    const gltfLoader = new GLTF();
    const parseGLB = b64 => new Promise((res, rej) => gltfLoader.parse(b64ToBuf(b64), '', res, rej));
    const loadImgTex = (dataUrl, pixel) => new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => {
        const tex = new T.Texture(img);
        tex.colorSpace = T.SRGBColorSpace;
        tex.flipY = !!pixel;
        if (pixel) { tex.magFilter = T.NearestFilter; tex.minFilter = T.NearestFilter; tex.generateMipmaps = false; }
        tex.needsUpdate = true;
        res(tex);
      };
      img.onerror = rej;
      img.src = dataUrl;
    });

    const total = Object.keys(TN.tex).length + Object.keys(TN.dragonTex || {}).length + Object.keys(TN.chars).length +
      Object.keys(TN.skeletons || {}).length + Object.keys(TN.weapons).length + Object.keys(TN.anims).length +
      Object.keys(TN.dungeon || {}).length + Object.keys(TN.props || {}).length + Object.keys(TN.pvfx || {}).length + 1;
    let done = 0;
    const step = () => { done++; if (onProgress) onProgress(Math.min(1, done / total)); };

    for (const [k, url] of Object.entries(TN.tex)) { this.tex[k] = await loadImgTex(url, false); step(); }
    for (const [k, url] of Object.entries(TN.dragonTex || {})) { this.dragonTex[k] = await loadImgTex(url, false); step(); }
    for (const [cid, b64] of Object.entries(TN.chars)) { this.chars[cid] = (await parseGLB(b64)).scene; step(); }
    for (const [sid, b64] of Object.entries(TN.skeletons || {})) { this.skeletonModels[sid] = (await parseGLB(b64)).scene; step(); }
    for (const [wid, b64] of Object.entries(TN.weapons)) {
      const g = await parseGLB(b64);
      const useTex = wid.startsWith('Skeleton_') ? this.tex.skeleton : this.tex.weapons;
      g.scene.traverse(o => { if (o.isMesh) o.material = new T.MeshStandardMaterial({ map: useTex, roughness: 0.42, metalness: 0.28 }); });
      this.weapons[wid] = g.scene;
      step();
    }
    for (const b64 of Object.values(TN.anims)) {
      const g = await parseGLB(b64);
      (g.animations || []).forEach(c => { this.heroClips[c.name] = c; });
      step();
    }
    const dragG = await parseGLB(TN.dragon);
    this.dragonModel = dragG.scene;
    (dragG.animations || []).forEach(c => { this.dragonClips[c.name] = c; });
    step();

    const dungMat = new T.MeshStandardMaterial({ map: this.tex.dungeon, roughness: 0.78, metalness: 0.14 });
    for (const [did, b64] of Object.entries(TN.dungeon || {})) {
      const g = await parseGLB(b64);
      g.scene.traverse(o => { if (o.isMesh) o.material = dungMat; });
      this.dungeon[did] = g.scene;
      step();
    }
    for (const [pid, b64] of Object.entries(TN.props || {})) {
      const g = await parseGLB(b64);
      g.scene.traverse(o => {
        if (o.isMesh && o.material) {
          const tag = o.material.userData && o.material.userData.texTag;
          const bc = (tag && tag.includes('Metal')) ? this.tex.T_Trim_Metal_BaseColor : this.tex.T_Trim_Furniture_BaseColor;
          o.material = new T.MeshStandardMaterial({ map: bc || null, roughness: 0.65, metalness: 0.25 });
        }
      });
      this.props[pid] = g.scene;
      step();
    }
    for (const [k, info] of Object.entries(TN.pvfx || {})) {
      const tex = await loadImgTex(info.img, true);
      this.pvfx[k] = { tex, w: info.w, h: info.h, frames: info.frames };
      step();
    }
    if (window.TAI_NGUYEN_PHU && window.TAI_NGUYEN_PHU.items) {
      for (const [ik, b64] of Object.entries(window.TAI_NGUYEN_PHU.items)) {
        try {
          const g = await parseGLB(b64);
          this.bonusItems[ik] = g.scene;
        } catch (e) {}
      }
    }
    this.vfxMeshes = {};
    this.vfxTex = {};
    if (window.TAI_NGUYEN_VFX) {
      const mMap = window.TAI_NGUYEN_VFX.meshes || window.TAI_NGUYEN_VFX;
      for (const [vk, dataUrl] of Object.entries(mMap)) {
        if (typeof dataUrl !== 'string') continue;
        try {
          const rawB64 = dataUrl.includes(',') ? dataUrl.split(',').pop() : dataUrl;
          const g = await parseGLB(rawB64);
          this.vfxMeshes[vk] = g.scene;
        } catch (e) {}
      }
      const tMap = window.TAI_NGUYEN_VFX.textures || {};
      for (const [tk, dataUrl] of Object.entries(tMap)) {
        try {
          const tex = await loadImgTex(dataUrl, false);
          tex.wrapS = T.RepeatWrapping;
          tex.wrapT = T.RepeatWrapping;
          this.vfxTex[tk] = tex;
        } catch (e) {}
      }
    }
  }

  _buildCelestialSkyArena() {
    this.skyDomeMat = new T.MeshBasicMaterial({ map: makeSkyDomeTex(), side: T.BackSide, fog: false, color: 0xffffff });
    this.arenaRoot.add(new T.Mesh(new T.SphereGeometry(76, 24, 16), this.skyDomeMat));

    const deck = new T.Mesh(
      new T.CylinderGeometry(19.5, 18.2, 1.4, 56),
      [
        new T.MeshStandardMaterial({ color: 0x3a324d, roughness: 0.6, metalness: 0.35 }),
        new T.MeshStandardMaterial({ map: makeCelestialFloorTex(), roughness: 0.72, metalness: 0.18 }),
        new T.MeshStandardMaterial({ color: 0x1a1528 })
      ]
    );
    deck.position.y = -0.7;
    this.arenaRoot.add(deck);

    const outerRim = new T.Mesh(new T.TorusGeometry(19.6, 0.18, 10, 72), new T.MeshBasicMaterial({ color: 0xf7d278 }));
    outerRim.rotation.x = Math.PI / 2; outerRim.position.y = 0.05;
    this.arenaRoot.add(outerRim);

    this.magicFloor = new T.Mesh(
      new T.PlaneGeometry(14.5, 14.5),
      new T.MeshBasicMaterial({ map: this.runeTex, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false })
    );
    this.magicFloor.rotation.x = -Math.PI / 2; this.magicFloor.position.set(0, 0.03, 1.0);
    this.arenaRoot.add(this.magicFloor);

    const skyR1 = new T.Mesh(new T.TorusGeometry(23, 0.16, 8, 64), new T.MeshBasicMaterial({ color: 0xffd97d, transparent: true, opacity: 0.55 }));
    skyR1.position.set(1.5, 11.5, -14); skyR1.rotation.set(0.32, 0.18, 0);
    const skyR2 = new T.Mesh(new T.TorusGeometry(15.5, 0.12, 8, 56), new T.MeshBasicMaterial({ color: 0x8be2ff, transparent: true, opacity: 0.42 }));
    skyR2.position.set(1.5, 11.5, -14); skyR2.rotation.set(-0.48, 0.25, 0.3);
    this.arenaRoot.add(skyR1, skyR2);
    this.skyRings = [skyR1, skyR2];

    const placeDung = (name, x, y, z, rotY, sc) => {
      if (!this.dungeon[name]) return;
      const m = this.dungeon[name].clone(true);
      m.position.set(x, y, z); m.rotation.y = rotY; m.scale.setScalar(sc);
      this.arenaRoot.add(m);
    };
    const addFlame = (x, y, z, sc) => {
      const f = new T.Mesh(new T.PlaneGeometry(sc, sc * 1.35), new T.MeshBasicMaterial({ map: this.warmGlowTex, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      f.position.set(x, y, z); this.arenaRoot.add(f); this.flames.push({ mesh: f, phase: Math.random() * 6.28 });
    };

    [-2.55, -2.15, -1.75, -1.35, -0.95, -0.55, 0.25, 2.85].forEach((ang, idx) => {
      const rx = Math.cos(ang) * 18.0, rz = Math.sin(ang) * 18.0, face = Math.atan2(-rx, -rz);
      placeDung(idx % 2 === 0 ? 'pillar_decorated' : 'column', rx, 0, rz, face, 1.55);
      placeDung(idx % 2 === 0 ? 'banner_patternB_yellow' : 'banner_patternB_blue', rx * 0.96, 4.2, rz * 0.96, face, 1.65);
      if (idx % 2 === 0) { placeDung('torch_lit', rx * 0.88, 0, rz * 0.88, face, 1.5); addFlame(rx * 0.88, 2.2, rz * 0.88, 0.85); }
    });

    const monoMat = new T.MeshStandardMaterial({ color: 0x6cd8ff, emissive: 0x2a66cc, emissiveIntensity: 0.55, roughness: 0.25 });
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI * 0.92 + (i / 5) * Math.PI * 0.84;
      const m = new T.Mesh(new T.OctahedronGeometry(1.5 + (i % 2) * 0.7, 0), monoMat);
      m.scale.set(0.7, 2.4, 0.7); m.position.set(Math.cos(ang) * 28, 4.5 + (i % 3) * 2.8, Math.sin(ang) * 26 - 4);
      this.arenaRoot.add(m);
    }

    const moteCount = laDiDong ? 28 : 60;
    const posArr = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const x = (Math.random() - 0.5) * 32, y = 0.8 + Math.random() * 14, z = (Math.random() - 0.5) * 28 - 2;
      posArr[i * 3] = x; posArr[i * 3 + 1] = y; posArr[i * 3 + 2] = z;
      this.motesBase.push({ x, y, z, spd: 0.25 + Math.random() * 0.45, ph: Math.random() * 6.28 });
    }
    const moteGeo = new T.BufferGeometry();
    moteGeo.setAttribute('position', new T.BufferAttribute(posArr, 3));
    this.motes = new T.Points(moteGeo, new T.PointsMaterial({ color: 0xffe49e, size: 0.22, map: this.warmGlowTex, transparent: true, opacity: 0.7, depthWrite: false, blending: T.AdditiveBlending }));
    this.arenaRoot.add(this.motes);
  }

  _buildPreviewPedestal() {
    this.previewRoot.position.set(0, 0, 8.0);
    const ped = new T.Mesh(new T.CylinderGeometry(1.5, 1.85, 0.34, 32), new T.MeshStandardMaterial({ color: 0x342d4c, roughness: 0.55, metalness: 0.35 }));
    ped.position.y = 0.17; this.previewRoot.add(ped);
    this.previewRing = new T.Mesh(new T.RingGeometry(1.4, 1.56, 48), new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.9, side: T.DoubleSide }));
    this.previewRing.rotation.x = -Math.PI / 2; this.previewRing.position.y = 0.35; this.previewRoot.add(this.previewRing);
    this.previewRune = new T.Mesh(new T.PlaneGeometry(4.2, 4.2), new T.MeshBasicMaterial({ map: this.runeTex, transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false }));
    this.previewRune.rotation.x = -Math.PI / 2; this.previewRune.position.y = 0.05; this.previewRoot.add(this.previewRune);
    this.previewGroup = new T.Group(); this.previewGroup.position.y = 0.34; this.previewRoot.add(this.previewGroup);
  }

  _buildTargetReticle() {
    this.reticles = [];
    for (let i = 0; i < 5; i++) {
      const isMain = i === 0;
      const r = new T.Mesh(
        new T.PlaneGeometry(3.4, 3.4),
        new T.MeshBasicMaterial({ map: isMain ? this.reticleTex : this.reticleSubTex, transparent: true, opacity: isMain ? 0.96 : 0.85, depthTest: false, depthWrite: false })
      );
      r.renderOrder = 999 - i;
      r.visible = false;
      r.userData = { isMain, dir: isMain ? 1.8 : -1.5 };
      this.vfxRoot.add(r);
      this.reticles.push(r);
    }
    this.reticle = this.reticles[0];
  }

  // Luôn xoay thuần quanh trục Y (chặn triệt để lỗi lật ngược mặt khi dùng lookAt!)
  _faceToward(group, tx, tz) {
    const yaw = Math.atan2(tx - group.position.x, tz - group.position.z);
    group.rotation.set(0, yaw, 0);
  }

  _addContactShadow(parent, radius) {
    const sh = new T.Mesh(new T.PlaneGeometry(radius * 2, radius * 2), new T.MeshBasicMaterial({ map: this.shadowBlobTex, transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; parent.add(sh);
  }

  _attachWeapon(root, weaponId, slotName, scale = 1.0) {
    if (!weaponId || !this.weapons[weaponId]) return null;
    const slot = findBone(root, slotName);
    if (!slot) return null;
    const w = this.weapons[weaponId].clone(true);
    w.scale.setScalar(scale);
    // Căn chuẩn góc cầm cho từng loại vũ khí KayKit trên xương handslot.l / handslot.r:
    if (weaponId === 'bow_B_withString') {
      // Cung nằm phẳng X-Z -> xoay -90° quanh Y để thân cung DỰNG ĐỨNG dọc +Z xương tay trái, lưng cung hướng ra trước, dây cung hướng về tay kéo!
      w.rotation.set(0, -Math.PI / 2, 0);
      w.scale.setScalar(scale * 0.86);
    } else if (weaponId === 'axe_C') {
      // Lưỡi rìu quay hướng xuống dưới & đẩy cán tới trước nắm tay (KHÔNG bao giờ chĩa ngược lên cằm/cổ!)
      w.rotation.set(0, Math.PI, 0);
      w.position.set(0, 0.16, 0);
      w.scale.setScalar(scale * 1.15);
    } else if (weaponId === 'halberd') {
      // Xoay lưỡi kích hướng ra ngoài phía trước thay vì chĩa vào ngực/cổ!
      w.rotation.set(0, Math.PI, 0);
    }
    slot.add(w);
    return w;
  }

  _buildHeroInstance(nvId) {
    const cfg = (window.NHAN_VAT || []).find(x => x.id === nvId) || window.NHAN_VAT[0];
    const model = SKEL.clone(this.chars[cfg.id] || this.chars.knight);
    const weaponR = cfg.vuKhiPhai ? this._attachWeapon(model, cfg.vuKhiPhai, 'handslot.r', 1.05) : null;
    const weaponL = cfg.vuKhiTrai ? this._attachWeapon(model, cfg.vuKhiTrai, 'handslot.l', 1.0) : null;
    let ultWeapon = null;
    if (cfg.vuKhiCuoi && cfg.vuKhiCuoi !== cfg.vuKhiPhai && cfg.vuKhiCuoi !== cfg.vuKhiTrai) {
      ultWeapon = this._attachWeapon(model, cfg.vuKhiCuoi, 'handslot.r', 1.65);
      if (ultWeapon) ultWeapon.visible = false;
    }
    const mixer = new T.AnimationMixer(model);
    const actions = {};
    Object.entries(this.heroClips).forEach(([name, clip]) => { actions[name] = mixer.clipAction(clip); });
    return { cfg, model, mixer, actions, weaponR, weaponL, ultWeapon, curAction: null };
  }

  _playAction(entity, clipName, opts = {}) {
    if (!entity || !entity.actions) return;
    const next = entity.actions[clipName] || entity.actions.Idle || entity.actions.Idle_A;
    if (!next) return;
    if (entity.curAction === next && !opts.force) return;
    next.reset();
    next.setLoop(opts.once ? T.LoopOnce : T.LoopRepeat, opts.once ? 1 : Infinity);
    next.clampWhenFinished = !!opts.clamp;
    next.timeScale = opts.speed || 1;
    if (entity.curAction && entity.curAction !== next) next.crossFadeFrom(entity.curAction, opts.fade == null ? 0.14 : opts.fade, true);
    next.play();
    entity.curAction = next;
  }

  _framePreviewCam() {
    const portrait = window.innerWidth < window.innerHeight;
    // Đẩy nhân vật nằm gọn hẳn nửa trên màn hình điện thoại (không bị bảng chọn phía dưới che mặt!)
    this.camTargetPos.set(0, portrait ? 2.15 : 2.35, portrait ? 16.8 : 14.0);
    this.camTargetLook.set(0, portrait ? -0.18 : 0.85, 8.0);
    this.camTargetFov = portrait ? 38 : 40;
    this.camLerp = 7;
  }

  cheDoChonNhanVat(nvId) {
    this.mode = 'preview';
    this.battleCastRoot.visible = false;
    this.previewRoot.visible = true;
    this.datMucTieuKhoa(null);
    this._setCinemaMood(false);

    while (this.previewGroup.children.length) this.previewGroup.remove(this.previewGroup.children[0]);
    const h = this._buildHeroInstance(nvId);
    h.model.scale.setScalar(1.22);
    this.previewGroup.add(h.model);
    this.previewChar = h;
    this.previewGroup.rotation.y = 0.25;
    this.previewRing.material.color.set(h.cfg.mauSac || '#ffd27a');

    this._playAction(h, previewFlourishFor(h.cfg.id), { once: true, force: true, speed: 0.95 });
    clearTimeout(this._pvTimer);
    this._pvTimer = setTimeout(() => { if (this.previewChar === h) this._playAction(h, idleClipFor(h.cfg.id)); }, 950);

    this._framePreviewCam();
    this.camPos.copy(this.camTargetPos);
    this.camLook.copy(this.camTargetLook);
  }

  cheDoChienDau(nguoiChoiList, bossPhase) {
    this.mode = 'battle';
    this.previewRoot.visible = false;
    this.battleCastRoot.visible = true;

    const sig = (nguoiChoiList || []).map(p => p.id + ':' + p.nhanVat).join('|');
    if (this._heroSig !== sig) {
      this._heroSig = sig;
      this.heroes.forEach(h => this.battleCastRoot.remove(h.group));
      this.heroes = [];

      const slots = [
        { pos: new T.Vector3(-2.6, 0, 6.4), rotY: Math.atan2(2.6, -15.2) },
        { pos: new T.Vector3(2.6, 0, 6.4), rotY: Math.atan2(-2.6, -15.2) }
      ];

      (nguoiChoiList || []).slice(0, 2).forEach((p, idx) => {
        const inst = this._buildHeroInstance(p.nhanVat);
        inst.model.scale.setScalar(1.15);
        const group = new T.Group();
        group.position.copy(slots[idx].pos);
        group.rotation.set(0, slots[idx].rotY, 0);
        group.add(inst.model);
        this._addContactShadow(group, 1.1);

        const spotRing = new T.Mesh(
          new T.RingGeometry(0.85, 1.18, 32),
          new T.MeshBasicMaterial({ color: inst.cfg.mauSac || '#ffd27a', transparent: true, opacity: 0.34, side: T.DoubleSide })
        );
        spotRing.rotation.x = -Math.PI / 2; spotRing.position.y = 0.05;
        group.add(spotRing);

        const shieldDome = new T.Group();
        shieldDome.position.y = 1.25;
        const hShMat = new T.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false });
        const hr1 = new T.Mesh(new T.TorusGeometry(1.24, 0.036, 8, 36), hShMat);
        hr1.rotation.set(Math.PI * 0.42, 0.3, 0);
        const hr2 = new T.Mesh(new T.TorusGeometry(1.24, 0.036, 8, 36), hShMat);
        hr2.rotation.set(-Math.PI * 0.42, -0.3, 0.4);
        const hexShellMat = this.vfxTex && this.vfxTex.hexGrid
          ? new T.MeshBasicMaterial({ map: this.vfxTex.hexGrid, color: 0xffdf7a, transparent: true, opacity: 0.34, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
          : new T.MeshBasicMaterial({ color: 0xffdf7a, transparent: true, opacity: 0.14, blending: T.AdditiveBlending, depthWrite: false });
        const hexShell = new T.Mesh(new T.SphereGeometry(1.22, 20, 14), hexShellMat);
        shieldDome.add(hexShell, hr1, hr2);
        shieldDome.visible = false;
        group.add(shieldDome);

        this.battleCastRoot.add(group);
        this._playAction(inst, idleClipFor(inst.cfg.id), { force: true });
        this.heroes.push({ ...inst, id: p.id, idx, group, shieldDome, basePos: slots[idx].pos.clone(), baseRotY: slots[idx].rotY, spotRing, alive: p.mau > 0 });
      });
    }

    (nguoiChoiList || []).forEach((p, idx) => {
      const h = this.heroes[idx];
      if (!h) return;
      const wasAlive = h.alive;
      h.alive = p.mau > 0;
      if (h.shieldDome) h.shieldDome.visible = !!(h.alive && (this._teamShieldOn || (p.khien && p.khien > 0)));
      const lieuMangOn = !!(h.alive && p.buff && p.buff.lieuMang > 0 && p.mau < p.mauToiDa * 0.5);
      h._lieuMangOn = lieuMangOn;
      if (h.spotRing) {
        h.spotRing.material.color.set(lieuMangOn ? 0xff3b28 : (h.cfg.mauSac || '#ffd27a'));
        if (lieuMangOn) h.spotRing.material.opacity = 0.78;
      }
      if (wasAlive && !h.alive) this._playAction(h, 'Death_A', { once: true, clamp: true });
      else if (!wasAlive && h.alive) {
        this._playAction(h, 'Spawn_Ground', { once: true });
        setTimeout(() => this._playAction(h, idleClipFor(h.cfg.id)), 750);
      }
    });

    if (!this.boss) {
      this._buildColossalDragonBoss();
      this._buildMinionPool();
    }
    if (typeof bossPhase === 'number' && bossPhase !== this.boss.phase) this.doiGiaiDoanBoss(bossPhase, false);
  }

  _buildColossalDragonBoss() {
    const group = new T.Group();
    const basePos = new T.Vector3(0, 0.1, -8.8);
    const baseRotY = Math.PI;
    group.position.copy(basePos);
    group.rotation.set(0, baseRotY, 0);

    const model = SKEL.clone(this.dragonModel);
    const box = new T.Box3().setFromObject(model);
    const maxH = Math.max(box.getSize(new T.Vector3()).y, 1);
    model.scale.setScalar(8.8 / maxH);
    model.updateMatrixWorld(true);
    const box2 = new T.Box3().setFromObject(model);
    model.position.y = -box2.min.y;

    const mats = {};
    model.traverse(o => {
      if (o.isMesh && o.material) {
        const name = (o.material.name || '').toLowerCase();
        const mat = new T.MeshStandardMaterial({
          name, color: 0xffffff, roughness: 0.45,
          metalness: name === 'gold' ? 0.72 : name === 'crystal' || name === 'ice' ? 0.35 : 0.12,
          transparent: name === 'membrane', opacity: name === 'membrane' ? 0.86 : 1.0,
          side: name === 'membrane' ? T.DoubleSide : T.FrontSide
        });
        if (this.dragonTex[name]) mat.map = this.dragonTex[name];
        if (name === 'eye_glow') { mat.color.setHex(0x88f4ff); mat.emissive.setHex(0x52e0ff); mat.emissiveIntensity = 1.9; }
        else if (name === 'heart_glow') { mat.color.setHex(0x5cb8e6); mat.emissive.setHex(0x287ab8); mat.emissiveIntensity = 0.85; }
        else if (name === 'ice' || name === 'crystal') { mat.emissive.setHex(0x2277bb); mat.emissiveIntensity = 0.45; }
        else if (name === 'gold') { mat.color.setHex(0xffdf88); mat.emissive.setHex(0x885210); mat.emissiveIntensity = 0.25; }
        o.material = mat;
        if (!mats[name]) mats[name] = [];
        mats[name].push(mat);
      }
    });
    group.add(model);
    this._addContactShadow(group, 5.2);

    // Boss shield aura: 3 sleek orbiting violet energy rings (clean HSR barrier, no ugly wireframe grid!)
    const shieldSphere = new T.Group();
    shieldSphere.position.set(0, 4.4, 0);
    const shMat = new T.MeshBasicMaterial({ color: 0xd078ff, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false });
    const sr1 = new T.Mesh(new T.TorusGeometry(5.1, 0.055, 8, 56), shMat);
    sr1.rotation.set(Math.PI * 0.42, 0.25, 0);
    const sr2 = new T.Mesh(new T.TorusGeometry(5.1, 0.055, 8, 56), shMat);
    sr2.rotation.set(-Math.PI * 0.38, -0.4, 0.5);
    const sr3 = new T.Mesh(new T.TorusGeometry(4.6, 0.04, 8, 48), shMat);
    sr3.rotation.set(Math.PI * 0.5, 0, 0);
    shieldSphere.add(sr1, sr2, sr3);
    shieldSphere.visible = false;
    group.add(shieldSphere);

    const halo = new T.Group();
    halo.position.set(0, 6.8, 2.2);
    const haloMat = new T.MeshBasicMaterial({ color: 0xffdf82, transparent: true, opacity: 0.42 });
    halo.add(new T.Mesh(new T.TorusGeometry(4.4, 0.11, 10, 56), haloMat), new T.Mesh(new T.TorusGeometry(3.2, 0.06, 8, 48), haloMat));
    for (let i = 0; i < 8; i++) {
      const sp = new T.Mesh(new T.BoxGeometry(0.08, 4.4, 0.06), haloMat);
      sp.rotation.z = (i * Math.PI) / 4;
      halo.add(sp);
    }
    group.add(halo);

    const ringMat = new T.MeshBasicMaterial({ color: 0x7ae8ff, transparent: true, opacity: 0.52, side: T.DoubleSide });
    const ring = new T.Mesh(new T.RingGeometry(4.2, 4.65, 56), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05;
    group.add(ring);

    // Vòng 5 ngôi sao vàng quay quanh đầu Boss khi bị CHOÁNG (vỡ giáp)!
    const stunStars = new T.Group();
    stunStars.position.set(0, 8.9, -1.6);
    stunStars.rotation.x = 0.18;
    const stunRingMat = new T.MeshBasicMaterial({ color: 0xffe478, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false });
    const stunOrbit = new T.Mesh(new T.TorusGeometry(1.85, 0.045, 8, 40), stunRingMat);
    stunOrbit.rotation.x = Math.PI / 2;
    stunStars.add(stunOrbit);
    const starMat = new T.MeshBasicMaterial({ color: 0xffdf5a });
    const starGlowMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false });
    const starItems = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const st = new T.Group();
      const s1 = new T.Mesh(new T.OctahedronGeometry(0.36, 0), starMat);
      s1.scale.set(0.45, 1.35, 0.45);
      const s2 = new T.Mesh(new T.OctahedronGeometry(0.36, 0), starMat);
      s2.scale.set(1.35, 0.45, 0.45);
      const s3 = new T.Mesh(new T.OctahedronGeometry(0.22, 0), starGlowMat);
      st.add(s1, s2, s3);
      st.position.set(Math.cos(a) * 1.85, 0.12, Math.sin(a) * 1.85);
      stunStars.add(st);
      starItems.push(st);
    }
    stunStars.userData.stars = starItems;
    stunStars.visible = false;
    group.add(stunStars);

    const mixer = new T.AnimationMixer(model);
    const actions = {};
    Object.entries(this.dragonClips).forEach(([name, clip]) => { actions[name] = mixer.clipAction(clip); });

    this.battleCastRoot.add(group);
    this.boss = { group, model, mats, halo, haloMat, ring, ringMat, shieldSphere, stunStars, mixer, actions, curAction: null, basePos, baseRotY, phase: 0 };
    this._playAction(this.boss, 'Idle', { force: true });
    this.doiGiaiDoanBoss(0, false);
  }

  _buildMinionPool() {
    this.minions = [];
    this.tethers = [];
    // Đội hình 5 mục tiêu kiểu HSR: [m1, m2, Băng Long (giữa), m3, m4] thoáng rộng, bấm chọn cực dễ cả trên điện thoại!
    const defs = [
      { id: 'm1', key: 'warrior', wep: 'Skeleton_Blade', pos: new T.Vector3(-6.6, 0, -3.0), rotY: Math.atan2(4.0, 9.4) },
      { id: 'm2', key: 'mage',    wep: 'Skeleton_Staff', pos: new T.Vector3(-3.5, 0, -5.4), rotY: Math.atan2(2.2, 11.8) },
      { id: 'm3', key: 'mage',    wep: 'Skeleton_Staff', pos: new T.Vector3(3.5, 0, -5.4),  rotY: Math.atan2(-2.2, 11.8) },
      { id: 'm4', key: 'warrior', wep: 'Skeleton_Blade', pos: new T.Vector3(6.6, 0, -3.0),  rotY: Math.atan2(-4.0, 9.4) }
    ];
    defs.forEach(d => {
      if (!this.skeletonModels[d.key]) return;
      const model = SKEL.clone(this.skeletonModels[d.key]);
      model.scale.setScalar(1.36);
      this._attachWeapon(model, d.wep, 'handslot.r', 1.1);

      const group = new T.Group();
      group.position.copy(d.pos); group.rotation.set(0, d.rotY, 0); group.visible = false;
      group.add(model);
      this._addContactShadow(group, 1.1);

      const ringColor = d.key === 'mage' ? 0xc26eff : 0xff5c8a;
      const ring = new T.Mesh(new T.RingGeometry(0.92, 1.18, 32), new T.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.78, side: T.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05;
      group.add(ring);
      this.battleCastRoot.add(group);

      // Dây năng lượng mảnh dịu nối Creep vào Boss (không dày rối che thân Rồng!)
      const from = d.pos.clone().add(new T.Vector3(0, 1.8, 0));
      const to = this.boss.basePos.clone().add(new T.Vector3(0, 4.2, 0));
      const dist = from.distanceTo(to);
      const tether = new T.Mesh(
        new T.CylinderGeometry(0.022, 0.042, dist, 6, 1, true),
        new T.MeshBasicMaterial({ color: 0xb672ff, transparent: true, opacity: 0.18, blending: T.AdditiveBlending, depthWrite: false })
      );
      tether.position.copy(from).lerp(to, 0.5);
      tether.lookAt(to);
      tether.rotateX(Math.PI / 2);
      tether.visible = false;
      this.battleCastRoot.add(tether);

      const mixer = new T.AnimationMixer(model);
      const actions = {};
      Object.entries(this.heroClips).forEach(([name, clip]) => { actions[name] = mixer.clipAction(clip); });
      this.minions.push({ ...d, group, model, ring, tether, mixer, actions, curAction: null, alive: false, recoilZ: 0, flashTimer: 0 });
      this.tethers.push(tether);
    });
  }

  dongBoQuaiNho(quaiList, imLang) {
    const map = {};
    (quaiList || []).forEach(q => { map[q.id] = q; });
    let anyAlive = false;
    this.minions.forEach(m => {
      const q = map[m.id];
      const shouldAlive = !!(q && q.mau > 0);
      if (shouldAlive) anyAlive = true;
      m.tether.visible = shouldAlive;
      if (shouldAlive && !m.alive) {
        m.alive = true;
        m.recoilZ = 0;
        m.group.position.copy(m.pos);
        m.group.visible = true;
        if (!imLang) {
          this._spawnImpactDome(m.pos.clone().add(new T.Vector3(0, 1.2, 0)), 0xb85cff, 3.0, 0.55);
          this._playAction(m, 'Skeletons_Awaken_Floor', { once: true, force: true });
          setTimeout(() => { if (m.alive) this._playAction(m, m.key === 'mage' ? 'Ranged_Magic_Spellcasting_Long' : 'Skeletons_Idle'); }, 1250);
        } else {
          this._playAction(m, 'Skeletons_Idle', { force: true });
        }
      } else if (!shouldAlive && m.alive) {
        m.alive = false;
        if (imLang) {
          m.group.visible = false;
        } else {
          this._dienNoPhanChanTuCreep(m.pos);
          this._dienChetQuai(m);
        }
      }
    });
    if (this.boss && this.boss.shieldSphere) this.boss.shieldSphere.visible = false;
  }

  _dienNoPhanChanTuCreep(creepPos) {
    const from = creepPos.clone().add(new T.Vector3(0, 1.6, 0));
    const to = this.boss.basePos.clone().add(new T.Vector3(0, 4.4, 1.5));
    this._spawnStarburst(from, 0xffd27a, 5.2, 0.38);
    this._spawnSparks(from, 0xff94d2, 26);

    const bolt = new T.Group();
    bolt.add(new T.Mesh(new T.OctahedronGeometry(0.6, 1), new T.MeshBasicMaterial({ color: 0xffdf78 })));
    bolt.add(new T.Mesh(new T.PlaneGeometry(3.2, 3.2), new T.MeshBasicMaterial({ map: this.warmGlowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
    bolt.position.copy(from);
    this._addTempMesh(bolt, 0.42, (m, f) => {
      m.position.lerpVectors(from, to, f * f);
      m.position.y += Math.sin(f * Math.PI) * 2.2;
      m.children[1].quaternion.copy(this.camera.quaternion);
    });
    setTimeout(() => {
      this._spawnAnimeImpact(to, 0xffdf78, this.slashGoldTex, 1.45, true);
      this.shakeAmt = 0.36;
      this.hitstopTimer = 0.11;
      if (this.onCreepChainHit) this.onCreepChainHit();
      this._popDamage(to.clone().add(new T.Vector3(0, 1.8, 0)), 'PHẢN CHẤN -140!', 'ult');
    }, 390);
  }

  /* ==================== Vòng ngắm 1 / 3 / 5 mục tiêu & Góc quay thoáng toàn bộ 5 quái ==================== */
  _viTriMucTieu(mucTieuId) {
    if (mucTieuId && mucTieuId !== 'boss') {
      const m = this.minions.find(x => x.id === mucTieuId && x.alive);
      if (m) return { pos: m.pos.clone().add(new T.Vector3(0, 1.8, 0)), isBoss: false, entity: m };
    }
    return { pos: this.boss.basePos.clone().add(new T.Vector3(0, 4.4, 2.0)), isBoss: true, entity: this.boss };
  }

  datMucTieuKhoa(mucTieuId) {
    if (!mucTieuId) this.datMucTieuKhoaList(null, []);
    else this.datMucTieuKhoaList(mucTieuId, [mucTieuId]);
  }

  datMucTieuKhoaList(primaryId, targetIds) {
    this.reticleTarget = primaryId;
    this.reticleTargets = Array.isArray(targetIds) ? targetIds.slice() : [];
    this.reticles.forEach(r => { r.visible = false; });
    // Làm nổi nhẹ vòng dưới chân quái đang trong tầm chiêu, chỉ hiện 1 vòng ngắm gọn trên mục tiêu chính (KHÔNG 5 chữ X chằng chịt!)
    this.minions.forEach(m => {
      if (!m.ring) return;
      const inSet = this.reticleTargets.includes(m.id);
      m.ring.material.opacity = inSet ? 0.98 : 0.42;
      m.ring.scale.setScalar(inSet ? 1.24 : 0.95);
    });
    if (this.boss && this.boss.ring) {
      const bIn = this.reticleTargets.includes('boss');
      this.boss.ringMat.opacity = bIn ? 0.85 : 0.42;
    }
    if (!this.boss || !this.reticleTargets.length) return;

    const mainId = (primaryId && primaryId !== 'all' && this.reticleTargets.includes(primaryId)) ? primaryId : 'boss';
    const r = this.reticles[0];
    const tg = this._viTriMucTieu(mainId);
    r.visible = true;
    r.position.copy(tg.pos);
    r.material.map = this.reticleTex;
    r.material.needsUpdate = true;
    r.scale.setScalar(tg.isBoss ? 1.15 : 0.82);
  }

  cheDoChonMucTieu(heroIdx, primaryId, targetIds) {
    if (!this.boss) return;
    const ids = (Array.isArray(targetIds) && targetIds.length) ? targetIds : [primaryId || 'boss'];
    this.datMucTieuKhoaList(primaryId || ids[0], ids);

    // Góc quay chiến thuật rộng rãi thấy ĐẦY ĐỦ cả 5 quái cùng lúc để chạm trực tiếp vào bất kỳ con nào!
    const portrait = window.innerWidth < window.innerHeight;
    const tg = (primaryId && primaryId !== 'all') ? this._viTriMucTieu(primaryId) : this._viTriMucTieu('boss');
    const panX = Math.max(-2.2, Math.min(2.2, tg.pos.x * 0.25));

    if (portrait) {
      this.camTargetPos.set(panX * 0.45, 8.6, 22.8);
      this.camTargetLook.set(panX * 0.3, 2.3, -4.6);
      this.camTargetFov = 61;
    } else {
      this.camTargetPos.set(panX, 6.2, 16.4);
      this.camTargetLook.set(panX * 0.4, 2.8, -5.2);
      this.camTargetFov = 50;
    }
    this.camTargetRoll = 0;
    this.camLerp = 5.5;
  }

  // Chạm trực tiếp lên bất kỳ con nào trong 5 quái trên sân 3D!
  chonMucTieuTaiDiem(clientX, clientY) {
    if (!this.ready || this.mode !== 'battle' || !this.boss) return null;
    const portrait = window.innerWidth < window.innerHeight;
    const candidates = [
      { id: 'boss', pos: this.boss.basePos.clone().add(new T.Vector3(0, 4.6, 0.5)), rad: portrait ? 115 : 165 }
    ];
    this.minions.forEach(m => {
      if (m.alive) candidates.push({ id: m.id, pos: m.pos.clone().add(new T.Vector3(0, 1.7, 0)), rad: portrait ? 68 : 95 });
    });
    let best = null, bestScore = Infinity;
    candidates.forEach(c => {
      const sc = this.chieuLenManHinh(c.pos);
      const d = Math.hypot(sc.x - clientX, sc.y - clientY);
      if (d < c.rad) {
        // Ưu tiên quái nhỏ khi bấm ngay trên người nó (tránh hitbox Boss đè lên m2/m3)
        const score = c.id === 'boss' ? d * 1.15 : d;
        if (score < bestScore) { bestScore = score; best = c.id; }
      }
    });
    return best;
  }

  viTriQuaiNho() {
    return this.minions.filter(m => m.alive).map(m => ({
      id: m.id,
      pos: this.chieuLenManHinh(m.pos.clone().add(new T.Vector3(0, 3.0, 0)))
    }));
  }

  batKhienNhom(on) {
    this._teamShieldOn = !!on;
    this.heroes.forEach(h => { if (h.shieldDome) h.shieldDome.visible = !!on && h.alive; });
  }

  datChoangBoss(on) {
    if (this.boss && this.boss.stunStars) this.boss.stunStars.visible = !!on;
  }

  // CHẾ ĐỘ VÀO THẾ TUYỆT KỸ / HỢP KÍCH CHUẨN HSR (Bấm lần 1 vào thế cận mặt tụ khí, bấm lần 2 tung ngay!)
  cheDoVaoTheTuyetKy(heroIdx, isCombo, primaryId, targetIds) {
    const h = this.heroes[heroIdx] || this.heroes[0];
    if (!h || !this.boss) return;
    this._clearHeroAuras();
    this._inUltStance = { heroIdx: h.idx, isCombo: !!isCombo };
    this.datMucTieuKhoa(null);
    if (window.AmThanh && window.AmThanh.chieuCuoiMoDau) window.AmThanh.chieuCuoiMoDau();

    const applyStancePose = (hr) => {
      const colHex = new T.Color(hr.cfg.mauSac || '#ffd27a').getHex();
      const accHex = this._accentHexFor(hr.cfg.id);
      if (hr.ultWeapon) { if (hr.weaponR) hr.weaponR.visible = false; hr.ultWeapon.visible = true; }
      hr.group.position.copy(hr.basePos);
      hr.group.rotation.set(0, hr.baseRotY, 0);
      this._spawnHeroAura(hr, colHex, accHex, 18.0, 1.12);
      const kind = hr.cfg.loaiCuoi;
      if (kind === 'holy-sword') this._playAction(hr, 'Ranged_Magic_Raise', { once: true, clamp: true, speed: 0.9, force: true });
      else if (kind === 'hammer-quake') this._playAction(hr, 'Skeletons_Taunt', { once: true, clamp: true, speed: 0.95, force: true });
      else if (kind === 'meteor') {
        this._playAction(hr, 'Ranged_Magic_Summon', { once: true, clamp: true, speed: 0.9, force: true });
        this._tween(0.45, p => { hr.group.position.y = p * 1.45; });
      } else if (kind === 'arrow-rain') this._playAction(hr, 'Ranged_Bow_Draw_Up', { once: true, clamp: true, speed: 0.9, force: true });
      else if (kind === 'shadow-x') this._playAction(hr, 'Melee_Dualwield_Attack_Slice', { once: true, clamp: true, speed: 0.9, force: true });
      else this._playAction(hr, 'Melee_2H_Attack_Spin', { once: true, clamp: true, speed: 1.0, force: true });
      return colHex;
    };

    // (Claude 16/12) Thế tuyệt kỹ kiểu HSR: máy quay lùi ra sau vai nhân vật, thấy rõ nhân vật đang tụ chiêu
    // lẫn toàn bộ mục tiêu sắp hứng đòn (có vòng ngắm). Chiêu một mục tiêu thì chạm quái khác để đổi mục tiêu.
    const doi = (isCombo && this.heroes.length >= 2) ? [this.heroes[0], this.heroes[1]] : [h];
    let mau = 0xffd36a;
    doi.forEach((hr, i) => { const c = applyStancePose(hr); if (i === 0) mau = c; });
    if (doi.length > 1) mau = 0xffd36a;
    this._setCinemaMood(true, mau);
    this._tuTheDoi = doi;
    const ids = (Array.isArray(targetIds) && targetIds.length) ? targetIds : ['boss'];
    this.capNhatMucTieuTuThe(primaryId || ids[0], ids, true);
    if (this.faceKeyLight) {
      const giua = doi[0].basePos.clone().lerp(doi[doi.length - 1].basePos, 0.5);
      this.faceKeyLight.position.set(giua.x, 3.0, giua.z + 2.4);
      this.faceKeyLight.color.setHex(0xfff2dc);
      this.faceKeyLight.intensity = 3.2;
    }
  }

  // Đổi mục tiêu khi đang ở thế tuyệt kỹ: vòng ngắm lớn trên mục tiêu chính, vòng nhỏ trên các mục tiêu bị vạ lây
  capNhatMucTieuTuThe(primaryId, targetIds, catCanh) {
    if (!this._inUltStance || !this.boss) return;
    const ids = (Array.isArray(targetIds) && targetIds.length) ? targetIds.slice() : ['boss'];
    const chinh = (primaryId && primaryId !== 'all' && ids.includes(primaryId)) ? primaryId : (ids.includes('boss') ? 'boss' : ids[0]);
    this.datMucTieuKhoaList(chinh, ids);
    ids.filter(id => id !== chinh).slice(0, this.reticles.length - 1).forEach((id, n) => {
      const r = this.reticles[n + 1], tg = this._viTriMucTieu(id);
      r.visible = true; r.position.copy(tg.pos); r.scale.setScalar(tg.isBoss ? 0.9 : 0.6);
    });
    const khung = this._khungTuThe(this._tuTheDoi || [], ids.map(id => this._viTriMucTieu(id).pos));
    if (!khung) return;
    if (catCanh) {   // cắt nhanh sát sau lưng rồi lùi ra, cảm giác vào thế
      const gan = khung.pos.clone().lerp(khung.neo, 0.55); gan.y = Math.max(1.6, khung.pos.y - 0.9);
      this._camCut(gan, khung.look, khung.fov - 6, 0);
    }
    this.camTargetPos.copy(khung.pos);
    this.camTargetLook.copy(khung.look);
    this.camTargetFov = khung.fov;
    this.camTargetRoll = 0;
    this.camLerp = catCanh ? 2.6 : 4.5;
  }

  // Tìm chỗ đặt máy sau vai: thấy đủ nhân vật và mọi mục tiêu, nhân vật đứng lệch ra mép khung, không che mục tiêu
  _khungTuThe(doi, diemMucTieu) {
    if (!doi.length || !diemMucTieu.length) return null;
    const tb = arr => arr.reduce((a, v) => a.add(v), new T.Vector3()).multiplyScalar(1 / arr.length);
    const tc = tb(diemMucTieu.map(v => v.clone()));
    const hc = tb(doi.map(hr => hr.group.position.clone()));
    const ben = doi.length > 1 ? 0 : (Math.sign(hc.x) || 1);
    const doc = window.innerWidth < window.innerHeight;
    const fov = doc ? 66 : 50;
    const cam = this.camera.clone(); cam.fov = fov; cam.aspect = this.camera.aspect; cam.updateProjectionMatrix();
    const nhanVat = doi.map(hr => [hr.group.position.clone().add(new T.Vector3(0, 0.15, 0)), hr.group.position.clone().add(new T.Vector3(0, 2.1, 0))]);
    const mucTieu = diemMucTieu.map(v => v.clone());
    let tot = null;
    for (const lech of (ben ? [2.2, 3.0, 3.8, 1.4] : [0])) {   // máy dời vào phía trong sân bao nhiêu mét so với nhân vật
      const neo = hc.clone().add(new T.Vector3(-ben * lech, 0, 0));
      const huong = neo.clone().sub(tc); huong.y = 0; huong.normalize();
      const look = tc.clone(); look.y = doc ? 1.7 : 2.4;
      for (let k = 0; k < 44; k++) {
        const d = 3.0 + k * 0.5;
        const pos = neo.clone().add(huong.clone().multiplyScalar(d)); pos.y = doc ? 3.2 + d * 0.5 : 2.3 + d * 0.2;
        cam.position.copy(pos); cam.lookAt(look); cam.updateMatrixWorld();
        const chieu = v => v.clone().project(cam);
        const trong = v => { const q = chieu(v); return q.z < 1 && Math.abs(q.x) < 0.9 && q.y < 0.76 && q.y > -0.62; };
        if (!mucTieu.every(trong) || !nhanVat.every(([a, b]) => trong(a) && trong(b))) continue;
        // nhân vật phải nằm lệch về phía của nó và không đè lên mục tiêu nào
        const hx = nhanVat.map(([a]) => chieu(a).x);
        const lechDu = ben === 0 || hx.every(x => x * ben > (doc ? 0.18 : 0.3));
        const khongChe = mucTieu.every(v => { const q = chieu(v); return nhanVat.every(([a, b]) => { const qa = chieu(a), qb = chieu(b); return Math.abs(q.x - qa.x) > 0.22 || q.y > qb.y + 0.05; }); });
        if (lechDu && khongChe) return { pos, look, fov, neo: neo.clone().setY(1.8) };
        if (!tot) tot = { pos, look, fov, neo: neo.clone().setY(1.8) };
        break;
      }
    }
    return tot;
  }

  thoatTheTuyetKy() {
    if (!this._inUltStance) return;
    this._inUltStance = null;
    this._tuTheDoi = null;
    this.reticles.forEach(r => { r.visible = false; });
    this._clearHeroAuras();
    this._setCinemaMood(false);
    if (this.faceKeyLight) this.faceKeyLight.intensity = 0;
    this.heroes.forEach(hr => {
      if (hr.ultWeapon) { hr.ultWeapon.visible = false; if (hr.weaponR) hr.weaponR.visible = true; }
      hr.group.position.copy(hr.basePos);
      hr.group.rotation.set(0, hr.baseRotY, 0);
      if (hr.alive) this._playAction(hr, idleClipFor(hr.cfg.id));
    });
  }

  // Cộng Hưởng gọn gàng, tinh tế (0.85s): chỉ 1 vòng sáng tỏa nhẹ dưới chân + luồng sáng mảnh + ít hạt bay lên (không cồng kềnh!)
  dienCongHuong(heroId, colorStr) {
    const h = this.heroes.find(x => x.id === heroId);
    if (!h) return;
    const colHex = new T.Color(colorStr || '#ffd36a').getHex();
    const base = h.basePos.clone();
    const ringMat = new T.MeshBasicMaterial({ color: colHex, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const ring = new T.Mesh(new T.RingGeometry(0.9, 1.32, 36), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(base.x, 0.09, base.z);
    this._addTempMesh(ring, 0.82, (m, f) => {
      const e = 1 - Math.pow(1 - f, 3);
      m.scale.setScalar(0.75 + e * 2.1);
      ringMat.opacity = 0.85 * (1 - f);
    });
    const veilMat = new T.MeshBasicMaterial({ color: colHex, transparent: true, opacity: 0.34, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const veil = new T.Mesh(new T.CylinderGeometry(0.82, 1.05, 4.2, 20, 1, true), veilMat);
    veil.position.set(base.x, 2.1, base.z);
    this._addTempMesh(veil, 0.78, (m, f) => {
      const env = Math.sin(f * Math.PI);
      m.scale.set(0.85 + f * 0.35, 0.75 + env * 0.35, 0.85 + f * 0.35);
      veilMat.opacity = 0.34 * env;
    });
    this._spawnRisingEmbers(base, colHex, 12, 1.15, 0.85);
  }

  doiGiaiDoanBoss(phaseIdx, coHieuUng) {
    if (!this.boss) return;
    this.datChoangBoss(false);
    const gd = (window.BOSS_THONG_TIN.giaiDoan || [])[phaseIdx] || window.BOSS_THONG_TIN.giaiDoan[0];
    this.boss.phase = phaseIdx;
    this.boss.ringMat.color.setHex(gd.mauHaoQuang);
    this.boss.haloMat.color.setHex(phaseIdx === 0 ? 0xffdf82 : gd.mauHaoQuang);
    this.scene.fog.color.setHex(gd.mauTroi);

    const setGroup = (name, fn) => (this.boss.mats[name] || []).forEach(m => { delete m._savedEmissive; delete m._savedEmInt; fn(m); });
    setGroup('eye_glow', m => { m.color.setHex(gd.mauCore); m.emissive.setHex(gd.mauCore); m.emissiveIntensity = 1.9 + phaseIdx * 0.45; });
    setGroup('heart_glow', m => { m.color.setHex(gd.mauCore); m.emissive.setHex(gd.mauTinhThe); m.emissiveIntensity = 0.85 + phaseIdx * 0.25; });
    setGroup('ice', m => { m.emissive.setHex(gd.mauTinhThe); m.emissiveIntensity = 0.5 + phaseIdx * 0.35; });
    setGroup('crystal', m => { m.emissive.setHex(gd.mauTinhThe); m.emissiveIntensity = 0.55 + phaseIdx * 0.4; });
    setGroup('bone', m => { m.color.setHex(gd.mauThanTint); });
    setGroup('skull', m => { m.color.setHex(gd.mauThanTint); });
    setGroup('membrane', m => { m.color.setHex(gd.mauThanTint); m.emissive.setHex(gd.mauTinhThe); m.emissiveIntensity = 0.15 + phaseIdx * 0.25; });

    if (coHieuUng) {
      this._setCinemaMood(true, gd.mauHaoQuang);
      // Lấy trọn đầu Rồng ngẩng cao lúc Roar!
      this._camCut(new T.Vector3(-3.8, 5.4, 12.6), new T.Vector3(0, 7.2, -8.8), 48, -0.03);
      this._playAction(this.boss, 'Roar', { once: true, force: true });
      this._spawnImpactDome(this.boss.basePos.clone().add(new T.Vector3(0, 4.5, 0)), gd.mauHaoQuang, 9.5, 1.0);
      this._spawnSparks(this.boss.basePos.clone().add(new T.Vector3(0, 4.2, 0)), gd.mauHaoQuang, 40);
      this.shakeAmt = 0.48;
      this.heroes.forEach(h => {
        this.phatPVFX('revive-pillar', h.basePos.clone().add(new T.Vector3(0, 2.0, 0)), { size: 4.2, tint: 0xffe484 });
        this.phatPVFX('healing-circle', h.basePos.clone().add(new T.Vector3(0, 0.08, 0)), { size: 3.4, flat: true });
        if (!h.alive) { h.alive = true; this._playAction(h, 'Spawn_Ground', { once: true }); }
      });
      setTimeout(() => {
        this._setCinemaMood(false);
        if (this.boss) this._playAction(this.boss, 'Idle');
        this.heroes.forEach(h => { if (h.alive) this._playAction(h, idleClipFor(h.cfg.id)); });
        this.datMayQuayMacDinh();
      }, 2900);
    }
  }

  _joltBoss(power = 1.0) {
    this.bossRecoilZ = -1.35 * power;
    this.bossRecoilPitch = -0.25 * power;
  }

  _joltMinion(m, power = 1.0) {
    if (!m) return;
    m.recoilZ = -1.1 * power;
    m.flashTimer = 0.14;
    m.model.traverse(o => {
      if (o.isMesh && o.material && o.material.emissive) {
        if (!o.material._mSaved) { o.material._mSaved = o.material.emissive.clone(); o.material._mInt = o.material.emissiveIntensity || 0; }
        o.material.emissive.setHex(0xffffff);
        o.material.emissiveIntensity = 2.2;
      }
    });
  }

  _flashBossHit(colorHex) {
    if (!this.boss) return;
    this.bossFlashTimer = 0.12;
    Object.values(this.boss.mats).forEach(arr => arr.forEach(m => {
      if (!m._savedEmissive) m._savedEmissive = m.emissive.clone();
      if (m._savedEmInt == null) m._savedEmInt = m.emissiveIntensity;
      m.emissive.setHex(colorHex || 0xffdf99);
      m.emissiveIntensity = 0.78;
    }));
  }

  datMayQuayMacDinh() {
    const portrait = window.innerWidth < window.innerHeight;
    this.camTargetFov = portrait ? 58 : 48;
    this.camTargetRoll = 0;
    if (portrait) {
      this.camTargetPos.set(0, 7.2, 22.0);
      this.camTargetLook.set(0, 2.7, -5.0);
    } else {
      this.camTargetPos.set(-3.2, 5.6, 17.8);
      this.camTargetLook.set(0, 3.4, -4.8);
    }
    this.camLerp = 3.8;
  }

  veDoiHinh() {
    this.tweens = [];
    this.datMucTieuKhoa(null);
    this._setCinemaMood(false);
    this.heroes.forEach(h => {
      h.group.position.copy(h.basePos);
      h.group.rotation.set(0, h.baseRotY, 0);
      if (h.ultWeapon) { h.ultWeapon.visible = false; if (h.weaponR) h.weaponR.visible = true; }
      if (h.alive) this._playAction(h, idleClipFor(h.cfg.id));
    });
    this.minions.forEach(m => {
      if (!m.alive) return;
      m.group.position.copy(m.pos);
      m.group.rotation.set(0, m.rotY, 0);
    });
    if (this.boss) {
      this.boss.group.position.copy(this.boss.basePos);
      this.boss.group.rotation.set(0, this.boss.baseRotY, 0);
      this._playAction(this.boss, 'Idle');
    }
  }

  xoaHieuUng() {
    this._clearFxTimers();
    this.activeMeshes.forEach(a => this.vfxRoot.remove(a.mesh));
    this.activeMeshes = [];
    this.activeParticles.forEach(p => this.vfxRoot.remove(p.mesh));
    this.activeParticles = [];
    this.activeSprites.forEach(s => { this.vfxRoot.remove(s.mesh); s.tex.dispose(); s.mesh.material.dispose(); });
    this.activeSprites = [];
    this.tweens = [];
    this.hitstopTimer = 0;
    this.slowMoTimer = 0;
    this.shakeAmt = 0;
    this.batKhienNhom(false);
  }

  dienGioiThieu(tocDo) {
    this._clearFxTimers();
    const s = 1 / (tocDo || 1);
    this._setCinemaMood(true, 0x7ae8ff);
    if (this.boss) this._playAction(this.boss, 'TakeOff', { once: true, force: true });
    // Góc quay rộng từ dưới ngước lên lấy TRỌN đầu Rồng, hàm đang há gầm và sải cánh!
    this._camCut(new T.Vector3(-11.5, 9.6, 16.5), new T.Vector3(0, 6.8, -8.8), 46, -0.04);
    this.camTargetPos.set(-2.4, 5.2, 12.2);
    this.camTargetLook.set(0, 7.4, -8.8);
    this.camTargetFov = 48;
    this.camLerp = 1.9;

    this._at(1850 * s, () => {
      if (this.boss) {
        this._playAction(this.boss, 'Roar', { once: true, force: true });
        this._onClipTime(this.boss, 'Roar', 0.58, () => {
          if (window.AmThanh && window.AmThanh.bossGam) window.AmThanh.bossGam(0);
          this._spawnImpactDome(this.boss.basePos.clone().add(new T.Vector3(0, 5.2, 1.5)), 0x7ae8ff, 10, 0.9);
          this._spawnSparks(this.boss.basePos.clone().add(new T.Vector3(0, 5.0, 1.0)), 0xffe484, 34);
          this.shakeAmt = 0.38;
        });
      }
    });

    this._at(3950 * s, () => {
      this._setCinemaMood(false);
      if (this.boss) this._playAction(this.boss, 'Idle');
      this.heroes.forEach(h => {
        this._playAction(h, previewFlourishFor(h.cfg.id), { once: true, force: true });
        this._at(750 * s, () => this._playAction(h, idleClipFor(h.cfg.id)));
      });
      this.datMayQuayMacDinh();
    });
  }

  datDenXucXac(activeHeroIdx, locked) {
    this.heroes.forEach((h, idx) => {
      const on = idx === activeHeroIdx;
      h.spotRing.material.opacity = on ? (locked ? 0.98 : 0.8) : 0.16;
      h.spotRing.scale.setScalar(on ? (locked ? 1.45 : 1.22) : 0.92);
    });
  }

  /* ==================== HIỆU ỨNG ANIME CỰC NẶNG TAY (SLASH + STARBURST + FLASH + SHARDS) ==================== */
  _spawnSlashArc(worldPos, tex, size, rotZ, lifeSec) {
    const m = new T.Mesh(
      new T.PlaneGeometry(size, size),
      new T.MeshBasicMaterial({ map: tex || this.slashGoldTex, transparent: true, opacity: 1.0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
    );
    m.position.copy(worldPos);
    this._addTempMesh(m, lifeSec || 0.34, (mesh, f) => {
      mesh.quaternion.copy(this.camera.quaternion);
      mesh.rotateZ((rotZ || 0) + f * 1.5);
      mesh.scale.setScalar(0.6 + f * 1.1);
      mesh.material.opacity = Math.max(0, 1 - f * f);
    });
  }

  _spawnStarburst(worldPos, colorHex, size, lifeSec) {
    const m = new T.Mesh(
      new T.PlaneGeometry(size, size),
      new T.MeshBasicMaterial({ map: this.starTex, color: colorHex || 0xffffff, transparent: true, opacity: 1.0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
    );
    m.position.copy(worldPos);
    this._addTempMesh(m, lifeSec || 0.3, (mesh, f) => {
      mesh.quaternion.copy(this.camera.quaternion);
      mesh.rotateZ(f * 0.7);
      const sc = f < 0.22 ? (0.35 + f * 4.5) : (1.35 * (1 - (f - 0.22) / 0.78));
      mesh.scale.setScalar(Math.max(0.05, sc));
      mesh.material.opacity = 1 - f;
    });
  }

  _spawnImpactDome(worldPos, colorHex, maxScale, lifeSec) {
    const dome = new T.Mesh(
      new T.SphereGeometry(1, 16, 12),
      new T.MeshBasicMaterial({ color: colorHex || 0xffd27a, transparent: true, opacity: 0.06, blending: T.AdditiveBlending, depthWrite: false })
    );
    dome.position.copy(worldPos);
    this._addTempMesh(dome, lifeSec || 0.36, (m, f) => {
      const e = 1 - Math.pow(1 - f, 3);
      m.scale.setScalar(0.5 + e * maxScale * 0.75);
      m.material.opacity = 0.065 * (1 - f);
    });

    const ring = new T.Mesh(
      new T.RingGeometry(0.82, 1.12, 36),
      new T.MeshBasicMaterial({ color: colorHex || 0xffffff, transparent: true, opacity: 0.88, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(worldPos.x, 0.09, worldPos.z);
    this._addTempMesh(ring, (lifeSec || 0.4) * 1.1, (m, f) => {
      m.scale.setScalar(0.75 + f * maxScale * 1.15);
      m.material.opacity = 0.88 * (1 - f);
    });
  }

  _spawnAnimeImpact(worldPos, colorHex, slashTex, power = 1.0, isBoss = true, targetEntity = null) {
    if (isBoss) {
      this._flashBossHit(colorHex);
      this._joltBoss(power);
    } else if (targetEntity && targetEntity.recoilZ != null) {
      this._joltMinion(targetEntity, power);
    }
    if (this.onImpactFlash) this.onImpactFlash(colorHex, Math.min(0.85, power * 0.42));
    // Razor-sharp anime cross-spark + crisp colored slash streaks (NO white-blob blowout!)
    const pClamped = Math.min(1.65, power);
    this._spawnStarburst(worldPos, 0xffffff, 2.3 * pClamped, 0.2);
    this._spawnStarburst(worldPos, colorHex, 3.6 * pClamped, 0.28);
    this._spawnSlashArc(worldPos, slashTex, 4.0 * pClamped, Math.random() * 1.4 - 0.7, 0.32);
    if (power >= 1.15) {
      this._spawnSlashArc(worldPos, slashTex, 3.8 * pClamped, -1.35 + Math.random() * 0.4, 0.36);
    }
    this._spawnImpactDome(worldPos, colorHex, 3.2 * pClamped, 0.42);
    this._spawnSparks(worldPos, colorHex, Math.round(28 * pClamped));
  }

  /* ==================== 7 BỘ HIỆU ỨNG ĐIỆN ẢNH CẤP CAO (CỔNG TRỜI · SÉT · LASER · ĐẠI VŨ KHÍ · LỒNG KIẾM · LỐC XOÁY · GƯƠNG PHÉP) ==================== */
  _spawnSkyPortal(pos, colorHex, size, lifeSec, lookTarget) {
    const g = new T.Group();
    g.position.copy(pos);
    const outer = new T.Mesh(
      new T.PlaneGeometry(size, size),
      new T.MeshBasicMaterial({ map: this.runeTex, color: colorHex, transparent: true, opacity: 0.94, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
    );
    const inner = new T.Mesh(
      new T.RingGeometry(size * 0.24, size * 0.34, 36),
      new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
    );
    g.add(outer, inner);
    let funnel = null;
    if (this.vfxMeshes && this.vfxMeshes.vortexFunnel) {
      funnel = this.vfxMeshes.vortexFunnel.clone(true);
      const fMat = this._makeScrollShaderMat(colorHex, 0xffffff, 'voronoiNoise', { speedY: -1.8, speedX: 0.6, alpha: 0.52, repX: 2.0, repY: 2.0 });
      funnel.traverse(o => { if (o.isMesh) o.material = fMat; });
      funnel.scale.setScalar(size * 0.15);
      funnel.rotation.x = Math.PI / 2;
      funnel.userData._mat = fMat;
      g.add(funnel);
    }
    if (lookTarget) g.lookAt(lookTarget);
    else g.rotation.x = Math.PI / 2;
    this._addTempMesh(g, lifeSec || 1.6, (m, f) => {
      outer.rotation.z += 0.08;
      inner.rotation.z -= 0.14;
      if (funnel) {
        funnel.rotation.y += 0.12;
        const fm = funnel.userData._mat;
        if (fm.uniforms) { fm.uniforms.uTime.value = f * 2.4; fm.uniforms.uAlpha.value = 0.52 * Math.sin(Math.min(1, f) * Math.PI); }
        else fm.opacity = 0.42 * Math.sin(Math.min(1, f) * Math.PI);
      }
      const sc = f < 0.18 ? (0.2 + (f / 0.18) * 0.85) : f > 0.82 ? Math.max(0.05, (1 - f) / 0.18) : 1.05;
      m.scale.setScalar(sc);
      outer.material.opacity = 0.94 * Math.sin(Math.min(1, f) * Math.PI);
      inner.material.opacity = 0.72 * Math.sin(Math.min(1, f) * Math.PI);
    });
  }

  _spawnLightningBolt(topPos, botPos, colorHex, lifeSec, thickness = 0.22) {
    const g = new T.Group();
    const segs = 6;
    const pts = [];
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const p = new T.Vector3().lerpVectors(topPos, botPos, f);
      if (i > 0 && i < segs) {
        p.x += (Math.random() - 0.5) * 2.1;
        p.z += (Math.random() - 0.5) * 1.6;
      }
      pts.push(p);
    }
    const coreMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98, blending: T.AdditiveBlending, depthWrite: false });
    const glowMat = new T.MeshBasicMaterial({ color: colorHex || 0xffcc44, transparent: true, opacity: 0.65, blending: T.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < segs; i++) {
      const a = pts[i], b = pts[i + 1];
      const dist = a.distanceTo(b);
      const mid = a.clone().lerp(b, 0.5);
      const c1 = new T.Mesh(new T.CylinderGeometry(thickness * 0.45, thickness * 0.45, dist, 6, 1, true), coreMat);
      c1.position.copy(mid); c1.lookAt(b); c1.rotateX(Math.PI / 2);
      const c2 = new T.Mesh(new T.CylinderGeometry(thickness * 1.6, thickness * 1.6, dist, 6, 1, true), glowMat);
      c2.position.copy(mid); c2.lookAt(b); c2.rotateX(Math.PI / 2);
      g.add(c1, c2);
    }
    this._addTempMesh(g, lifeSec || 0.38, (m, f) => {
      const flick = (Math.sin(f * 55) > -0.3 ? 1 : 0.35) * (1 - f);
      coreMat.opacity = flick;
      glowMat.opacity = flick * 0.68;
    });
    this._spawnImpactDome(botPos, colorHex || 0xffcc44, 3.6, 0.36);
  }

  _spawnLaserBeam(fromPos, toPos, colorHex, radius = 0.55, lifeSec = 0.55) {
    const dist = Math.max(0.2, fromPos.distanceTo(toPos));
    const g = new T.Group();
    const coreMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false });
    const auraMat = new T.MeshBasicMaterial({ color: colorHex || 0x62c4ff, transparent: true, opacity: 0.36, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const core = new T.Mesh(new T.CylinderGeometry(radius * 0.36, radius * 0.36, dist, 10, 1, true), coreMat);
    const aura = new T.Mesh(new T.CylinderGeometry(radius * 0.9, radius * 1.25, dist, 12, 1, true), auraMat);
    g.add(core, aura);
    g.position.copy(fromPos).lerp(toPos, 0.5);
    g.lookAt(toPos); g.rotateX(Math.PI / 2);
    this._addTempMesh(g, lifeSec, (m, f) => {
      const env = Math.sin(f * Math.PI);
      const pulse = 0.85 + Math.sin(f * 36) * 0.16;
      m.scale.set(pulse * env, 1, pulse * env);
      coreMat.opacity = 0.7 * env;
      auraMat.opacity = 0.38 * env;
    });
  }

  _spawnGiantWeaponDrop(weaponKey, targetPos, colorHex, scale, dropTimeSec, lifeSec) {
    if (!this.weapons[weaponKey]) return;
    const w = this.weapons[weaponKey].clone(true);
    w.traverse(o => {
      if (o.isMesh && o.material) {
        o.material = o.material.clone();
        o.material.emissive = new T.Color(colorHex || 0xffd26a);
        o.material.emissiveIntensity = 1.35;
      }
    });
    w.scale.setScalar(scale || 6.5);
    w.rotation.set(Math.PI, Math.random() * 0.6 - 0.3, 0);
    const startY = 24;
    w.position.set(targetPos.x, startY, targetPos.z);
    const dropFrac = Math.min(0.75, (dropTimeSec || 0.5) / (lifeSec || 1.4));
    this._addTempMesh(w, lifeSec || 1.4, (m, f) => {
      const p = Math.min(1, f / dropFrac);
      m.position.y = startY - p * p * (startY - (targetPos.y + 0.8));
      if (p < 1) m.rotation.y += 0.12;
    });
  }

  _spawnSlashCage(centerPos, slashTex, colorHex, count, radius, lifeSec) {
    const g = new T.Group();
    g.position.copy(centerPos);
    const blades = [];
    for (let i = 0; i < count; i++) {
      const m = new T.Mesh(
        new T.PlaneGeometry(radius * 2.2, radius * 0.55),
        new T.MeshBasicMaterial({ map: slashTex || this.slashPinkTex, color: colorHex || 0xff6699, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
      );
      const a = (i / count) * Math.PI * 2;
      m.position.set(Math.cos(a) * radius * 0.35, (i % 3 - 1) * 1.1, Math.sin(a) * radius * 0.35);
      m.rotation.set((Math.random() - 0.5) * 1.4, a, (Math.random() - 0.5) * 1.6);
      g.add(m);
      blades.push(m);
    }
    this._addTempMesh(g, lifeSec || 1.1, (m, f) => {
      m.rotation.y += 0.04;
      const expand = f > 0.72 ? (1 + ((f - 0.72) / 0.28) * 1.2) : (0.55 + Math.min(1, f * 3.5) * 0.45);
      m.scale.setScalar(expand);
      const op = f > 0.72 ? (1 - (f - 0.72) / 0.28) : 0.95;
      blades.forEach(b => { b.material.opacity = Math.max(0, op); });
    });
  }

  _spawnTornadoStack(centerPos, col1, col2, layers, height, lifeSec) {
    const g = new T.Group();
    g.position.set(centerPos.x, 0.3, centerPos.z);
    const rings = [];
    for (let r = 0; r < layers; r++) {
      const f = r / Math.max(1, layers - 1);
      const rad = 1.6 + f * 5.2;
      const mat = new T.MeshBasicMaterial({ color: r % 2 === 0 ? col1 : col2, transparent: true, opacity: 0.88, blending: T.AdditiveBlending, depthWrite: false });
      const torus = new T.Mesh(new T.TorusGeometry(rad, 0.14 + f * 0.06, 8, 40), mat);
      torus.rotation.set(Math.PI / 2 + (r % 2 ? 0.14 : -0.14), 0, r * 0.7);
      torus.position.y = f * height;
      g.add(torus);
      rings.push({ mesh: torus, mat, baseY: f * height, spd: (r % 2 ? 1 : -1) * (0.22 + (1 - f) * 0.16) });
    }
    this._addTempMesh(g, lifeSec || 1.6, (m, f) => {
      const env = Math.sin(f * Math.PI);
      rings.forEach(ri => {
        ri.mesh.rotation.z += ri.spd;
        ri.mesh.position.y = ri.baseY + f * 2.2;
        ri.mesh.scale.setScalar(0.8 + f * 0.55);
        ri.mat.opacity = 0.88 * env;
      });
    });
  }

  _spawnMirrorRing(centerPos, col1, col2, count, radius, lifeSec) {
    const g = new T.Group();
    g.position.set(centerPos.x, 2.6, centerPos.z);
    const mirrors = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const pane = new T.Mesh(
        new T.PlaneGeometry(2.2, 4.2),
        new T.MeshBasicMaterial({ map: this.runeTex, color: i % 2 ? col1 : col2, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
      );
      pane.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      pane.lookAt(centerPos.x, 2.6, centerPos.z);
      g.add(pane);
      mirrors.push(pane);
    }
    this._addTempMesh(g, lifeSec || 1.7, (m, f) => {
      m.rotation.y += 0.03;
      const sc = f < 0.18 ? (f / 0.18) : f > 0.8 ? (1 + (f - 0.8) * 2.5) : 1;
      const op = f > 0.8 ? Math.max(0, 1 - (f - 0.8) / 0.2) : 0.86;
      mirrors.forEach(p => { p.scale.setScalar(Math.max(0.05, sc)); p.material.opacity = op; });
    });
  }

  // Mũi tên năng lượng 3D sắc nét (có mũi sáng + vệt tia sáng dọc thân, KHÔNG bị mảng vuông thô!)
  _spawnEnergyArrow(fromPos, toPos, colorHex, durSec, scale = 1.0) {
    const g = new T.Group();
    if (this.weapons.arrow_B) {
      const arr = this.weapons.arrow_B.clone(true);
      arr.scale.setScalar(2.6 * scale);
      g.add(arr);
    }
    const streak = new T.Mesh(
      new T.CylinderGeometry(0.03 * scale, 0.11 * scale, 2.2 * scale, 8, 1, true),
      new T.MeshBasicMaterial({ color: colorHex || 0x5ee39a, transparent: true, opacity: 0.58, depthWrite: false })
    );
    streak.rotation.x = Math.PI / 2;
    streak.position.z = -1.0 * scale;
    const tip = new T.Mesh(
      new T.ConeGeometry(0.13 * scale, 0.58 * scale, 8),
      new T.MeshBasicMaterial({ color: 0xeafff5, transparent: true, opacity: 0.92, depthWrite: false })
    );
    tip.rotation.x = Math.PI / 2;
    tip.position.z = 0.85 * scale;
    g.add(streak, tip);
    g.position.copy(fromPos);
    g.lookAt(toPos);
    this._addTempMesh(g, durSec || 0.34, (m, f) => {
      m.position.lerpVectors(fromPos, toPos, f);
    });
  }

  // Cột năng lượng xoắn ốc Thiên Hà (như Đại Pháo Không Gian HSR — sắc nét 3D, KHÔNG lóa trắng!)
  _spawnHelixPillar(topPos, botPos, col1, col2, radius = 2.4, lifeSec = 1.25) {
    this._spawnLaserBeam(topPos, botPos, col1, radius * 0.82, lifeSec);
    const height = Math.max(2, topPos.y - botPos.y);
    const g = new T.Group();
    g.position.set(botPos.x, botPos.y, botPos.z);
    const ribbons = [];
    for (let i = 0; i < 6; i++) {
      const mat = new T.MeshBasicMaterial({ color: i % 2 ? col2 : col1, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false });
      const ring = new T.Mesh(new T.TorusGeometry(radius * (1.2 + (i % 3) * 0.35), 0.12, 8, 40), mat);
      ring.rotation.set(Math.PI / 2 + (i % 2 ? 0.22 : -0.22), 0, i * 1.0);
      ring.position.y = (i / 6) * height;
      g.add(ring);
      ribbons.push({ mesh: ring, mat, y0: ring.position.y });
    }
    this._addTempMesh(g, lifeSec, (m, f) => {
      const env = Math.sin(f * Math.PI);
      ribbons.forEach((rb, idx) => {
        rb.mesh.rotation.z += (idx % 2 ? 0.28 : -0.28);
        rb.mesh.position.y = Math.max(0.2, rb.y0 - f * height * 0.75);
        rb.mesh.scale.setScalar(0.85 + f * 0.65);
        rb.mat.opacity = 0.72 * env;
      });
    });
  }

  // Vụ nổ Thiên Hà 3D siêu mịn đồng nhất phong cách (thay thế hoàn toàn sprite pixel lệch tông!)
  _spawnCelestialNova(worldPos, col1, col2, scale = 1.0, lifeSec = 0.95) {
    const p = worldPos.clone();
    this._spawnImpactDome(p, col1, 10.5 * scale, lifeSec);
    this._spawnImpactDome(p.clone().add(new T.Vector3(0, 0.3, 0)), col2 || 0xffffff, 7.2 * scale, lifeSec * 0.8);
    this._spawnStarburst(p.clone().add(new T.Vector3(0, 1.0, 0)), 0xffffff, 4.2 * scale, 0.26);
    this._spawnStarburst(p.clone().add(new T.Vector3(0, 1.0, 0)), col1, 6.0 * scale, 0.38);
    // 2 vòng sóng xung kích nghiêng chéo kiểu anime
    [0.55, -0.55].forEach((tilt, idx) => {
      const mat = new T.MeshBasicMaterial({ color: idx === 0 ? col1 : (col2 || col1), transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      const sw = new T.Mesh(new T.RingGeometry(0.9, 1.45, 40), mat);
      sw.position.copy(p).add(new T.Vector3(0, 1.2, 0));
      sw.rotation.set(Math.PI / 2 + tilt, idx * 0.6, 0);
      this._addTempMesh(sw, lifeSec * 0.85, (m, f) => {
        const e = 1 - Math.pow(1 - f, 3);
        m.scale.setScalar(0.6 + e * 7.8 * scale);
        mat.opacity = 0.92 * (1 - f);
      });
    });
    this._spawnSparks(p.clone().add(new T.Vector3(0, 1.4, 0)), col1, Math.round(36 * scale));
    if (col2) this._spawnSparks(p.clone().add(new T.Vector3(0, 1.8, 0)), col2, Math.round(24 * scale));
  }

  phatPVFX(key, worldPos, opts = {}) {
    const info = this.pvfx[key];
    if (!info) return;
    const size = opts.size || 3.4;
    const tex = info.tex.clone();
    tex.needsUpdate = true; tex.magFilter = T.NearestFilter; tex.minFilter = T.NearestFilter; tex.generateMipmaps = false;
    const f0 = info.frames[0] || [0, 0, 1, 1];
    const cao = opts.giuTiLe ? size * f0[3] / f0[2] : size;   // (Claude) giữ đúng tỉ lệ khung hình
    const geo = new T.PlaneGeometry(size, cao);
    if (opts.chamDat) geo.translate(0, cao / 2, 0);              // (Claude) đáy hình chạm đất
    const mesh = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: T.DoubleSide, color: opts.tint ? new T.Color(opts.tint) : new T.Color(0xffffff) })
    );
    mesh.position.copy(worldPos);
    if (opts.flat) mesh.rotation.x = -Math.PI / 2;
    this.vfxRoot.add(mesh);
    if (opts.cong) mesh.material.blending = T.AdditiveBlending;
    const sp = { mesh, tex, info, flat: !!opts.flat, frameIdx: 0, elapsedMs: 0, speed: opts.speed || 1 };
    this._applySpriteFrame(sp, 0);
    this.activeSprites.push(sp);
    return sp;
  }

  _applySpriteFrame(sp, idx) {
    const f = sp.info.frames[idx];
    if (!f) return;
    const [x, y, fw, fh] = f;
    sp.tex.repeat.set(fw / sp.info.w, fh / sp.info.h);
    sp.tex.offset.set(x / sp.info.w, 1 - (y + fh) / sp.info.h);
  }

  _spawnSparks(origin, colorHex, count) {
    const n = this.lowQuality ? Math.ceil(count * 0.5) : count;
    const geo = new T.OctahedronGeometry(0.14, 0);
    const mat = new T.MeshBasicMaterial({ color: colorHex || 0xffe484 });
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(geo, mat);
      m.position.copy(origin);
      const a = Math.random() * Math.PI * 2;
      const spd = 5.5 + Math.random() * 10.5;
      const vy = 3.0 + Math.random() * 8.5;
      this.vfxRoot.add(m);
      this.activeParticles.push({ mesh: m, vx: Math.cos(a) * spd, vy, vz: Math.sin(a) * spd, life: 0.45 + Math.random() * 0.45, age: 0 });
    }
  }

  _addTempMesh(mesh, lifeSec, updateFn) {
    this.vfxRoot.add(mesh);
    this.activeMeshes.push({ mesh, life: lifeSec, age: 0, update: updateFn });
  }

  _tween(dur, onUpdate, onDone) {
    this.tweens.push({ dur: Math.max(0.05, dur), t: 0, onUpdate, onDone });
  }

  _slashTexFor(nvId) {
    if (nvId === 'mage') return this.slashBlueTex;
    if (nvId === 'ranger') return this.slashGreenTex;
    if (nvId === 'rogue') return this.slashPinkTex;
    if (nvId === 'rogue-hooded') return this.slashPurpleTex;
    return this.slashGoldTex;
  }

  /* ==================== HỆ THỐNG AURA NGUYÊN TỐ + GÓC QUAY CẬN MẶT CHUẨN HSR (KHÔNG BAO GIỜ QUAY SAU LƯNG / CHUI HÁNG!) ==================== */
  _accentHexFor(nvId) {
    if (nvId === 'knight') return 0xffffff;
    if (nvId === 'barbarian') return 0xffe066;
    if (nvId === 'mage') return 0xffdf7a;
    if (nvId === 'ranger') return 0xd4ffea;
    if (nvId === 'rogue') return 0x2a0826;
    return 0xffd26a;
  }

  _spawnRisingEmbers(origin, colorHex, count, radius = 1.65, lifeSec = 1.3) {
    const n = this.lowQuality ? Math.ceil(count * 0.5) : count;
    const geo = new T.OctahedronGeometry(0.068, 0);
    const mat = new T.MeshBasicMaterial({ color: colorHex || 0xffe484, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < n; i++) {
      const m = new T.Mesh(geo, mat);
      const a = Math.random() * Math.PI * 2;
      // Vòng hạt nằm ngoài khoảng 1.05..2.3m để KHÔNG che ngang mắt/mũi nhân vật lúc cận mặt!
      const r = 1.05 + Math.random() * radius;
      m.position.set(origin.x + Math.cos(a) * r, origin.y + Math.random() * 1.4, origin.z + Math.sin(a) * r);
      this.vfxRoot.add(m);
      this.activeParticles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 0.55,
        vy: 2.6 + Math.random() * 3.8,
        vz: (Math.random() - 0.5) * 0.55,
        life: lifeSec * (0.6 + Math.random() * 0.45),
        age: 0,
        noGravity: true
      });
    }
  }

  _spawnHeroAura(hero, colorHex, accentHex, lifeSec = 1.8, scale = 1.0) {
    if (!hero) return;
    const sc = scale || 1.0;
    const g = new T.Group();
    g.userData.isHeroAura = true;
    g.position.copy(hero.group.position);

    // 1. Hai lớp cột khí / ngọn lửa nguyên tố cuộn xoáy quanh người nhân vật
    const cylMat1 = new T.MeshBasicMaterial({ map: this.auraTex, color: colorHex, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const cyl1 = new T.Mesh(new T.CylinderGeometry(0.92 * sc, 1.38 * sc, 4.1 * sc, 22, 1, true), cylMat1);
    cyl1.position.y = 1.95 * sc;

    const cylMat2 = new T.MeshBasicMaterial({ map: this.auraTex, color: accentHex || 0xffffff, transparent: true, opacity: 0.65, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const cyl2 = new T.Mesh(new T.CylinderGeometry(0.58 * sc, 0.88 * sc, 3.4 * sc, 18, 1, true), cylMat2);
    cyl2.position.y = 1.65 * sc;

    // 2. VÒNG HÀO QUANG THẦN THÁNH KHỔNG LỒ ĐẰNG SAU LƯNG NHÂN VẬT (ĐỐI DIỆN MẶT CAMERA!)
    const haloGrp = new T.Group();
    const hMat1 = new T.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false });
    const hMat2 = new T.MeshBasicMaterial({ color: accentHex || 0xffffff, transparent: true, opacity: 0.82, blending: T.AdditiveBlending, depthWrite: false });
    const outerRing = new T.Mesh(new T.TorusGeometry(1.92 * sc, 0.055 * sc, 8, 48), hMat1);
    const innerRing = new T.Mesh(new T.TorusGeometry(1.32 * sc, 0.036 * sc, 8, 40), hMat2);
    const haloRuneMat = new T.MeshBasicMaterial({ map: this.runeTex, color: colorHex, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const haloRune = new T.Mesh(new T.PlaneGeometry(3.6 * sc, 3.6 * sc), haloRuneMat);
    const raysGrp = new T.Group();
    for (let i = 0; i < 8; i++) {
      const ray = new T.Mesh(new T.BoxGeometry(0.055 * sc, 3.9 * sc, 0.03 * sc), hMat2);
      ray.rotation.z = (i * Math.PI) / 4;
      raysGrp.add(ray);
    }
    haloGrp.add(outerRing, innerRing, haloRune, raysGrp);

    // 3. Ba vòng sóng năng lượng dâng liên tục từ chân lên đầu
    const pulseRings = [];
    for (let i = 0; i < 3; i++) {
      const rMat = new T.MeshBasicMaterial({ color: i % 2 ? (accentHex || 0xffffff) : colorHex, transparent: true, opacity: 0.82, blending: T.AdditiveBlending, depthWrite: false });
      const rMesh = new T.Mesh(new T.TorusGeometry(1.18 * sc, 0.04 * sc, 8, 36), rMat);
      rMesh.rotation.x = Math.PI / 2;
      rMesh.userData = { phase: i / 3 };
      pulseRings.push(rMesh);
      g.add(rMesh);
    }

    // 4. Ấn ma pháp dưới sàn rực sáng dưới chân nhân vật
    const sealMat = new T.MeshBasicMaterial({ map: this.runeTex, color: colorHex, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const seal = new T.Mesh(new T.PlaneGeometry(4.8 * sc, 4.8 * sc), sealMat);
    seal.rotation.x = -Math.PI / 2;
    g.add(cyl1, cyl2, haloGrp, seal);

    this._spawnRisingEmbers(hero.group.position, colorHex, Math.round(32 * sc), 1.55 * sc, lifeSec * 0.9);
    if (accentHex && accentHex !== colorHex) {
      this._spawnRisingEmbers(hero.group.position, accentHex, Math.round(16 * sc), 1.15 * sc, lifeSec * 0.85);
    }

    this._addTempMesh(g, lifeSec, (m, f) => {
      // Bám theo nhân vật kể cả khi bay lên không trung!
      m.position.set(hero.group.position.x, hero.group.position.y, hero.group.position.z);
      const yaw = hero.group.rotation.y;
      const fwdX = Math.sin(yaw), fwdZ = Math.cos(yaw);
      haloGrp.position.set(-fwdX * 0.72 * sc, 1.72 * sc, -fwdZ * 0.72 * sc);
      haloGrp.rotation.set(0, yaw, 0);
      seal.position.set(0, -hero.group.position.y + 0.08, 0);

      const env = f < 0.14 ? (f / 0.14) : f > 0.78 ? Math.max(0, (1 - f) / 0.22) : 1.0;
      const pulse = 0.94 + Math.sin(f * 26) * 0.08;

      cyl1.rotation.y += 0.14;
      cyl2.rotation.y -= 0.2;
      cyl1.scale.set(pulse, 0.85 + Math.sin(f * 16) * 0.15, pulse);
      cylMat1.opacity = 0.85 * env;
      cylMat2.opacity = 0.65 * env;

      haloRune.rotation.z += 0.07;
      raysGrp.rotation.z -= 0.05;
      haloGrp.scale.setScalar((0.45 + 0.62 * Math.min(1, f * 4.5)) * (0.97 + Math.sin(f * 18) * 0.04));
      hMat1.opacity = 0.92 * env;
      hMat2.opacity = 0.82 * env;
      haloRuneMat.opacity = 0.72 * env;

      seal.rotation.z -= 0.08;
      seal.scale.setScalar(0.8 + env * 0.32);
      sealMat.opacity = 0.92 * env;

      pulseRings.forEach(pr => {
        const ph = (pr.userData.phase + f * 2.4) % 1;
        pr.position.y = 0.15 + ph * 3.5 * sc;
        pr.scale.setScalar(0.82 + ph * 0.55);
        pr.material.opacity = Math.sin(ph * Math.PI) * 0.88 * env;
      });
    });
  }

  // Góc quay CẬN MẶT CHÍNH DIỆN từ phía TRƯỚC nhân vật (camera luôn đứng trước mặt + chiếu đèn mặt + đẩy mượt!)
  _camHeroFaceAura(h, colorHex, durSec, s, opts = {}) {
    if (!h) return;
    const isMini = !!opts.mini;
    const liftY = opts.liftY || 0;
    const p = h.group.position;
    const yaw = h.group.rotation.y;
    // Vector hướng THẲNG RA TRƯỚC MẶT nhân vật (cùng chiều mặt nhìn Boss!)
    const fwd = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const right = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const side = h.idx === 0 ? 1 : -1;

    const distStart = isMini ? 4.4 : 4.95;
    const distEnd = isMini ? 3.8 : 4.2;
    const startPos = p.clone().addScaledVector(fwd, distStart).addScaledVector(right, side * 1.15).add(new T.Vector3(0, 1.42, 0));
    const endPos = p.clone().addScaledVector(fwd, distEnd).addScaledVector(right, side * -0.42).add(new T.Vector3(0, 1.62 + liftY, 0));
    const lookStart = p.clone().add(new T.Vector3(0, 1.38, 0));
    const lookEnd = p.clone().add(new T.Vector3(0, 1.48 + liftY, 0));

    this._camCut(startPos, lookStart, isMini ? 36 : 35, side * -0.05);
    this.camTargetPos.copy(endPos);
    this.camTargetLook.copy(lookEnd);
    this.camTargetFov = isMini ? 34 : 33;
    this.camTargetRoll = side * 0.03;
    this.camLerp = isMini ? 3.0 : 1.75;

    if (this.faceKeyLight) {
      this.faceKeyLight.position.copy(p).addScaledVector(fwd, 2.35).add(new T.Vector3(0, 2.25 + liftY * 0.5, 0));
      this.faceKeyLight.color.setHex(0xfff5e4).lerp(new T.Color(colorHex || 0xffdf7a), 0.25);
      this.faceKeyLight.intensity = isMini ? 3.6 : 4.8;
    }
  }

  // Điểm đứng cận chiến an toàn: LUÔN đứng thoáng trước móng Boss (KHÔNG bao giờ chui dưới háng Boss!)
  _meleeStrikePos(h, tgInfo) {
    if (tgInfo.isBoss) {
      const sx = h.basePos.x <= 0 ? -2.2 : 2.2;
      return new T.Vector3(sx, 0, -0.6);
    }
    const ep = tgInfo.entity ? tgInfo.entity.pos : tgInfo.pos;
    return new T.Vector3(ep.x + (ep.x < 0 ? 0.55 : -0.55), 0, ep.z + 2.5);
  }

  // Góc quay HÀNH ĐỘNG NGANG 3/4 CHUẨN HSR: Camera đứng lệch hẳn sang bên ngang tầm nhân vật -> thấy TOÀN THÂN nhân vật nghiêng mặt vung kiếm + TRỌN VẸN từ móng tới đầu Rồng!
  _camMeleeHeroic(strikePos, tgInfo) {
    if (tgInfo.isBoss) {
      const side = strikePos.x <= 0 ? -1 : 1;
      this._camCut(
        new T.Vector3(side * 10.6, 3.8, 2.2),
        new T.Vector3(-side * 0.4, 4.3, -5.2),
        50, side * 0.035
      );
      this.camTargetPos.set(side * 9.8, 4.2, 3.2);
      this.camTargetLook.set(-side * 0.2, 4.4, -5.6);
      this.camTargetFov = 49;
      this.camLerp = 3.0;
    } else {
      const side = strikePos.x <= 0 ? 1 : -1;
      const mid = tgInfo.pos.clone().lerp(strikePos.clone().setY(1.4), 0.38);
      this._camCut(
        new T.Vector3(strikePos.x + side * 5.8, 2.9, strikePos.z + 3.4),
        mid,
        44, side * -0.035
      );
      this.camTargetPos.set(strikePos.x + side * 5.2, 3.2, strikePos.z + 4.2);
      this.camTargetLook.copy(mid);
      this.camLerp = 3.2;
    }
  }

  /* ==================== BỘ SHADER NGUYÊN TỐ 3D THẬT (GLSL CUỘN VÂN NĂNG LƯỢNG · HƯ KHÔNG · DUNG NHAM · BĂNG TINH · PHONG BÃO · THỦY LÔI) ==================== */
  _makeScrollShaderMat(col1Hex, col2Hex, texKey, opts = {}) {
    const tex = (this.vfxTex && this.vfxTex[texKey]) || null;
    if (!tex) {
      return new T.MeshBasicMaterial({
        color: col1Hex, transparent: true, opacity: opts.alpha != null ? opts.alpha : 0.82,
        blending: opts.normalBlend ? T.NormalBlending : T.AdditiveBlending, depthWrite: false, side: T.DoubleSide
      });
    }
    return new T.ShaderMaterial({
      uniforms: {
        uTex: { value: tex },
        uTime: { value: 0 },
        uAlpha: { value: opts.alpha != null ? opts.alpha : 0.88 },
        uCol1: { value: new T.Color(col1Hex) },
        uCol2: { value: new T.Color(col2Hex != null ? col2Hex : 0xffffff) },
        uScroll: { value: new T.Vector2(opts.speedX || 0, opts.speedY != null ? opts.speedY : -1.4) },
        uRepeat: { value: new T.Vector2(opts.repX || 1.5, opts.repY || 1.5) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uTime;
        uniform float uAlpha;
        uniform vec3 uCol1;
        uniform vec3 uCol2;
        uniform vec2 uScroll;
        uniform vec2 uRepeat;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv * uRepeat + uScroll * uTime;
          float n = texture2D(uTex, uv).r;
          float edge = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.80, vUv.y);
          float core = smoothstep(0.32, 0.88, n);
          vec3 col = mix(uCol1, uCol2, core * 0.72);
          float a = clamp(n * 1.25 * edge * uAlpha, 0.0, 1.0);
          if (a < 0.015) discard;
          gl_FragColor = vec4(col, a);
        }`,
      transparent: true,
      blending: opts.normalBlend ? T.NormalBlending : T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide
    });
  }

  // CHIẾN BINH (Đất Đá & Lôi Chấn): Vết nứt địa chấn + Khối đá bazan góc cạnh thật (flatShading xám đá, KHÔNG hình nón nâu!) + mảnh đá văng + tia sét vàng!
  _spawnMagmaFissureAndSpikes(centerPos, count = 8, radius = 3.8, lifeSec = 1.25) {
    // (Claude 16/12) Đất + Sét bằng hình PVFX: nện đất, hố nứt, sét giáng quanh tâm, sấm vang. Không còn khối đá tự dựng.
    const c = new T.Vector3(centerPos.x, 0.02, centerPos.z);
    const s = Math.max(0.6, lifeSec / 1.25);
    if (!this.pvfx['ground-slam']) return;
    const ringMat = new T.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const vong = new T.Mesh(new T.RingGeometry(0.9, 1.15, 48), ringMat);
    vong.rotation.x = -Math.PI / 2; vong.position.copy(c).setY(0.06);
    this._addTempMesh(vong, 0.45 * s, (m, f) => { m.scale.setScalar(1 + f * radius * 0.9); ringMat.opacity = 0.85 * (1 - f); });
    this.phatPVFX('static-burst', c.clone().setY(1.3), { size: radius * 0.95, giuTiLe: true, cong: true, speed: 1.2 / s });
    this.phatPVFX('ground-slam', c.clone(), { size: radius * 2.3, giuTiLe: true, chamDat: true, speed: 1.1 / s });
    this._at(70 * s, () => this.phatPVFX('crater-impact', c.clone().add(new T.Vector3(0, 0, 0.4)), { size: radius * 1.7, giuTiLe: true, chamDat: true, speed: 1.1 / s }));
    const n = Math.max(3, Math.min(5, Math.round(count / 2)));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.4;
      const r = radius * (0.55 + (i % 2) * 0.3);
      const p = c.clone().add(new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r * 0.6));
      this._at((40 + i * 70) * s, () => this.phatPVFX('lightning-strike', p, { size: 4.6, giuTiLe: true, chamDat: true, cong: true, speed: 1.25 / s }));
    }
    this._at(160 * s, () => this.phatPVFX('thunderclap', c.clone().setY(0.3), { size: radius * 1.5, giuTiLe: true, chamDat: true, cong: true }));
    this._at(120 * s, () => this.phatPVFX('rock-shatter', c.clone().add(new T.Vector3(radius * 0.35, 0, 0.6)), { size: 2.6, giuTiLe: true, chamDat: true }));
  }

  // PHÁP SƯ — TRẬN PHÁP FRIEREN (Vòng ma pháp hình học xanh-trắng nét mảnh tinh tế, trong trẻo không rối mắt!)
  _spawnMagicCircle(pos, lookAtPos, radius = 2.0, col1 = 0x7ae8ff, col2 = 0xffffff, lifeSec = 1.15) {
    const g = new T.Group();
    g.position.copy(pos);
    if (lookAtPos) g.lookAt(lookAtPos);
    const m1 = new T.MeshBasicMaterial({ color: col1, transparent: true, opacity: 0.82, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const m2 = new T.MeshBasicMaterial({ color: col2, transparent: true, opacity: 0.72, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const outer = new T.Mesh(new T.RingGeometry(radius * 0.94, radius, 48), m1);
    const inner = new T.Mesh(new T.RingGeometry(radius * 0.64, radius * 0.67, 40), m2);
    // Hai tam giác nét mảnh tạo ngôi sao 6 cánh chuẩn trận pháp Frieren
    const tri1 = new T.Mesh(new T.RingGeometry(radius * 0.65, radius * 0.68, 3), m2);
    const tri2 = new T.Mesh(new T.RingGeometry(radius * 0.65, radius * 0.68, 3), m1);
    tri2.rotation.z = Math.PI;
    const runeM = new T.MeshBasicMaterial({ map: this.runeTex, color: col1, transparent: true, opacity: 0.42, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const rune = new T.Mesh(new T.PlaneGeometry(radius * 1.85, radius * 1.85), runeM);
    g.add(outer, inner, tri1, tri2, rune);
    g.scale.setScalar(0.05);
    this._addTempMesh(g, lifeSec, (m, f) => {
      const sc = f < 0.16 ? (1 - Math.pow(1 - f / 0.16, 3)) : f > 0.82 ? Math.max(0.05, 1 - (f - 0.82) / 0.18) : 1.0;
      const env = f > 0.8 ? (1 - f) / 0.2 : 1.0;
      m.scale.setScalar(sc);
      tri1.rotation.z += 0.04;
      tri2.rotation.z -= 0.04;
      rune.rotation.z += 0.025;
      m1.opacity = 0.82 * env;
      m2.opacity = 0.72 * env;
      runeM.opacity = 0.42 * env;
    });
    return g;
  }

  // PHÁP SƯ — ĐẠI TIA ZOLTRAAK (Lõi trắng chói sắc lẹm + vỏ lam tinh tế + 5 vòng sóng xung kích lướt dọc thân tia!)
  _spawnZoltraakBeam(fromPos, toPos, radius = 0.65, lifeSec = 0.85) {
    const dir = toPos.clone().sub(fromPos);
    const len = Math.max(2, dir.length() + 4.0);
    const mid = fromPos.clone().add(dir.clone().normalize().multiplyScalar(len * 0.5));
    const g = new T.Group();
    g.position.copy(mid);
    g.lookAt(toPos);
    g.rotateX(Math.PI / 2);

    const coreMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98, blending: T.AdditiveBlending, depthWrite: false });
    const sheathMat = new T.MeshBasicMaterial({ color: 0x5cd8ff, transparent: true, opacity: 0.56, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const outerMat = new T.MeshBasicMaterial({ color: 0x2688ff, transparent: true, opacity: 0.26, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const core = new T.Mesh(new T.CylinderGeometry(radius * 0.42, radius * 0.5, len, 14, 1, true), coreMat);
    const sheath = new T.Mesh(new T.CylinderGeometry(radius * 1.15, radius * 1.35, len, 18, 1, true), sheathMat);
    const outer = new T.Mesh(new T.CylinderGeometry(radius * 2.0, radius * 2.2, len, 18, 1, true), outerMat);
    g.add(core, sheath, outer);

    // 5 vòng sóng xung kích lướt dọc thân tia từ trận pháp xuyên thẳng tới Boss!
    const rings = [];
    for (let i = 0; i < 5; i++) {
      const rMat = new T.MeshBasicMaterial({ color: i % 2 ? 0xffffff : 0x8beeff, transparent: true, opacity: 0.88, blending: T.AdditiveBlending, depthWrite: false });
      const rg = new T.Mesh(new T.TorusGeometry(radius * (1.7 + (i % 2) * 0.4), 0.065, 8, 32), rMat);
      rg.rotation.x = Math.PI / 2;
      rg.userData = { mat: rMat, phase: i / 5 };
      g.add(rg);
      rings.push(rg);
    }

    this._addTempMesh(g, lifeSec, (m, f) => {
      const ramp = f < 0.1 ? (f / 0.1) : f > 0.72 ? Math.max(0.01, 1 - (f - 0.72) / 0.28) : 1.0;
      const pulse = 0.92 + Math.sin(f * 45) * 0.1;
      core.scale.set(ramp * pulse, 1, ramp * pulse);
      sheath.scale.set(ramp * (1 + (1 - ramp) * 0.4), 1, ramp * (1 + (1 - ramp) * 0.4));
      outer.scale.set(ramp * 1.1, 1, ramp * 1.1);
      coreMat.opacity = 0.98 * ramp;
      sheathMat.opacity = 0.56 * ramp;
      outerMat.opacity = 0.26 * ramp;
      rings.forEach(rg => {
        const ph = (rg.userData.phase + f * 2.6) % 1;
        rg.position.y = -len * 0.5 + ph * len;
        rg.scale.setScalar(0.75 + ph * 0.85);
        rg.userData.mat.opacity = Math.sin(ph * Math.PI) * 0.9 * ramp;
      });
    });
  }

  // PHÁP SƯ — LOẠT QUẢ CẦU MA PHÁP PHÓNG ĐÙNG-ĐÙNG (Hiện vòng cầu quanh trận pháp rồi bay cong liên hoàn vào mục tiêu!)
  _spawnArcaneOrb(startPos, endPos, arcOffset, col1, durSec, onHit) {
    const g = new T.Group();
    const core = new T.Mesh(new T.IcosahedronGeometry(0.36, 1), new T.MeshBasicMaterial({ color: 0xffffff }));
    const aura = new T.Mesh(new T.SphereGeometry(0.62, 12, 10), new T.MeshBasicMaterial({ color: col1 || 0x62d4ff, transparent: true, opacity: 0.62, blending: T.AdditiveBlending, depthWrite: false }));
    const glow = new T.Mesh(new T.PlaneGeometry(2.3, 2.3), new T.MeshBasicMaterial({ map: this.blueGlowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
    g.add(core, aura, glow);
    g.position.copy(startPos);
    const ctrl = startPos.clone().lerp(endPos, 0.42).add(arcOffset);
    this._addTempMesh(g, durSec, (m, f) => {
      const t = f * f * (3 - 2 * f);
      const inv = 1 - t;
      m.position.set(
        inv * inv * startPos.x + 2 * inv * t * ctrl.x + t * t * endPos.x,
        inv * inv * startPos.y + 2 * inv * t * ctrl.y + t * t * endPos.y,
        inv * inv * startPos.z + 2 * inv * t * ctrl.z + t * t * endPos.z
      );
      glow.quaternion.copy(this.camera.quaternion);
    });
    this._at(Math.round(durSec * 960), () => {
      this._spawnStarburst(endPos, col1 || 0x7ae8ff, 2.6, 0.22);
      const rMat = new T.MeshBasicMaterial({ color: col1 || 0x7ae8ff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      const rg = new T.Mesh(new T.RingGeometry(0.4, 0.85, 28), rMat);
      rg.position.copy(endPos);
      rg.quaternion.copy(this.camera.quaternion);
      this._addTempMesh(rg, 0.28, (mm, ff) => { mm.scale.setScalar(0.7 + ff * 2.8); rMat.opacity = 0.85 * (1 - ff); });
      if (onHit) onHit();
    });
  }

  // PHÁP SƯ (Băng Tinh / Tinh Hà): Cụm tinh thể băng 3D thật (pm_02_ice_crystal_shard.glb) trồi bùng nổ + hào quang băng tinh!
  _spawnIceGlacierSpikes(centerPos, count = 9, radius = 4.2, lifeSec = 1.35) {
    if (this.pvfx['ice-spike']) return this._bangTinhPVFX(centerPos, count, radius, lifeSec);
    const g = new T.Group();
    g.position.set(centerPos.x, 0.05, centerPos.z);

    const frostMat = this._makeScrollShaderMat(0x28a4ff, 0xd8f8ff, 'voronoiNoise', { speedX: 0.3, speedY: -0.5, alpha: 0.85, repX: 2.0, repY: 2.0 });
    const frostDisc = new T.Mesh(new T.RingGeometry(0.3, radius * 1.18, 36), frostMat);
    frostDisc.rotation.x = -Math.PI / 2;
    g.add(frostDisc);

    const crystalMat = new T.MeshStandardMaterial({
      color: 0x7ce6ff, emissive: 0x1b7aff, emissiveIntensity: 0.95,
      roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.92
    });
    const shards = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const dist = radius * (0.35 + Math.random() * 0.6);
      let sMesh;
      if (this.vfxMeshes && this.vfxMeshes.iceShard) {
        sMesh = this.vfxMeshes.iceShard.clone(true);
        sMesh.traverse(o => { if (o.isMesh) o.material = crystalMat; });
        const sc = 5.4 + Math.random() * 4.2;
        sMesh.scale.set(sc * 0.85, sc * 1.25, sc * 0.85);
      } else {
        sMesh = new T.Mesh(new T.OctahedronGeometry(0.65, 0), crystalMat);
        sMesh.scale.set(1.0, 5.2 + Math.random() * 2.4, 1.0);
      }
      sMesh.position.set(Math.cos(a) * dist, -3.2, Math.sin(a) * dist);
      sMesh.rotation.set((Math.random() - 0.5) * 0.38, a, (Math.random() - 0.5) * 0.38);
      sMesh.userData = { targetY: 1.8 + Math.random() * 1.8 };
      g.add(sMesh);
      shards.push(sMesh);
    }

    this._addTempMesh(g, lifeSec, (m, f) => {
      const rise = 1 - Math.pow(1 - Math.min(1, f / 0.14), 3);
      const fade = f > 0.72 ? (1 - (f - 0.72) / 0.28) : 1;
      shards.forEach(s => {
        s.position.y = -1.8 + (s.userData.targetY + 1.8) * rise;
        s.rotation.y += 0.015;
      });
      crystalMat.opacity = 0.92 * fade;
      if (frostMat.uniforms) {
        frostMat.uniforms.uTime.value = f * 1.6;
        frostMat.uniforms.uAlpha.value = 0.85 * Math.sin(Math.min(1, f) * Math.PI);
      }
    });
  }

  // (Claude 16/12) Băng của Pháp Sư bằng hình vẽ PVFX Foundry: vòng băng nổ dưới chân, cột băng trồi lần lượt, tinh thể bung lên
  _bangTinhPVFX(centerPos, count, radius, lifeSec) {
    const c = new T.Vector3(centerPos.x, 0.02, centerPos.z);
    const s = Math.max(0.6, lifeSec / 1.35);
    const frostMat = this._makeScrollShaderMat(0x28a4ff, 0xd8f8ff, 'voronoiNoise', { speedX: 0.3, speedY: -0.5, alpha: 0.7, repX: 2.0, repY: 2.0 });
    const disc = new T.Mesh(new T.RingGeometry(0.3, radius * 1.1, 40), frostMat);
    disc.rotation.x = -Math.PI / 2; disc.position.copy(c).setY(0.05);
    this._addTempMesh(disc, lifeSec * 1.2, (m, f) => {
      if (frostMat.uniforms) { frostMat.uniforms.uTime.value = f * 1.6; frostMat.uniforms.uAlpha.value = 0.7 * Math.sin(Math.min(1, f) * Math.PI); }
    });
    this.phatPVFX('frost-nova', c.clone(), { size: radius * 2.5, giuTiLe: true, chamDat: true, speed: 1.15 / s });
    const n = Math.min(count, 10);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const r = radius * (0.35 + Math.random() * 0.6);
      const p = c.clone().add(new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r * 0.7));
      this._at((40 + i * 55 + Math.random() * 40) * s, () => this.phatPVFX('ice-spike', p, { size: 3.0 + Math.random() * 1.6, giuTiLe: true, chamDat: true, speed: 1.2 / s }));
    }
    this._at(260 * s, () => this.phatPVFX('frost-explosion', c.clone().setY(0.6), { size: radius * 1.6, giuTiLe: true, chamDat: true, speed: 1.3 / s, cong: true }));
  }

  // (Claude 16/12) Quái nhỏ gục: chớp trắng, khựng, ngã, vỡ xương, hồn bay lên, chìm xuống đất rồi mới biến mất
  _dienChetQuai(m) {
    const goc = m.pos.clone();
    this._playAction(m, 'Death_A', { once: true, clamp: true, force: true, speed: 0.85 });
    this._joltMinion(m, 0.6);
    this._at(220, () => m.model.traverse(o => {
      if (o.isMesh && o.material && o.material._mSaved) { o.material.emissive.copy(o.material._mSaved); o.material.emissiveIntensity = o.material._mInt; }
    }));
    if (window.AmThanh && window.AmThanh.voGiap) { try { window.AmThanh.voGiap(); } catch (e) {} }
    this._spawnSparks(goc.clone().add(new T.Vector3(0, 1.4, 0)), 0xd9d2ff, 18);
    this.phatPVFX('bone-shatter', goc.clone().add(new T.Vector3(0, 1.5, 0.6)), { size: 5.2, giuTiLe: true, speed: 0.85 });
    this._at(380, () => this.phatPVFX('soul-harvest', goc.clone().add(new T.Vector3(0, 2.2, 0.6)), { size: 4.6, giuTiLe: true, cong: true }));
    this._at(950, () => this.phatPVFX('death-poof', goc.clone().setY(0.1).add(new T.Vector3(0, 0, 0.6)), { size: 4.8, giuTiLe: true, chamDat: true }));
    // nằm lại trên sàn một nhịp rồi tan dần (không chìm xuống đất)
    this._at(1500, () => {
      if (m.alive) return;
      const vl = [];
      m.model.traverse(o => {
        if (!o.isMesh || !o.material) return;
        if (!o.userData._vlRieng) { o.material = o.material.clone(); o.userData._vlRieng = true; }   // vật liệu riêng để mờ một con không mờ cả bầy
        o.material.transparent = true; vl.push(o.material);
      });
      this._tween(0.7, p => { if (!m.alive) vl.forEach(v => { v.opacity = 1 - p; }); }, () => {
        if (!m.alive) m.group.visible = false;
        vl.forEach(v => { v.opacity = 1; v.transparent = false; });
      });
    });
  }

  // XẠ THỦ (Phong Bão): Các dải lưỡi gió 3D cuộn xoắn tốc độ cao (GLSL slashStreaks) cắt quanh mục tiêu!
  _spawnWindCutterRibbons(centerPos, count = 5, radius = 3.2, height = 8.5, lifeSec = 1.15) {
    const g = new T.Group();
    g.position.set(centerPos.x, 0.2, centerPos.z);
    const ribbons = [];
    for (let i = 0; i < count; i++) {
      const mat = this._makeScrollShaderMat(i % 2 ? 0x26d98c : 0xa8ffe0, 0xffffff, 'slashStreaks', { speedX: 2.2, speedY: 0, alpha: 0.82, repX: 2.0, repY: 1.0 });
      const rad = radius * (0.65 + (i / Math.max(1, count - 1)) * 0.85);
      const cyl = new T.Mesh(new T.CylinderGeometry(rad * 1.15, rad * 0.78, 1.35, 28, 1, true, 0, Math.PI * 1.45), mat);
      cyl.position.y = (i / count) * height * 0.6;
      cyl.rotation.set((i % 2 ? 0.18 : -0.18), i * 1.3, 0);
      cyl.userData = { mat, baseY: cyl.position.y, spd: (i % 2 ? 0.26 : -0.22) };
      g.add(cyl);
      ribbons.push(cyl);
    }
    this._addTempMesh(g, lifeSec, (m, f) => {
      const env = Math.sin(Math.min(1, f) * Math.PI);
      ribbons.forEach(r => {
        r.rotation.y += r.userData.spd;
        r.position.y = r.userData.baseY + f * height * 0.45;
        r.scale.setScalar(0.85 + f * 0.45);
        if (r.userData.mat.uniforms) {
          r.userData.mat.uniforms.uTime.value = f * 2.5;
          r.userData.mat.uniforms.uAlpha.value = 0.82 * env;
        }
      });
    });
  }

  // SÁT THỦ (Hư Không / Ám Ảnh — cảm hứng Acheron/Seele HSR): Vết rách không gian vuốt nhọn 2 đầu bằng GLSL shader (lõi đen tuyền + viền đỏ tím sắc lẹm!)
  _spawnVoidRiftCut(worldPos, rotZ = 0.45, size = 7.5, lifeSec = 0.55) {
    const tex = (this.vfxTex && this.vfxTex.voronoiNoise) || null;
    const mat = new T.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAlpha: { value: 1.0 },
        uTex: { value: tex },
        uHasTex: { value: tex ? 1.0 : 0.0 }
      },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform float uAlpha; uniform sampler2D uTex; uniform float uHasTex;
        varying vec2 vUv;
        void main() {
          float taper = pow(max(0.0, sin(vUv.x * 3.14159265)), 1.55);
          float n = uHasTex > 0.5 ? (texture2D(uTex, vec2(vUv.x * 3.0 + uTime * 1.6, vUv.y * 1.5)).r - 0.5) * 0.08 : 0.0;
          float dy = abs((vUv.y - 0.5) + n * taper);
          float w = max(0.002, 0.42 * taper);
          float d = dy / w;
          if (d > 1.0) discard;
          float core = 1.0 - smoothstep(0.18, 0.36, d);
          float rimHot = smoothstep(0.22, 0.42, d) * (1.0 - smoothstep(0.55, 0.92, d));
          float aura = (1.0 - smoothstep(0.45, 1.0, d)) * 0.85;
          vec3 col = mix(vec3(0.52, 0.10, 0.98), vec3(1.0, 0.16, 0.44), rimHot);
          col = mix(col, vec3(1.0, 0.88, 0.96), pow(rimHot, 2.5) * 0.65);
          col = mix(col, vec3(0.02, 0.005, 0.04), core);
          float a = max(core * 0.98, max(rimHot * 0.96, aura)) * smoothstep(0.0, 0.06, taper) * uAlpha;
          if (a < 0.02) discard;
          gl_FragColor = vec4(col, a);
        }`,
      transparent: true, depthWrite: false, side: T.DoubleSide
    });
    const m = new T.Mesh(new T.PlaneGeometry(size * 1.15, size * 0.28), mat);
    m.position.copy(worldPos);
    this._addTempMesh(m, lifeSec, (mesh, f) => {
      mesh.quaternion.copy(this.camera.quaternion);
      mesh.rotateZ(rotZ);
      const sx = f < 0.12 ? (0.25 + (f / 0.12) * 0.82) : 1.08;
      const sy = f < 0.14 ? (0.35 + (f / 0.14) * 0.85) : (f > 0.62 ? Math.max(0.05, (1 - f) / 0.38) : 1.15);
      mesh.scale.set(sx, sy, 1);
      mat.uniforms.uTime.value = f * 2.2;
      mat.uniforms.uAlpha.value = f > 0.62 ? Math.max(0, (1 - f) / 0.38) : 1.0;
    });
  }

  // SÁT THỦ & HẮC LONG: Hố đen Hư Không 3D (lõi đen đặc + vỏ Fresnel tím đỏ + đĩa bồi tụ xoáy!)
  _spawnVoidSingularity(worldPos, radius = 2.6, lifeSec = 1.2) {
    const g = new T.Group();
    g.position.copy(worldPos);
    const coreMat = new T.MeshBasicMaterial({ color: 0x04010a, transparent: true, opacity: 0.98 });
    const core = new T.Mesh(new T.SphereGeometry(radius * 0.56, 20, 16), coreMat);
    const rimMat = new T.ShaderMaterial({
      uniforms: { uCol1: { value: new T.Color(0xff2b6d) }, uCol2: { value: new T.Color(0x6b21ff) }, uAlpha: { value: 0.95 } },
      vertexShader: `varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uCol1; uniform vec3 uCol2; uniform float uAlpha; varying vec3 vN; varying vec3 vV; void main() { float f = pow(1.0 - max(0.0, dot(vN, vV)), 2.2); vec3 c = mix(uCol2, uCol1, f); gl_FragColor = vec4(c * 1.4, f * uAlpha); }`,
      transparent: true, blending: T.AdditiveBlending, depthWrite: false
    });
    const rim = new T.Mesh(new T.SphereGeometry(radius * 0.84, 24, 18), rimMat);
    const diskMat = this._makeScrollShaderMat(0xff2b6d, 0x8b38ff, 'voronoiNoise', { speedX: 1.4, speedY: -0.6, alpha: 0.88, repX: 2.0, repY: 2.0 });
    const disk = new T.Mesh(new T.RingGeometry(radius * 0.62, radius * 1.85, 40), diskMat);
    disk.rotation.set(Math.PI * 0.42, 0.25, 0);
    g.add(core, rim, disk);

    this._addTempMesh(g, lifeSec, (m, f) => {
      disk.rotation.z += 0.16;
      const sc = f < 0.18 ? (0.15 + (f / 0.18) * 0.95) : f > 0.78 ? (1.1 + (f - 0.78) * 3.2) : 1.05;
      m.scale.setScalar(sc);
      const fade = f > 0.78 ? Math.max(0, (1 - f) / 0.22) : 1;
      coreMat.opacity = 0.98 * fade;
      rimMat.uniforms.uAlpha.value = 0.95 * fade;
      if (diskMat.uniforms) { diskMat.uniforms.uTime.value = f * 2.2; diskMat.uniforms.uAlpha.value = 0.88 * fade; }
    });
  }

  // (Claude 16/12) Sát Thủ lướt: một vệt chớp hồng mảnh dọc thân + làn khói bóng tối mờ dưới chân
  _vetChop(pt, s = 1) {
    const vl = new T.MeshBasicMaterial({ color: 0xff6a9a, transparent: true, opacity: 0.0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const vet = new T.Mesh(new T.PlaneGeometry(0.16, 2.6), vl);
    vet.position.set(pt.x, 1.3, pt.z);
    this._addTempMesh(vet, 0.22 * s, (m, f) => { m.quaternion.copy(this.camera.quaternion); vl.opacity = 0.9 * Math.sin(f * Math.PI); m.scale.set(1 + f * 5, 1 - f * 0.3, 1); });
    this.phatPVFX('shadow-step', new T.Vector3(pt.x, 0.02, pt.z + 0.3), { size: 2.6, giuTiLe: true, chamDat: true, speed: 1.6 / s });
  }

  // THƯƠNG THỦ (Thủy Lôi / Maelstrom): Xoáy nước 3D + sóng triều xanh ngọc-tím + gợn hoa sen hồi máu!
  _spawnTidalMaelstrom(centerPos, radius = 4.6, lifeSec = 1.35) {
    // (Claude 16/12) Xoáy nước bằng hình PVFX: vòng nước cuộn dưới sàn, xoáy nước, cột nước phun quanh, sóng vỗ, sét gọn ở tâm.
    const c = new T.Vector3(centerPos.x, 0.02, centerPos.z);
    const s = Math.max(0.6, lifeSec / 1.35);
    const waveMat = this._makeScrollShaderMat(0x28c8ff, 0xa86eff, 'voronoiNoise', { speedX: 0.9, speedY: -1.6, alpha: 0.6, repX: 2.4, repY: 2.0 });
    const ring = new T.Mesh(new T.RingGeometry(0.4, radius, 44), waveMat);
    ring.rotation.x = -Math.PI / 2; ring.position.copy(c).setY(0.08);
    this._addTempMesh(ring, lifeSec, (m, f) => {
      m.scale.setScalar(0.6 + f * 0.6); m.rotation.z -= 0.05;
      if (waveMat.uniforms) { waveMat.uniforms.uTime.value = f * 2.4; waveMat.uniforms.uAlpha.value = 0.6 * Math.sin(Math.min(1, f) * Math.PI); }
    });
    if (!this.pvfx['whirlpool']) return;
    this.phatPVFX('whirlpool', c.clone().add(new T.Vector3(0, 0, 0.3)), { size: Math.min(6, radius * 1.1), giuTiLe: true, chamDat: true, speed: 1.3 / s });
    this.phatPVFX('water-splash', c.clone().add(new T.Vector3(0, 0, 0.8)), { size: Math.min(5, radius * 0.9), giuTiLe: true, chamDat: true, speed: 1.1 / s });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.8;
      const p = c.clone().add(new T.Vector3(Math.cos(a) * radius * 0.75, 0, Math.sin(a) * radius * 0.45));
      this._at((60 + i * 80) * s, () => this.phatPVFX('water-geyser', p, { size: 2.6, giuTiLe: true, chamDat: true, speed: 1.2 / s }));
    }
    this._at(200 * s, () => {
      this.phatPVFX('tidal-wave', c.clone().add(new T.Vector3(-radius * 0.5, 0, 0.6)), { size: 3.8, giuTiLe: true, chamDat: true });
      this.phatPVFX('tidal-wave', c.clone().add(new T.Vector3(radius * 0.5, 0, 0.6)), { size: 3.8, giuTiLe: true, chamDat: true });
    });
    this._at(260 * s, () => this.phatPVFX('lightning-explosion', c.clone().setY(1.6), { size: Math.min(4.2, radius * 0.7), giuTiLe: true, cong: true }));
  }

  // Sóng kiếm 3D thực thụ (mô hình sm_16_sword_slash_arc.glb + GLSL shader cuộn vệt chém sắc lẹm!)
  _spawnSwordWave(fromPos, toPos, colorHex, slashTex, durSec = 0.24, size = 4.4) {
    const g = new T.Group();
    const arcMat = new T.MeshBasicMaterial({ map: slashTex || this.slashGoldTex, color: colorHex || 0xffe484, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const arc = new T.Mesh(new T.PlaneGeometry(size, size * 0.72), arcMat);
    const coreMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    let mesh3d = null;
    if (this.vfxMeshes && this.vfxMeshes.slashArc) {
      mesh3d = this.vfxMeshes.slashArc.clone(true);
      const bladeMat = this._makeScrollShaderMat(colorHex || 0xffe484, 0xffffff, 'slashStreaks', { speedX: 2.2, speedY: 0, alpha: 0.92, repX: 1.5, repY: 1.0 });
      mesh3d.traverse(o => { if (o.isMesh) o.material = bladeMat; });
      mesh3d.scale.setScalar(size * 0.46);
      mesh3d.rotation.set(Math.PI * 0.5, 0, 0);
      mesh3d.userData._mat = bladeMat;
      g.add(mesh3d);
    }
    const core = new T.Mesh(new T.TorusGeometry(size * 0.36, 0.1, 8, 24, Math.PI * 0.95), coreMat);
    core.rotation.z = -Math.PI * 0.45;
    g.add(arc, core);
    g.position.copy(fromPos);
    g.lookAt(toPos);
    this._addTempMesh(g, durSec, (m, f) => {
      m.position.lerpVectors(fromPos, toPos, Math.min(1, f * 1.15));
      m.scale.setScalar(0.65 + f * 0.85);
      arcMat.opacity = 0.9 * (1 - f * 0.45);
      coreMat.opacity = 0.85 * (1 - f * 0.5);
      if (mesh3d && mesh3d.userData._mat) {
        const bm = mesh3d.userData._mat;
        if (bm.uniforms) { bm.uniforms.uTime.value = f * 2.0; bm.uniforms.uAlpha.value = 0.92 * (1 - f * 0.5); }
        else bm.opacity = 0.92 * (1 - f * 0.5);
      }
    });
  }

  // Multi-hit cascading damage popups + live HP drain trigger on every single hit (hỗ trợ 2 nhịp Hợp Kích)!
  _popMultiHit(pos, totalDmg, hits, kind, s, reportProgress, progStart = 0, progEnd = 1) {
    if (!totalDmg || hits <= 1) {
      this._popDamage(pos, '-' + totalDmg, kind);
      if (reportProgress && this.onHitProgress) this.onHitProgress(progEnd);
      return;
    }
    let rem = totalDmg;
    for (let i = 0; i < hits; i++) {
      const isLast = i === hits - 1;
      const val = isLast ? rem : Math.max(1, Math.round((totalDmg / hits) * (0.75 + Math.random() * 0.35)));
      rem = Math.max(1, rem - val);
      const frac = progStart + ((i + 1) / hits) * (progEnd - progStart);
      this._at(i * 110 * s, () => {
        const off = new T.Vector3((Math.random() - 0.5) * 2.2, 0.8 + i * 0.65, 0);
        this._popDamage(pos.clone().add(off), '-' + val + (isLast && kind !== 'normal' ? '!' : ''), isLast ? kind : 'normal');
        if (reportProgress && this.onHitProgress) this.onHitProgress(frac);
      });
    }
  }

  /* ==================== SỔ NHÁT: máu tụt khớp tuyệt đối từng nhát hiệu ứng ====================
     Mỗi chiêu khai báo số nhát thật (từng mũi tên, từng tia sét, từng nhát chém, từng đợt tia sáng...).
     Mỗi khi 1 hiệu ứng CHẠM TRÚNG mục tiêu thì gọi _nhat(): nổ số sát thương, rồng/quái giật + lóe sáng,
     thanh máu Boss tụt ngay 1 khấc sắc nét. Nhát cuối báo onAttackHitsDone để đồng bộ chuẩn xác! */
  _moSoNhat(hitList, n, kind, opts = {}) {
    this._xaSoNhat();
    this._soNhat = {
      ds: (hitList || []).map(x => ({ id: x.id, tong: Math.max(0, Math.round((x.satThuong || 0) * (opts.dmgScale || 1))), chinh: !!x.chinh, da: 0 })),
      n: Math.max(1, Math.round(n)), k: 0, kind: kind || 'normal',
      p0: opts.progStart || 0, p1: opts.progEnd != null ? opts.progEnd : 1,
      chiMang: !!opts.chiMang, hut: opts.hutMau || 0, heroId: opts.heroId || null,
      color: opts.color || 0xffe484, loaiDanh: opts.loaiDanh || 'melee', doneFired: false
    };
  }
  _nhat(opts) {
    const so = this._soNhat;
    if (!so || so.k >= so.n) return;
    so.k++;
    const cuoi = so.k === so.n;
    const hitBoss = so.ds.some(t => t.id === 'boss' && t.tong > 0);
    // Mỗi nhát trúng đều cho Boss/quái giật nhẹ + lóe sáng + rung nhẹ máy quay -> tụt máu CỰC ĐÃ!
    if (hitBoss && (!opts || !opts.noJolt)) {
      this._flashBossHit(so.color);
      this._joltBoss(cuoi ? 1.25 : 0.44);
      this.shakeAmt = Math.max(this.shakeAmt, cuoi ? 0.44 : 0.16);
    }
    so.ds.forEach(t => {
      if (!t.chinh && !cuoi && so.ds.length > 1) return;   // quái phụ hiện số ở nhát cuối cho gọn
      const muc = Math.round(t.tong * so.k / so.n), val = muc - t.da;
      t.da = muc;
      if (val <= 0) return;
      const info = this._viTriMucTieu(t.id);
      if (!info.isBoss && info.entity && (!opts || !opts.noJolt)) this._joltMinion(info.entity, cuoi ? 1.2 : 0.55);
      const off = new T.Vector3((Math.random() - 0.5) * 2.1, 1.25 + Math.random() * 1.15, 0);
      const popKind = so.chiMang ? 'crit' : (cuoi ? so.kind : 'normal');
      this._popDamage(info.pos.clone().add(off), '-' + val + (so.chiMang ? '!' : ''), popKind);
    });
    if (so.chiMang && cuoi) {
      const chinh = so.ds.find(t => t.chinh) || so.ds[0];
      if (chinh && chinh.tong > 0) {
        const cPos = this._viTriMucTieu(chinh.id).pos;
        this._popDamage(cPos.clone().add(new T.Vector3(0, 5.2, 0)), 'CHÍ MẠNG!', 'crit-tag');
        this._spawnStarburst(cPos.clone().add(new T.Vector3(0, 0.8, 0.5)), 0xff5a24, 5.2, 0.34);
        this._spawnStarburst(cPos.clone().add(new T.Vector3(0, 0.8, 0.5)), 0xffe466, 3.6, 0.26);
        this.shakeAmt = Math.max(this.shakeAmt, 0.62);
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.16);
        if (window.AmThanh && window.AmThanh.chiMang) window.AmThanh.chiMang();
      }
    }
    if (this.onHitProgress) this.onHitProgress(so.p0 + (so.k / so.n) * (so.p1 - so.p0));
    if (cuoi) {
      const chinh = so.ds.find(t => t.chinh) || so.ds[0];
      if (chinh && so.n >= 3 && chinh.tong > 0) this._at(240, () => this._popDamage(this._viTriMucTieu(chinh.id).pos.clone().add(new T.Vector3(0, 3.2, 0)), String(chinh.tong), so.chiMang ? 'crit' : 'ult'));
      if (so.hut > 0 && so.heroId) {
        const h = this.heroes.find(x => x.id === so.heroId);
        if (h) this._at(180, () => { this._popDamage(h.basePos.clone().add(new T.Vector3(0, 2.4, 0)), '+' + so.hut, 'heal'); if (this.onHeroHeal) this.onHeroHeal(h.id); });   // thanh máu bé hồi đúng lúc này
      }
      if (!so.doneFired && this.onAttackHitsDone) {
        so.doneFired = true;
        this.onAttackHitsDone();
      }
    }
  }
  // Nổ nốt các nhát còn lại (cách nhau gapMs); gọi ở nhát cuối của chiêu hoặc khi chiêu bị cắt
  _xaSoNhat(gapMs) {
    const so = this._soNhat;
    if (!so) return;
    const con = so.n - so.k;
    if (con <= 0) {
      if (!so.doneFired && this.onAttackHitsDone) { so.doneFired = true; this.onAttackHitsDone(); }
      return;
    }
    if (!gapMs) { for (let i = 0; i < con; i++) this._nhat(); return; }
    for (let i = 0; i < con; i++) setTimeout(() => { if (this._soNhat === so) this._nhat(); }, i * gapMs);
  }

  /* ==================== DIỄN ĐÒN ĐÁNH THƯỜNG / CHIẾN KỸ / TUYỆT KỸ / HỢP KÍCH ==================== */
  dienPheDanh(pheDanh, tocDo) {
    const h = this.heroes.find(x => x.id === pheDanh.id);
    if (!h || !this.boss) return;
    this._xaSoNhat();
    this._clearFxTimers();
    const s = 1 / (tocDo || 1);
    this.datMucTieuKhoa(null);
    if (this._inUltStance && pheDanh.loai !== 'chieu-cuoi' && pheDanh.loai !== 'hop-kich') {
      this.thoatTheTuyetKy();
    }

    const tgInfo = this._viTriMucTieu(pheDanh.mucTieu || 'boss');
    const hitPos = tgInfo.pos;
    const isBossTarget = tgInfo.isBoss;
    const colorHex = new T.Color(h.cfg.mauSac || '#ffd27a').getHex();
    const slashTex = this._slashTexFor(h.cfg.id);
    const dsTrung = Array.isArray(pheDanh.mucTieuTrung) && pheDanh.mucTieuTrung.length ? pheDanh.mucTieuTrung : [{ id: pheDanh.mucTieu || 'boss', satThuong: pheDanh.satThuong, chinh: true }];
    const NHAT = {   // số nhát thật khớp 100% với số pha hiệu ứng chạm mục tiêu của từng chiêu!
      thuong: { knight: 1, barbarian: 1, mage: 1, ranger: 2, rogue: 2, 'rogue-hooded': 1 },
      'chien-ky': { knight: 2, barbarian: 3, mage: 3, ranger: 4, rogue: 3, 'rogue-hooded': 2 },
      'chieu-cuoi': { 'holy-sword': 3, 'hammer-quake': 4, meteor: 5, 'arrow-rain': 7, 'shadow-x': 6, vortex: 4 }
    };
    const isBasicLike = pheDanh.loai === 'thuong' || pheDanh.loai === 'yem-tro';
    if (isBasicLike || pheDanh.loai === 'chien-ky') {
      const key = isBasicLike ? 'thuong' : 'chien-ky';
      let n = NHAT[key][h.cfg.id] || 1;
      if (pheDanh.songKich) n *= 2;
      this._moSoNhat(dsTrung, n, isBasicLike ? 'normal' : 'skill', { chiMang: pheDanh.chiMang, hutMau: pheDanh.hutMau, heroId: h.id, color: colorHex, loaiDanh: h.cfg.loaiDanh });
    } else if (pheDanh.loai === 'chieu-cuoi') {
      this._moSoNhat(dsTrung, NHAT['chieu-cuoi'][h.cfg.loaiCuoi] || 1, 'ult', { chiMang: pheDanh.chiMang, hutMau: pheDanh.hutMau, heroId: h.id, color: colorHex, loaiDanh: h.cfg.loaiDanh });
    }

    this.datDenXucXac(h.idx, true);

    if (pheDanh.loai === 'hut') {
      const mid = h.basePos.clone().lerp(hitPos, 0.35); mid.y = 0;
      this._faceToward(h.group, hitPos.x, hitPos.z);
      this._playAction(h, 'Running_A', { speed: 1.1 });
      this._tween(0.52 * s, p => h.group.position.lerpVectors(h.basePos, mid, p), () => {
        this._playAction(h, 'Dodge_Left', { once: true, force: true });
        if (window.AmThanh) window.AmThanh.danhHut();
        this._popDamage(hitPos, 'HỤT!', 'miss');
        this._at(550 * s, () => {
          this._playAction(h, 'Dodge_Backward', { once: true, force: true });
          this._tween(0.45 * s, p => h.group.position.lerpVectors(mid, h.basePos, p), () => {
            h.group.rotation.set(0, h.baseRotY, 0);
            this._playAction(h, idleClipFor(h.cfg.id));
            this.datMayQuayMacDinh();
          });
        });
      });
      return;
    }

    if (pheDanh.loai === 'hop-kich') {
      this._dienHopKich(pheDanh, s);
      return;
    }

    if (pheDanh.loai === 'chieu-cuoi') {
      this._dienTuyetKy(h, pheDanh, s, hitPos, isBossTarget, colorHex, slashTex);
      return;
    }

    if (pheDanh.loai === 'chien-ky') {
      this._dienChienKy(h, pheDanh, s, hitPos, isBossTarget, colorHex, slashTex);
      return;
    }

    // === ĐÁNH THƯỜNG (Góc nghiêng 3/4 nhìn rõ CẢ nhân vật + TRỌN đầu thân Rồng, KHÔNG chui dưới háng!) ===
    const triggerImpact = () => {
      if (window.AmThanh) window.AmThanh.danhThuong(h.cfg.loaiDanh);
      this._spawnAnimeImpact(hitPos, colorHex, slashTex, 1.38, isBossTarget, tgInfo.entity);
      if (!isBossTarget && tgInfo.entity) this._playAction(tgInfo.entity, 'Hit_A', { once: true, force: true });
      this.shakeAmt = 0.44;
      this.hitstopTimer = 0.14;
      this.camFov = 52; this.camTargetFov = 42;
      this.camTargetRoll = 0.05;
      this._nhat();                     // nhát đầu chạm; song đao, hai mũi tên thì nhát sau tới liền
      if (pheDanh.songKich) {
        // Thẻ Song Kích: tung thêm 1 nhát dư ảnh rõ rệt cả hình lẫn tiếng!
        this._at(145 * s, () => {
          if (window.AmThanh) window.AmThanh.danhThuong(h.cfg.loaiDanh);
          this._spawnAnimeImpact(hitPos.clone().add(new T.Vector3(0.4, 0.5, 0)), 0xffdf78, slashTex, 1.45, isBossTarget, tgInfo.entity);
          this._popDamage(hitPos.clone().add(new T.Vector3(0, 3.4, 0)), 'SONG KÍCH!', 'crit-tag');
          this._xaSoNhat(85 * s);
        });
      } else {
        this._at(90 * s, () => this._xaSoNhat(90 * s));
      }
      if (pheDanh.phaVoSucBen) this._at(250 * s, () => this._dienPhaVoSucBen(this._viTriMucTieu('boss').pos));
    };

    if (h.cfg.loaiDanh === 'melee') {
      const strikePos = this._meleeStrikePos(h, tgInfo);
      this._faceToward(h.group, hitPos.x, hitPos.z);
      this._camMeleeHeroic(strikePos, tgInfo);

      this._spawnImpactDome(h.basePos.clone().add(new T.Vector3(0, 0.2, 0)), colorHex, 2.4, 0.38);
      this._playAction(h, h.cfg.id === 'rogue' ? 'Dodge_Forward' : 'Running_A', { speed: 1.25, force: true });
      this._tween(0.5 * s, p => h.group.position.lerpVectors(h.basePos, strikePos, p), () => {
        // ĐÚNG KHUNG HÌNH VUNG VŨ KHÍ TỪNG CLASS (đã đo trực tiếp trên bộ xương KayKit!):
        const spec = h.cfg.id === 'knight'
          ? { clip: 'Melee_1H_Attack_Slice_Diagonal', spd: 1.15, hitT: 0.44 }
          : h.cfg.id === 'barbarian'
            ? { clip: 'Melee_2H_Attack_Chop', spd: 1.38, hitT: 0.78 }
            : h.cfg.id === 'rogue'
              ? { clip: 'Melee_Dualwield_Attack_Slice', spd: 1.25, hitT: 0.56 }
              : { clip: 'Melee_2H_Attack_Stab', spd: 1.25, hitT: 0.52 };
        this._playAction(h, spec.clip, { once: true, speed: spec.spd * (1 / s), force: true });
        if (h.cfg.id === 'rogue') {
          this._onClipTime(h, spec.clip, 0.36, () => {
            const waveStart = strikePos.clone().add(new T.Vector3(-0.3, 1.45, -0.4));
            this._spawnSwordWave(waveStart, hitPos, colorHex, slashTex, 0.16 * s, isBossTarget ? 4.2 : 2.8);
            this._at(120 * s, () => {
              if (window.AmThanh) window.AmThanh.danhThuong('melee');
              this._spawnSlashArc(hitPos, slashTex, 3.8, -0.8, 0.25);
              this._nhat();
            });
          });
        }
        this._onClipTime(h, spec.clip, spec.hitT, () => {
          if (window.AmThanh && window.AmThanh.vungKiem) window.AmThanh.vungKiem(h.cfg.id === 'barbarian' ? 'axe' : h.cfg.id === 'rogue' ? 'dagger' : 'sword');
          const waveStart = strikePos.clone().add(new T.Vector3(0, 1.55, -0.4));
          this._spawnSwordWave(waveStart, hitPos, colorHex, slashTex, 0.18 * s, isBossTarget ? 4.8 : 3.2);
          this._at(145 * s, () => {
            triggerImpact();
            this._at(640 * s, () => {
              this.camTargetRoll = 0;
              this._playAction(h, 'Dodge_Backward', { once: true, speed: 1.05, force: true });
              this._tween(0.46 * s, p => h.group.position.lerpVectors(strikePos, h.basePos, p), () => {
                h.group.rotation.set(0, h.baseRotY, 0);
                this._playAction(h, idleClipFor(h.cfg.id));
                this.datMayQuayMacDinh();
              });
            });
          });
        });
      });
    } else if (h.cfg.loaiDanh === 'ranged') {
      // XẠ THỦ Đánh thường: 2 mũi tên bay tới lần lượt -> mỗi mũi chạm Boss nổ + tụt máu 1 khấc!
      this._faceToward(h.group, hitPos.x, hitPos.z);
      this._camHeroFaceAura(h, colorHex, 0.55 * s, s, { mini: true });
      this._playAction(h, 'Ranged_Bow_Draw', { once: true, clamp: true, speed: 1.45 * (1 / s), force: true });
      this._onClipTime(h, 'Ranged_Bow_Draw', 0.64, () => {
        if (this.faceKeyLight) this.faceKeyLight.intensity = 0;
        this._camCut(new T.Vector3(-7.2, 4.2, 10.6), new T.Vector3(hitPos.x * 0.4, 3.6, -5.8), 44, -0.04);
        this._playAction(h, 'Ranged_Bow_Release', { once: true, clamp: true, speed: 1.35 * (1 / s), force: true });
        this._onClipTime(h, 'Ranged_Bow_Release', 0.20, () => {
          if (window.AmThanh && window.AmThanh.banTen) window.AmThanh.banTen();
          const st = h.basePos.clone().add(new T.Vector3(0, 1.65, -0.8));
          this._spawnEnergyArrow(st, hitPos, 0x5ee39a, 0.28 * s, 1.2);
          this._at(270 * s, () => {
            if (window.AmThanh) window.AmThanh.danhThuong('ranged');
            this._spawnSlashArc(hitPos, this.slashGreenTex, 3.4, 0.5, 0.22);
            this._spawnStarburst(hitPos, 0x5ee39a, 2.4, 0.18);
            this._nhat();
          });
          this._at(115 * s, () => {
            if (window.AmThanh && window.AmThanh.banTen) window.AmThanh.banTen();
            this._spawnEnergyArrow(st.clone().add(new T.Vector3(0.3, 0.15, 0)), hitPos, 0xaaffcc, 0.28 * s, 1.15);
            this._at(275 * s, () => {
              triggerImpact();
              this._at(760 * s, () => { h.group.rotation.set(0, h.baseRotY, 0); this._playAction(h, idleClipFor(h.cfg.id)); this.datMayQuayMacDinh(); });
            });
          });
        });
      });
    } else {
      // PHÁP SƯ Đánh thường: giơ trượng vung tới đúng t=0.27 mới phóng cầu tinh thể -> cầu bay trúng Boss mới nổ!
      this._faceToward(h.group, hitPos.x, hitPos.z);
      this._camHeroFaceAura(h, colorHex, 0.52 * s, s, { mini: true });
      this._at(360 * s, () => {
        if (this.faceKeyLight) this.faceKeyLight.intensity = 0;
        this._camCut(new T.Vector3(-7.2, 4.2, 10.6), new T.Vector3(hitPos.x * 0.4, 3.6, -5.8), 44, -0.04);
        this._playAction(h, 'Ranged_Magic_Shoot', { once: true, speed: 1.08 * (1 / s), force: true });
        this._onClipTime(h, 'Ranged_Magic_Shoot', 0.27, () => {
          const st = h.basePos.clone().add(new T.Vector3(0, 1.7, -0.8));
          const orb = new T.Group();
          orb.add(new T.Mesh(new T.IcosahedronGeometry(0.58, 1), new T.MeshBasicMaterial({ color: 0xa6ecff })));
          orb.add(new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.MeshBasicMaterial({ map: this.blueGlowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
          orb.position.copy(st);
          this._addTempMesh(orb, 0.38 * s, (m, f) => { m.position.lerpVectors(st, hitPos, f); m.position.y += Math.sin(f * Math.PI) * 1.4; });
          this._at(370 * s, () => {
            triggerImpact();
            this._at(780 * s, () => { h.group.rotation.set(0, h.baseRotY, 0); this._playAction(h, idleClipFor(h.cfg.id)); this.datMayQuayMacDinh(); });
          });
        });
      });
    }
  }

  /* ==================== 6 CHIẾN KỸ CHUẨN HSR — 100% KHỚP KHUNG HÌNH VUNG VŨ KHÍ! ==================== */
  _dienChienKy(h, pheDanh, s, hitPos, isBossTarget, colorHex, slashTex) {
    const id = h.cfg.id;
    const accentHex = this._accentHexFor(id);
    const tgInfo = this._viTriMucTieu(pheDanh.mucTieu || 'boss');

    // 1. CẮT CẬN MẶT CHÍNH DIỆN + BÙNG AURA NGUYÊN TỐ KÍCH HOẠT CHIẾN KỸ!
    this._faceToward(h.group, hitPos.x, hitPos.z);
    this._camHeroFaceAura(h, colorHex, 0.62 * s, s, { mini: true });
    this._spawnHeroAura(h, colorHex, accentHex, 0.6 * s, 0.78);
    this._playAction(h, previewFlourishFor(id), { once: true, clamp: true, speed: 1.05, force: true });

    const hitList = Array.isArray(pheDanh.mucTieuTrung) && pheDanh.mucTieuTrung.length
      ? pheDanh.mucTieuTrung
      : [{ id: pheDanh.mucTieu || 'boss', satThuong: pheDanh.satThuong, chinh: true }];

    const landSkill = () => {
      if (window.AmThanh) window.AmThanh.danhThuong(h.cfg.loaiDanh);
      hitList.forEach((item, idx) => {
        const info = this._viTriMucTieu(item.id);
        const pwr = item.chinh ? 1.65 : 1.2;
        this._spawnAnimeImpact(info.pos, colorHex, slashTex, pwr, info.isBoss, info.entity);
        if (!info.isBoss && info.entity) this._playAction(info.entity, 'Hit_A', { once: true, force: true });
      });
      this._xaSoNhat(90 * s);           // nhát cuối của chiến kỹ (các nhát trước đã gọi _nhat lúc chạm)
      this.shakeAmt = 0.5;
      this.hitstopTimer = 0.15;
      this.camFov = 54; this.camTargetFov = 44;
      this.camTargetRoll = 0.05;
      if (pheDanh.phaVoSucBen) this._at(260 * s, () => this._dienPhaVoSucBen(this._viTriMucTieu('boss').pos));
    };

    const returnHome = (fromPos) => {
      this._playAction(h, 'Dodge_Backward', { once: true, force: true });
      this._tween(0.42 * s, p => h.group.position.lerpVectors(fromPos, h.basePos, p), () => {
        h.group.rotation.set(0, h.baseRotY, 0);
        this._playAction(h, idleClipFor(id));
        this.datMayQuayMacDinh();
      });
    };

    this._at(600 * s, () => {
      this._clearHeroAuras();
      if (this.faceKeyLight) this.faceKeyLight.intensity = 0;

      if (id === 'knight') {
        // HIỆP SĨ Khiên Quang: chạy tới -> nhảy bổ kiếm (t=0.52 mở cổng trời -> ĐÚNG t=0.76 kiếm chém xuống mới nổ cột sáng + Đại Kiếm + Khiên!)
        const sp = this._meleeStrikePos(h, tgInfo);
        this._camMeleeHeroic(sp, tgInfo);
        this._playAction(h, 'Running_A', { speed: 1.3 });
        this._tween(0.42 * s, p => h.group.position.lerpVectors(h.basePos, sp, p), () => {
          this._playAction(h, 'Melee_1H_Attack_Jump_Chop', { once: true, speed: 1.2 * (1 / s), force: true });
          this._onClipTime(h, 'Melee_1H_Attack_Jump_Chop', 0.48, () => {
            this._spawnSkyPortal(hitPos.clone().add(new T.Vector3(0, 13, 0)), 0xffdf7a, 7.8, 1.2 * s);
          });
          this._onClipTime(h, 'Melee_1H_Attack_Jump_Chop', 0.76, () => {
            this._spawnSwordWave(sp.clone().add(new T.Vector3(0, 1.6, -0.4)), hitPos, 0xffe484, this.slashGoldTex, 0.18 * s, 5.4);
            this._spawnGiantWeaponDrop('sword_E', hitPos.clone().setY(0.2), 0xffd26a, 4.4, 0.16 * s, 0.85 * s);
            this._at(150 * s, () => {
              if (window.AmThanh) window.AmThanh.danhThuong('melee');
              this._spawnStarburst(hitPos, 0xffe484, 3.2, 0.22);
              this._nhat();   // nhát 1: Đại Kiếm cắm phập xuống mục tiêu
            });
            this._at(290 * s, () => {
              this._spawnLaserBeam(hitPos.clone().add(new T.Vector3(0, 14, 0)), hitPos.clone().setY(0.1), 0xffe484, 1.15, 0.68 * s);
              landSkill();    // nhát 2: Cột Thánh Quang bùng nổ
              if (window.AmThanh && window.AmThanh.khien) window.AmThanh.khien();
              this.batKhienNhom(true);
              this.heroes.forEach(hr => {
                this._spawnImpactDome(hr.basePos.clone().add(new T.Vector3(0, 1.2, 0)), 0xffe484, 2.6, 0.7);
                this._spawnBonusCrest('shield', hr.basePos.clone().add(new T.Vector3(0, 2.5, 0)), 0xffe484, 0.72, 1.2 * s);
                this.phatPVFX('revive-pillar', hr.basePos.clone().add(new T.Vector3(0, 1.8, 0)), { size: 3.4, tint: 0xffe484 });
              });
              this._at(650 * s, () => returnHome(sp));
            });
          });
        });
      } else if (id === 'barbarian') {
        // CHIẾN BINH Lôi Phủ: bổ rìu nện đất (nhát 1) -> cột sét giáng liên tiếp (nhát 2 & nhát 3)!
        const sp = new T.Vector3(hitPos.x * 0.45, 0, -0.5);
        this._camCut(new T.Vector3(-7.8, 4.4, 11.4), new T.Vector3(0, 3.6, -5.4), 48, 0.035);
        this._playAction(h, 'Melee_2H_Attack_Spinning', { speed: 1.45, force: true });
        this._tween(0.46 * s, p => {
          h.group.position.lerpVectors(h.basePos, sp, p);
          h.group.position.y = Math.sin(p * Math.PI) * 4.4;
        }, () => {
          h.group.position.y = 0;
          this._playAction(h, 'Melee_2H_Attack_Chop', { once: true, speed: 1.48 * (1 / s), force: true });
          this._onClipTime(h, 'Melee_2H_Attack_Chop', 0.78, () => {
            if (window.AmThanh && window.AmThanh.datNo) window.AmThanh.datNo();
            this._spawnMagmaFissureAndSpikes(hitPos, 8, 4.2, 1.35 * s);
            this._spawnImpactDome(new T.Vector3(sp.x, 0.4, sp.z - 2.0), 0xff6220, 9.5, 0.65);
            this._nhat();   // nhát 1: rìu nện nứt dung nham + gai đá trồi
            hitList.forEach((item, i) => {
              const tp = this._viTriMucTieu(item.id).pos;
              this._at((75 + i * 70) * s, () => this._spawnLightningBolt(tp.clone().add(new T.Vector3(0, 16, 0)), tp.clone().setY(0.1), 0xff8c38, 0.48 * s, 0.28));
            });
            this._at(120 * s, () => {
              if (window.AmThanh && window.AmThanh.setDanh) window.AmThanh.setDanh();
              this._nhat();   // nhát 2: cột sét giáng
            });
            this._at(245 * s, () => {
              landSkill();    // nhát 3: nổ sét chấn động
              this._at(640 * s, () => returnHome(sp));
            });
          });
        });
      } else if (id === 'mage') {
        // PHÁP SƯ Tinh Cầu (Phong cách Frieren): Mở trận pháp tinh tế -> Spam 6 quả cầu ma pháp bay cong bắn đùng-đùng vào mục tiêu!
        this._camCut(new T.Vector3(-6.4, 4.6, 13.4), new T.Vector3(0, 3.4, -4.8), 47, 0.025);
        this._faceToward(h.group, hitPos.x, hitPos.z);
        this._playAction(h, 'Ranged_Magic_Raise', { once: true, speed: 1.25 * (1 / s), force: true });
        const castOrigin = h.basePos.clone().add(new T.Vector3(0, 2.0, -1.6));
        this._spawnMagicCircle(castOrigin, hitPos, 2.5, 0x7ae8ff, 0xffffff, 1.35 * s);
        this._onClipTime(h, 'Ranged_Magic_Raise', 0.32, () => {
          const nOrbs = 6;
          for (let i = 0; i < nOrbs; i++) {
            const ang = (i / (nOrbs - 1) - 0.5) * Math.PI * 0.88;
            const spawnP = castOrigin.clone().add(new T.Vector3(Math.sin(ang) * 2.5, Math.cos(ang) * 1.6 + 0.6, 0.2));
            const targetItem = hitList[i % hitList.length];
            const tgPos = this._viTriMucTieu(targetItem.id).pos.clone().add(new T.Vector3((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.0, 0));
            const arcOff = new T.Vector3(Math.sin(ang) * 3.8, 1.6 + (i % 2) * 1.0, 0);
            this._at(i * 85 * s, () => {
              if (window.AmThanh) window.AmThanh.danhThuong('magic');
              this._spawnArcaneOrb(spawnP, tgPos, arcOff, i % 2 ? 0x9ef2ff : 0x52c4ff, 0.34 * s, () => {
                this.phatPVFX('magic-hit', tgPos.clone(), { size: 2.4, giuTiLe: true, cong: true, tint: 0xbfeaff });   // (Claude) nổ tinh quang gọn ở điểm chạm
                if (i === 1 || i === 3) {
                  this.shakeAmt = Math.max(this.shakeAmt, 0.26);
                  this._nhat();
                } else if (i === nOrbs - 1) {
                  landSkill();
                  this._at(620 * s, () => { h.group.rotation.set(0, h.baseRotY, 0); this._playAction(h, idleClipFor(id)); this.datMayQuayMacDinh(); });
                }
              });
            });
          }
        });
      } else if (id === 'ranger') {
        // XẠ THỦ Liên Tiễn (Phong Bão): 4 phát tên năng lượng + dải lưỡi gió ngọc lục bảo cuộn xoắn!
        this._camCut(new T.Vector3(-7.4, 4.0, 11.4), new T.Vector3(hitPos.x * 0.4, 3.6, -5.4), 45, -0.03);
        this._playAction(h, 'Ranged_Bow_Draw', { once: true, clamp: true, speed: 1.6 * (1 / s), force: true });
        this._onClipTime(h, 'Ranged_Bow_Draw', 0.58, () => {
          const fireShot = (i) => {
            this._playAction(h, 'Ranged_Bow_Release', { once: true, clamp: true, speed: 1.75 * (1 / s), force: true });
            this._onClipTime(h, 'Ranged_Bow_Release', 0.19, () => {
              if (window.AmThanh && window.AmThanh.banTen) window.AmThanh.banTen();
              const st = h.basePos.clone().add(new T.Vector3((i - 1.5) * 0.25, 1.65, -0.7));
              this._spawnEnergyArrow(st, hitPos, i === 3 ? 0xffe484 : 0x5ee39a, 0.24 * s, i === 3 ? 1.55 : 1.15);
              if (i < 3) {
                this._at(220 * s, () => {
                  if (window.AmThanh) window.AmThanh.danhThuong('ranged');
                  this._spawnSlashArc(hitPos.clone().add(new T.Vector3((i - 1) * 0.7, (i % 2) * 0.5, 0)), this.slashGreenTex, 3.6, i * 0.9, 0.24);
                  this._nhat();
                  this._spawnStarburst(hitPos, 0x5ee39a, 2.5, 0.2);
                });
                this._at(190 * s, () => fireShot(i + 1));
              } else {
                this._at(230 * s, () => {
                  if (window.AmThanh && window.AmThanh.locXoay) window.AmThanh.locXoay();
                  this._spawnWindCutterRibbons(hitPos, 5, 3.4, 8.8, 1.1 * s);
                  this._spawnLaserBeam(st, hitPos, 0x5ee39a, 0.65, 0.5 * s);
                  this._spawnCelestialNova(hitPos, 0x5ee39a, 0xffe484, 0.78, 0.7 * s);
                  landSkill();
                  this._at(760 * s, () => { h.group.rotation.set(0, h.baseRotY, 0); this._playAction(h, idleClipFor(id)); this.datMayQuayMacDinh(); });
                });
              }
            });
          };
          fireShot(0);
        });
      } else if (id === 'rogue') {
        // SÁT THỦ Đột Kích (Hư Không / Ám Ảnh): 3 cú tốc biến chém 3 Vết Rách Không Gian đen-đỏ sắc lẹm!
        const cx = hitPos.x, cz = hitPos.z;
        const pts = isBossTarget
          ? [new T.Vector3(-4.2, 0, -0.4), new T.Vector3(4.2, 0, -0.6), new T.Vector3(0, 0, 0.4)]
          : [new T.Vector3(cx - 2.4, 0, cz + 2.4), new T.Vector3(cx + 2.4, 0, cz + 2.2), new T.Vector3(cx, 0, cz + 2.6)];
        const clips = ['Melee_Dualwield_Attack_Slice', 'Melee_Dualwield_Attack_Chop', 'Melee_Dualwield_Attack_Stab'];
        const riftAngles = [0.55, -0.62, 0.08];
        this._camCut(new T.Vector3(-7.6, 4.0, 11.4), new T.Vector3(cx * 0.4, 3.6, -5.2), 46, -0.04);
        const doBlink = (i) => {
          const pt = pts[i], clip = clips[i];
          if (window.AmThanh && window.AmThanh.tocBien) window.AmThanh.tocBien();
          h.group.position.copy(pt); this._faceToward(h.group, cx, cz);
          this._vetChop(pt, s);   // (Claude) vệt chớp và khói mờ thay bóng ma hình nón
          this._playAction(h, clip, { once: true, speed: 1.95 * (1 / s), force: true });
          this._onClipTime(h, clip, 0.52, () => {
            this._spawnSwordWave(pt.clone().add(new T.Vector3(0, 1.4, 0)), hitPos, 0xff2b6d, this.slashPinkTex, 0.17 * s, 4.6);
            if (i < 2) {
              this._at(120 * s, () => {
                if (window.AmThanh) window.AmThanh.danhThuong('dagger');
                this._spawnVoidRiftCut(hitPos.clone().add(new T.Vector3((i - 0.5) * 1.1, 0.4, 0.4)), riftAngles[i], 6.4, 0.55 * s);
                this._nhat();
              });
              this._at(140 * s, () => doBlink(i + 1));
            } else {
              this._at(140 * s, () => {
                this._spawnVoidRiftCut(hitPos.clone().add(new T.Vector3(0, 0.2, 0.5)), 0.05, 8.2, 0.7 * s);
                this._spawnVoidRiftCut(hitPos.clone().add(new T.Vector3(0, 0.2, 0.5)), 1.52, 7.2, 0.7 * s);
                landSkill();
                this._at(640 * s, () => returnHome(pts[2]));
              });
            }
          });
        };
        doBlink(0);
      } else {
        // THƯƠNG THỦ Hồi Sinh (Thủy Lôi / Maelstrom): Xoay đại kích mở Đại Xoáy Thủy Triều 3D + hồi máu cả đội!
        const sp = new T.Vector3(hitPos.x * 0.4, 0, -0.4);
        this._camCut(new T.Vector3(-7.4, 4.4, 12.2), new T.Vector3(0, 3.6, -5.4), 48, 0.03);
        this._playAction(h, 'Running_A', { speed: 1.3 });
        this._tween(0.4 * s, p => h.group.position.lerpVectors(h.basePos, sp, p), () => {
          this._playAction(h, 'Melee_2H_Attack_Spin', { once: true, speed: 1.55 * (1 / s), force: true });
          this._onClipTime(h, 'Melee_2H_Attack_Spin', 0.68, () => {
            if (window.AmThanh && window.AmThanh.thuyNo) window.AmThanh.thuyNo();
            this._nhat();
            this._spawnTidalMaelstrom(hitPos, 4.8, 1.25 * s);
          });
          this._onClipTime(h, 'Melee_2H_Attack_Spin', 1.04, () => {
            landSkill();
            if (window.AmThanh && window.AmThanh.hoiMau) window.AmThanh.hoiMau();
            this.heroes.forEach(hr => {
              if (!hr.alive) return;
              this.phatPVFX('healing-circle', hr.basePos.clone().add(new T.Vector3(0, 0.08, 0)), { size: 3.6, flat: true });
              this.phatPVFX('revive-pillar', hr.basePos.clone().add(new T.Vector3(0, 1.9, 0)), { size: 3.4, tint: 0x6ef7a9 });
            });
            this._at(640 * s, () => returnHome(sp));
          });
        });
      }
    });
  }

  _dienPhaVoSucBen(pos) {
    if (window.AmThanh && window.AmThanh.voGiap) window.AmThanh.voGiap();
    this.datChoangBoss(true);
    this._spawnImpactDome(pos, 0xfff0a0, 9.5, 0.85);
    this._spawnStarburst(pos, 0xffe484, 4.8, 0.42);
    this._spawnBonusCrest('lightning', pos.clone().add(new T.Vector3(0, 3.6, 0)), 0xffe484, 1.35, 1.1);
    this._joltBoss(1.5);
    this._popDamage(pos.clone().add(new T.Vector3(0, 3.0, 0)), 'VỠ GIÁP!', 'ult');
    this.shakeAmt = 0.52;
  }

  /* ==================== 1 NHỊP TUYỆT KỸ CHUẨN HSR (CẬN MẶT BÙNG AURA + HÀNH ĐỘNG ĐỈNH CAO TỪNG CLASS — DÙNG CHUNG CHO TUYỆT KỸ ĐƠN & HỢP KÍCH 2 NGƯỜI!) ==================== */
  _playHeroUltimateBeat(h, opts) {
    const s = opts.s || 1;
    const hitList = opts.hitList;
    const mainPos = opts.mainPos || this._viTriMucTieu('boss').pos;
    const faceDur = opts.faceDur || 1.45;
    const dmgScale = opts.dmgScale != null ? opts.dmgScale : 1.0;
    const progStart = opts.progStart != null ? opts.progStart : 0;
    const progEnd = opts.progEnd != null ? opts.progEnd : 1;
    const colorHex = new T.Color(h.cfg.mauSac || '#ffd27a').getHex();
    const accentHex = this._accentHexFor(h.cfg.id);
    const slashTex = this._slashTexFor(h.cfg.id);
    const kind = h.cfg.loaiCuoi;

    if (!opts.tuThe && window.AmThanh) window.AmThanh.chieuCuoiMoDau();
    this._setCinemaMood(true, colorHex);
    if (h.ultWeapon) { if (h.weaponR) h.weaponR.visible = false; h.ultWeapon.visible = true; }
    if (!opts.tuThe) {
      h.group.position.copy(h.basePos);
      h.group.rotation.set(0, h.baseRotY, 0);
    }

    // === NHỊP A (0 -> faceDur): CẬN MẶT CHÍNH DIỆN + BÙNG AURA (bỏ qua nếu bé vừa bấm Vào Thế trước đó!) ===
    const liftY = kind === 'meteor' ? 1.55 : 0;
    if (!opts.khongMay && !opts.tuThe) this._camHeroFaceAura(h, colorHex, faceDur * s, s, { liftY });
    if (!opts.tuThe) this._spawnHeroAura(h, colorHex, accentHex, (faceDur * 0.96) * s, 1.18);

    if (kind === 'holy-sword') {
      this._playAction(h, 'Ranged_Magic_Raise', { once: true, clamp: true, speed: 0.85, force: true });
      this._spawnSparks(h.basePos.clone().add(new T.Vector3(0, 1.6, 0)), 0xffe484, 30);
    } else if (kind === 'hammer-quake') {
      this._playAction(h, 'Skeletons_Taunt', { once: true, clamp: true, speed: 0.95, force: true });
      this.shakeAmt = 0.2;
      this._at(260 * s, () => {
        this._spawnLightningBolt(h.basePos.clone().add(new T.Vector3(-1.4, 10, 1.2)), h.basePos.clone().add(new T.Vector3(-1.4, 0.1, 1.2)), 0xff8c38, 0.45 * s, 0.22);
        this._spawnLightningBolt(h.basePos.clone().add(new T.Vector3(1.4, 10, 1.2)), h.basePos.clone().add(new T.Vector3(1.4, 0.1, 1.2)), 0xffe066, 0.45 * s, 0.22);
      });
    } else if (kind === 'meteor') {
      // PHÁP SƯ BAY LƠ LỬNG LÊN KHÔNG TRUNG 1.65m GIỮA VÒNG QUỸ ĐẠO NGÂN HÀ!
      this._playAction(h, 'Ranged_Magic_Summon', { once: true, clamp: true, speed: 0.85, force: true });
      this._tween(faceDur * 0.78 * s, p => { h.group.position.y = p * 1.65; });
      const orbGrp = new T.Group();
      const oMat1 = new T.MeshBasicMaterial({ color: 0x62c4ff, transparent: true, opacity: 0.88, blending: T.AdditiveBlending, depthWrite: false });
      const oMat2 = new T.MeshBasicMaterial({ color: 0xffdf7a, transparent: true, opacity: 0.88, blending: T.AdditiveBlending, depthWrite: false });
      const r1 = new T.Mesh(new T.TorusGeometry(1.75, 0.045, 8, 44), oMat1); r1.rotation.set(Math.PI * 0.36, 0.25, 0);
      const r2 = new T.Mesh(new T.TorusGeometry(2.1, 0.04, 8, 44), oMat2); r2.rotation.set(-Math.PI * 0.34, -0.35, 0.4);
      orbGrp.add(r1, r2);
      this._addTempMesh(orbGrp, (faceDur + 1.45) * s, (m, f) => {
        m.position.set(h.group.position.x, h.group.position.y + 1.25, h.group.position.z);
        r1.rotation.z += 0.12; r2.rotation.z -= 0.09;
        const env = f > 0.85 ? (1 - f) / 0.15 : 1;
        oMat1.opacity = 0.88 * env; oMat2.opacity = 0.88 * env;
      });
    } else if (kind === 'arrow-rain') {
      this._playAction(h, 'Ranged_Bow_Draw_Up', { once: true, clamp: true, speed: 0.85, force: true });
      this._spawnTornadoStack(h.basePos.clone(), 0x5ee39a, 0xd4ffea, 3, 3.2, (faceDur * 0.9) * s);
    } else if (kind === 'shadow-x') {
      this._playAction(h, 'Melee_Dualwield_Attack_Slice', { once: true, clamp: true, speed: 0.9, force: true });
      this._at(320 * s, () => {
        this._spawnSlashArc(h.basePos.clone().add(new T.Vector3(0, 1.5, -0.8)), this.slashPinkTex, 3.6, 0.72, 0.45 * s);
        this._spawnSlashArc(h.basePos.clone().add(new T.Vector3(0, 1.5, -0.8)), this.slashPinkTex, 3.6, -0.72, 0.45 * s);
      });
    } else {
      this._playAction(h, 'Melee_2H_Attack_Spin', { once: true, clamp: true, speed: 1.05, force: true });
      this._at(280 * s, () => {
        this._spawnLightningBolt(h.basePos.clone().add(new T.Vector3(0, 10, 0.8)), h.basePos.clone().add(new T.Vector3(0, 0.1, 0.8)), 0xc270ff, 0.48 * s, 0.22);
      });
    }

    const triggerImpact = () => {
      if (window.AmThanh) window.AmThanh.chieuCuoiNo();
      hitList.forEach((item, idx) => {
        const info = this._viTriMucTieu(item.id);
        const dmgVal = Math.max(1, Math.round((item.satThuong || 200) * dmgScale));
        this._spawnAnimeImpact(info.pos, colorHex, slashTex, item.chinh ? 1.85 : 1.35, info.isBoss, info.entity);
        if (!info.isBoss && info.entity) this._playAction(info.entity, 'Hit_A', { once: true, force: true });
        if (!this._soNhat) this._popMultiHit(info.pos.clone().add(new T.Vector3(0, 2.0, 0)), dmgVal, item.chinh ? 4 : 2, 'ult', s, idx === 0, progStart, progEnd);
      });
      if (opts.nhatCuoi) opts.nhatCuoi(); else this._xaSoNhat();   // nhát cuối của chiêu cuối
      this.shakeAmt = 0.72;
      this.hitstopTimer = 0.19;
      this.camFov = 58; this.camTargetFov = 45;
      this.camTargetRoll = 0.05;
      if (opts.onImpactDone) opts.onImpactDone();
    };

    // === NHỊP B (faceDur -> +1.7s): ĐẠI CẢNH HÀNH ĐỘNG ĐỈNH CAO TỪNG CLASS (THẤY RÕ CẢ NHÂN VẬT LẪN TRỌN BĂNG LONG & 4 CREEP!) ===
    this._at(faceDur * 1000 * s, () => {
      this._clearHeroAuras();
      if (this.faceKeyLight) this.faceKeyLight.intensity = 0;
      const side = h.idx === 0 ? -1 : 1;
      if (!opts.khongMay) {
        this._camCut(new T.Vector3(side * 7.8, 4.6, 14.4), new T.Vector3(mainPos.x * 0.35, 4.8, -6.2), 48, side * -0.03);
        this.camTargetPos.set(side * 6.0, 5.8, 16.0);
        this.camTargetLook.set(mainPos.x * 0.35, 4.3, -6.4);
        this.camLerp = 2.3;
      }

      if (kind === 'holy-sword') {
        // HIỆP SĨ: Bật nhảy 5.2m giơ kiếm lên trời (t=0.44 mở cổng + 3 Đại Kiếm treo trên trời) -> ĐÚNG t=0.76 kiếm chém xuống mới lao 3 Đại Thánh Kiếm + NỔ!
        const landPos = new T.Vector3(h.basePos.x <= 0 ? -2.2 : 2.2, 0, -0.4);
        this._faceToward(h.group, mainPos.x, mainPos.z);
        this._playAction(h, 'Melee_1H_Attack_Jump_Chop', { once: true, clamp: true, speed: 1.12 * (1 / s), force: true });
        this._spawnSkyPortal(new T.Vector3(mainPos.x, 18.5, mainPos.z), 0xffdf7a, 16, 1.85 * s);
        this._tween(0.68 * s, p => {
          h.group.position.lerpVectors(h.basePos, landPos, p);
          h.group.position.y = Math.sin(p * Math.PI) * 5.2;
        }, () => { h.group.position.y = 0; });
        this._onClipTime(h, 'Melee_1H_Attack_Jump_Chop', 0.74, () => {
          this._spawnSwordWave(landPos.clone().add(new T.Vector3(0, 1.8, -0.4)), mainPos, 0xffe484, this.slashGoldTex, 0.2 * s, 6.2);
          hitList.forEach(item => {
            const tp = this._viTriMucTieu(item.id).pos;
            this._spawnGiantWeaponDrop('sword_E', tp.clone().setY(0.2), 0xffcf55, item.chinh ? 8.0 : 5.5, 0.22 * s, 1.45 * s);
          });
          // Nhát 1: Đại Thánh Kiếm cắm phập xuống mục tiêu
          this._at(210 * s, () => {
            if (window.AmThanh) window.AmThanh.danhThuong('melee');
            this._spawnStarburst(mainPos, 0xffe484, 3.8, 0.24);
            this._nhat();
          });
          // Nhát 2: Cột Thánh Quang xoắn ốc giáng xuống
          this._at(350 * s, () => {
            if (window.AmThanh) window.AmThanh.danhThuong('magic');
            hitList.forEach(item => {
              const tp = this._viTriMucTieu(item.id).pos;
              this._spawnHelixPillar(tp.clone().add(new T.Vector3(0, 20, 0)), tp.clone().setY(0.1), 0xffe484, 0xffffff, item.chinh ? 2.2 : 1.15, 1.0 * s);
            });
            this._nhat();
          });
          // Nhát 3: Nổ Thiên Hà chốt hạ
          this._at(490 * s, () => {
            this._spawnCelestialNova(mainPos, 0xffdf7a, 0xffffff, 1.2, 0.95 * s);
            triggerImpact();
          });
        });
      } else if (kind === 'hammer-quake') {
        // CHIẾN BINH: Đại Búa giáng (nhát 1) -> 5 cột sét dội liên tiếp (nhát 2 & 3) -> Nổ chấn động (nhát 4)!
        const sp = new T.Vector3(opts.lechX || 0, 0, -0.6);   // hợp kích: lệch sang một bên cho khỏi chồng lên bạn
        this._faceToward(h.group, 0, -8.8);
        this._playAction(h, 'Melee_2H_Attack_Spinning', { speed: 1.5, force: true });
        this._tween(0.55 * s, p => {
          h.group.position.lerpVectors(h.basePos, sp, p);
          h.group.position.y = Math.sin(p * Math.PI) * 8.5;
        }, () => {
          h.group.position.y = 0;
          this._playAction(h, 'Melee_2H_Attack_Chop', { once: true, clamp: true, speed: 1.65 * (1 / s), force: true });
          this._onClipTime(h, 'Melee_2H_Attack_Chop', 0.42, () => {
            this._spawnGiantWeaponDrop('hammer_C', new T.Vector3(0, 0.5, -5.2), 0xff7b3a, 7.6, 0.24 * s, 1.35 * s);
          });
          this._onClipTime(h, 'Melee_2H_Attack_Chop', 0.78, () => {
            if (window.AmThanh && window.AmThanh.datNo) window.AmThanh.datNo();
            this._spawnMagmaFissureAndSpikes(new T.Vector3(0, 0, -6.0), 12, 6.2, 1.6 * s);
            this._nhat();   // nhát 1: Đại Búa nện nứt dung nham + gai đá trồi
            hitList.forEach((item, i) => {
              const tp = this._viTriMucTieu(item.id).pos;
              this._at((70 + i * 65) * s, () => this._spawnLightningBolt(tp.clone().add(new T.Vector3(0, 18, 0)), tp.clone().setY(0.1), 0xff9238, 0.58 * s, 0.34));
            });
            this._at(115 * s, () => { if (window.AmThanh && window.AmThanh.setDanh) window.AmThanh.setDanh(); this._nhat(); });
            this._at(230 * s, () => { if (window.AmThanh && window.AmThanh.setDanh) window.AmThanh.setDanh(); this._nhat(); });
            this._at(355 * s, () => {
              this._spawnCelestialNova(new T.Vector3(0, 0.6, -5.5), 0xff5a18, 0xffe072, 1.35, 1.0 * s);
              triggerImpact();
            });
          });
        });
      } else if (kind === 'meteor') {
        // PHÁP SƯ Tinh Hà — ZOLTRAAK (FRIEREN): 3 tầng trận pháp giãn đều tinh tế -> Spam 8 quả cầu ma pháp -> Đại tia Zoltraak trắng-lam xuyên ngang màn hình!
        h.group.position.y = 1.65;
        this._faceToward(h.group, mainPos.x, mainPos.z);
        this._playAction(h, 'Ranged_Magic_Raise', { once: true, speed: 1.45 * (1 / s), force: true });
        if (!opts.khongMay) {
          this._camCut(new T.Vector3(side * 10.6, 4.4, 8.2), new T.Vector3(0, 3.6, -2.4), 50, side * -0.025);
          this.camTargetPos.set(side * 9.8, 4.8, 9.6);
          this.camTargetLook.set(0, 3.8, -3.5);
          this.camLerp = 1.8;
        }
        const fwd = mainPos.clone().sub(h.group.position).normalize();
        const c1 = h.group.position.clone().add(new T.Vector3(0, 1.35, 0)).addScaledVector(fwd, 1.7);
        const c2 = h.group.position.clone().add(new T.Vector3(0, 1.55, 0)).addScaledVector(fwd, 4.1);
        const c3 = h.group.position.clone().add(new T.Vector3(0, 1.75, 0)).addScaledVector(fwd, 6.6);

        // 3 vòng trận pháp Frieren nét mảnh giãn đều dọc trục bắn (nhìn chéo thấy cực kỳ tinh tế!)
        this._spawnMagicCircle(c1, mainPos, 1.3, 0xffffff, 0x7ae8ff, 1.75 * s);
        this._at(100 * s, () => this._spawnMagicCircle(c2, mainPos, 1.95, 0x7ae8ff, 0xffffff, 1.65 * s));
        this._at(200 * s, () => this._spawnMagicCircle(c3, mainPos, 2.65, 0x52bfff, 0xffe484, 1.55 * s));

        // Đợt 1: Spam 8 quả cầu ma pháp từ rìa trận pháp phóng cong đùng-đùng-đùng vào Boss & quái phụ (3 nhát đầu!)
        this._onClipTime(h, 'Ranged_Magic_Raise', 0.28, () => {
          const nOrbs = 8;
          for (let i = 0; i < nOrbs; i++) {
            const ang = (i / nOrbs) * Math.PI * 2;
            const spawnP = c2.clone().add(new T.Vector3(Math.cos(ang) * 2.4, Math.sin(ang) * 1.8, 0));
            const targetItem = hitList[i % hitList.length];
            const tgPos = this._viTriMucTieu(targetItem.id).pos.clone().add(new T.Vector3((Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.2, 0));
            const arcOff = new T.Vector3(Math.cos(ang) * 4.2, Math.sin(ang) * 2.0 + 1.4, 0);
            this._at(i * 62 * s, () => {
              if (window.AmThanh && i % 2 === 0) window.AmThanh.danhThuong('magic');
              this._spawnArcaneOrb(spawnP, tgPos, arcOff, i % 3 === 0 ? 0xffe484 : 0x7ae8ff, 0.30 * s, () => {
                this.phatPVFX('magic-hit', tgPos.clone(), { size: 2.4, giuTiLe: true, cong: true, tint: 0xbfeaff });   // (Claude) nổ tinh quang gọn ở điểm chạm
                if (i === 1 || i === 4 || i === 7) {
                  this.shakeAmt = Math.max(this.shakeAmt, 0.32);
                  this._nhat();
                }
              });
            });
          }
        });

        // Đợt 2 (Chốt hạ): Chĩa trượng thẳng -> ĐẠI TIA ZOLTRAAK xuyên qua cả 3 vòng trận pháp nổ tung mục tiêu!
        this._at(640 * s, () => {
          this._playAction(h, 'Ranged_Magic_Shoot', { once: true, clamp: true, speed: 1.35 * (1 / s), force: true });
          this._onClipTime(h, 'Ranged_Magic_Shoot', 0.27, () => {
            if (window.AmThanh && window.AmThanh.chieuCuoiNo) window.AmThanh.chieuCuoiNo();
            this._spawnZoltraakBeam(c1, mainPos.clone().add(new T.Vector3(0, 0.4, 0)), 0.72, 0.92 * s);
            this._spawnStarburst(c1, 0xffffff, 3.0, 0.24);
            this._spawnStarburst(mainPos, 0x7ae8ff, 4.4, 0.32);
            this.phatPVFX('static-burst', mainPos.clone(), { size: 5.2, giuTiLe: true, cong: true });   // (Claude) tâm nổ Zoltraak
            this._at(120 * s, () => this.phatPVFX('arcane-burst', mainPos.clone(), { size: 4.4, giuTiLe: true, cong: true, tint: 0xcfefff }));
            this.shakeAmt = Math.max(this.shakeAmt, 0.55);
            this._nhat();   // nhát 4: Tia Zoltraak xuyên thẳng
            this._at(260 * s, () => {
              this._spawnCelestialNova(mainPos, 0x7ae8ff, 0xffffff, 1.12, 0.85 * s);
              triggerImpact(); // nhát 5: Nổ Tinh Hà chốt hạ
            });
          });
        });
      } else if (kind === 'arrow-rain') {
        // XẠ THỦ Mưa Tên (Phong Bão): 24 mũi tên sắc nét + Siêu Bão Lưỡi Gió 3D ngọc lục bảo!
        this._playAction(h, 'Ranged_Bow_Release_Up', { once: true, clamp: true, speed: 1.2 * (1 / s), force: true });
        this._onClipTime(h, 'Ranged_Bow_Release_Up', 0.20, () => {
          if (window.AmThanh && window.AmThanh.banTen) window.AmThanh.banTen();
          const recoilPos = h.basePos.clone().add(new T.Vector3(0, 0, 2.2));
          this._tween(0.5 * s, p => {
            h.group.position.lerpVectors(h.basePos, recoilPos, Math.sin(p * Math.PI * 0.5));
            h.group.position.y = Math.sin(p * Math.PI) * 2.4;
          }, () => { h.group.position.y = 0; });
          this._spawnLaserBeam(h.basePos.clone().add(new T.Vector3(0, 2.2, 0)), new T.Vector3(0, 18, -5.5), 0x5ee39a, 0.52, 0.45 * s);
          this._at(160 * s, () => {
            this._spawnSkyPortal(new T.Vector3(0, 17.8, -5.5), 0x5ee39a, 16.5, 1.65 * s);
            this._spawnSkyPortal(new T.Vector3(0, 14.5, -5.5), 0xaaffcc, 10.8, 1.5 * s);
            for (let i = 0; i < 24; i++) {
              this._at(i * 30 * s, () => {
                const tx = (Math.random() - 0.5) * 14.0, tz = -5.5 + (Math.random() - 0.5) * 6.5;
                const st = new T.Vector3(tx - 0.8, 17.8, tz + 0.8), en = new T.Vector3(tx, 0.2, tz);
                this._spawnEnergyArrow(st, en, i % 3 === 0 ? 0xffe484 : 0x5ee39a, 0.26 * s, 1.0);
                if (i % 4 === 3) {
                  this._at(250 * s, () => {
                    if (window.AmThanh) window.AmThanh.danhThuong('ranged');
                    this._spawnStarburst(mainPos.clone().add(new T.Vector3((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 1.2, 0)), 0x6dffb3, 2.4, 0.2);
                    this._nhat();
                  });
                }
              });
            }
            this._at(1020 * s, () => {
              if (window.AmThanh && window.AmThanh.locXoay) window.AmThanh.locXoay();
              this._spawnWindCutterRibbons(new T.Vector3(0, 0, -5.8), 7, 4.6, 13.0, 1.25 * s);
              this._spawnCelestialNova(new T.Vector3(0, 0.8, -5.8), 0x5ee39a, 0xffe484, 1.25, 0.95 * s);
              triggerImpact();
            });
          });
        });
      } else if (kind === 'shadow-x') {
        // SÁT THỦ Liên Trảm (Hư Không / Ám Ảnh): 5 cú tốc biến chém 5 Vết Rách Không Gian Đen-Đỏ + Hố Đen Hư Không 3D nổ tung!
        const pts = [
          new T.Vector3(-5.8, 0, 0.4), new T.Vector3(5.8, 0, 0.2),
          new T.Vector3(-4.2, 0, -1.2), new T.Vector3(4.2, 0, -1.2),
          new T.Vector3(0, 0, 1.6)
        ];
        const riftRots = [0.62, -0.58, 1.15, -1.08, 0.08];
        const runDash = (idx) => {
          const pt = pts[idx];
          const isFinal = idx === pts.length - 1;
          const clip = isFinal ? 'Melee_Dualwield_Attack_Chop' : (idx % 2 ? 'Melee_Dualwield_Attack_Chop' : 'Melee_Dualwield_Attack_Slice');
          if (window.AmThanh && window.AmThanh.tocBien) window.AmThanh.tocBien();
          h.group.position.copy(pt); this._faceToward(h.group, mainPos.x, mainPos.z);
          this._vetChop(pt, s);   // (Claude) vệt chớp và khói mờ thay bóng ma hình nón
          this._playAction(h, clip, { once: true, clamp: true, speed: (isFinal ? 1.55 : 2.3) * (1 / s), force: true });
          this._onClipTime(h, clip, isFinal ? 0.56 : 0.48, () => {
            this._spawnSwordWave(pt.clone().add(new T.Vector3(0, 1.4, 0)), mainPos, 0xff2b6d, this.slashPinkTex, 0.16 * s, 5.4);
            this._at(125 * s, () => {
              if (window.AmThanh) window.AmThanh.danhThuong('dagger');
              this._spawnVoidRiftCut(mainPos.clone().add(new T.Vector3((Math.random() - 0.5) * 2.2, (idx % 3 - 1) * 1.1, 0.6)), riftRots[idx], isFinal ? 9.5 : 7.6, 0.72 * s);
              this._nhat();
            });
            if (!isFinal) {
              this._at(60 * s, () => runDash(idx + 1));
            } else {
              this._spawnVoidSingularity(mainPos.clone().add(new T.Vector3(0, 0.5, 0.4)), 2.8, 1.1 * s);
              this._at(290 * s, () => {
                if (window.AmThanh && window.AmThanh.chiMang) window.AmThanh.chiMang();
                this._spawnCelestialNova(mainPos, 0xff2b6d, 0x8b2eff, 1.25, 0.9 * s);
                triggerImpact();
              });
            }
          });
        };
        runDash(0);
      } else {
        // THƯƠNG THỦ Lốc Xoáy (Thủy Lôi / Maelstrom): Xoay thần tốc 3 vòng kèm dải lưỡi thương sắc bén + Đại Xoáy Thủy Triều 3D + Sét Tím!
        const sp = new T.Vector3(opts.lechX || 0, 0, -0.4);
        this._faceToward(h.group, 0, -8.8);
        this._playAction(h, 'Melee_2H_Attack_Spinning', { speed: 2.1, force: true });
        this._tween(0.42 * s, p => {
          h.group.position.lerpVectors(h.basePos, sp, p);
          h.group.position.y = Math.sin(p * Math.PI) * 4.2;
          h.group.rotation.y = h.baseRotY + p * Math.PI * 4;
        }, () => {
          h.group.position.y = 0;
          this._playAction(h, 'Melee_2H_Attack_Spin', { once: true, clamp: true, speed: 2.45 * (1 / s), force: true });
          // Xoay thêm 3 vòng cực nhanh + 3 dải vòng lưỡi thương ánh tím-lam cuộn quanh thân!
          const startYaw = h.group.rotation.y;
          this._tween(0.68 * s, p => { h.group.rotation.y = startYaw + p * Math.PI * 6; }, () => { this._faceToward(h.group, 0, -8.8); });
          for (let k = 0; k < 3; k++) {
            this._at(k * 135 * s, () => {
              this._spawnSlashArc(sp.clone().add(new T.Vector3(0, 1.2 + k * 0.45, -0.4)), this.slashPinkTex, 5.2 + k * 0.6, (k % 2 ? 0.25 : -0.25), 0.26 * s);
            });
          }
          this._onClipTime(h, 'Melee_2H_Attack_Spin', 0.55, () => {
            if (window.AmThanh && window.AmThanh.thuyNo) window.AmThanh.thuyNo();
            this._spawnGiantWeaponDrop('halberd', new T.Vector3(0, 0.2, -5.8), 0xc270ff, 7.0, 0.24 * s, 1.45 * s);
            this._spawnTidalMaelstrom(new T.Vector3(0, 0, -5.8), 6.8, 1.55 * s);
            this._nhat();
            this._at(160 * s, () => { if (window.AmThanh) window.AmThanh.danhThuong('spear'); this._nhat(); });
          });
          this._onClipTime(h, 'Melee_2H_Attack_Spin', 1.04, () => {
            hitList.forEach((item, i) => {
              const tp = this._viTriMucTieu(item.id).pos;
              this._at(i * 45 * s, () => this.phatPVFX('lightning-strike', tp.clone().setY(0), { size: 4.4, giuTiLe: true, chamDat: true, cong: true }));
            });
            if (window.AmThanh && window.AmThanh.setDanh) window.AmThanh.setDanh();
            this._nhat();
            this._at(180 * s, () => {
              this._spawnCelestialNova(new T.Vector3(0, 1.0, -5.8), 0x42d8ff, 0xc270ff, 1.3, 0.95 * s);
              triggerImpact();
            });
          });
        });
      }
    });
  }

  /* ==================== 6 CUTSCENE TUYỆT KỸ ĐƠN ==================== */
  _dienTuyetKy(h, pheDanh, s, hitPos) {
    const tuThe = !!this._inUltStance;
    this._inUltStance = null;
    const hitList = Array.isArray(pheDanh.mucTieuTrung) && pheDanh.mucTieuTrung.length
      ? pheDanh.mucTieuTrung
      : [{ id: pheDanh.mucTieu || 'boss', satThuong: pheDanh.satThuong, chinh: true }];
    const mainPos = hitPos || this._viTriMucTieu('boss').pos;
    const faceDur = tuThe ? 0.16 : 1.48;

    this._playHeroUltimateBeat(h, {
      hitList, mainPos, s, faceDur, tuThe, dmgScale: 1.0, progStart: 0, progEnd: 1,
      onImpactDone: () => {
        if (pheDanh.phaVoSucBen) this._at(320 * s, () => this._dienPhaVoSucBen(this._viTriMucTieu('boss').pos));
      }
    });

    this._at((tuThe ? 3550 : 4850) * s, () => {
      this._setCinemaMood(false);
      if (h.ultWeapon) { h.ultWeapon.visible = false; if (h.weaponR) h.weaponR.visible = true; }
      h.group.position.copy(h.basePos); h.group.rotation.set(0, h.baseRotY, 0);
      this._playAction(h, idleClipFor(h.cfg.id));
      this.datMayQuayMacDinh();
    });
  }

  /* ==================== HỢP KÍCH: hai tuyệt kỹ tung cùng một lúc ==================== */
  _dienHopKich(pheDanh, s) {
    const h1 = this.heroes[0];
    const h2 = this.heroes[1];
    if (!h1 || !this.boss) return;
    if (!h2 || h2 === h1) return this._dienTuyetKy(h1, Object.assign({}, pheDanh, { loai: 'chieu-cuoi' }), s, this._viTriMucTieu('boss').pos);
    const tuThe = !!this._inUltStance;
    this._inUltStance = null;
    const combo = pheDanh.hopKich || (window.timHopKich ? window.timHopKich(h1.cfg.id, h2.cfg.id) : { ten: 'Hợp Kích' });
    const bossPos = this._viTriMucTieu('boss').pos;
    const hitList = Array.isArray(pheDanh.mucTieuTrung) && pheDanh.mucTieuTrung.length
      ? pheDanh.mucTieuTrung : [{ id: 'boss', satThuong: pheDanh.satThuong, chinh: true }];
    const SO_NHAT = { 'holy-sword': 3, 'hammer-quake': 4, meteor: 5, 'arrow-rain': 7, 'shadow-x': 6, vortex: 4 };
    this._moSoNhat(hitList, (SO_NHAT[h1.cfg.loaiCuoi] || 1) + (SO_NHAT[h2.cfg.loaiCuoi] || 1), 'ult', { color: 0xffdf7a, chiMang: pheDanh.chiMang, hutMau: pheDanh.hutMau, heroId: pheDanh.id });
    const faceDur = tuThe ? 0.18 : 1.45;
    let xong = 0;
    const sauNo = () => {
      if (++xong < 2) return;   // cả hai chiêu nổ xong mới bật hiệu ứng hợp kích
      this._joltBoss(1.95);
      if (combo.khien) { this.batKhienNhom(true); this.heroes.forEach(hr => this._spawnImpactDome(hr.basePos.clone().add(new T.Vector3(0, 1.2, 0)), 0xffe484, 3.0, 0.8)); }
      if (combo.hoiMau > 0) this.heroes.forEach(hr => { if (hr.alive) this.phatPVFX('revive-pillar', hr.basePos.clone().add(new T.Vector3(0, 2.0, 0)), { size: 4.0, tint: 0x6ef7a9 }); });
      if (pheDanh.phaVoSucBen) this._at(320 * s, () => this._dienPhaVoSucBen(bossPos));
    };
    // Hai tuyệt kỹ chạy song song, chung một máy quay
    [h1, h2].forEach((h, i) => this._playHeroUltimateBeat(h, {
      hitList, mainPos: bossPos, s, faceDur, tuThe, khongMay: true, lechX: i ? 2.0 : -2.0,
      nhatCuoi: () => this._nhat(), onImpactDone: sauNo
    }));
    // Mở đầu: cận mặt cả hai bé cùng lúc (nếu chưa ở trong tư thế Vào Thế)
    if (!tuThe) {
      const giua = h1.basePos.clone().lerp(h2.basePos, 0.5);
      this._camCut(new T.Vector3(giua.x, 1.75, giua.z - 5.6), new T.Vector3(giua.x, 1.55, giua.z), 46, 0);
      this.camTargetPos.set(giua.x, 1.85, giua.z - 4.6); this.camTargetLook.set(giua.x, 1.65, giua.z); this.camTargetFov = 42; this.camLerp = 1.6;
      if (this.faceKeyLight) {
        this.faceKeyLight.position.set(giua.x, 2.6, giua.z - 2.4);
        this.faceKeyLight.color.setHex(0xfff5e4);
        this.faceKeyLight.intensity = 5.2;
      }
    }
    // Ra đòn: lùi ra toàn cảnh, thấy cả hai chiêu và trọn con rồng
    this._at(faceDur * 1000 * s, () => {
      if (this.faceKeyLight) this.faceKeyLight.intensity = 0;
      this._camCut(new T.Vector3(0, 5.2, 17.5), new T.Vector3(0, 4.4, -4.5), 54, 0);
      this.camTargetPos.set(0, 6.4, 19.5); this.camTargetLook.set(0, 4.8, -5.5); this.camLerp = 1.2;
    });
    // Về chỗ
    this._at((tuThe ? 3600 : 4850) * s, () => {
      this._xaSoNhat();
      this._clearHeroAuras();
      this._setCinemaMood(false);
      this.heroes.forEach(hr => {
        if (hr.ultWeapon) { hr.ultWeapon.visible = false; if (hr.weaponR) hr.weaponR.visible = true; }
        hr.group.position.copy(hr.basePos);
        hr.group.rotation.set(0, hr.baseRotY, 0);
        if (hr.alive) this._playAction(hr, idleClipFor(hr.cfg.id));
      });
      this.datMayQuayMacDinh();
    });
  }


  /* ==================== DIỄN ĐÒN BOSS + CHIÊU RIÊNG CỦA TỪNG LOẠI CREEP — 100% KHỚP KHUNG HÌNH! ==================== */
  dienBossDanh(bossDanh, tocDo) {
    if (!this.boss || !bossDanh) return;
    this._clearFxTimers();
    const s = 1 / (tocDo || 1);
    const laCaHai = bossDanh.kieu === 'ca';
    const chiu = bossDanh.chiuThuc || (laCaHai ? (this.boss.phase >= 1 ? 'long-tuc' : 'quet-duoi') : 'can');
    const gd = window.BOSS_THONG_TIN.giaiDoan[this.boss.phase] || window.BOSS_THONG_TIN.giaiDoan[0];
    const creepActs = Array.isArray(bossDanh.quaiHanhDong) ? bossDanh.quaiHanhDong : [];

    // Góc quay lấy rõ cả đầu Rồng lúc tấn công!
    this._camCut(new T.Vector3(-4.2, 4.8, 10.5), new T.Vector3(0, 5.8, -8.8), 46, -0.03);

    // Thực hiện chiêu riêng của các Creep đang sống — khớp chuẩn khung hình chém & bắn phép!
    const runCreepSkills = () => {
      if (!creepActs.length) return;
      const wGroups = {};
      creepActs.forEach(ca => {
        if (ca.loai !== 'warrior') return;
        const tid = ca.mucTieuHeroId || '_';
        (wGroups[tid] = wGroups[tid] || []).push(ca.id);
      });
      creepActs.forEach((ca, idx) => {
        const m = this.minions.find(x => x.id === ca.id && x.alive);
        const targetH = this.heroes.find(hr => hr.id === ca.mucTieuHeroId) || this.heroes.find(hr => hr.alive);
        if (!m || !targetH) return;

        this._at(idx * 55 * s, () => {
          if (ca.loai === 'warrior') {
            const grp = wGroups[ca.mucTieuHeroId || '_'] || [ca.id];
            const rank = grp.indexOf(ca.id);
            const spreadX = grp.length > 1 ? (rank - (grp.length - 1) / 2) * 2.25 : 0;
            const spreadZ = grp.length > 1 ? (rank % 2 ? 0.35 : -0.15) : 0;
            // CỐT KIẾM — Xung Kích: lao tới vung kiếm (2 con cùng mục tiêu sẽ áp sát hai bên trái/phải, KHÔNG chồng lên nhau!)
            const strikeP = targetH.basePos.clone().add(new T.Vector3(spreadX, 0, -2.15 + spreadZ));
            this._faceToward(m.group, targetH.basePos.x, targetH.basePos.z);
            this._playAction(m, 'Running_A', { speed: 1.3, force: true });
            this._tween(0.4 * s, p => m.group.position.lerpVectors(m.pos, strikeP, p), () => {
              this._playAction(m, 'Melee_1H_Attack_Slice_Diagonal', { once: true, speed: 1.2 * (1 / s), force: true });
              this._onClipTime(m, 'Melee_1H_Attack_Slice_Diagonal', 0.44, () => {
                const hpPos = targetH.basePos.clone().add(new T.Vector3(0, 1.4, 0));
                this._spawnSlashArc(hpPos, this.slashPinkTex, 3.8, 0.7, 0.3);
                this._spawnSparks(hpPos, 0xff5c8a, 14);
                if (window.AmThanh) window.AmThanh.danhThuong('melee');
                this.shakeAmt = Math.max(this.shakeAmt, 0.24);
                if (ca.matMau > 0) this._popDamage(hpPos.clone().add(new T.Vector3(0, 1.1, 0)), '-' + ca.matMau, 'boss');
                this._playAction(targetH, 'Hit_A', { once: true, force: true });
                this._at(500 * s, () => { if (targetH.alive) this._playAction(targetH, idleClipFor(targetH.cfg.id)); });
                this._at(260 * s, () => {
                  this._playAction(m, 'Dodge_Backward', { once: true, force: true });
                  this._tween(0.36 * s, p => m.group.position.lerpVectors(strikeP, m.pos, p), () => {
                    m.group.rotation.set(0, m.rotY, 0);
                    if (m.alive) this._playAction(m, 'Skeletons_Idle');
                  });
                });
              });
            });
          } else {
            // CỐT PHÁP — Hắc Cầu & Hộ Thuẫn: vung trượng đúng t=0.27 mới phóng cầu tím & tia hồi máu Boss!
            this._faceToward(m.group, targetH.basePos.x, targetH.basePos.z);
            this._playAction(m, 'Ranged_Magic_Shoot', { once: true, speed: 1.1 * (1 / s), force: true });
            const mr = new T.Mesh(new T.PlaneGeometry(3.0, 3.0), new T.MeshBasicMaterial({ map: this.runeTex, color: 0xc26eff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
            mr.rotation.x = -Math.PI / 2; mr.position.set(m.pos.x, 0.08, m.pos.z);
            this._addTempMesh(mr, 0.75 * s, (mesh, f) => { mesh.rotation.z += 0.14; mesh.material.opacity = 0.9 * (1 - f); });

            this._onClipTime(m, 'Ranged_Magic_Shoot', 0.27, () => {
              const st = m.pos.clone().add(new T.Vector3(0, 1.7, 0.4));
              const en = targetH.basePos.clone().add(new T.Vector3(0, 1.4, 0));
              const orb = new T.Group();
              orb.add(new T.Mesh(new T.OctahedronGeometry(0.42, 1), new T.MeshBasicMaterial({ color: 0xd97cff })));
              orb.add(new T.Mesh(new T.PlaneGeometry(2.2, 2.2), new T.MeshBasicMaterial({ map: this.purpleGlowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
              orb.position.copy(st);
              this._addTempMesh(orb, 0.44 * s, (mesh, f) => {
                mesh.position.lerpVectors(st, en, f);
                mesh.position.y += Math.sin(f * Math.PI) * 1.4;
                mesh.children[1].quaternion.copy(this.camera.quaternion);
              });
              this._at(430 * s, () => {
                this._spawnStarburst(en, 0xd97cff, 2.8, 0.25);
                if (ca.matMau > 0) this._popDamage(en.clone().add(new T.Vector3(0, 1.0, 0)), '-' + ca.matMau, 'boss');
                if (targetH.alive) { this._playAction(targetH, 'Hit_A', { once: true, force: true }); this._at(480 * s, () => { if (targetH.alive) this._playAction(targetH, idleClipFor(targetH.cfg.id)); }); }
              });

              if (ca.hoiMauBoss > 0) {
                const bChest = this.boss.basePos.clone().add(new T.Vector3(0, 4.4, 1.2));
                const hOrb = new T.Mesh(new T.SphereGeometry(0.42, 10, 10), new T.MeshBasicMaterial({ color: 0x6ef7a9 }));
                hOrb.position.copy(st);
                this._addTempMesh(hOrb, 0.42 * s, (mesh, f) => mesh.position.lerpVectors(st, bChest, f));
                this._at(410 * s, () => {
                  this._spawnStarburst(bChest, 0x6ef7a9, 3.2, 0.28);
                  if (this.onBossHeal) this.onBossHeal(ca.hoiMauBoss);
                  this._popDamage(bChest.clone().add(new T.Vector3(0, 1.5, 0)), '+' + ca.hoiMauBoss, 'heal');
                });
              }
            });

            this._at(920 * s, () => { m.group.rotation.set(0, m.rotY, 0); if (m.alive) this._playAction(m, 'Ranged_Magic_Spellcasting_Long'); });
          }
        });
      });
    };

    if (chiu === 'choang') {
      this.datChoangBoss(true);
      this._joltBoss(1.3);
      this._popDamage(this.boss.basePos.clone().add(new T.Vector3(0, 6.5, 0)), 'CHOÁNG!', 'ult');
      this._at(1450 * s, () => this.datChoangBoss(false));
      if (creepActs.length) {
        this._at(420 * s, () => {
          this._camCut(new T.Vector3(0, 6.0, 16.5), new T.Vector3(0, 2.0, 1.0), 50, 0);
          runCreepSkills();
        });
        this._at(2000 * s, () => this.datMayQuayMacDinh());
      } else {
        this._at(1500 * s, () => this.datMayQuayMacDinh());
      }
      return;
    }

    const landBossHit = () => {
      this._camCut(new T.Vector3(-4.5, 4.8, 16.5), new T.Vector3(0, 1.8, 3.5), 48, 0.03);
      if (window.AmThanh) window.AmThanh.bossDanh(bossDanh.kieu);
      this.shakeAmt = laCaHai ? 0.5 : 0.34;
      this.hitstopTimer = 0.11;
      this.batKhienNhom(false);

      (bossDanh.trung || []).forEach(tr => {
        const h = this.heroes.find(x => x.id === tr.id);
        if (!h) return;
        const hpPos = h.basePos.clone().add(new T.Vector3(0, 1.5, 0));
        this._spawnAnimeImpact(hpPos, gd.mauHaoQuang, this.slashGoldTex, laCaHai ? 1.3 : 1.0, false);
        this._popDamage(hpPos.clone().add(new T.Vector3(0, 1.1, 0)), '-' + tr.matMau, 'boss');
        if (tr.guc) { h.alive = false; this._playAction(h, 'Death_A', { once: true, clamp: true, force: true }); }
        else { this._playAction(h, 'Hit_A', { once: true, force: true }); this._at(700 * s, () => { if (h.alive) this._playAction(h, idleClipFor(h.cfg.id)); }); }
      });

      if (creepActs.length) this._at(400 * s, runCreepSkills);
    };

    if (chiu === 'long-tuc') {
      if (window.AmThanh) window.AmThanh.bossCanhBao();
      this.heroes.forEach(h => { if (h.alive) this.phatPVFX('aoe-warn', h.basePos.clone().add(new T.Vector3(0, 0.08, 0)), { size: 4.2, flat: true, speed: 0.9 }); });
      this._playAction(this.boss, 'HoverBreath', { once: true, speed: 1.05 * (1 / s), force: true });
      // ĐÚNG t=0.55 hàm Rồng hạ xuống phun Long Tức -> t=0.88 tia chạm người mới nổ sát thương!
      this._onClipTime(this.boss, 'HoverBreath', 0.55, () => {
        const mouth = this.boss.basePos.clone().add(new T.Vector3(0, 6.2, 3.2));
        const targetMid = new T.Vector3(0, 1.2, 6.4);
        const dist = mouth.distanceTo(targetMid);
        const beam = new T.Mesh(
          new T.CylinderGeometry(0.45, 2.4, dist, 16, 1, true),
          new T.MeshBasicMaterial({ color: gd.mauCore, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
        );
        beam.position.copy(mouth).lerp(targetMid, 0.5);
        beam.lookAt(targetMid); beam.rotateX(Math.PI / 2);
        this._addTempMesh(beam, 0.9 * s, (m, f) => { m.material.opacity = 0.88 * Math.sin(f * Math.PI); m.scale.x = m.scale.z = 0.8 + Math.sin(f * 20) * 0.2; });
      });
      this._onClipTime(this.boss, 'HoverBreath', 0.88, landBossHit);
    } else if (chiu === 'quet-duoi') {
      if (window.AmThanh) window.AmThanh.bossCanhBao();
      this.heroes.forEach(h => { if (h.alive) this.phatPVFX('aoe-warn', h.basePos.clone().add(new T.Vector3(0, 0.08, 0)), { size: 4.0, flat: true, speed: 0.9 }); });
      this._playAction(this.boss, 'TailSwipe', { once: true, speed: 1.05 * (1 / s), force: true });
      // ĐÚNG t=0.72 đuôi Rồng quét ngang qua mặt sân mới nổ sát thương!
      this._onClipTime(this.boss, 'TailSwipe', 0.72, landBossHit);
    } else {
      this._playAction(this.boss, 'Bite', { once: true, speed: 1.05 * (1 / s), force: true });
      // ĐÚNG t=0.55 đầu Rồng lao sập cắn xuống mới nổ sát thương!
      this._onClipTime(this.boss, 'Bite', 0.55, landBossHit);
    }

    this._at((creepActs.length ? 2800 : 2050) * s, () => {
      this._playAction(this.boss, 'Idle');
      this.datMayQuayMacDinh();
    });
  }

  dienThang() {
    this._clearFxTimers();
    this._setCinemaMood(false);
    this.datMucTieuKhoa(null);
    if (this.boss) {
      this.datChoangBoss(false);
      this._playAction(this.boss, 'Death', { once: true, clamp: true, force: true });
      this._spawnImpactDome(this.boss.basePos.clone().add(new T.Vector3(0, 4.5, 0)), 0xffe484, 16, 1.4);
      this._spawnSparks(this.boss.basePos.clone().add(new T.Vector3(0, 4.0, 0)), 0xffe484, 52);
      this.shakeAmt = 0.48;
    }
    this.minions.forEach(m => { if (m.alive) this._playAction(m, 'Death_A', { once: true, clamp: true, force: true }); m.tether.visible = false; });
    this.heroes.forEach(h => {
      if (!h.alive) return;
      this._faceToward(h.group, 0, 13.8);   // quay mặt về phía máy quay để thấy rõ lúc ăn mừng
      this._playAction(h, this.heroClips.Cheering ? 'Cheering' : 'Skeletons_Taunt', { force: true });   // ăn mừng (gói KayKit Character Animations 1.1)
      this._spawnBonusCrest('crown', h.basePos.clone().add(new T.Vector3(0, 2.75, 0)), 0xffe484, 0.85, 8.0, 0.05);
    });
    // Cúp Vàng 3D xoay lấp lánh giữa 2 học sinh chiến thắng!
    this._spawnBonusCrest('trophy', new T.Vector3(0, 2.2, 6.4), 0xffd25a, 1.4, 8.0, 0.04);
    this.camTargetPos.set(0, 3.2, 13.8);
    this.camTargetLook.set(0, 1.8, 6.4);
    this.camTargetFov = 40;
    this.camLerp = 2.4;
  }

  dienThua() {
    this._setCinemaMood(false);
    this.datMucTieuKhoa(null);
    this.camTargetPos.set(-6.0, 6.5, 18.0);
    this.camTargetLook.set(0.5, 2.2, 0.0);
    this.camLerp = 2.2;
  }

  _popDamage(worldPos, text, kind) {
    if (!this.onDamagePop) return;
    const sc = this.chieuLenManHinh(worldPos);
    this.onDamagePop(sc.x, sc.y, text, kind);
  }

  chieuLenManHinh(worldPos) {
    const v = worldPos.clone().project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
  }

  tamDung(p) { this.paused = !!p; }

  _checkFPS(now) {
    this.fpsFrames++;
    if (now - this.fpsLast >= 2000) {
      const fps = (this.fpsFrames * 1000) / (now - this.fpsLast);
      this.currentFps = Math.round(fps);
      this.fpsFrames = 0; this.fpsLast = now;
      if (fps < 30 && !this.lowQuality) {
        this.fpsLowStreak++;
        if (this.fpsLowStreak >= 2) {
          this.lowQuality = true;
          this.renderer.setPixelRatio(1);
          if (this.motes) this.motes.visible = false;
        }
      } else this.fpsLowStreak = 0;
    }
  }

  _loop() {
    requestAnimationFrame(() => this._loop());
    const now = performance.now();
    this._checkFPS(now);
    const rawDt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    if (!this.paused) {
      let dt = rawDt;
      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= rawDt;
        dt = rawDt * 0.05;
      } else if (this.slowMoTimer > 0) {
        this.slowMoTimer -= rawDt;
        dt = rawDt * this.slowMoScale;
      }
      this.camTime += dt;

      if (this.bossFlashTimer > 0) {
        this.bossFlashTimer -= rawDt;
        if (this.bossFlashTimer <= 0 && this.boss) {
          Object.values(this.boss.mats).forEach(arr => arr.forEach(m => {
            if (m._savedEmissive) m.emissive.copy(m._savedEmissive);
            if (m._savedEmInt != null) m.emissiveIntensity = m._savedEmInt;
          }));
        }
      }

      // Spring-recover Boss & Minions physical knockback + hit flashes!
      if (this.boss) {
        this.bossRecoilZ *= Math.exp(-8.5 * rawDt);
        this.bossRecoilPitch *= Math.exp(-8.5 * rawDt);
        this.boss.group.position.z = this.boss.basePos.z + this.bossRecoilZ;
        this.boss.group.rotation.x = this.bossRecoilPitch;
      }
      this.minions.forEach(m => {
        if (!m.alive) return;
        if (Math.abs(m.recoilZ) > 0.005) {
          m.recoilZ *= Math.exp(-9.0 * rawDt);
          m.group.position.z = m.pos.z + m.recoilZ;
        }
        if (m.flashTimer > 0) {
          m.flashTimer -= rawDt;
          if (m.flashTimer <= 0) {
            m.model.traverse(o => {
              if (o.isMesh && o.material && o.material._mSaved) {
                o.material.emissive.copy(o.material._mSaved);
                o.material.emissiveIntensity = o.material._mInt;
              }
            });
          }
        }
      });

      // Spin ALL active 3D Target Reticles (1 / 3 / 5 targets) facing camera!
      this.reticles.forEach(r => {
        if (!r.visible) return;
        r.quaternion.copy(this.camera.quaternion);
        r.rotateZ(this.camTime * (r.userData.dir || 1.8));
      });

      if (this.magicFloor) this.magicFloor.rotation.z += dt * 0.07;
      if (this.previewRune) this.previewRune.rotation.z -= dt * 0.25;
      if (this.skyRings[0]) this.skyRings[0].rotation.z += dt * 0.06;
      if (this.skyRings[1]) this.skyRings[1].rotation.z -= dt * 0.09;

      this.flames.forEach(c => {
        c.mesh.quaternion.copy(this.camera.quaternion);
        const fl = Math.sin(this.camTime * 9 + c.phase) * 0.14 + 1;
        c.mesh.scale.set(fl, fl * 1.15, 1);
      });

      if (this.motes && this.motes.visible) {
        const arr = this.motes.geometry.attributes.position.array;
        for (let i = 0; i < this.motesBase.length; i++) {
          const b = this.motesBase[i];
          arr[i * 3] = b.x + Math.sin(this.camTime * b.spd + b.ph) * 0.45;
          arr[i * 3 + 1] = ((b.y + this.camTime * b.spd * 0.55) % 14) + 0.6;
        }
        this.motes.geometry.attributes.position.needsUpdate = true;
      }

      if (this.mode === 'preview' && this.previewChar) {
        this.previewGroup.rotation.y += dt * 0.65;
        this.previewChar.mixer.update(dt);
      }

      if (this.mode === 'battle') {
        this.heroes.forEach(h => {
          h.mixer.update(dt);
          if (h.shieldDome && h.shieldDome.visible) h.shieldDome.rotation.y += dt * 0.8;
        });
        this.minions.forEach((m, idx) => {
          if (!m.alive && m.group.visible) m.mixer.update(dt);   // (Claude) quái vừa gục vẫn phải chạy tiếp hoạt cảnh ngã
          if (m.alive) {
            m.mixer.update(dt);
            if (m.tether && m.tether.visible) {
              m.tether.material.opacity = 0.14 + Math.sin(this.camTime * 5 + idx * 2) * 0.06;
            }
          }
        });
        if (this.boss) {
          this.boss.mixer.update(dt);
          this.boss.halo.rotation.z += dt * (0.28 + this.boss.phase * 0.18);
          if (this.boss.shieldSphere && this.boss.shieldSphere.visible) {
            this.boss.shieldSphere.rotation.y -= dt * 0.6;
            if (this.boss.shieldSphere.children[0]) this.boss.shieldSphere.children[0].rotation.z += dt * 0.45;
            if (this.boss.shieldSphere.children[1]) this.boss.shieldSphere.children[1].rotation.z -= dt * 0.55;
          }
          if (this.boss.stunStars && this.boss.stunStars.visible) {
            this.boss.stunStars.rotation.y += dt * 2.6;
            const list = this.boss.stunStars.userData.stars || [];
            for (let i = 0; i < list.length; i++) list[i].rotation.y -= dt * 4.5;
          }
        }

        // Kích hoạt các sự kiện gắn đúng khung hình animation (action.time >= target)!
        for (let i = this._clipCues.length - 1; i >= 0; i--) {
          const c = this._clipCues[i];
          if (c.fired) { this._clipCues.splice(i, 1); continue; }
          const dangChay = c.entity && c.entity.curAction === c.action;
          // Lưới an toàn: clip bị thay ngang hoặc đã dừng mà chưa tới khung chạm quá 0.25 giây thì vẫn nổ,
          // để không bao giờ mất cú nổ và số sát thương. Máy chậm mà clip vẫn đang chạy thì cứ chờ đúng khung.
          if (!dangChay || !c.action.isRunning()) c.cho += rawDt; else c.cho = 0;
          if ((dangChay && c.action.time >= c.target) || c.cho > 0.25) {
            c.fired = true;
            this._clipCues.splice(i, 1);
            try { c.fn(); } catch (e) { console.error(e); }
          }
        }
      }

      for (let i = this.tweens.length - 1; i >= 0; i--) {
        const tw = this.tweens[i];
        tw.t += dt;
        const p = Math.min(1, tw.t / tw.dur);
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        if (tw.onUpdate) tw.onUpdate(eased);
        if (p >= 1) { this.tweens.splice(i, 1); if (tw.onDone) tw.onDone(); }
      }

      for (let i = this.activeSprites.length - 1; i >= 0; i--) {
        const sp = this.activeSprites[i];
        sp.elapsedMs += rawDt * 1000 * sp.speed;
        if (!sp.flat) sp.mesh.quaternion.copy(this.camera.quaternion);
        const curDur = sp.info.frames[sp.frameIdx][4] || 60;
        if (sp.elapsedMs >= curDur) {
          sp.elapsedMs -= curDur; sp.frameIdx++;
          if (sp.frameIdx >= sp.info.frames.length) {
            this.vfxRoot.remove(sp.mesh); sp.tex.dispose(); sp.mesh.material.dispose();
            this.activeSprites.splice(i, 1); continue;
          }
          this._applySpriteFrame(sp, sp.frameIdx);
        }
      }

      for (let i = this.activeParticles.length - 1; i >= 0; i--) {
        const pt = this.activeParticles[i];
        pt.age += rawDt;
        if (pt.age >= pt.life) { this.vfxRoot.remove(pt.mesh); this.activeParticles.splice(i, 1); continue; }
        if (!pt.noGravity) pt.vy -= 12.5 * rawDt;
        pt.mesh.position.x += pt.vx * rawDt;
        pt.mesh.position.y = Math.max(0.06, pt.mesh.position.y + pt.vy * rawDt);
        pt.mesh.position.z += pt.vz * rawDt;
        pt.mesh.scale.setScalar(1 - pt.age / pt.life);
      }

      for (let i = this.activeMeshes.length - 1; i >= 0; i--) {
        const am = this.activeMeshes[i];
        am.age += rawDt;
        const f = Math.min(1, am.age / am.life);
        if (am.update) am.update(am.mesh, f);
        if (am.age >= am.life) { this.vfxRoot.remove(am.mesh); this.activeMeshes.splice(i, 1); }
      }

      // Smooth camera + FOV + Dutch Roll + impact shake
      const k = 1 - Math.exp(-this.camLerp * rawDt);
      this.camPos.lerp(this.camTargetPos, k);
      this.camLook.lerp(this.camTargetLook, k);
      this.camFov += (this.camTargetFov - this.camFov) * k;
      this.camRoll += (this.camTargetRoll - this.camRoll) * k;
      if (Math.abs(this.camera.fov - this.camFov) > 0.05) {
        this.camera.fov = this.camFov;
        this.camera.updateProjectionMatrix();
      }

      const driftX = this.mode === 'battle' ? Math.sin(this.camTime * 0.5) * 0.18 : 0;
      const driftY = this.mode === 'battle' ? Math.cos(this.camTime * 0.38) * 0.1 : 0;
      let sx = 0, sy = 0;
      if (this.shakeAmt > 0.002) {
        sx = (Math.random() - 0.5) * this.shakeAmt * 2;
        sy = (Math.random() - 0.5) * this.shakeAmt * 2;
        this.shakeAmt *= Math.exp(-10 * rawDt);
      } else this.shakeAmt = 0;

      this.camera.position.set(this.camPos.x + driftX + sx, this.camPos.y + driftY + sy, this.camPos.z);
      this.camera.lookAt(this.camLook.x + sx * 0.3, this.camLook.y + sy * 0.3, this.camLook.z);
      if (Math.abs(this.camRoll) > 0.0005) this.camera.rotateZ(this.camRoll);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.SanKhau = new SanKhau3D();
})();
