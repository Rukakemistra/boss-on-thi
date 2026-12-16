/* boss-chieu.js · Claude làm (16/12/2026) · Nạp SAU san-khau.js
   Thay toàn bộ phần diễn đòn của boss và làm 3 dạng boss khác nhau rõ rệt:
   - Đòn đánh 1 bé: boss lao thẳng tới cắn trúng nhân vật, nhân vật văng ra.
   - Đòn đánh cả hai: Băng Long xoay người quật đuôi quét ngang; Hỏa Long, Hắc Long bay lên phun hơi thở quét qua hai bé.
   - Tụ lực (lượt 1): boss gầm, bay lên, năng lượng cả sân hút vào ngực, vòng cảnh báo đỏ dưới chân hai bé.
   - Bung chiêu khủng (lượt sau): Băng Phong Bạo, Hỏa Ngục Thiên Thạch, Hắc Diệt. Phá giáp kịp thì chiêu bị phá.
   - Dạng 2 Hỏa Long: to hơn, tàn lửa bốc quanh thân, vòng lửa dưới chân. Dạng 3 Hắc Long: to nhất, bay lơ lửng,
     mảnh tinh thể đen bay quanh, sét tím.
   Dùng các hàm có sẵn của SanKhau (Antigravity): _tween, _addTempMesh, _at, _camCut, _playAction, phatPVFX, _spawn... */
(function () {
'use strict';
const T = window.THREE;
const SK = window.SanKhau;
if (!T || !SK) { console.error('boss-chieu.js: cần nạp sau three-bundle.js và san-khau.js'); return; }

const V = (x, y, z) => new T.Vector3(x, y, z);
const dungYen = id => id === 'rogue-hooded' ? 'Melee_2H_Idle' : id === 'ranger' ? 'Ranged_Bow_Idle' : id === 'mage' ? 'Idle_B' : 'Idle_A';   // giống idleClipFor trong san-khau.js
const giaiDoanTT = i => ((window.BOSS_THONG_TIN && window.BOSS_THONG_TIN.giaiDoan) || [])[i] || { mauCore: 0x62e5ff, mauHaoQuang: 0x7ae8ff, mauTinhThe: 0x45c4ff };
const MAU = [
  { chinh: 0x7ae8ff, phu: 0xffffff, dam: 0x2a7fd6 },   // Băng Long
  { chinh: 0xff6a24, phu: 0xffd27a, dam: 0xb3240a },   // Hỏa Long
  { chinh: 0xc85cff, phu: 0x1a0828, dam: 0x6a1fb0 }    // Hắc Long
];
const TI_LE = [1.0, 1.12, 1.2];
const BAY = [0, 0, 0.45];   // Hắc Long bay lơ lửng

/* ---------- Bộ điều khiển vị trí boss (lao tới, bay lên, xoay) ---------- */
const dk = { z: 0, x: 0, y: 0, quay: 0, dang: false };
const tweens = [];
const easeIO = p => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
const easeOut = p => 1 - Math.pow(1 - p, 3);
const easeIn = p => p * p * p;
function tw(dur, fn, xong, ease) { tweens.push({ dur: Math.max(0.03, dur), t: 0, fn, xong, ease: ease || easeIO }); }
function diBoss(z, x, y, dur, ease, xong) {
  const z0 = dk.z, x0 = dk.x, y0 = dk.y;
  dk.dang = true;
  tw(dur, e => {
    if (z != null) dk.z = z0 + (z - z0) * e;
    if (x != null) dk.x = x0 + (x - x0) * e;
    if (y != null) dk.y = y0 + (y - y0) * e;
  }, xong, ease);
}
function veChoBoss(dur) {
  const ph = SK.boss ? SK.boss.phase : 0;
  diBoss(0, 0, BAY[ph] || 0, dur || 0.6, easeIO, () => { dk.dang = false; });
}

/* ---------- Dạng boss từng giai đoạn ---------- */
const dang = { ph: -1, vat: [], manh: [], tanLua: 0, set: 0, voDat: null };
function xoaDang() {
  dang.vat.forEach(o => { if (o.parent) o.parent.remove(o); });
  dang.vat = []; dang.manh = []; dang.voDat = null;
}
function datDang(ph) {
  if (!SK.boss) return;
  xoaDang();
  dang.ph = ph;
  SK.boss.group.scale.setScalar(TI_LE[ph] || 1);
  dk.y = BAY[ph] || 0;
  const goc = SK.boss.basePos;
  const m = MAU[ph] || MAU[0];
  const mats = SK.boss.mats || {};
  const doiMau = (ten, f) => (mats[ten] || []).forEach(f);
  if (ph === 1) {           // Hỏa Long: vòng lửa dưới chân, màng cánh đỏ rực
    doiMau('membrane', mt => { mt.emissive.setHex(0xff4a10); mt.emissiveIntensity = 0.65; });
    const vong = new T.Mesh(new T.RingGeometry(5.2, 6.4, 64), new T.MeshBasicMaterial({ color: 0xff5a1a, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    vong.rotation.x = -Math.PI / 2; vong.position.set(goc.x, 0.07, goc.z);
    SK.vfxRoot.add(vong); dang.vat.push(vong); dang.voDat = vong;
  }
  if (ph === 2) {           // Hắc Long: mảnh tinh thể đen bay quanh, vòng khói tím dưới chân
    doiMau('membrane', mt => { mt.color.setHex(0x3a2250); mt.emissive.setHex(0x7a20d0); mt.emissiveIntensity = 0.55; });
    doiMau('bone', mt => { mt.color.setHex(0x8a7aa8); });
    doiMau('skull', mt => { mt.color.setHex(0x8a7aa8); });
    const matManh = new T.MeshStandardMaterial({ color: 0x1a0a28, emissive: 0x9a3cff, emissiveIntensity: 1.1, roughness: 0.3, metalness: 0.6 });
    const so = SK.lowQuality ? 6 : 10;
    for (let i = 0; i < so; i++) {
      const mm = new T.Mesh(new T.OctahedronGeometry(0.45 + Math.random() * 0.4, 0), matManh);
      mm.scale.y = 2.2;
      SK.vfxRoot.add(mm); dang.vat.push(mm);
      dang.manh.push({ mesh: mm, goc: (i / so) * Math.PI * 2, r: 6.2 + Math.random() * 1.6, h: 2.5 + Math.random() * 5, v: 0.35 + Math.random() * 0.25 });
    }
    const vong = new T.Mesh(new T.RingGeometry(4.6, 7.0, 64), new T.MeshBasicMaterial({ color: 0x7a20d0, transparent: true, opacity: 0.42, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    vong.rotation.x = -Math.PI / 2; vong.position.set(goc.x, 0.07, goc.z);
    SK.vfxRoot.add(vong); dang.vat.push(vong); dang.voDat = vong;
  }
}

/* ---------- Hào quang tụ lực (còn giữ tới khi boss bung chiêu hoặc bị phá giáp) ---------- */
const tuLuc = { nhom: null, canhBao: [] };
function batTuLuc(on) {
  if (on && !tuLuc.nhom && SK.boss) {
    const m = MAU[SK.boss.phase] || MAU[0];
    const g = new T.Group();
    const loi = new T.Mesh(new T.SphereGeometry(1, 20, 16), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 }));
    const vo = new T.Mesh(new T.SphereGeometry(1.6, 20, 16), new T.MeshBasicMaterial({ color: m.chinh, transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false }));
    const v1 = new T.Mesh(new T.TorusGeometry(2.6, 0.07, 8, 48), new T.MeshBasicMaterial({ color: m.chinh, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
    const v2 = v1.clone(); v2.rotation.x = Math.PI / 2;
    g.add(loi, vo, v1, v2);
    SK.vfxRoot.add(g);
    tuLuc.nhom = g;
    SK.heroes.forEach(h => {
      const r = new T.Mesh(new T.RingGeometry(1.5, 1.9, 40), new T.MeshBasicMaterial({ color: 0xff2a3a, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      r.rotation.x = -Math.PI / 2; r.position.set(h.basePos.x, 0.09, h.basePos.z);
      SK.vfxRoot.add(r); tuLuc.canhBao.push(r);
    });
  } else if (!on && tuLuc.nhom) {
    SK.vfxRoot.remove(tuLuc.nhom); tuLuc.nhom = null;
    tuLuc.canhBao.forEach(r => SK.vfxRoot.remove(r)); tuLuc.canhBao = [];
  }
}
const nguc = () => SK.boss ? V(SK.boss.basePos.x + dk.x, (SK.boss.basePos.y + dk.y) + 4.6 * (TI_LE[SK.boss.phase] || 1), SK.boss.basePos.z + dk.z + 1.6) : V(0, 5, -7);
const mieng = () => SK.boss ? V(SK.boss.basePos.x + dk.x, (SK.boss.basePos.y + dk.y) + 6.3 * (TI_LE[SK.boss.phase] || 1), SK.boss.basePos.z + dk.z + 3.4) : V(0, 6, -5);

/* ---------- Vòng lặp riêng: cập nhật boss, dạng boss, hào quang ---------- */
let lanTruoc = performance.now();
function vong() {
  requestAnimationFrame(vong);
  const now = performance.now();
  const dtThat = Math.min(0.25, (now - lanTruoc) / 1000); lanTruoc = now;   // theo đồng hồ thật để máy yếu vẫn khớp nhịp
  const dt = Math.min(0.05, dtThat);
  if (SK.paused || !SK.boss) return;
  for (let i = tweens.length - 1; i >= 0; i--) {
    const t = tweens[i]; t.t += dtThat;
    const p = Math.min(1, t.t / t.dur);
    t.fn(t.ease(p));
    if (p >= 1) { tweens.splice(i, 1); if (t.xong) t.xong(); }
  }
  const b = SK.boss, ph = b.phase || 0;
  if (dang.ph !== ph) datDang(ph);
  const tg = now / 1000;
  try { capNhatCanh(dt, tg); } catch (e) { console.error(e); }
  try { capNhatTrangThai(dtThat, tg); } catch (e) { console.error(e); }
  const bob = ph === 2 ? Math.sin(tg * 1.6) * 0.35 : 0;
  if (!dk.dang) { dk.z += (0 - dk.z) * Math.min(1, dt * 4); dk.x += (0 - dk.x) * Math.min(1, dt * 4); }
  if (dk.dang) SK.bossRecoilZ = dk.z;   // đang lao tới, bay lên: bộ điều khiển này nắm vị trí boss
  b.group.position.x = b.basePos.x + dk.x;
  b.group.position.y = b.basePos.y + dk.y + bob;
  b.group.position.z = b.basePos.z + SK.bossRecoilZ;
  b.group.rotation.y = b.baseRotY + dk.quay;
  // dạng boss
  if (dang.voDat) { dang.voDat.rotation.z += dt * (ph === 2 ? -0.4 : 0.5); dang.voDat.material.opacity = 0.4 + Math.sin(tg * 3) * 0.15; }
  if (ph === 1) {
    dang.tanLua += dt;
    if (dang.tanLua > (SK.lowQuality ? 0.5 : 0.22)) {
      dang.tanLua = 0;
      const c = nguc();
      SK._spawnRisingEmbers(V(c.x + (Math.random() - 0.5) * 6, c.y - 3 + Math.random() * 4, c.z - 1 + (Math.random() - 0.5) * 4), Math.random() < 0.5 ? 0xff6a24 : 0xffc04a, 3, 1.2, 1.3);
    }
  }
  if (ph === 2) {
    dang.manh.forEach(mn => {
      mn.goc += dt * mn.v;
      mn.mesh.position.set(b.group.position.x + Math.cos(mn.goc) * mn.r, mn.h + Math.sin(tg * 2 + mn.goc) * 0.5, b.group.position.z + Math.sin(mn.goc) * mn.r);
      mn.mesh.rotation.y += dt * 1.5;
    });
    dang.set += dt;
    if (dang.set > 1.6 && dang.manh.length > 1) {
      dang.set = 0;
      const a = dang.manh[Math.floor(Math.random() * dang.manh.length)], c = nguc();
      SK._spawnLightningBolt(a.mesh.position.clone(), c, 0xc85cff, 0.22, 0.12);
    }
  }
  // hào quang tụ lực
  if (tuLuc.nhom) {
    tuLuc.nhom.position.copy(nguc());
    const p = 1 + Math.sin(tg * 9) * 0.12;
    tuLuc.nhom.children[0].scale.setScalar(0.7 * p);
    tuLuc.nhom.children[1].scale.setScalar(1.15 * p);
    tuLuc.nhom.children[2].rotation.z += dt * 3; tuLuc.nhom.children[3].rotation.y += dt * 2.4;
    tuLuc.canhBao.forEach(r => { r.material.opacity = 0.45 + Math.abs(Math.sin(tg * 6)) * 0.5; r.rotation.z += dt; });
  }
}
requestAnimationFrame(vong);

/* ---------- Chữ tên chiêu (không khung, không nền) ---------- */
const chu = document.createElement('div');
chu.id = 'boss-ten-chieu';
chu.style.cssText = 'position:fixed;left:0;right:0;top:15%;text-align:center;pointer-events:none;z-index:40;opacity:0;transition:opacity .22s ease,transform .22s ease;transform:translateY(-8px);font-weight:800;letter-spacing:.18em;color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.85),0 0 22px var(--mau,#7ae8ff)';
chu.innerHTML = '<div id="btc-ten" style="font-size:clamp(22px,4.2vw,46px)"></div><div id="btc-phu" style="font-size:clamp(12px,1.7vw,18px);letter-spacing:.12em;font-weight:600;opacity:.88;margin-top:4px"></div>';
document.body.appendChild(chu);
let chuHen = 0;
function hienTen(ten, phu, ms, mau) {
  if (!ten) return;
  chu.style.setProperty('--mau', '#' + (mau || 0x7ae8ff).toString(16).padStart(6, '0'));
  chu.querySelector('#btc-ten').textContent = ten.toUpperCase();
  chu.querySelector('#btc-phu').textContent = phu || '';
  chu.style.opacity = '1'; chu.style.transform = 'translateY(0)';
  clearTimeout(chuHen);
  chuHen = setTimeout(() => { chu.style.opacity = '0'; chu.style.transform = 'translateY(-8px)'; }, ms || 1600);
}

/* ---------- Ánh sáng mép dịu khi bung chiêu khủng (KHÔNG chớp trắng lóa mắt toàn màn!) ---------- */
const chop = document.createElement('div');
chop.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:39;opacity:0;transition:opacity .38s ease';
document.body.appendChild(chop);
function chopMan(mau, manh) {
  const col = mau || '#ffe4a8';
  const alpha = Math.min(0.36, (manh || 0.7) * 0.36);
  chop.style.transition = 'none';
  chop.style.background = `radial-gradient(circle at 50% 45%, rgba(255,255,255,0) 44%, ${col} 100%)`;
  chop.style.opacity = String(alpha);
  requestAnimationFrame(() => requestAnimationFrame(() => { chop.style.transition = 'opacity .38s ease'; chop.style.opacity = '0'; }));
}

/* ---------- Hiệu ứng dùng chung (100% PVFX Foundry tinh tế + ánh sáng mượt, KHÔNG khối lỏm chỏm!) ---------- */
function gaiBang(tam, so, banKinh, cao, mau, song) {
  const base = V(tam.x, 0.08, tam.z);
  const scale = Math.max(3.6, Math.min(7.5, (banKinh || 2.4) * 2.1));
  if (SK.pvfx && SK.pvfx['cryo-crystal-ring']) {
    SK.phatPVFX('cryo-crystal-ring', base, { size: scale * 1.15, flat: true, cong: true, speed: 1.05 });
    if (SK.pvfx['frost-nova']) SK.phatPVFX('frost-nova', base.clone().add(V(0, 0.04, 0)), { size: scale * 1.35, flat: true, cong: true, speed: 1.1 });
    const nSpike = Math.min(4, Math.max(2, Math.round((so || 6) / 3)));
    for (let i = 0; i < nSpike; i++) {
      const a = (i / nSpike) * Math.PI * 2 + 0.4;
      const r = nSpike > 1 ? Math.min(2.2, (banKinh || 2.0) * 0.55) : 0;
      const spPos = V(tam.x + Math.cos(a) * r, 0.06, tam.z + Math.sin(a) * r);
      SK._at(i * 45, () => {
        if (SK.pvfx['ice-spike']) SK.phatPVFX('ice-spike', spPos, { size: Math.min(5.2, (cao || 3.0) * 1.25), giuTiLe: true, chamDat: true, speed: 1.1 });
      });
    }
    if (SK.pvfx['frost-explosion']) {
      SK._at(110, () => SK.phatPVFX('frost-explosion', V(tam.x, 1.4, tam.z), { size: scale * 0.95, cong: true, speed: 1.05 }));
    }
    return;
  }
  SK._spawnImpactDome(V(tam.x, 0.4, tam.z), mau || 0x7ae8ff, scale, 0.55);
}
function hoCauLua(tu, toi, mau, dur, xong) {
  const g = new T.Group();
  g.add(new T.Mesh(new T.SphereGeometry(0.68, 16, 12), new T.MeshBasicMaterial({ color: 0xfff5d4 })));
  g.add(new T.Mesh(new T.SphereGeometry(1.15, 16, 12), new T.MeshBasicMaterial({ color: mau || 0xff6a24, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false })));
  if (SK.warmGlowTex) {
    const halo = new T.Mesh(new T.PlaneGeometry(4.2, 4.2), new T.MeshBasicMaterial({ map: SK.warmGlowTex, color: mau || 0xff7b28, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }));
    g.add(halo);
  }
  g.position.copy(tu);
  SK._addTempMesh(g, dur, (m, f) => {
    m.position.lerpVectors(tu, toi, easeIn(f));
    if (m.children[2]) m.children[2].quaternion.copy(SK.camera.quaternion);
    if (Math.random() < 0.55) SK._spawnRisingEmbers(m.position.clone(), mau || 0xff6a24, 1, 0.45, 0.5);
  });
  setTimeout(() => xong && xong(), dur * 1000);
}
function hoDen(tam, dur) {
  const g = new T.Group();
  const loi = new T.Mesh(new T.SphereGeometry(1, 24, 18), new T.MeshBasicMaterial({ color: 0x000000 }));
  const vien = new T.Mesh(new T.RingGeometry(1.05, 2.4, 48), new T.MeshBasicMaterial({ color: 0xc85cff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  const vien2 = new T.Mesh(new T.RingGeometry(2.4, 3.6, 48), new T.MeshBasicMaterial({ color: 0x6a1fb0, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  g.add(loi, vien, vien2); g.position.copy(tam); g.scale.setScalar(0.05);
  SK._addTempMesh(g, dur, (m, f) => {
    vien.quaternion.copy(SK.camera.quaternion); vien2.quaternion.copy(SK.camera.quaternion);
    vien.rotateZ(f * 18); vien2.rotateZ(-f * 12);
    const sc = f < 0.8 ? 0.05 + easeOut(f / 0.8) * 2.6 : 2.65 * (1 - easeIn((f - 0.8) / 0.2));
    m.scale.setScalar(Math.max(0.01, sc));
  });
  return g;
}
function hutVao(tam, so, mau, dur) {      // hạt năng lượng từ khắp sân bay vào một điểm
  const geo = new T.OctahedronGeometry(0.16, 0);
  const mat = new T.MeshBasicMaterial({ color: mau, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false });
  const n = SK.lowQuality ? Math.ceil(so / 2) : so;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = 9 + Math.random() * 9;
    const tu = V(tam.x + Math.cos(a) * r, 0.5 + Math.random() * 9, tam.z + Math.sin(a) * r);
    const m = new T.Mesh(geo, mat);
    const tre = Math.random() * 0.45;
    SK._addTempMesh(m, dur, (mm, f) => {
      const ff = Math.min(1, Math.max(0, (f - tre) / (1 - tre)));
      mm.position.lerpVectors(tu, tam, easeIn(ff));
      mm.scale.set(0.6, 0.6, 0.6 + ff * 5);
      mm.lookAt(tam);
    });
  }
}
function vaCham(pos, mau, luc) {
  SK._spawnAnimeImpact(pos, mau, SK.slashGoldTex, luc, false);
  SK.shakeAmt = Math.max(SK.shakeAmt || 0, 0.38 * luc);
  SK.hitstopTimer = Math.max(SK.hitstopTimer || 0, 0.07 + 0.04 * luc);
}

/* ---------- Nhân vật bị đánh văng (có tác động vật lý) ---------- */
function vang(h, huong, xa, cao, s, guc) {
  if (!h || !h.group) return;
  const goc = h.basePos.clone();
  const den = goc.clone().add(huong.clone().setY(0).normalize().multiplyScalar(xa));
  const quay0 = h.group.rotation.z;
  SK._playAction(h, guc ? 'Death_A' : 'Hit_B', guc ? { once: true, clamp: true, force: true } : { once: true, force: true });
  if (guc) h.alive = false;
  tw(0.42 * s, e => {
    h.group.position.set(goc.x + (den.x - goc.x) * e, Math.sin(e * Math.PI) * cao, goc.z + (den.z - goc.z) * e);
    h.group.rotation.z = quay0 + Math.sin(e * Math.PI) * 0.35 * (huong.x >= 0 ? -1 : 1);
  }, () => {
    SK._spawnSparks(V(den.x, 0.2, den.z), 0xcfc6b8, 8);
    SK.shakeAmt = Math.max(SK.shakeAmt || 0, 0.18);
    setTimeout(() => tw(0.55 * s, e => {
      h.group.position.set(den.x + (goc.x - den.x) * e, 0, den.z + (goc.z - den.z) * e);
      h.group.rotation.z = quay0 * e;
    }, () => {
      h.group.position.copy(goc); h.group.rotation.z = 0;
      if (h.alive) SK._playAction(h, dungYen(h.cfg.id));
    }), (guc ? 700 : 260) * s);
  }, easeOut);
}
const anhHung = id => SK.heroes.find(x => x.id === id);
function rungMay(trung, manh) {
  try {
    const toi = window.Game && window.Game.toi;
    if (toi && trung.some(x => x.id === toi) && navigator.vibrate) navigator.vibrate(manh ? [220, 70, 320] : [150]);
  } catch (e) {}
}
function ganMat(trung, s, huongFn, xa, cao, mau, luc) {   // xử lý trúng đòn cho danh sách bé bị đánh (có hiệu ứng Khiên Học & Bất Tử!)
  trung.forEach(tr => {
    const h = anhHung(tr.id); if (!h) return;
    const pos = h.basePos.clone().add(V(0, 1.5, 0));
    vaCham(pos, mau, luc);
    if (tr.chan > 0) {
      amThanh('khien');
      SK._spawnImpactDome(h.basePos.clone().add(V(0, 1.2, 0)), 0x7ad8ff, 2.5, 0.55);
      SK._popDamage(pos.clone().add(V(0, 1.85, 0)), 'CHẮN ' + tr.chan, 'shield');
    }
    if (tr.matMau > 0 || !tr.chan) {
      SK._popDamage(pos.clone().add(V(0, 1.2, 0)), '-' + tr.matMau, 'boss');
    }
    if (tr.batTu) {
      amThanh('hoiMau');
      SK.phatPVFX('revive-pillar', h.basePos.clone().add(V(0, 1.8, 0)), { size: 3.6, tint: 0xffe484 });
      SK._spawnStarburst(pos, 0xffe484, 3.8, 0.35);
      SK._popDamage(pos.clone().add(V(0, 2.5, 0)), 'BẤT TỬ!', 'crit-tag');
    }
    if (SK.onHeroHit) SK.onHeroHit(tr.id, tr.matMau);   // thanh máu bé tụt đúng lúc này
    vang(h, huongFn(h), xa, cao, s, tr.guc);
  });
}
const huongTuBoss = h => h.basePos.clone().sub(SK.boss.group.position).setY(0);

const trungDonClip = () => (SK.heroClips && SK.heroClips.Hit_B && Math.random() < 0.5) ? 'Hit_B' : 'Hit_A';   // hai kiểu trúng đòn cho đỡ lặp

/* ---------- Khớp hiệu ứng với khung hình chạm thật của clip (bảng KHOP_CHAM trong san-khau.js) ---------- */
function khiCham(ent, clip, fn, tClip) {
  if (typeof SK._khiCham === 'function') return SK._khiCham(ent, clip, fn, tClip);
  const t = tClip != null ? tClip : ((window.KHOP_CHAM || {})[clip] || 0.4);
  const a = ent && ent.actions && ent.actions[clip];
  SK._at((t / Math.max(0.2, a ? a.timeScale || 1 : 1)) * 1000, fn);
}
const msCham = (clip, tocDo) => (((window.KHOP_CHAM || {})[clip] || 0.4) / (tocDo || 1)) * 1000;

/* ---------- Quái nhỏ ra đòn ---------- */
function quaiRaDon(creepActs, s) {
  const idle = dungYen;
  const wGroups = {};
  creepActs.forEach(ca => {
    if (ca.loai !== 'warrior') return;
    const tid = ca.mucTieuHeroId || '_';
    (wGroups[tid] = wGroups[tid] || []).push(ca.id);
  });
  creepActs.forEach((ca, idx) => {
    const m = SK.minions.find(x => x.id === ca.id && x.alive);
    const h = SK.heroes.find(hr => hr.id === ca.mucTieuHeroId) || SK.heroes.find(hr => hr.alive);
    if (!m || !h) return;
    setTimeout(() => {
      if (ca.loai === 'warrior') {
        const grp = wGroups[ca.mucTieuHeroId || '_'] || [ca.id];
        const rank = grp.indexOf(ca.id);
        const spreadX = grp.length > 1 ? (rank - (grp.length - 1) / 2) * 2.25 : 0;
        const spreadZ = grp.length > 1 ? (rank % 2 ? 0.35 : -0.15) : 0;
        const den = h.basePos.clone().add(V(spreadX, 0, -2.15 + spreadZ));
        SK._faceToward(m.group, h.basePos.x, h.basePos.z);
        SK._playAction(m, 'Running_A', { speed: 1.25, force: true });
        SK._tween(0.42 * s, p => m.group.position.lerpVectors(m.pos, den, p), () => {
          SK._playAction(m, 'Melee_1H_Attack_Slice_Diagonal', { once: true, speed: 1.1, force: true });
          khiCham(m, 'Melee_1H_Attack_Slice_Diagonal', () => {   // lưỡi kiếm chém qua mới tóe tia lửa
            const hp = h.basePos.clone().add(V(0, 1.4, 0));
            SK._spawnSlashArc(hp, SK.slashPinkTex, 3.8, 0.7, 0.3);
            SK._spawnSparks(hp, 0xff5c8a, 14);
            if (window.AmThanh) window.AmThanh.danhThuong('melee');
            SK.shakeAmt = Math.max(SK.shakeAmt, 0.24);
            if (ca.matMau > 0) SK._popDamage(hp.clone().add(V(0, 1.1, 0)), '-' + ca.matMau, 'boss');
            if (SK.onHeroHit) SK.onHeroHit(h.id, ca.matMau);
            if (h.alive) { SK._playAction(h, trungDonClip(), { once: true, force: true }); setTimeout(() => { if (h.alive) SK._playAction(h, idle(h.cfg.id)); }, 550 * s); }
          });
          setTimeout(() => {
            SK._playAction(m, 'Dodge_Backward', { once: true, force: true });
            SK._tween(0.38 * s, p => m.group.position.lerpVectors(den, m.pos, p), () => {
              m.group.rotation.set(0, m.rotY, 0);
              if (m.alive) SK._playAction(m, 'Skeletons_Idle');
            });
          }, 680 * s);
        });
      } else {
        SK._faceToward(m.group, h.basePos.x, h.basePos.z);
        SK._playAction(m, 'Ranged_Magic_Raise', { once: true, speed: 1.1, force: true });
        const mr = new T.Mesh(new T.PlaneGeometry(3.0, 3.0), new T.MeshBasicMaterial({ map: SK.runeTex, color: 0xc26eff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
        mr.rotation.x = -Math.PI / 2; mr.position.set(m.pos.x, 0.08, m.pos.z);
        SK._addTempMesh(mr, 0.75 * s, (mesh, f) => { mesh.rotation.z += 0.14; mesh.material.opacity = 0.9 * (1 - f); });
        const st = m.pos.clone().add(V(0, 1.7, 0.4)), en = h.basePos.clone().add(V(0, 1.4, 0));
        khiCham(m, 'Ranged_Magic_Raise', () => {   // giơ trượng lên tới đỉnh mới phóng cầu phép
        const orb = new T.Group();
        orb.add(new T.Mesh(new T.OctahedronGeometry(0.42, 1), new T.MeshBasicMaterial({ color: 0xd97cff })));
        orb.add(new T.Mesh(new T.PlaneGeometry(2.2, 2.2), new T.MeshBasicMaterial({ map: SK.purpleGlowTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
        orb.position.copy(st);
        SK._addTempMesh(orb, 0.48 * s, (mesh, f) => { mesh.position.lerpVectors(st, en, f); mesh.position.y += Math.sin(f * Math.PI) * 1.4; mesh.children[1].quaternion.copy(SK.camera.quaternion); });
        setTimeout(() => {
          SK._spawnStarburst(en, 0xd97cff, 2.8, 0.25);
          if (ca.matMau > 0) SK._popDamage(en.clone().add(V(0, 1.0, 0)), '-' + ca.matMau, 'boss');
          if (SK.onHeroHit) SK.onHeroHit(h.id, ca.matMau);
          if (h.alive) { SK._playAction(h, trungDonClip(), { once: true, force: true }); setTimeout(() => { if (h.alive) SK._playAction(h, idle(h.cfg.id)); }, 500 * s); }
        }, 460 * s);
        if (ca.hoiMauBoss > 0) {
          const bc = nguc();
          const ho = new T.Mesh(new T.SphereGeometry(0.42, 10, 10), new T.MeshBasicMaterial({ color: 0x6ef7a9 }));
          ho.position.copy(st);
          SK._addTempMesh(ho, 0.45 * s, (mesh, f) => mesh.position.lerpVectors(st, bc, f));
          setTimeout(() => {
            SK._spawnStarburst(bc, 0x6ef7a9, 3.2, 0.28);
            if (SK.onBossHeal) SK.onBossHeal(ca.hoiMauBoss);
            SK._popDamage(bc.clone().add(V(0, 1.5, 0)), '+' + ca.hoiMauBoss, 'heal');
          }, 440 * s);
        }
        });
        setTimeout(() => { m.group.rotation.set(0, m.rotY, 0); if (m.alive) SK._playAction(m, 'Ranged_Magic_Spellcasting_Long'); }, 1150 * s);
      }
    }, idx * 45 * s);
  });
}

/* ---------- Các chiêu của boss ---------- */
function canhBaoDuoiChan(trung, size) {
  trung.forEach(tr => { const h = anhHung(tr.id); if (h) SK.phatPVFX('aoe-warn', h.basePos.clone().add(V(0, 0.08, 0)), { size: size || 4.2, flat: true, speed: 0.9 }); });
}
function amThanh(ten, kieu) { try { if (window.AmThanh && window.AmThanh[ten]) window.AmThanh[ten](kieu); } catch (e) {} }

// Sóng chấn động mặt đất 2 tầng siêu lực khi Rồng dậm sàn hoặc giáng đòn
function chanDongDat(tam, mau1, mau2, banKinh, dur) {
  const g = new T.Group();
  g.position.set(tam.x, 0.12, tam.z);
  const r1Mat = new T.MeshBasicMaterial({ color: mau1, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  const r2Mat = new T.MeshBasicMaterial({ color: mau2 || 0xffffff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  const r1 = new T.Mesh(new T.RingGeometry(0.6, 1.5, 48), r1Mat); r1.rotation.x = -Math.PI / 2;
  const r2 = new T.Mesh(new T.RingGeometry(0.4, 0.95, 40), r2Mat); r2.rotation.x = -Math.PI / 2; r2.position.y = 0.06;
  g.add(r1, r2);
  const rad = banKinh || 7.5;
  SK._addTempMesh(g, dur || 0.72, (m, f) => {
    const e = easeOut(f);
    r1.scale.setScalar(0.5 + e * rad);
    r2.scale.setScalar(0.4 + Math.pow(e, 1.35) * (rad * 0.82));
    r1Mat.opacity = 0.92 * (1 - f);
    r2Mat.opacity = 0.85 * Math.max(0, 1 - f * 1.15);
  });
}

// Đôi sóng gió cánh tinh tế bằng GLSL shader cuộn vệt gió (giống Xạ Thủ, KHÔNG mảng giấy phẳng thô!)
function songCanhBay(tam, mau1, mau2, dur) {
  [-1, 1].forEach(side => {
    const mat = typeof SK._makeScrollShaderMat === 'function'
      ? SK._makeScrollShaderMat(side < 0 ? mau1 : (mau2 || mau1), 0xffffff, 'slashStreaks', { speedX: 2.4, speedY: 0, alpha: 0.72, repX: 1.5, repY: 1.0 })
      : new T.MeshBasicMaterial({ color: mau1, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const arc = new T.Mesh(new T.CylinderGeometry(3.4, 2.2, 0.9, 24, 1, true, -0.7, 1.4), mat);
    arc.position.set(tam.x + side * 3.2, tam.y, tam.z + 1.0);
    arc.rotation.set(0.55, side * 0.4, side * -0.45);
    SK._addTempMesh(arc, dur || 0.48, (m, f) => {
      const e = easeOut(f);
      m.position.z = tam.z + 1.0 + e * 7.2;
      m.position.y = tam.y - e * 3.2;
      m.position.x = tam.x + side * (3.2 + e * 1.8);
      m.scale.setScalar(0.8 + e * 1.15);
      if (mat.uniforms) {
        mat.uniforms.uTime.value = f * 2.2;
        mat.uniforms.uAlpha.value = 0.72 * Math.sin(f * Math.PI);
      } else mat.opacity = 0.55 * Math.sin(f * Math.PI);
    });
  });
}

// Hố Đen Giratina 3D sắc nét (lõi đen tuyền + vòng nhật thực mảnh đỏ-tím + vết rách không gian GLSL — không che mất Hắc Long!)
function hoDenGiratina(tam, scaleMax, dur, coSet) {
  const g = new T.Group();
  const loi = new T.Mesh(new T.SphereGeometry(0.95, 24, 18), new T.MeshBasicMaterial({ color: 0x020006 }));
  const vien1 = new T.Mesh(new T.RingGeometry(0.96, 1.36, 48), new T.MeshBasicMaterial({ color: 0xff2266, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  const vien2 = new T.Mesh(new T.RingGeometry(1.36, 2.05, 48), new T.MeshBasicMaterial({ color: 0x9b2cff, transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  const vien3 = new T.Mesh(new T.TorusGeometry(1.48, 0.08, 8, 44), new T.MeshBasicMaterial({ color: 0xe2a8ff, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }));
  g.add(loi, vien1, vien2, vien3);
  g.position.copy(tam);
  g.scale.setScalar(0.04);
  if (typeof SK._spawnVoidRiftCut === 'function') {
    SK._spawnVoidRiftCut(tam.clone(), 0.35, 6.2 * (scaleMax / 1.8), dur * 0.85);
    SK._spawnVoidRiftCut(tam.clone(), -0.52, 5.4 * (scaleMax / 1.8), dur * 0.8);
  }
  if (coSet) {
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.random();
      SK._spawnLightningBolt(tam.clone().add(V(Math.cos(a) * 4.8, 2.4, Math.sin(a) * 2.8)), tam, i % 2 ? 0xff3678 : 0xc85cff, 0.28, 0.16);
    }
  }
  const scPeak = scaleMax || 1.75;
  SK._addTempMesh(g, dur || 0.9, (m, f) => {
    vien1.quaternion.copy(SK.camera.quaternion); vien2.quaternion.copy(SK.camera.quaternion);
    vien1.rotateZ(f * 20); vien2.rotateZ(-f * 14);
    vien3.rotation.x += 0.14; vien3.rotation.y += 0.18;
    const sc = f < 0.22 ? 0.05 + easeOut(f / 0.22) * scPeak : f < 0.78 ? scPeak * (0.96 + Math.sin(f * 36) * 0.06) : scPeak * Math.max(0.01, 1 - easeIn((f - 0.78) / 0.22));
    m.scale.setScalar(sc);
  });
  return g;
}

// Mưa băng tinh PVFX thật (icicle-rain + glacial-lance-burst, KHÔNG khối tinh thể 3D lỏm chỏm!)
function muaBangTuCanh(tuTam, dichList, dur) {
  dichList.forEach((tg, i) => {
    SK._at(i * 90, () => {
      if (SK.pvfx && SK.pvfx['icicle-rain']) {
        SK.phatPVFX('icicle-rain', V(tg.x, 0.1, tg.z), { size: 5.4, giuTiLe: true, chamDat: true, speed: 1.05 });
      }
      if (SK.pvfx && SK.pvfx['glacial-lance-burst']) {
        SK._at(140, () => SK.phatPVFX('glacial-lance-burst', V(tg.x, 1.8, tg.z), { size: 4.8, cong: true, speed: 1.05 }));
      }
    });
  });
}

// Đếm lượt xoay chiêu cho từng giai đoạn để Boss luôn ra chiêu đa dạng (không lặp cắn/quật đuôi nhàm chán!)
const demChi = { mot: [0, 0, 0], ca: [0, 0, 0] };

// === CHIÊU MỚI 1: THIÊN GIÁNG ĐẠP SÀN (Bay vút lên trời rồi lao sầm dậm thẳng xuống đất — Băng Long / Hỏa Long!) ===
function chieuBayDam(bd, s, ph, m) {
  const tr = (bd.trung || [])[0], h = tr && anhHung(tr.id);
  if (!h) return 1400;
  const denZ = h.basePos.z - SK.boss.basePos.z - 4.6 * (TI_LE[ph] || 1);
  const denX = h.basePos.x * 0.72;
  amThanh('bossCanhBao');
  canhBaoDuoiChan(bd.trung || [], 5.2);

  // Camera góc rộng lấy trọn ĐẦU + ĐÔI CÁNH Rồng khi bay vút lên trời!
  SK._camCut(V(h.basePos.x < 0 ? 8.6 : -8.6, 3.6, 17.5), V(0, 6.6, -5.5), 58, h.basePos.x < 0 ? 0.04 : -0.04);
  SK._playAction(SK.boss, 'TakeOff', { once: true, speed: 1.35, force: true });
  amThanh('bossGam', ph);
  diBoss(1.6, denX * 0.45, (BAY[ph] || 0) + 4.8, 0.52 * s, easeOut);
  SK._at(260 * s, () => songCanhBay(nguc(), m.chinh, m.phu, 0.45 * s));

  // Đỉnh trời -> lao sầm xuống dậm nát sàn!
  SK._at(640 * s, () => {
    SK._playAction(SK.boss, 'Land', { once: true, speed: 2.1, force: true });
    SK.camTargetPos.set(h.basePos.x < 0 ? 6.5 : -6.5, 3.6, 15.8);
    SK.camTargetLook.set(h.basePos.x * 0.5, 2.2, h.basePos.z - 1.0);
    SK.camLerp = 6.5;
    diBoss(denZ, denX, 0, 0.36 * s, easeIn);
  });

  // ĐÚNG KHOẢNH KHẮC DẬM SÀN (1000ms): HITSTOP + RUNG CHẤN + NỔ NGUYÊN TỐ 3D KHỦNG!
  SK._at(1000 * s, () => {
    amThanh('bossDanh', 'ca');
    amThanh('trungDon');
    SK._triggerSlowMo(0.32, 0.24);
    SK.hitstopTimer = 0.16;
    SK.shakeAmt = Math.max(SK.shakeAmt || 0, 0.98);
    const pos = h.basePos.clone().add(V(0, 1.4, 0));
    chanDongDat(h.basePos, m.chinh, m.phu, 8.8, 0.78 * s);
    SK._spawnImpactDome(h.basePos.clone().add(V(0, 0.3, 0)), m.chinh, 8.5, 0.65 * s);
    if (ph === 0) {
      amThanh('bangNo');
      chopMan('#ccf6ff', 0.62);
      gaiBang(h.basePos, 10, 2.8, 3.8, m.chinh, 1.15 * s);
      SK._spawnSparks(pos, 0xdff8ff, 28);
    } else if (ph === 1) {
      amThanh('luaNo');
      chopMan('#ffcfb0', 0.68);
      if (SK.pvfx && SK.pvfx['meteor-strike']) SK.phatPVFX('meteor-strike', h.basePos.clone().add(V(0, 0.1, 0)), { size: 7.4, giuTiLe: true, chamDat: true, speed: 1.1 });
      SK.phatPVFX('big-explosion', pos.clone().add(V(0, 0.8, 0)), { size: 7.2, tint: 0xffa860 });
      SK._spawnRisingEmbers(h.basePos, 0xff6a24, 30, 2.4, 1.2 * s);
    } else {
      amThanh('setDanh');
      chopMan('#e2b8ff', 0.72);
      SK._spawnCelestialNova(pos, 0xc85cff, 0xff2266, 1.0, 0.75 * s);
      SK._spawnLightningBolt(pos.clone().add(V(0, 10, 0)), pos, 0xc85cff, 0.35, 0.24);
    }
    ganMat(bd.trung || [], s, huongTuBoss, 4.4, 2.4, m.chinh, 1.55);
    rungMay(bd.trung || [], true);
  });

  SK._at(1580 * s, () => veChoBoss(0.62 * s));
  return 1450;
}

// === CHIÊU MỚI 2: ẢNH LỰC HỐ ĐEN — GIRATINA SHADOW FORCE (Hắc Long chui tọt vào Hố Đen, biến mất, rồi phóng ra từ Hố Đen thứ 2 đánh xé xác!) ===
function chieuHoDenGiratina(bd, s, ph, m) {
  const tr = (bd.trung || [])[0], h = tr && anhHung(tr.id);
  if (!h) return 1400;
  const scGoc = TI_LE[ph] || 1.2;
  const denZ = h.basePos.z - SK.boss.basePos.z - 5.2 * scGoc;
  const denX = h.basePos.x * 0.75;
  const cong1 = V(0, 6.2, -4.4);
  const cong2 = V(h.basePos.x * 0.72, 3.8, h.basePos.z - 2.9);

  amThanh('bossGam', 2);
  canhBaoDuoiChan(bd.trung || [], 5.0);
  SK._setCinemaMood(true, 0x4a1278);

  // Pha 1 (0..450ms): Hắc Long vỗ cánh bay lên, mở Hố Đen #1 ngay trước mặt rồi LAO ĐẦU CHUI VÀO BIẾN MẤT!
  SK._camCut(V(-6.5, 3.2, 7.8), V(0, 6.4, -5.8), 52, -0.04);
  SK._playAction(SK.boss, 'TakeOff', { once: true, speed: 1.45, force: true });
  diBoss(1.2, 0, (BAY[ph] || 0.45) + 2.8, 0.34 * s, easeOut);

  SK._at(180 * s, () => {
    amThanh('tocBien');
    hoDenGiratina(cong1, 1.8, 0.68 * s, true);
    hutVao(cong1, 44, 0xc85cff, 0.55 * s);
  });

  SK._at(360 * s, () => {
    diBoss(4.4, 0, 2.2, 0.24 * s, easeIn);
    tw(0.24 * s, e => { if (SK.boss) SK.boss.group.scale.setScalar(Math.max(0.06, scGoc * (1 - e * 0.92))); }, () => {
      if (SK.boss) {
        SK.boss.group.visible = false;
        SK.boss.group.scale.setScalar(scGoc);
      }
      SK._spawnCelestialNova(cong1, 0x9b2cff, 0x1a0828, 0.55, 0.4 * s);
    }, easeIn);
  });

  // Pha 2 (700..940ms): Sân đấu tối rùng rợn -> HỐ ĐEN #2 RẠCH TOANG NGAY TRƯỚC MẶT MỤC TIÊU!
  SK._at(700 * s, () => {
    SK._camCut(V(h.basePos.x < 0 ? 8.8 : -8.8, 3.8, 15.6), V(h.basePos.x * 0.5, 3.4, h.basePos.z - 2.2), 54, h.basePos.x < 0 ? 0.05 : -0.05);
    amThanh('tocBien');
    hoDenGiratina(cong2, 1.75, 0.78 * s, true);
    diBoss(denZ - 2.6, denX, 1.6, 0.04);
  });

  // Pha 3 (940..1180ms): HẮC LONG PHÓNG BUNG TỪ TRONG HỐ ĐEN RA ĐÁNH XÉ KHÔNG GIAN!
  SK._at(940 * s, () => {
    if (SK.boss) {
      SK.boss.group.visible = true;
      SK.boss.group.scale.setScalar(0.18);
      tw(0.18 * s, e => { if (SK.boss) SK.boss.group.scale.setScalar(0.18 + (scGoc * 1.06 - 0.18) * e); }, () => { if (SK.boss) SK.boss.group.scale.setScalar(scGoc); }, easeOut);
    }
    SK._playAction(SK.boss, 'Bite', { once: true, speed: 1.45, force: true });
    diBoss(denZ + 1.2, denX, 0.35, 0.22 * s, easeOut);
  });

  // ĐÚNG KHOẢNH KHẮC ĐÂM XUYÊN (1120ms): SLOW-MO + VẾT RÁCH CHỮ X + SÉT HƯ KHÔNG + VĂNG XA!
  SK._at(1120 * s, () => {
    const pos = h.basePos.clone().add(V(0, 1.6, 0));
    amThanh('bossDanh', 'ca');
    amThanh('setDanh');
    amThanh('trungDon');
    SK._triggerSlowMo(0.28, 0.28);
    SK.hitstopTimer = 0.18;
    SK.shakeAmt = Math.max(SK.shakeAmt || 0, 1.08);
    chopMan(bd.nhanDoi ? '#ff2a55' : '#d28aff', 0.82);
    if (typeof SK._spawnVoidRiftCut === 'function') {
      SK._spawnVoidRiftCut(pos, 0.72, 9.2, 0.65 * s);
      SK._spawnVoidRiftCut(pos, -0.72, 9.2, 0.65 * s);
    }
    SK._spawnCelestialNova(pos, 0xc85cff, 0xff2266, 1.05, 0.72 * s);
    chanDongDat(h.basePos, 0xc85cff, 0xff2266, 8.6, 0.72 * s);
    for (let i = 0; i < 3; i++) {
      SK._spawnLightningBolt(pos.clone().add(V((i - 1) * 2.4, 9.5, -1)), pos, i === 1 ? 0xff3678 : 0xc85cff, 0.34, 0.22);
    }
    ganMat(bd.trung || [], s, huongTuBoss, 4.8, 2.7, 0xc85cff, 1.72);
    rungMay(bd.trung || [], true);
  });

  // Pha 4 (1740ms): Dịch chuyển xuyên cổng đen quay về chỗ cũ uy nghiêm!
  SK._at(1740 * s, () => {
    amThanh('tocBien');
    const cVe = nguc();
    hoDenGiratina(cVe, 1.7, 0.45 * s, false);
    SK._setCinemaMood(false);
    veChoBoss(0.45 * s);
    if (SK.boss) { SK.boss.group.visible = true; SK.boss.group.scale.setScalar(scGoc); }
  });
  return 1550;
}

// === CHIÊU MỚI 3: BAY QUẬT CÁNH NGUYÊN TỐ (Rồng bay vút lên trời, vỗ cánh 2 nhịp cực mạnh tạo bão Băng / bão Lửa / bão Hố Đen quét CẢ HAI BÉ!) ===
function chieuQuatCanh(bd, s, ph, m) {
  const ds = (bd.trung || []).map(tr => anhHung(tr.id)).filter(Boolean);
  const dichList = ds.length ? ds.map(h => h.basePos.clone()) : [V(-2.6, 0, 6.4), V(2.6, 0, 6.4)];
  const giua = V(0, 0.3, 6.4);

  amThanh('bossCanhBao');
  canhBaoDuoiChan(bd.trung || [], 5.0);

  // Camera góc rộng từ thấp ngước lên trời lấy trọn ĐẦU + ĐÔI CÁNH khổng lồ đang đập!
  SK._camCut(V(0, 4.4, 21.8), V(0, 5.6, -3.8), 58, 0);
  SK._playAction(SK.boss, 'TakeOff', { once: true, speed: 1.35, force: true });
  diBoss(1.2, 0, (BAY[ph] || 0) + 4.1, 0.52 * s, easeOut);

  // Nhịp vỗ cánh 1 (540ms): Vào Hover đập cánh mạnh -> Bão nguyên tố phóng thẳng từ hai cánh xuống!
  SK._at(540 * s, () => {
    SK._playAction(SK.boss, 'Hover', { speed: 1.55, force: true });
    amThanh('bossGam', ph);
    const tamCanh = nguc().add(V(0, 0.8, 0.6));
    songCanhBay(tamCanh, m.chinh, m.phu, 0.56 * s);
    SK.shakeAmt = Math.max(SK.shakeAmt || 0, 0.38);

    if (ph === 0) {
      // BĂNG LONG: Đập cánh bắn 14 mũi tinh thể băng 3D + lốc tuyết quét thẳng xuống cả 2 bé!
      muaBangTuCanh(tamCanh, dichList, 0.52 * s);
      if (typeof SK._spawnWindCutterRibbons === 'function') SK._spawnWindCutterRibbons(giua, 5, 4.8, 7.5, 0.95 * s);
      SK._spawnTornadoStack(giua, 0x8beeff, 0xffffff, 5, 5.8, 1.15 * s);
    } else if (ph === 1) {
      // HỎA LONG: Đập cánh phóng loạt cầu dung nham & bão lửa rực cháy xuống cả 2 bé!
      for (let i = 0; i < 8; i++) {
        const tg = dichList[i % dichList.length];
        const side = i % 2 ? 1 : -1;
        const startP = V(tamCanh.x + side * (3.2 + Math.random() * 3.5), tamCanh.y + Math.random() * 1.6, tamCanh.z);
        const endP = V(tg.x + (Math.random() - 0.5) * 3.2, 0.4, tg.z + (Math.random() - 0.5) * 2.4);
        SK._at(i * 45 * s, () => {
          hoCauLua(startP, endP, i % 2 ? 0xff6a24 : 0xffbe42, 0.42 * s, () => {
            SK.phatPVFX('big-explosion', endP.clone().add(V(0, 1.2, 0)), { size: 5.2, tint: 0xffa860 });
          });
        });
      }
      SK._spawnRisingEmbers(giua, 0xff6a24, 38, 5.2, 1.1 * s);
    } else {
      // HẮC LONG: Đập cánh xé toang 2 Hố Đen song song hai bên cánh, trút sét hư không & vết rách không gian!
      const pL = tamCanh.clone().add(V(-5.2, 0.4, 1.6));
      const pR = tamCanh.clone().add(V(5.2, 0.4, 1.6));
      hoDenGiratina(pL, 1.85, 0.95 * s, true);
      hoDenGiratina(pR, 1.85, 0.95 * s, true);
      dichList.forEach((tg, i) => {
        const src = i % 2 ? pR : pL;
        SK._at((140 + i * 110) * s, () => {
          SK._spawnLightningBolt(src, tg.clone().add(V(0, 1.2, 0)), 0xc85cff, 0.35, 0.24);
          SK._spawnLightningBolt(src, tg.clone().add(V(0.6, 1.2, 0)), 0xff2666, 0.32, 0.18);
        });
      });
    }
  });

  // Nhịp vỗ cánh 2 + ĐÚNG KHOẢNH KHẮC NỔ TRÚNG CẢ 2 BÉ (1120ms)!
  SK._at(1080 * s, () => {
    songCanhBay(nguc().add(V(0, 0.5, 0.8)), m.phu, m.chinh, 0.46 * s);
  });
  SK._at(1140 * s, () => {
    amThanh('bossDanh', 'ca');
    amThanh('trungDon');
    SK.hitstopTimer = 0.15;
    SK.shakeAmt = Math.max(SK.shakeAmt || 0, 0.94);
    chanDongDat(giua, m.chinh, m.phu, 10.2, 0.8 * s);
    SK._camCut(V(-4.8, 4.8, 17.2), V(0, 2.2, 3.4), 50, 0.03);

    if (ph === 0) {
      amThanh('bangNo');
      chopMan('#d4f8ff', 0.62);
      dichList.forEach(tg => gaiBang(tg, 8, 2.2, 3.4, m.chinh, 1.1 * s));
      SK._spawnCelestialNova(giua.clone().add(V(0, 1.2, 0)), 0x7ae8ff, 0xffffff, 1.05, 0.8 * s);
    } else if (ph === 1) {
      amThanh('luaNo');
      chopMan('#ffd0a6', 0.68);
      dichList.forEach(tg => {
        if (SK.pvfx && SK.pvfx['meteor-strike']) SK.phatPVFX('meteor-strike', tg.clone().add(V(0, 0.1, 0)), { size: 6.8, giuTiLe: true, chamDat: true, speed: 1.1 });
        SK.phatPVFX('big-explosion', tg.clone().add(V(0, 1.2, 0)), { size: 6.8, tint: 0xffa860 });
      });
      SK._spawnCelestialNova(giua.clone().add(V(0, 1.2, 0)), 0xff6a24, 0xffd27a, 1.1, 0.8 * s);
    } else {
      amThanh('setDanh');
      chopMan('#dcb0ff', 0.76);
      dichList.forEach(tg => {
        const p = tg.clone().add(V(0, 1.6, 0));
        if (typeof SK._spawnVoidRiftCut === 'function') {
          SK._spawnVoidRiftCut(p, 0.65, 8.2, 0.65 * s);
          SK._spawnVoidRiftCut(p, -0.65, 8.2, 0.65 * s);
        }
        SK._spawnLightningBolt(p.clone().add(V(0, 10, 0)), p, 0xc85cff, 0.34, 0.24);
      });
      SK._spawnCelestialNova(giua.clone().add(V(0, 1.5, 0)), 0xc85cff, 0xff2266, 1.25, 0.88 * s);
    }

    ganMat(bd.trung || [], s, huongTuBoss, 4.1, 2.1, m.chinh, 1.52);
    rungMay(bd.trung || [], true);
  });

  SK._at(1780 * s, () => {
    if (ph < 2) SK._playAction(SK.boss, 'Land', { once: true, speed: 1.5, force: true });
    veChoBoss(0.65 * s);
  });
  return 1580;
}

// Đòn đánh 1 bé: xoay vòng giữa Bay Dậm Sàn (Băng/Hỏa), Ảnh Lực Hố Đen Giratina (Hắc Long), và Lao Cắn Nguyên Tố!
function chieuMot(bd, s, ph, m) {
  const tr = (bd.trung || [])[0], h = tr && anhHung(tr.id);
  if (!h) return 1400;
  const kieu = bd.kieuChieu || '';
  if (kieu === 'ho-den') return chieuHoDenGiratina(bd, s, ph, m);
  if (kieu === 'bay-dam') return chieuBayDam(bd, s, ph, m);
  if (!kieu) {
    const idx = demChi.mot[ph]++;
    if (ph === 2) {
      // Hắc Long: Truy Sát x2 hoặc đa số lượt dùng ẢNH LỰC HỐ ĐEN (Giratina Shadow Force)!
      if (bd.nhanDoi || idx % 3 !== 2) return chieuHoDenGiratina(bd, s, ph, m);
    } else if (idx % 2 === 0) {
      // Băng Long & Hỏa Long: xoay vòng xen kẽ Bay Dậm Sàn <-> Lao Cắn Nguyên Tố!
      return chieuBayDam(bd, s, ph, m);
    }
  }
  const denZ = h.basePos.z - SK.boss.basePos.z - 6.2 * (TI_LE[ph] || 1);
  const denX = h.basePos.x * 0.6;
  SK._camCut(V(h.basePos.x < 0 ? 9.5 : -9.5, 4.2, 1.5), V(h.basePos.x * 0.4, 3.2, 0), 52, h.basePos.x < 0 ? 0.04 : -0.04);
  if (ph === 2) {
    SK._playAction(SK.boss, 'Roar', { once: true, force: true });
    amThanh('bossGam', 2);
    SK._at(250 * s, () => {
      amThanh('tocBien');
      SK._spawnCelestialNova(nguc(), 0x6a1fb0, 0x1a0828, 0.4, 0.45);
      SK.boss.group.visible = false;
      diBoss(denZ, denX, 0.2, 0.05);
    });
    SK._at(520 * s, () => {
      SK.boss.group.visible = true;
      amThanh('tocBien');
      SK._spawnCelestialNova(nguc(), 0xc85cff, 0x6a1fb0, 0.45, 0.45);
      SK._playAction(SK.boss, 'Bite', { once: true, speed: 1.15, force: true });
      khiCham(SK.boss, 'Bite', trungDon);
    });
  } else {
    amThanh('bossCanhBao');
    diBoss(-1.4, 0, null, 0.3 * s, easeOut);                                   // lấy đà lùi lại
    SK._at(300 * s, () => {
      SK._playAction(SK.boss, 'Bite', { once: true, speed: 1.15, force: true });
      const lao = msCham('Bite', 1.15) / 1000;                                   // lao tới vừa kịp lúc hàm ngoạm
      diBoss(denZ, denX, null, lao * s, easeIn);
      khiCham(SK.boss, 'Bite', trungDon);
    });
  }
  const tTrung = (ph === 2 ? 520 : 300) + msCham('Bite', 1.15);
  function trungDon() {
    amThanh('bossDanh', 'mot');
    amThanh('trungDon');
    const pos = h.basePos.clone().add(V(0, 1.5, 0));
    if (ph === 0) { amThanh('bangNo'); gaiBang(h.basePos, 9, 1.8, 2.6, m.chinh, 1.1); SK._spawnSparks(pos, 0xdff8ff, 26); }
    if (ph === 1) { amThanh('luaNo'); SK.phatPVFX('big-explosion', pos.clone().add(V(0, 0.6, 0)), { size: 6.5, tint: 0xffb070 }); SK._spawnRisingEmbers(h.basePos, 0xff6a24, 22, 1.6, 1.2); }
    if (ph === 2) { amThanh('setDanh'); SK._spawnCelestialNova(pos, 0xc85cff, 0x1a0828, 0.45, 0.55); SK._spawnLightningBolt(pos.clone().add(V(0, 6, 0)), pos, 0xc85cff, 0.3, 0.2); }
    ganMat(bd.trung || [], s, huongTuBoss, 3.4, 1.3, m.chinh, 1.25);
    rungMay(bd.trung || [], false);
    SK._camCut(V(-4.5, 4.8, 16.5), V(0, 2.2, 3.0), 48, 0.03);
    SK._at(420 * s, () => veChoBoss(0.65 * s));
  }
  return tTrung + 300;
}

// Đòn đánh cả hai: xoay vòng giữa Bay Quật Cánh Nguyên Tố (Băng / Hỏa / Hắc) và Quật Đuôi / Long Tức Quét Ngang!
function chieuCa(bd, s, ph, m) {
  const kieu = bd.kieuChieu || '';
  if (kieu === 'quat-canh') return chieuQuatCanh(bd, s, ph, m);
  if (!kieu && (demChi.ca[ph]++ % 2 === 0)) return chieuQuatCanh(bd, s, ph, m);
  amThanh('bossCanhBao');
  canhBaoDuoiChan(bd.trung || [], 4.2);
  if (ph === 0) {                     // Băng Vĩ Tảo: tiến lên, xoay tròn quật đuôi quét ngang
    SK._camCut(V(0, 9.5, 19), V(0, 1.8, 0), 54, 0);
    diBoss(4.2, 0, null, 0.4 * s, easeOut);
    const tDuoi = msCham('TailSwipe', 1.1);   // khung đuôi quất mạnh nhất
    SK._at(380 * s, () => SK._playAction(SK.boss, 'TailSwipe', { once: true, speed: 1.1, force: true }));
    SK._at((380 + tDuoi - 375) * s, () => {   // xoay nửa vòng đúng lúc đuôi quất ngang qua hai bé
      tw(0.75 * s, e => { dk.quay = e * Math.PI * 2; }, () => { dk.quay = 0; }, easeIO);
      const cung = new T.Mesh(new T.RingGeometry(5.5, 13.5, 48, 1, 0, 1.1), new T.MeshBasicMaterial({ color: m.chinh, transparent: true, opacity: 0.75, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
      cung.rotation.x = -Math.PI / 2;
      const c0 = SK.boss.group.position.clone();
      cung.position.set(c0.x, 0.12, c0.z);
      SK._addTempMesh(cung, 0.75 * s, (mm, f) => { mm.rotation.z = -Math.PI / 2 + f * Math.PI * 2; mm.material.opacity = 0.75 * Math.sin(f * Math.PI); });
    });
    SK._at((380 + tDuoi) * s, () => {
      amThanh('bossDanh', 'ca');
      ganMat(bd.trung || [], s, h => V(h.basePos.x < 0 ? -1 : 1, 0, 0.6), 3.8, 1.8, m.chinh, 1.4);
      (bd.trung || []).forEach(tr => { const h = anhHung(tr.id); if (h) gaiBang(h.basePos, 6, 2.2, 1.8, m.chinh, 0.9); });
      rungMay(bd.trung || [], true);
      SK._camCut(V(-4.5, 4.8, 16.5), V(0, 2.0, 3.5), 48, 0.03);
    });
    SK._at((380 + tDuoi + 450) * s, () => veChoBoss(0.6 * s));
    return 380 + tDuoi + 330;
  }
  // Hỏa Long Tức / Hắc Long Tức: bay lên, hơi thở quét từ bé trái qua bé phải
  SK._camCut(V(-8.5, 3.0, 15), V(0, 4.5, -1), 50, -0.03);
  SK._playAction(SK.boss, 'HoverBreath', { once: true, speed: 0.95, force: true });
  diBoss(2.5, 0, (BAY[ph] || 0) + 2.4, 0.55 * s, easeOut);
  const ds = (bd.trung || []).map(tr => anhHung(tr.id)).filter(Boolean).sort((a, b) => a.basePos.x - b.basePos.x);
  const tu = V(-6.5, 0.4, 6.0), den = V(6.5, 0.4, 6.0);
  SK._at(msCham('HoverBreath', 0.95) * s, () => {   // há miệng hết cỡ mới phun
    amThanh('bossDanh', 'ca');
    const tia = new T.Mesh(new T.CylinderGeometry(0.5, 2.2, 1, 16, 1, true), new T.MeshBasicMaterial({ color: m.chinh, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    const loi = new T.Mesh(new T.CylinderGeometry(0.18, 0.8, 1, 10, 1, true), new T.MeshBasicMaterial({ color: ph === 2 ? 0xe6c8ff : 0xfff0c0, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    const g = new T.Group(); g.add(tia, loi);
    const da = new Set();
    SK._addTempMesh(g, 0.85 * s, (mm, f) => {
      const a = mieng(), b = tu.clone().lerp(den, easeIO(Math.min(1, f * 1.15)));
      const d = a.distanceTo(b);
      mm.position.copy(a).lerp(b, 0.5);
      mm.scale.set(1 + Math.sin(f * 40) * 0.12, d, 1 + Math.sin(f * 40) * 0.12);
      mm.lookAt(b); mm.rotateX(Math.PI / 2);
      tia.material.opacity = 0.9 * Math.sin(f * Math.PI);
      if (Math.random() < 0.7) {
        if (ph === 1) SK._spawnRisingEmbers(b, Math.random() < 0.5 ? 0xff6a24 : 0xffc04a, 2, 0.8, 0.9);
        else SK._spawnRisingEmbers(b, 0xc85cff, 2, 0.8, 0.9);
      }
      ds.forEach(h => {
        if (da.has(h.id) || b.x < h.basePos.x - 0.4) return;
        da.add(h.id);
        const tr = (bd.trung || []).find(x => x.id === h.id);
        const pos = h.basePos.clone().add(V(0, 1.5, 0));
        if (ph === 1) SK.phatPVFX('big-explosion', pos.clone().add(V(0, 0.5, 0)), { size: 5.5, tint: 0xffa060 });
        else SK._spawnLightningBolt(pos.clone().add(V(0, 7, 0)), pos, 0xc85cff, 0.3, 0.22);
        ganMat([tr], s, huongTuBoss, 2.8, 1.0, m.chinh, 1.2);
      });
    });
    rungMay(bd.trung || [], true);
  });
  SK._at(1650 * s, () => veChoBoss(0.6 * s));
  return 1500;
}

// Tụ lực: lượt này chưa đánh, cảnh báo chiêu khủng
function chieuTuLuc(bd, s, ph, m) {
  hienTen(bd.tenChieu || 'Tụ lực', 'Phá giáp để ngắt', 2600 * s, m.chinh);
  amThanh('bossCanhBao');
  SK._setCinemaMood(true, m.chinh);
  SK._camCut(V(0, 1.6, 4.5), V(0, 6.0, -8.8), 42, 0);
  SK.camTargetPos.set(0, 2.6, 8.5); SK.camTargetLook.set(0, 6.4, -8.8); SK.camLerp = 0.8;
  SK._playAction(SK.boss, 'Roar', { once: true, force: true });
  diBoss(0, 0, (BAY[ph] || 0) + 1.8, 0.9 * s, easeOut);
  khiCham(SK.boss, 'Roar', () => { hutVao(nguc(), 70, m.chinh, 1.7 * s); SK.shakeAmt = Math.max(SK.shakeAmt, 0.22); });
  SK._at(600 * s, () => batTuLuc(true));
  SK._at(1300 * s, () => { SK._spawnImpactDome(nguc(), m.chinh, 6, 0.8); SK.shakeAmt = Math.max(SK.shakeAmt, 0.3); });
  SK._at(2300 * s, () => { SK._setCinemaMood(false); SK._playAction(SK.boss, 'Idle'); diBoss(0, 0, BAY[ph] || 0, 0.6 * s, easeIO, () => { dk.dang = false; }); });
  return 900;
}

// Bung chiêu khủng
function chieuBungNo(bd, s, ph, m) {
  hienTen(bd.tenChieu, '', 2000 * s, bd.tanThe ? 0xff2a3a : m.chinh);
  SK._setCinemaMood(true, m.chinh);
  amThanh('bossCanhBao');
  const trung = bd.trung || [];
  const giua = V(0, 0, 6.4);
  let tTrung = 1800;
  if (ph === 0) {                     // Băng Phong Bạo: bay vút lên, bão tuyết, lao xuống, gai băng khổng lồ trồi lên
    SK._camCut(V(0, 2.0, 22), V(0, 7.5, -2), 56, 0);
    SK._playAction(SK.boss, 'TakeOff', { once: true, force: true });
    diBoss(0, 0, 5.5, 0.75 * s, easeOut);
    SK._at(800 * s, () => SK._spawnTornadoStack(giua, 0x9ff2ff, 0xffffff, 7, 7, 1.9 * s));
    SK._at(900 * s, () => hutVao(V(0, 3, 6.4), 60, 0xdff8ff, 0.9 * s));
    const tDat = msCham('Land', 2.0);   // khung thân rồng chạm đất của clip Land (chạy nhanh gấp đôi)
    SK._at((tTrung - tDat) * s, () => SK._playAction(SK.boss, 'Land', { once: true, speed: 2.0, force: true }));
    SK._at((tTrung - 320) * s, () => diBoss(4.5, 0, 0, 0.32 * s, easeIn));
    SK._at(tTrung * s, () => {
      chopMan('#e8fbff', 0.9);
      gaiBang(giua, SK.lowQuality ? 18 : 30, 6.5, 5.2, m.chinh, 1.6);
      trung.forEach(tr => { const h = anhHung(tr.id); if (h) gaiBang(h.basePos, 7, 1.4, 4.4, m.chinh, 1.5); });
      SK._spawnCelestialNova(giua.clone().add(V(0, 0.5, 0)), m.chinh, 0xffffff, 1.5, 1.1);
    });
  } else if (ph === 1) {              // Hỏa Ngục Thiên Thạch: cổng lửa trên trời, mưa thiên thạch, quả cuối nổ tung
    tTrung = 2500;
    SK._camCut(V(-6, 3.0, 21), V(0, 6.5, 2), 58, -0.04);
    SK._playAction(SK.boss, 'Roar', { once: true, force: true });
    diBoss(0, 0, 3.2, 0.7 * s, easeOut);
    SK._at(500 * s, () => SK._spawnSkyPortal(V(0, 15, 5.5), 0xff6a24, 15, 2.6 * s));
    for (let i = 0; i < 7; i++) {
      SK._at((900 + i * 170) * s, () => {
        const dich = V((Math.random() - 0.5) * 10, 0.3, 4 + Math.random() * 5);
        hoCauLua(V(dich.x * 0.4, 15, 5.5), dich, 0xff6a24, 0.32 * s, () => {
          SK.phatPVFX('big-explosion', dich.clone().add(V(0, 1.6, 0)), { size: 5, tint: 0xffa060 });
          SK._spawnImpactDome(dich, 0xff6a24, 3, 0.4);
          SK.shakeAmt = Math.max(SK.shakeAmt, 0.32);
        });
      });
    }
    SK._at(2150 * s, () => hoCauLua(V(0, 16, 5.5), giua.clone().add(V(0, 0.3, 0)), 0xffd27a, 0.35 * s));
    SK._at(tTrung * s, () => {
      chopMan('#fff1d6', 0.85);
      SK._spawnCelestialNova(giua.clone().add(V(0, 0.6, 0)), 0xff6a24, 0xffd27a, 1.7, 1.2);
      SK.phatPVFX('big-explosion', giua.clone().add(V(0, 2.6, 0)), { size: 11, tint: 0xffb070 });
    });
  } else {                            // Hắc Diệt: hố đen hút hai bé lại gần rồi nổ tung
    tTrung = 2450;
    SK._camCut(V(0, 3.5, 20), V(0, 5.5, 2), 56, 0);
    SK._playAction(SK.boss, 'HoverBreath', { once: true, speed: 0.8, force: true });
    diBoss(0, 0, 3.6, 0.7 * s, easeOut);
    const tam = V(0, 5.0, 4.0);
    SK._at(550 * s, () => {
      hoDen(tam, 1.95 * s);
      hutVao(tam, 80, 0xc85cff, 1.6 * s);
      trung.forEach(tr => {
        const h = anhHung(tr.id); if (!h) return;
        const goc = h.basePos.clone();
        SK._playAction(h, trungDonClip(), { once: true, force: true });
        tw(1.3 * s, e => {
          h.group.position.set(goc.x + (tam.x - goc.x) * 0.3 * e, 0.9 * e + Math.sin(e * 20) * 0.08, goc.z + (tam.z - goc.z) * 0.25 * e);
          h.group.rotation.y = h.baseRotY + e * 0.8;
        });
      });
    });
    for (let i = 0; i < 5; i++) SK._at((800 + i * 260) * s, () => {
      const a = Math.random() * Math.PI * 2;
      SK._spawnLightningBolt(tam.clone().add(V(Math.cos(a) * 7, 3, Math.sin(a) * 4)), tam, 0xc85cff, 0.25, 0.18);
    });
    SK._at(tTrung * s, () => {
      chopMan('#f3e6ff', 0.95);
      SK._spawnCelestialNova(tam, 0xc85cff, 0xffffff, 1.9, 1.2);
      trung.forEach(tr => { const h = anhHung(tr.id); if (h) h.group.rotation.y = h.baseRotY; });
    });
  }
  SK._at(tTrung * s, () => {
    amThanh('bossDanh', 'ca');
    SK._triggerSlowMo(0.3, 0.45);
    SK.shakeAmt = Math.max(SK.shakeAmt || 0, 1.1);
    ganMat(trung, s, h => h.basePos.clone().sub(V(0, 0, 3)).setY(0), 4.2, 3.2, m.chinh, 1.8);
    rungMay(trung, true);
    batTuLuc(false);
  });
  SK._at((tTrung + 1100) * s, () => { SK._setCinemaMood(false); SK._playAction(SK.boss, 'Idle'); veChoBoss(0.7 * s); SK._camCut(V(-4.5, 4.8, 16.5), V(0, 2.0, 3.5), 48, 0.03); });
  return tTrung + 700;
}

/* ---------- Thay hàm diễn đòn boss của SanKhau ---------- */
const dienCu = SK.dienBossDanh.bind(SK);
SK.dienBossDanh = function (bd, tocDo) {
  if (!this.boss || !bd) return;
  const s = 1 / (tocDo || 1);
  const ph = Math.min(2, this.boss.phase || 0);
  const m = MAU[ph];
  const creep = Array.isArray(bd.quaiHanhDong) ? bd.quaiHanhDong : [];
  const chiu = bd.chiuThuc || (bd.kieu === 'ca' ? (ph >= 1 ? 'long-tuc' : 'quet-duoi') : 'can');
  if (chiu === 'choang') {
    if (this.datChoangBoss) this.datChoangBoss(true);
    this._at(1450 * s, () => { if (this.datChoangBoss) this.datChoangBoss(false); });
    if (bd.phaChieu) {
      batTuLuc(false);
      hienTen('Phá chiêu', bd.tenChieu || '', 1700 * s, 0xffe484);
      this._spawnCelestialNova(nguc(), 0xffe484, m.chinh, 1.1, 0.8);
      this._spawnSparks(nguc(), 0xffe484, 40);
      this._playAction(this.boss, 'Roar', { once: true, force: true });
      veChoBoss(0.6 * s);
    }
    return dienCu(bd, tocDo);
  }
  // Boss đã ra đòn -> chắc chắn KHÔNG còn trạng thái choáng, tắt vòng sao ngay!
  if (this.datChoangBoss) this.datChoangBoss(false);
  this.batKhienNhom(false);
  let tQuai;
  try {
    if (chiu === 'tu-luc') tQuai = chieuTuLuc(bd, s, ph, m);
    else if (chiu === 'bung-no') tQuai = chieuBungNo(bd, s, ph, m);
    else if (bd.kieu === 'ca') {
      const seQuatCanh = bd.kieuChieu === 'quat-canh' || (!bd.kieuChieu && (demChi.ca[ph] % 2 === 0));
      const tenQuat = ['Bão Cánh Băng', 'Bão Cánh Hỏa Ngục', 'Hư Không Dực Trận'][ph];
      hienTen(seQuatCanh ? tenQuat : bd.tenChieu, '', 1350 * s, m.chinh);
      tQuai = chieuCa(bd, s, ph, m);
    } else {
      const seHoDen = bd.kieuChieu === 'ho-den' || (!bd.kieuChieu && ph === 2 && (bd.nhanDoi || demChi.mot[ph] % 3 !== 2));
      const seBayDam = bd.kieuChieu === 'bay-dam' || (!bd.kieuChieu && ph < 2 && (demChi.mot[ph] % 2 === 0));
      const tenDon = seHoDen ? (bd.nhanDoi ? 'Ảnh Lực Truy Sát' : 'Ảnh Lực Hố Đen')
        : seBayDam ? (ph === 0 ? 'Băng Thiên Giáng' : 'Hỏa Thiên Giáng')
        : bd.tenChieu;
      hienTen(tenDon, bd.nhanDoi ? '×2' : '', (bd.nhanDoi ? 1800 : 1200) * s, bd.nhanDoi ? 0xff2a3a : m.chinh);
      tQuai = chieuMot(bd, s, ph, m);
    }
  } catch (e) {
    console.error('boss-chieu.js lỗi, dùng cách diễn cũ:', e);
    if (this.boss) { this.boss.group.visible = true; this.boss.group.scale.setScalar(TI_LE[ph] || 1); }
    veChoBoss(0.3); return dienCu(bd, tocDo);
  }
  if (creep.length) this._at((tQuai + 420) * s, () => { this._camCut(V(0, 6.0, 16.5), V(0, 2.0, 1.0), 50, 0); quaiRaDon(creep, s); });
  const keoDai = chiu === 'bung-no' ? 5600 : chiu === 'tu-luc' ? 3000 : bd.kieu === 'ca' ? 3100 : 2700;
  this._at((creep.length ? keoDai + 800 : keoDai) * s, () => {
    if (this.boss) { this.boss.group.visible = true; this.boss.group.scale.setScalar(TI_LE[this.boss.phase || 0] || 1); }
    if (!(chiu === 'tu-luc')) this._playAction(this.boss, 'Idle');
    this.datMayQuayMacDinh();
  });
};

/* ---------- Đổi giai đoạn: thêm dạng boss; Hắc Long đứng yên là bay lơ lửng ---------- */
const doiCu = SK.doiGiaiDoanBoss.bind(SK);
SK.doiGiaiDoanBoss = function (ph, coHieuUng) {
  doiCu(ph, coHieuUng);
  batTuLuc(false);
  datDang(ph);
  if (coHieuUng && this.boss) {
    const m = MAU[ph] || MAU[0];
    hienTen(giaiDoanTT(ph).ten || '', '', 2400, m.chinh);
    this.boss.group.scale.setScalar((TI_LE[Math.max(0, ph - 1)] || 1));
    tw(1.2, e => { if (this.boss) this.boss.group.scale.setScalar((TI_LE[Math.max(0, ph - 1)] || 1) + ((TI_LE[ph] || 1) - (TI_LE[Math.max(0, ph - 1)] || 1)) * e); });
    if (ph === 1) this._spawnRisingEmbers(nguc(), 0xff6a24, 60, 4, 2);
    if (ph === 2) { this._spawnCelestialNova(nguc(), 0xc85cff, 0x1a0828, 1.4, 1.0); hutVao(nguc(), 60, 0xc85cff, 1.4); }
  }
};
const choiCu = SK._playAction.bind(SK);
SK._playAction = function (ent, clip, opts) {
  if (ent && ent === this.boss && clip === 'Idle' && this.boss.phase === 2 && this.boss.actions && this.boss.actions.Hover) clip = 'Hover';
  return choiCu(ent, clip, opts);
};
const xoaCu = SK.xoaHieuUng ? SK.xoaHieuUng.bind(SK) : null;
if (xoaCu) SK.xoaHieuUng = function () {
  const r = xoaCu();
  tweens.length = 0; dk.z = dk.x = dk.quay = 0; dk.dang = false;
  if (this.boss) {
    this.boss.group.visible = true;
    this.boss.group.scale.setScalar(TI_LE[this.boss.phase || 0] || 1);
  }
  if (this.datChoangBoss) this.datChoangBoss(false);
  return r;
};

/* ---------- Phong cảnh đổi theo giai đoạn ---------- */
const MOI_TRUONG = [
  { troi: 0xffffff, suong: 0.011, hemiTren: 0xffe9c8, hemiDuoi: 0x3b335c, hemi: 1.25, nang: 0xffdfa6, nangI: 2.35, vien: 0x88b8ff, vienI: 1.05, phoiSang: 1.18, bui: 0xffe49e, vongTroi: [0xffd97d, 0x8be2ff] },
  { troi: 0xffa070, suong: 0.017, hemiTren: 0xffb38a, hemiDuoi: 0x4a1a10, hemi: 1.0, nang: 0xff9a50, nangI: 2.1, vien: 0xff5a20, vienI: 1.7, phoiSang: 1.1, bui: 0xff8a3a, vongTroi: [0xff7a2a, 0xffc04a] },
  { troi: 0x3a2550, suong: 0.024, hemiTren: 0x7a5a9a, hemiDuoi: 0x120818, hemi: 0.85, nang: 0xa88ad8, nangI: 1.15, vien: 0xa040ff, vienI: 2.7, phoiSang: 1.05, bui: 0xb070ff, vongTroi: [0x7a20d0, 0x3a1060] }
];
const canh = { ph: -1, vat: [], mua: null, muaGoc: [], da: [], den: null, setHen: 4, sang: 0 };
function vetNut(mau, so) {          // kết cấu vết nứt phát sáng trên sàn
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const c = cv.getContext('2d');
  c.strokeStyle = mau; c.lineCap = 'round'; c.shadowColor = mau; c.shadowBlur = 14;
  for (let i = 0; i < so; i++) {
    let x = 256, y = 256, a = Math.random() * Math.PI * 2, w = 6;
    c.beginPath(); c.moveTo(x, y);
    for (let k = 0; k < 14; k++) {
      a += (Math.random() - 0.5) * 0.9; const d = 14 + Math.random() * 14;
      x += Math.cos(a) * d; y += Math.sin(a) * d; c.lineWidth = Math.max(1, w); w *= 0.86; c.lineTo(x, y);
    }
    c.stroke();
  }
  const t = new T.CanvasTexture(cv); t.needsUpdate = true; return t;
}
function apAnhSang(ph) {
  const mt = MOI_TRUONG[ph] || MOI_TRUONG[0];
  if (SK.skyDomeMat) SK.skyDomeMat.color.setHex(mt.troi);
  if (SK.scene && SK.scene.fog) SK.scene.fog.density = mt.suong;
  if (SK.hemi) { SK.hemi.color.setHex(mt.hemiTren); SK.hemi.groundColor.setHex(mt.hemiDuoi); SK.hemi.intensity = mt.hemi; }
  if (SK.sunLight) { SK.sunLight.color.setHex(mt.nang); SK.sunLight.intensity = mt.nangI; }
  if (SK.rimLight) { SK.rimLight.color.setHex(mt.vien); SK.rimLight.intensity = mt.vienI; }
  if (SK.renderer) SK.renderer.toneMappingExposure = mt.phoiSang;
  if (SK.motes && SK.motes.material) SK.motes.material.color.setHex(mt.bui);
  (SK.skyRings || []).forEach((r, i) => r.material && r.material.color.setHex(mt.vongTroi[i % 2]));
}
function xoaCanh() { canh.vat.forEach(o => { if (o.parent) o.parent.remove(o); }); canh.vat = []; canh.mua = null; canh.muaGoc = []; canh.da = []; canh.den = null; canh.mat2 = null; canh.dau = null; canh.nut = null; }
function datCanh(ph) {
  if (!SK.scene) return;
  xoaCanh(); canh.ph = ph;
  apAnhSang(ph);
  const goc = SK.arenaRoot || SK.scene;
  if (ph >= 1) {                     // vết nứt dung nham (Hỏa) hoặc vết nứt tím (Hắc) trên sàn
    const nut = new T.Mesh(new T.PlaneGeometry(36, 36), new T.MeshBasicMaterial({ map: vetNut(ph === 1 ? '#ff7a24' : '#b44cff', 11), transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }));
    nut.rotation.x = -Math.PI / 2; nut.position.set(0, 0.035, 0);
    goc.add(nut); canh.vat.push(nut); canh.nut = nut;
    // mưa tàn lửa (Hỏa) hoặc bụi tím bay ngược lên (Hắc)
    const n = SK.lowQuality ? 50 : 110, arr = new Float32Array(n * 3);
    canh.muaGoc = [];
    for (let i = 0; i < n; i++) {
      const x = (Math.random() - 0.5) * 38, y = Math.random() * 18, z = (Math.random() - 0.5) * 34 - 2;
      arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z; canh.muaGoc.push({ x, z, v: 1 + Math.random() * 2.2, l: Math.random() * 6 });
    }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(arr, 3));
    const mua = new T.Points(geo, new T.PointsMaterial({ color: ph === 1 ? 0xff7a2a : 0xb070ff, size: ph === 1 ? 0.28 : 0.22, map: SK.warmGlowTex || null, transparent: true, opacity: 0.85, depthWrite: false, blending: T.AdditiveBlending }));
    goc.add(mua); canh.vat.push(mua); canh.mua = mua;
  }
  if (ph === 2) {                    // đá vụn lơ lửng bay lên, đèn tím đỏ hắt từ đầu rồng
    const matDa = new T.MeshStandardMaterial({ color: 0x2a2234, roughness: 0.9, emissive: 0x3a0a5a, emissiveIntensity: 0.25 });
    for (let i = 0; i < (SK.lowQuality ? 7 : 14); i++) {
      const d = new T.Mesh(new T.DodecahedronGeometry(0.4 + Math.random() * 0.9, 0), matDa);
      const a = Math.random() * Math.PI * 2, r = 11 + Math.random() * 8;
      d.position.set(Math.cos(a) * r, Math.random() * 12, Math.sin(a) * r - 3);
      goc.add(d); canh.vat.push(d); canh.da.push({ m: d, v: 0.35 + Math.random() * 0.6, q: Math.random() - 0.5 });
    }
    const den = new T.PointLight(0xff2a6a, 9, 22, 1.6);
    SK.scene.add(den); canh.vat.push(den); canh.den = den;
    if (SK.boss) (SK.boss.mats.eye_glow || []).forEach(m => { m.color.setHex(0xff2a4a); m.emissive.setHex(0xff1a3a); m.emissiveIntensity = 6; });
    // hai đốm mắt đỏ rực nhìn thấy rõ trong bóng tối
    canh.dau = null;
    if (SK.boss) SK.boss.model.traverse(o => { if (!canh.dau && o.isBone && /^head$/i.test(o.name)) canh.dau = o; });
    const tex = SK.warmGlowTex || null;
    canh.mat2 = [-1, 1].map(() => {
      const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, color: 0xff2040, transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, depthTest: false }));
      sp.scale.set(0.9, 0.9, 1); SK.scene.add(sp); canh.vat.push(sp); return sp;
    });
  }
  vien.style.opacity = ph === 2 ? '1' : ph === 1 ? '0.45' : '0';
}
const vien = document.createElement('div');   // tối dần ở mép màn hình cho rợn
vien.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity 1.2s ease;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 45%,rgba(8,0,18,.72) 100%)';
document.body.appendChild(vien);

function capNhatCanh(dt, tg) {
  const ph = SK.boss ? SK.boss.phase : 0;
  if (canh.ph !== ph) datCanh(ph);
  if (canh.nut) canh.nut.material.opacity = 0.55 + Math.sin(tg * (ph === 2 ? 1.3 : 2.2)) * 0.3;
  if (canh.mua) {
    const a = canh.mua.geometry.attributes.position.array;
    canh.muaGoc.forEach((b, i) => {
      let y = a[i * 3 + 1] + (ph === 1 ? -b.v : b.v * 0.6) * dt;
      if (y < 0) y = 18; if (y > 18) y = 0;
      a[i * 3 + 1] = y; a[i * 3] = b.x + Math.sin(tg * 0.8 + b.l) * 0.6;
    });
    canh.mua.geometry.attributes.position.needsUpdate = true;
  }
  canh.da.forEach(d => { d.m.position.y += d.v * dt; d.m.rotation.x += d.q * dt; d.m.rotation.y += d.v * dt; if (d.m.position.y > 16) d.m.position.y = -1; });
  if (canh.den && SK.boss) { canh.den.position.copy(mieng()).add(V(0, 0.5, 1.5)); canh.den.intensity = 7 + Math.sin(tg * 2.4) * 2.5; }
  if (canh.mat2 && canh.dau && ph === 2) {
    const p = new T.Vector3(); canh.dau.getWorldPosition(p);
    const sc = TI_LE[2];
    canh.mat2.forEach((sp, i) => { sp.position.set(p.x + (i ? 0.38 : -0.38) * sc, p.y + 0.25 * sc, p.z + 0.75 * sc); const k = 0.8 + Math.sin(tg * 3 + i) * 0.15; sp.scale.set(k, k, 1); });
  }
  if (ph === 2 && !SK.cinemaMood && !document.body.classList.contains('q-open')) {   // sét ngoài rìa dịu mắt (tạm ngưng khi HS đang đọc câu hỏi!)
    canh.setHen -= dt;
    if (canh.setHen <= 0) {
      canh.setHen = 6 + Math.random() * 6;
      const a = Math.random() * Math.PI * 2;
      const dat = V(Math.cos(a) * 17, 0, Math.sin(a) * 15 - 3);
      SK._spawnLightningBolt(dat.clone().add(V(Math.random() * 6 - 3, 34, -4)), dat, 0xb880ff, 0.22, 0.24);
      canh.sang = 0.1;
    }
    if (canh.sang > 0) { canh.sang -= dt; if (SK.hemi) SK.hemi.intensity = canh.sang > 0 ? 1.32 : MOI_TRUONG[2].hemi; }
  }
}
const chMood = SK._setCinemaMood.bind(SK);
SK._setCinemaMood = function (on, hex) { chMood(on, hex); if (!on) apAnhSang(this.boss ? this.boss.phase : 0); };
const mqCu = SK.datMayQuayMacDinh.bind(SK);
SK.datMayQuayMacDinh = function () {      // giai đoạn sau boss to hơn: lùi máy quay, nâng góc nhìn để thấy đầu rồng
  mqCu();
  const ph = this.boss ? this.boss.phase : 0;
  if (ph >= 1) {
    this.camTargetPos.y += ph === 2 ? 1.6 : 0.7; this.camTargetPos.z += ph === 2 ? 3.0 : 1.4;
    this.camTargetLook.y += ph === 2 ? 2.2 : 0.9;
  }
};


/* ---------- Luật riêng từng giai đoạn: đóng băng, thiêu đốt, giáp dung nham, đếm ngược tận thế, đánh dấu ---------- */
const tt = { bang: {}, lua: {}, dau: null, dauId: null, giap: null, so: null, soCanvas: null, soTex: null, soGia: null, hen: null, cuoi: null, khoaGD: '' };
const chanHero = h => (h.group ? h.group.position : h.basePos);
function vlPhatSang(mau, op) { return new T.MeshBasicMaterial({ color: mau, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false }); }
function taoBang() {
  const g = new T.Group();
  // Lăng trụ băng trong suốt gọn thanh thoát (KHÔNG 9 hình nón lỏm chỏm!)
  const khoi = new T.Mesh(
    new T.CylinderGeometry(0.95, 1.12, 2.35, 6),
    new T.MeshStandardMaterial({ color: 0xb6f2ff, emissive: 0x2688d8, emissiveIntensity: 0.45, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.36, flatShading: true, depthWrite: false })
  );
  khoi.position.y = 1.22;
  const vien = new T.Mesh(new T.RingGeometry(0.85, 1.48, 36), vlPhatSang(0x7ae8ff, 0.62));
  vien.rotation.x = -Math.PI / 2; vien.position.y = 0.06;
  g.add(khoi, vien);
  g.scale.setScalar(0.01);
  return g;
}
function taoLua() {
  // Vòng lửa ấm tinh tế dưới chân + tàn lửa bay lên (KHÔNG hình nón nhọn lỏm chỏm!)
  const g = new T.Group(); g.userData.ngon = [];
  const vong1 = new T.Mesh(new T.RingGeometry(0.68, 1.22, 36), vlPhatSang(0xff5a18, 0.72));
  vong1.rotation.x = -Math.PI / 2; vong1.position.y = 0.08;
  const vong2 = new T.Mesh(new T.TorusGeometry(0.88, 0.045, 8, 36), vlPhatSang(0xffb84d, 0.85));
  vong2.rotation.x = Math.PI / 2; vong2.position.y = 0.42;
  vong2.userData.pha = 1;
  g.add(vong1, vong2);
  g.userData.ngon.push(vong2);
  return g;
}
function taoDau() {
  const g = new T.Group();
  const vong = new T.Mesh(new T.TorusGeometry(0.62, 0.07, 8, 40), vlPhatSang(0xff2a3a, 0.95)); vong.rotation.x = Math.PI / 2;
  const muiTen = new T.Mesh(new T.ConeGeometry(0.34, 0.75, 4), vlPhatSang(0xff2a3a, 0.95)); muiTen.rotation.x = Math.PI; muiTen.position.y = -0.1;
  const san = new T.Mesh(new T.RingGeometry(1.45, 1.75, 48, 1), vlPhatSang(0xff2a3a, 0.7)); san.rotation.x = -Math.PI / 2;
  g.add(vong, muiTen); g.userData = { vong, muiTen, san };
  return g;
}
function taoGiap() {
  const g = new T.Group();
  const vo = new T.Mesh(new T.SphereGeometry(1, 28, 20), vlPhatSang(0xff5a14, 0.22));
  const luoi = new T.Mesh(new T.IcosahedronGeometry(1.04, 1), new T.MeshBasicMaterial({ color: 0xffb347, wireframe: true, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false }));
  g.add(vo, luoi); g.userData = { vo, luoi };
  return g;
}
function veSo(n) {
  if (!tt.soCanvas) { tt.soCanvas = document.createElement('canvas'); tt.soCanvas.width = tt.soCanvas.height = 256; tt.soTex = new T.CanvasTexture(tt.soCanvas); }
  const c = tt.soCanvas.getContext('2d'), gap = n <= 2;
  c.clearRect(0, 0, 256, 256);
  c.font = '900 190px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.shadowColor = gap ? '#ff1a2a' : '#b44cff'; c.shadowBlur = 44; c.fillStyle = gap ? '#ff1a2a' : '#b44cff'; c.fillText(String(n), 128, 138);
  c.fillStyle = gap ? '#ffd0d4' : '#f6e8ff'; c.fillText(String(n), 128, 138);
  c.shadowBlur = 0; c.lineWidth = 6; c.strokeStyle = 'rgba(20,0,30,.85)'; c.strokeText(String(n), 128, 138);
  tt.soTex.needsUpdate = true;
}
function datBang(h, on) {
  const cu = tt.bang[h.id];
  if (on && !cu) {
    const g = taoBang(); SK.vfxRoot.add(g); tt.bang[h.id] = { g, h, t: 0 };
    this_spark(chanHero(h), 0x9fe8ff, 36);
  } else if (!on && cu) {
    SK.vfxRoot.remove(cu.g); delete tt.bang[h.id];
    this_spark(chanHero(h).clone().add(V(0, 1.2, 0)), 0xdffaff, 26);
  }
}
function datLua(h, on) {
  const cu = tt.lua[h.id];
  if (on && !cu) { const g = taoLua(); SK.vfxRoot.add(g); tt.lua[h.id] = { g, h }; }
  else if (!on && cu) { SK.vfxRoot.remove(cu.g); delete tt.lua[h.id]; }
}
function datDau(id) {
  if (tt.dauId === id) return;
  if (tt.dau) { SK.vfxRoot.remove(tt.dau); SK.vfxRoot.remove(tt.dau.userData.san); tt.dau = null; }
  tt.dauId = id;
  const h = id && anhHung(id);
  if (h) { tt.dau = taoDau(); SK.vfxRoot.add(tt.dau); SK.vfxRoot.add(tt.dau.userData.san); tt.dau.userData.h = h; }
}
function datGiap(on, no) {
  if (on && !tt.giap) {
    tt.giap = taoGiap(); tt.giap.scale.setScalar(0.01); SK.vfxRoot.add(tt.giap); tt.giap.userData.t = 0;
    this_spark(nguc(), 0xff8a2a, 50);
  } else if (!on && tt.giap) {
    if (no) { try { SK._spawnCelestialNova(nguc(), 0xffb347, 0xff4a12, 1.0, 0.8); } catch (e) {} this_spark(nguc(), 0xffb347, 60); }
    SK.vfxRoot.remove(tt.giap); tt.giap = null;
  }
}
function datSo(n) {
  if (n == null) { if (tt.so) { SK.vfxRoot.remove(tt.so); tt.so = null; } tt.soGia = null; return; }
  if (!tt.so) { veSo(n); tt.so = new T.Sprite(new T.SpriteMaterial({ map: tt.soTex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); tt.so.renderOrder = 50; SK.vfxRoot.add(tt.so); tt.soGia = n; tt.so.userData.nhip = 1; return; }
  if (tt.soGia !== n) { veSo(n); tt.soGia = n; tt.so.userData.nhip = 1; if (n <= 2) chopMan('#3a0010', 0.35); }
}
function this_spark(pos, mau, so) { try { SK._spawnSparks(pos, mau, so); } catch (e) {} }
function capNhatTrangThai(dt, tg) {
  Object.values(tt.bang).forEach(b => {
    b.t = Math.min(1, b.t + dt * 5);
    const p = chanHero(b.h); b.g.position.set(p.x, 0, p.z);
    b.g.scale.setScalar(0.01 + easeOut(b.t) * 0.99);
  });
  Object.values(tt.lua).forEach(l => {
    const p = chanHero(l.h); l.g.position.set(p.x, 0, p.z);
    l.g.userData.ngon.forEach(n => { const k = 0.75 + Math.sin(tg * 13 + n.userData.pha) * 0.25 + Math.sin(tg * 23 + n.userData.pha * 2) * 0.12; n.scale.set(1, k, 1); });
    l.g.rotation.y = tg * 0.8;
  });
  if (tt.dau) {
    const h = tt.dau.userData.h, p = chanHero(h);
    tt.dau.position.set(p.x, 3.6 + Math.sin(tg * 3.2) * 0.18, p.z);
    tt.dau.userData.vong.rotation.z = tg * 2.4;
    const san = tt.dau.userData.san; san.position.set(p.x, 0.08, p.z); san.rotation.z = -tg * 0.9;
    san.material.opacity = 0.45 + Math.sin(tg * 6) * 0.25;
  }
  if (tt.giap) {
    const sz = 3.1 * (TI_LE[SK.boss.phase] || 1);
    tt.giap.userData.t = Math.min(1, tt.giap.userData.t + dt * 3);
    tt.giap.scale.setScalar(sz * (0.01 + easeOut(tt.giap.userData.t) * 0.99) * (1 + Math.sin(tg * 4) * 0.025));
    tt.giap.position.copy(nguc()).add(V(0, -0.6, -1.0));
    tt.giap.userData.luoi.rotation.y = tg * 0.35; tt.giap.userData.luoi.rotation.x = tg * 0.18;
    tt.giap.userData.vo.material.opacity = 0.18 + Math.sin(tg * 7) * 0.06;
  }
  if (tt.so) {
    const nhip = tt.so.userData.nhip = Math.max(0, tt.so.userData.nhip - dt * 2.2);
    const gap = tt.soGia <= 2 ? 1 + Math.sin(tg * 10) * 0.08 : 1;
    tt.so.scale.setScalar(3.6 * (1 + nhip * 0.6) * gap);
    tt.so.position.copy(mieng()).add(V(0, 3.9, -1.5));
  }
}
function dongBo(t) {
  if (!t || !t.boss || !SK.boss || !SK.heroes) return;
  const ds = t.nguoiChoi || [], song = id => ds.find(x => x.id === id && x.mau > 0);
  const ketThuc = t.giaiDoan === 'thang' || t.giaiDoan === 'cho' || t.giaiDoan === 'gioi-thieu';
  SK.heroes.forEach(h => {
    const p = song(h.id);
    datBang(h, !ketThuc && !!(p && p.dongBang));
    datLua(h, !ketThuc && !!(p && p.biDot));
  });
  datDau(!ketThuc && t.boss.giaiDoan === 2 && song(t.boss.danhDau) ? t.boss.danhDau : null);
  datGiap(!ketThuc && !!t.boss.giapLua, !!(t.pheDanh && t.pheDanh.phaGiapLua));
  datSo(!ketThuc && t.boss.giaiDoan === 2 && t.boss.demNguoc != null ? t.boss.demNguoc : null);
}
SK._luatGiaiDoan = { dongBo, suKienLuat, tt };   // để thử nghiệm
function suKienLuat(t) {
  const tocDo = (SK.tocDo || 1), s = 1 / tocDo;
  if (t.giaiDoan === 'phe-danh' && t.pheDanh) {
    if (t.pheDanh.chanGiap) setTimeout(() => { this_spark(nguc(), 0xffb347, 40); try { SK._popDamage(nguc(), 'CHẶN', 'miss'); } catch (e) {} }, 1000 * s);
    if (t.pheDanh.phaGiapLua) setTimeout(() => hienTen('Phá giáp', '', 1300, 0xffd27a), 1100 * s);
  }
  if (t.giaiDoan === 'boss-danh' && t.bossDanh) {
    const bd = t.bossDanh;
    (bd.dot || []).forEach(d => { const h = anhHung(d.id); if (!h) return; const p = chanHero(h).clone().add(V(0, 2.2, 0)); try { SK._spawnRisingEmbers(p, 0xff6a24, 16); SK._popDamage(p, '-' + d.matMau, 'boss'); if (SK.onHeroHit) SK.onHeroHit(d.id, d.matMau); } catch (e) {} });
    if (bd.batGiapLua) setTimeout(() => hienTen('Giáp dung nham', 'Cần chiến kỹ để phá', 2200, 0xff6a24), (bd.chiuThuc === 'bung-no' ? 5200 : 2800) * s);
  }
}

/* ---------- Theo trạng thái trận: giữ hào quang tụ lực đúng lúc ---------- */
function theoDoi() {
  if (!window.Game || typeof window.Game.on !== 'function') return setTimeout(theoDoi, 300);
  window.Game.on('trangThai', t => {
    if (!t || !t.boss || !SK.boss) return;
    try {   // trạng thái luật giai đoạn: lúc boss, phe mình ra đòn thì đợi tới nhịp trúng đòn mới đổi
      tt.cuoi = t;
      const bd = t.bossDanh, khoa = t.giaiDoan + ':' + t.luot + ':' + (t.giaiDoan === 'boss-danh' && bd ? bd.chiuThuc : '');
      const tre = t.giaiDoan === 'boss-danh' ? (bd && bd.chiuThuc === 'bung-no' ? 4300 : bd && bd.chiuThuc === 'choang' ? 300 : 2300) : t.giaiDoan === 'phe-danh' ? 1150 : 0;
      if (khoa !== tt.khoaGD) {
        tt.khoaGD = khoa; clearTimeout(tt.hen);
        suKienLuat(t);
        if (tre) tt.hen = setTimeout(() => dongBo(tt.cuoi), tre / (SK.tocDo || 1)); else dongBo(t);
      } else if (!tre) dongBo(t);
    } catch (e) { console.error(e); }
    if (t.giaiDoan === 'boss-danh' && t.bossDanh && (t.bossDanh.chiuThuc === 'tu-luc' || t.bossDanh.chiuThuc === 'bung-no')) return;   // để chiêu tự bật, tắt hào quang đúng nhịp
    batTuLuc(!!t.boss.tuLuc && t.giaiDoan !== 'thang');
  });
}
theoDoi();
})();
