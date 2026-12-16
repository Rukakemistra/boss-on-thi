/* giao-dien.js · Chuẩn Honkai: Star Rail · Đội hình 5 quái (1 Boss + 4 Creep có chiêu riêng) · Phạm vi Đơn (1) / Khuếch tán (3) / Đánh lan (5) · Chọn mục tiêu trực tiếp trên 3D · Tuột máu Boss trực tiếp theo từng nhát chém */
(function () {
'use strict';

window.addEventListener('hashchange', () => location.reload());

const laGiaoVien = location.hash.includes('giao-vien');
const choiThu = location.hash.includes('demo');
const motNguoi = location.hash.includes('mot-nguoi');   // chơi 1 người trên chính điện thoại, không cần máy giáo viên
const tocDo = location.hash.includes('nhanh') ? 3 : 1;

if (!laGiaoVien) document.body.classList.add('student');

const SLOT_ORDER = ['m1', 'm2', 'boss', 'm3', 'm4'];

const $ = id => document.getElementById(id);
const el = {
  canvas: $('scene3d'),
  loadVeil: $('loading-veil'),
  loadFill: $('load-fill'),
  hitFlash: $('hit-flash'),
  impactFlash: $('impact-flash'),
  minionLayer: $('minion-layer'),
  dmgLayer: $('dmg-layer'),
  joinScreen: $('join-screen'),
  pvName: $('pv-name'),
  pvVai: $('pv-vai'),
  charStrip: $('char-strip'),
  inpName: $('inp-name'),
  btnJoin: $('btn-join'),
  btnMuteJoin: $('btn-mute-join'),
  btnCyclePartner: $('btn-cycle-partner'),
  btnGoDemo: $('btn-go-demo'),
  btnGoTeacherDemo: $('btn-go-teacher-demo'),
  btnGoTeacher: $('btn-go-teacher'),
  hud: $('hud'),
  connDot: $('conn-dot'),
  progressText: $('progress-text'),
  bossName: $('boss-name'),
  phaseDots: $('phase-dots'),
  bossShieldTag: $('boss-shield-tag'),
  bossToughFill: $('boss-tough-fill'),
  bossHpGhost: $('boss-hp-ghost'),
  bossHpFill: $('boss-hp-fill'),
  bossHpNum: $('boss-hp-num'),
  spBar: $('sp-bar'),
  btnStart: $('btn-start'),
  btnPause: $('btn-pause'),
  btnRestart: $('btn-restart'),
  btnReport: $('btn-report'),
  btnMute: $('btn-mute'),
  centerHint: $('center-hint'),
  waitActions: $('wait-actions'),
  btnWaitDemo: $('btn-wait-demo'),
  btnWaitBack: $('btn-wait-back'),
  diceStage: $('dice-stage'),
  diceCube: $('dice-cube'),
  diceCaption: $('dice-caption'),
  turnRibbon: $('turn-ribbon'),
  turnRibbonText: $('turn-ribbon-text'),
  cinemaBanner: $('cinema-banner'),
  cbTitle: $('cb-title'),
  cbSub: $('cb-sub'),
  cbActions: $('cb-actions'),
  reviewBox: $('review-box'),
  questionZone: $('question-zone'),
  qTimerFill: $('q-timer-fill'),
  qSec: $('q-sec'),
  qRevenge: $('q-revenge'),
  qDan: $('q-dan'),
  qText: $('q-text'),
  qChoices: $('q-choices'),
  ultChoiceZone: $('ult-choice-zone'),
  actionHint: $('action-hint'),
  ultStanceBar: $('ult-stance-bar'),
  btnStanceCancel: $('btn-stance-cancel'),
  btnStanceFire: $('btn-stance-fire'),
  hsrDeck: $('hsr-deck'),
  btnUseCombo: $('btn-use-combo'),
  lblComboName: $('lbl-combo-name'),
  btnUseNormal: $('btn-use-normal'),
  btnUseSkill: $('btn-use-skill'),
  btnUseUlt: $('btn-use-ult'),
  lblSkillName: $('lbl-skill-name'),
  lblSkillCost: $('lbl-skill-cost'),
  lblUltName: $('lbl-ult-name'),
  lblUltCost: $('lbl-ult-cost'),
  choiceTimerFill: $('choice-timer-fill'),
  partyBar: $('party-bar')
};

if (!laGiaoVien) document.querySelectorAll('.teacher-only').forEach(b => b.classList.add('hidden'));
if (choiThu && el.btnGoDemo) el.btnGoDemo.classList.add('hidden');
if (window.TAI_NGUYEN_PHU && window.TAI_NGUYEN_PHU.icons) {
  const ic = window.TAI_NGUYEN_PHU.icons;
  if ($('ico-normal') && ic.sword) $('ico-normal').src = ic.sword;
  if ($('ico-skill') && ic.fire) $('ico-skill').src = ic.fire;
  if ($('ico-ult') && ic.star) $('ico-ult').src = ic.star;
}

function timNV(id) { return (window.NHAN_VAT || []).find(x => x.id === id) || window.NHAN_VAT[0]; }
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function stripStars(s) { return String(s == null ? '' : s).replace(/\*\*(.+?)\*\*/g, '$1'); }
function formatBoldHtml(s) { return escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
function scopeLabel(sc) {
  if (sc === 'toan-san') return 'Đánh lan (5)';
  if (sc === 'khuech-tan') return 'Khuếch tán (3)';
  return 'Đơn thể';
}
function getActionScope(nv, loai) {
  if (loai === 'hop-kich') return 'toan-san';
  if (loai === 'chien-ky') return (nv && nv.chienKyPhamVi) || 'don';
  if (loai === 'chieu-cuoi') return (nv && nv.chieuCuoiPhamVi) || 'toan-san';
  return 'don';
}
function resolveTargets(scope, primaryId, aliveMinionIds) {
  const aliveSet = new Set(['boss', ...aliveMinionIds]);
  if (scope === 'toan-san') return SLOT_ORDER.filter(id => aliveSet.has(id));
  const center = aliveSet.has(primaryId) ? primaryId : 'boss';
  if (scope === 'khuech-tan') {
    const idx = SLOT_ORDER.indexOf(center);
    const out = [];
    if (idx > 0 && aliveSet.has(SLOT_ORDER[idx - 1])) out.push(SLOT_ORDER[idx - 1]);
    out.push(center);
    if (idx >= 0 && idx < SLOT_ORDER.length - 1 && aliveSet.has(SLOT_ORDER[idx + 1])) out.push(SLOT_ORDER[idx + 1]);
    return out;
  }
  return [center];
}

/* ==================== BỘ ĐIỀU KHIỂN CHƠI THỬ CHUẨN HSR (5 QUÁI · 3 PHẠM VI · CHIÊU CREEP · PHẢN CHẤN) ==================== */
function createHsrDemoEngine() {
  const LUAT = {
    coChienKy: true,
    thoiGianCau: 45,
    thoiGianDapAn: 2.5,
    thoiGianXucXac: 2.8,
    thoiGianChonDon: 16,
    thoiGianPheDanh: 3.1,
    thoiGianChieuCuoi: 5.4,
    thoiGianHopKich: 6.2,
    thoiGianBossDanh: 3.4,
    thoiGianGioiThieu: 4.2,
    thoiGianQuaGiaiDoan: 3.6,
    thuaChoiLaiSau: 5.0,
    giaiDoanBoss: [1600, 1600, 1600],
    bossDanhMot: [20, 30],
    bossDanhCa: [12, 20],
    tiLeDanhCa: 0.35,
    nangLuongToiDa: 3,
    diemChienKyToiDa: 5
  };

  const nghe = { trangThai: [], suKien: [], ketNoi: [] };
  const phat = (ten, ...a) => (nghe[ten] || []).forEach(f => { try { f(...a); } catch (e) { console.error(e); } });
  const tron = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ngauNhien = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
  const sao = o => JSON.parse(JSON.stringify(o));
  const cauHoi = () => Array.isArray(window.CAU_HOI) ? window.CAU_HOI : [];

  let S = null, kho = [], hoiLai = [], daHoi = new Set(), chon = {}, nhatKy = {};
  let conMs = 0, buocKe = null, tamDung = false, speed = 1, lastEvKey = '';
  let myId = null, myRole = 'hoc-sinh', botIds = [], botTimers = [];
  let teamShield = false, turnsLowCreep = 0;

  const ms = g => (g * 1000) / speed;
  const conDung = () => S.nguoiChoi.filter(p => p.mau > 0);
  const aliveMinions = () => (S.quaiNho || []).filter(m => m.mau > 0);

  function clearBotTimers() { botTimers.forEach(t => clearTimeout(t)); botTimers = []; }

  function spawnFullCreeps() {
    S.quaiNho = [
      { id: 'm1', loai: 'warrior', ten: 'Cốt Kiếm', mau: 125, mauToiDa: 125 },
      { id: 'm2', loai: 'mage',    ten: 'Cốt Pháp', mau: 115, mauToiDa: 115 },
      { id: 'm3', loai: 'mage',    ten: 'Cốt Pháp', mau: 115, mauToiDa: 115 },
      { id: 'm4', loai: 'warrior', ten: 'Cốt Kiếm', mau: 125, mauToiDa: 125 }
    ];
    turnsLowCreep = 0;
  }

  function makeStateOut() {
    if (!S) return null;
    const t = sao(S);
    delete t.qi; delete t.thuTu;
    if (t.giaiDoan === 'cau-hoi') { t.dapAn = null; t.nguoiChoi.forEach(p => { p.chon = null; p.dung = null; }); }
    t.toi = myId;
    return t;
  }

  function gui() {
    const out = makeStateOut();
    const key = S.gid + '|' + S.luot + '|' + S.giaiDoan + '|' + S.boss.giaiDoan;
    if (key !== lastEvKey) { lastEvKey = key; phat('suKien', { loai: S.giaiDoan }, out); }
    phat('trangThai', out);
    scheduleBots();
  }

  function sang(giaiDoan, giay, ke) {
    S.giaiDoan = giaiDoan;
    conMs = ms(giay);
    buocKe = ke;
    S.conLai = Math.ceil(giay);
    gui();
  }

  function resetMatch() {
    clearBotTimers();
    const gd0 = window.BOSS_THONG_TIN.giaiDoan[0];
    S = {
      gid: Math.random().toString(36).slice(2, 8),
      giaiDoan: 'cho',
      tamDung: false,
      nguoiChoi: [],
      boss: { giaiDoan: 0, tong: 3, mau: LUAT.giaiDoanBoss[0], mauToiDa: LUAT.giaiDoanBoss[0], sucBen: gd0.sucBenToiDa || 10, sucBenToiDa: gd0.sucBenToiDa || 10, biChoang: false },
      diemChienKy: 3,
      diemChienKyToiDa: LUAT.diemChienKyToiDa,
      quaiNho: [],
      luot: 0, cau: null, dapAn: null, conLai: 0, xucXac: null, choChon: null, pheDanh: null, bossDanh: null,
      daHoiHet: false, soCauDaHoi: 0, tongCau: cauHoi().length
    };
    kho = tron(cauHoi().map((_, i) => i));
    hoiLai = []; daHoi = new Set(); chon = {}; nhatKy = {};
    buocKe = null; conMs = 0; tamDung = false; teamShield = false; turnsLowCreep = 0;
    botIds = [];

    if (myRole === 'giao-vien') {
      addPlayer('bot1', 'An', 'barbarian');
      addPlayer('bot2', 'Bình', 'mage');
      botIds = ['bot1', 'bot2'];
      sang('cho', 1.6, batDauTran);
    } else {
      gui();
    }
  }

  function addPlayer(id, ten, nvId) {
    const nv = timNV(nvId);
    const old = S.nguoiChoi.find(p => p.id === id);
    if (old) {
      Object.assign(old, { ten, nhanVat: nv.id, mau: nv.mau, mauToiDa: nv.mau, tanCong: nv.tanCong });
      return old;
    }
    const p = {
      id, ten, nhanVat: nv.id, mau: nv.mau, mauToiDa: nv.mau, tanCong: nv.tanCong,
      // Trong chế độ Chơi thử, khởi đầu sẵn 2/3 năng lượng để trả lời đúng 1 câu là thử ngay Tuyệt kỹ & Hợp Kích!
      nangLuong: 2, nangLuongToiDa: LUAT.nangLuongToiDa,
      daTraLoi: false, chon: null, dung: null, dungTong: 0, satThuongTong: 0, ketNoi: true
    };
    S.nguoiChoi.push(p);
    return p;
  }

  function layCau() {
    if (kho.length) return { i: kho.shift(), phucThu: false };
    if (hoiLai.length) return { i: hoiLai.shift(), phucThu: true };
    kho = tron(cauHoi().map((_, i) => i));
    return { i: kho.shift(), phucThu: false };
  }

  function batDauTran() {
    if (S.giaiDoan !== 'cho' || S.nguoiChoi.length < 1) return;
    sang('gioi-thieu', LUAT.thoiGianGioiThieu, cauMoi);
  }

  function cauMoi() {
    const picked = layCau(), i = picked.i, q = cauHoi()[i];
    if (!q) return;
    S.luot++; S.qi = i;
    if (S.luot === 1) {
      spawnFullCreeps();
    } else if (aliveMinions().length <= 1) {
      turnsLowCreep++;
      if (turnsLowCreep >= 2) spawnFullCreeps();
    }
    let thuTu = q.d.map((_, k) => k);
    if (q.loai === 'tn') thuTu = tron(thuTu);
    S.thuTu = thuTu;
    S.cau = {
      so: S.luot,
      loai: q.loai,
      dan: stripStars(q.dan || ''),
      danHtml: formatBoldHtml(q.dan || ''),
      noiDung: stripStars(q.h),
      noiDungHtml: formatBoldHtml(q.h),
      phucThu: !!picked.phucThu,
      luaChon: thuTu.map(k => q.d[k]),
      goc: q.goc || ''
    };
    S.dapAn = null; S.xucXac = null; S.choChon = null; S.pheDanh = null; S.bossDanh = null;
    chon = {}; S.nguoiChoi.forEach(p => { p.daTraLoi = false; p.chon = null; p.dung = null; });
    sang('cau-hoi', LUAT.thoiGianCau, chotCau);
  }

  function chotCau() {
    if (S.giaiDoan !== 'cau-hoi') return;
    const q = cauHoi()[S.qi], dung = S.thuTu.indexOf(q.dung);
    S.dapAn = dung;
    let coSai = false;
    S.nguoiChoi.forEach(p => {
      p.chon = (p.id in chon) ? chon[p.id] : null;
      p.dung = p.chon === dung;
      if (p.dung) {
        p.dungTong++;
        p.chuoiDung = (p.chuoiDung || 0) + 1;
        p.nangLuong = Math.min(LUAT.nangLuongToiDa, p.nangLuong + 1);
      } else {
        p.chuoiDung = 0;
        coSai = true;
      }
      (nhatKy[p.id] = nhatKy[p.id] || []).push({ goc: q.goc, cau: stripStars(q.h), chon: p.chon == null ? null : S.cau.luaChon[p.chon], dapAn: q.d[q.dung], dung: p.dung });
    });
    if (coSai && !hoiLai.includes(S.qi)) hoiLai.push(S.qi);
    daHoi.add(S.qi); S.soCauDaHoi = daHoi.size; S.daHoiHet = daHoi.size >= cauHoi().length;
    sang('dap-an', coSai ? 3.8 : 1.6, tungXucXac);
  }

  function tungXucXac() {
    const ds = conDung();
    if (!ds.length) return;
    let mat = 1 + Math.floor(Math.random() * 6);
    let p = S.nguoiChoi[(mat % 2 === 1) ? 0 : 1] || S.nguoiChoi[0];
    if (myRole === 'hoc-sinh' && S.luot === 1 && myId) {
      const me = S.nguoiChoi.find(x => x.id === myId);
      if (me && me.mau > 0) {
        p = me;
        const le = S.nguoiChoi.indexOf(me) === 0;
        if ((mat % 2 === 1) !== le) mat = mat === 6 ? 5 : mat + 1;
      }
    }
    if (!ds.includes(p)) {
      p = ds[0];
      const le = S.nguoiChoi.indexOf(p) === 0;
      if ((mat % 2 === 1) !== le) mat = mat === 6 ? 5 : mat + 1;
    }
    const dongTam = S.nguoiChoi.length >= 2 && S.nguoiChoi.every(x => x.dung);
    S.xucXac = { mat, id: p.id, dongTam };
    sang('xuc-xac', 2.2, () => {
      if (p.mau <= 0) return raDon(p, 'hut', 'boss');
      const canUlt = p.nangLuong >= LUAT.nangLuongToiDa;
      const canCombo = S.nguoiChoi.length >= 2 && S.nguoiChoi.every(x => x.mau > 0 && x.nangLuong >= LUAT.nangLuongToiDa);
      if (!p.dung && !canUlt) return raDon(p, 'hut', 'boss');
      S.choChon = {
        id: p.id,
        coTheDanh: !!p.dung,
        coTheChienKy: !!p.dung && S.diemChienKy > 0,
        coTheTuyetKy: canUlt,
        coTheHopKich: canCombo
      };
      sang('chon-don', LUAT.thoiGianChonDon, () => raDon(p, p.dung ? 'thuong' : 'hut', 'boss'));
    });
  }

  function applyDamageToBoss(rawAmt, ignoreShield) {
    let amt = Math.max(0, Math.round(rawAmt));
    if (!ignoreShield) {
      const aliveC = aliveMinions().length;
      amt = Math.round(amt * Math.max(0.52, 1 - aliveC * 0.12));
    }
    amt = Math.min(amt, S.boss.mau);
    if (S.boss.giaiDoan + 1 >= S.boss.tong && !S.daHoiHet && S.boss.mau > 1) amt = Math.min(amt, S.boss.mau - 1);
    S.boss.mau = Math.max(0, S.boss.mau - amt);
    return amt;
  }

  function raDon(p, loai, mucTieu) {
    S.choChon = null;
    const nv = timNV(p.nhanVat);
    const aliveIds = aliveMinions().map(m => m.id);
    const scope = getActionScope(nv, loai);
    const primary = (mucTieu && (mucTieu === 'boss' || aliveIds.includes(mucTieu))) ? mucTieu : 'boss';
    const targets = resolveTargets(scope, primary, aliveIds);

    const bossMauTruoc = S.boss.mau;
    const bossSucBenTruoc = S.boss.sucBen;
    let phaVo = false, hoiMau = 0, batKhien = false, toughDmg = 0, hopKichInfo = null;

    if (loai === 'hut') {
      S.pheDanh = { id: p.id, loai: 'hut', mucTieu: 'boss', satThuong: 0, bossMauTruoc, bossMauSauDon: bossMauTruoc, bossMauCuoi: bossMauTruoc, bossSucBenTruoc };
      return sang('phe-danh', 2.0, sauPheDanh);
    }

    const aliveBeforeIds = aliveIds.slice();
    const mucTieuTrung = [];
    let mainDmgShow = 0;

    if (loai === 'hop-kich') {
      const p1 = S.nguoiChoi[0] || p;
      const p2 = S.nguoiChoi[1] || p;
      hopKichInfo = window.timHopKich ? window.timHopKich(p1.nhanVat, p2.nhanVat) : { ten: 'Hợp Kích', kieu: 'tinh-kiem-giang-lam', nhanSatThuong: 2.7, themPhaGiap: 2 };
      S.nguoiChoi.forEach(hr => { hr.nangLuong = 0; });
      if (hopKichInfo.khien) { teamShield = true; batKhien = true; }
      if (hopKichInfo.hoiMau > 0) {
        hoiMau = hopKichInfo.hoiMau;
        S.nguoiChoi.forEach(hr => { if (hr.mau > 0) hr.mau = Math.min(hr.mauToiDa, hr.mau + hoiMau); });
      }
      if (hopKichInfo.hoanSP > 0) {
        S.diemChienKy = Math.min(LUAT.diemChienKyToiDa, S.diemChienKy + hopKichInfo.hoanSP);
      }
      const combinedAtk = (p1.tanCong || 100) + (p2.tanCong || 100);
      targets.forEach(tid => {
        if (tid === 'boss') {
          const d = applyDamageToBoss(combinedAtk * (hopKichInfo.nhanSatThuong || 2.7), false);
          toughDmg += 6 + (hopKichInfo.themPhaGiap || 0);
          mainDmgShow = d;
          mucTieuTrung.push({ id: 'boss', satThuong: d, chinh: true });
        } else {
          const m = S.quaiNho.find(x => x.id === tid);
          if (!m || m.mau <= 0) return;
          const d = Math.min(m.mau, 360);
          m.mau = Math.max(0, m.mau - d);
          mucTieuTrung.push({ id: m.id, satThuong: d, chinh: false });
        }
      });
    } else if (loai === 'thuong') {
      S.diemChienKy = Math.min(LUAT.diemChienKyToiDa, S.diemChienKy + 1);
      if (primary === 'boss') {
        const d = applyDamageToBoss(p.tanCong, false);
        mainDmgShow = d; toughDmg = 1;
        mucTieuTrung.push({ id: 'boss', satThuong: d, chinh: true });
      } else {
        const m = S.quaiNho.find(x => x.id === primary);
        const d = Math.min(m.mau, Math.round(p.tanCong * 1.15));
        m.mau = Math.max(0, m.mau - d);
        mainDmgShow = d;
        mucTieuTrung.push({ id: m.id, satThuong: d, chinh: true });
      }
    } else if (loai === 'chien-ky') {
      if (S.diemChienKy <= 0) return raDon(p, 'thuong', primary);
      S.diemChienKy = Math.max(0, S.diemChienKy - 1);
      if (nv.chienKyLoai === 'khien') { teamShield = true; batKhien = true; }
      if (nv.chienKyLoai === 'hoi-mau') {
        hoiMau = 65;
        S.nguoiChoi.forEach(hr => { if (hr.mau > 0) hr.mau = Math.min(hr.mauToiDa, hr.mau + hoiMau); });
      }
      targets.forEach(tid => {
        const isMain = (scope === 'toan-san') ? (tid === 'boss') : (tid === primary);
        const baseMult = scope === 'don' ? (nv.chienKyLoai === 'don' ? 1.8 : 1.4)
          : scope === 'khuech-tan' ? (isMain ? 1.45 : 0.95)
          : 1.25;
        if (tid === 'boss') {
          const d = applyDamageToBoss(p.tanCong * baseMult, false);
          toughDmg += (scope === 'don' && nv.chienKyLoai === 'don') ? 3 : 2;
          if (isMain || !mainDmgShow) mainDmgShow = d;
          mucTieuTrung.push({ id: 'boss', satThuong: d, chinh: isMain });
        } else {
          const m = S.quaiNho.find(x => x.id === tid);
          if (!m || m.mau <= 0) return;
          const d = Math.min(m.mau, Math.round(p.tanCong * baseMult * 1.15));
          m.mau = Math.max(0, m.mau - d);
          if (isMain) mainDmgShow = d;
          mucTieuTrung.push({ id: m.id, satThuong: d, chinh: isMain });
        }
      });
    } else if (loai === 'chieu-cuoi') {
      p.nangLuong = 0;
      targets.forEach(tid => {
        const isMain = (scope === 'toan-san') ? (tid === 'boss') : (tid === primary);
        const mult = scope === 'don' ? 3.5 : scope === 'khuech-tan' ? (isMain ? 3.0 : 2.0) : 2.8;
        if (tid === 'boss') {
          const d = applyDamageToBoss(p.tanCong * mult, false);
          toughDmg += 4;
          if (isMain || !mainDmgShow) mainDmgShow = d;
          mucTieuTrung.push({ id: 'boss', satThuong: d, chinh: isMain });
        } else {
          const m = S.quaiNho.find(x => x.id === tid);
          if (!m || m.mau <= 0) return;
          const d = Math.min(m.mau, Math.round(p.tanCong * mult));
          m.mau = Math.max(0, m.mau - d);
          if (isMain) mainDmgShow = d;
          mucTieuTrung.push({ id: m.id, satThuong: d, chinh: isMain });
        }
      });
    }

    const bossMauSauDon = S.boss.mau;

    // Creep bị hạ -> kích nổ PHẢN CHẤN (-140 máu Boss, -1 sức bền, +1✦ SP mỗi con!)
    let killedCreeps = 0;
    aliveBeforeIds.forEach(id => {
      const m = S.quaiNho.find(x => x.id === id);
      if (m && m.mau <= 0) killedCreeps++;
    });
    if (killedCreeps > 0) {
      const chainDmg = applyDamageToBoss(140 * killedCreeps, true);
      p.satThuongTong += chainDmg;
      toughDmg += killedCreeps;
      S.diemChienKy = Math.min(LUAT.diemChienKyToiDa, S.diemChienKy + killedCreeps);
    }

    if (toughDmg > 0 && !S.boss.biChoang && S.boss.mau > 0) {
      S.boss.sucBen = Math.max(0, S.boss.sucBen - toughDmg);
      if (S.boss.sucBen === 0) {
        phaVo = true;
        S.boss.biChoang = true;
        const brkDmg = applyDamageToBoss(120, true);
        p.satThuongTong += brkDmg;
      }
    }

    p.satThuongTong += mucTieuTrung.reduce((sum, x) => sum + x.satThuong, 0);
    S.pheDanh = {
      id: p.id, loai, phamVi: scope, mucTieu: primary, mucTieuTrung, hopKich: hopKichInfo,
      satThuong: mainDmgShow, phaVoSucBen: phaVo, hoiMau, batKhien, gietCreep: killedCreeps,
      bossMauTruoc, bossMauSauDon, bossMauCuoi: S.boss.mau, bossSucBenTruoc
    };
    const dur = loai === 'hop-kich' ? LUAT.thoiGianHopKich : loai === 'chieu-cuoi' ? LUAT.thoiGianChieuCuoi : LUAT.thoiGianPheDanh;
    sang('phe-danh', dur, sauPheDanh);
  }

  function sauPheDanh() {
    if (S.boss.mau <= 0) {
      if (S.boss.giaiDoan + 1 >= S.boss.tong) return sang('thang', 1, () => {});
      return sang('qua-giai-doan', LUAT.thoiGianQuaGiaiDoan, () => {
        const nextP = S.boss.giaiDoan + 1;
        const gd = window.BOSS_THONG_TIN.giaiDoan[nextP] || window.BOSS_THONG_TIN.giaiDoan[0];
        S.boss = { giaiDoan: nextP, tong: S.boss.tong, mau: LUAT.giaiDoanBoss[nextP], mauToiDa: LUAT.giaiDoanBoss[nextP], sucBen: gd.sucBenToiDa || 12, sucBenToiDa: gd.sucBenToiDa || 12, biChoang: false };
        S.nguoiChoi.forEach(p => { p.mau = p.mauToiDa; });
        spawnFullCreeps();
        cauMoi();
      });
    }
    bossDanh();
  }

  function bossDanh() {
    const ds = conDung();
    if (!ds.length) return;
    const bossMauTruocHoi = S.boss.mau;
    const mult = teamShield ? 0.5 : 1.0;
    teamShield = false;

    // Chiêu riêng của từng Creep còn sống: 2 Cốt Kiếm luôn chia đều đánh 2 học sinh (nếu cả 2 còn đứng) để không chồng lên nhau!
    const quaiHanhDong = [];
    let warriorIdx = 0;
    aliveMinions().forEach(m => {
      const aliveH = conDung();
      if (!aliveH.length) return;
      const targetH = m.loai === 'warrior'
        ? aliveH[warriorIdx++ % aliveH.length]
        : aliveH[Math.floor(Math.random() * aliveH.length)];
      if (m.loai === 'warrior') {
        const d = Math.min(targetH.mau, Math.max(4, Math.round(12 * mult)));
        targetH.mau -= d;
        quaiHanhDong.push({ id: m.id, loai: 'warrior', tenChiu: 'Xung Kích', mucTieuHeroId: targetH.id, matMau: d, hoiMauBoss: 0 });
      } else {
        const d = Math.min(targetH.mau, Math.max(3, Math.round(10 * mult)));
        targetH.mau -= d;
        const healB = Math.min(45, S.boss.mauToiDa - S.boss.mau);
        S.boss.mau = Math.min(S.boss.mauToiDa, S.boss.mau + healB);
        quaiHanhDong.push({ id: m.id, loai: 'mage', tenChiu: 'Hắc Cầu', mucTieuHeroId: targetH.id, matMau: d, hoiMauBoss: healB });
      }
    });

    if (S.boss.biChoang) {
      S.boss.biChoang = false;
      S.boss.sucBen = S.boss.sucBenToiDa;
      S.bossDanh = { kieu: 'mot', chiuThuc: 'choang', trung: [], quaiHanhDong, bossMauTruocHoi };
      return sang('boss-danh', quaiHanhDong.length ? 2.8 : 2.0, cauMoi);
    }

    const aliveForBoss = conDung();
    const ca = aliveForBoss.length > 1 && Math.random() < LUAT.tiLeDanhCa;
    const trung = aliveForBoss.length ? (ca ? aliveForBoss : [aliveForBoss[Math.floor(Math.random() * aliveForBoss.length)]]).map(p => {
      const raw = ngauNhien(ca ? LUAT.bossDanhCa : LUAT.bossDanhMot);
      const mat = Math.min(p.mau, Math.max(4, Math.round(raw * mult)));
      p.mau -= mat;
      return { id: p.id, matMau: mat, guc: p.mau <= 0 };
    }) : [];
    const chiu = ca ? (S.boss.giaiDoan >= 1 ? 'long-tuc' : 'quet-duoi') : 'can';
    S.bossDanh = { kieu: ca ? 'ca' : 'mot', chiuThuc: chiu, trung, quaiHanhDong, bossMauTruocHoi };
    sang('boss-danh', quaiHanhDong.length ? LUAT.thoiGianBossDanh : 2.5, () => {
      if (!conDung().length) return sang('thua', LUAT.thuaChoiLaiSau, () => {
        S.boss.mau = S.boss.mauToiDa;
        S.boss.sucBen = S.boss.sucBenToiDa;
        S.boss.biChoang = false;
        S.nguoiChoi.forEach(p => { p.mau = p.mauToiDa; p.nangLuong = 0; });
        cauMoi();
      });
      cauMoi();
    });
  }

  function scheduleBots() {
    if (!S || tamDung) return;
    if (S.giaiDoan === 'cau-hoi' && S.cau) {
      const q = cauHoi()[S.qi];
      const dung = q ? S.thuTu.indexOf(q.dung) : 0;
      botIds.forEach((bid, idx) => {
        if (bid in chon) return;
        const p = S.nguoiChoi.find(x => x.id === bid);
        if (!p || p.daTraLoi) return;
        const cauSo = S.cau.so;
        botTimers.push(setTimeout(() => {
          if (!S || S.giaiDoan !== 'cau-hoi' || !S.cau || S.cau.so !== cauSo || (bid in chon)) return;
          // Lượt 1 ở #demo bạn AI luôn trả lời đúng để đủ 3/3 năng lượng thử ngay Hợp Kích!
          const acc = (S.luot === 1) ? 1.0 : 0.8;
          const a = Math.random() < acc ? dung : Math.floor(Math.random() * S.cau.luaChon.length);
          chon[bid] = a;
          p.daTraLoi = true;
          gui();
          if (S.nguoiChoi.every(x => x.id in chon) && conMs > ms(0.55)) conMs = ms(0.55);
        }, (450 + idx * 550 + Math.random() * 650) / speed));
      });
    } else if (S.giaiDoan === 'chon-don' && S.choChon && botIds.includes(S.choChon.id)) {
      const bid = S.choChon.id;
      const luot = S.luot;
      botTimers.push(setTimeout(() => {
        if (!S || S.giaiDoan !== 'chon-don' || S.luot !== luot || !S.choChon || S.choChon.id !== bid) return;
        const p = S.nguoiChoi.find(x => x.id === bid);
        if (!p) return;
        const alive = aliveMinions();
        const target = alive.length ? alive[0].id : 'boss';
        let act = 'thuong';
        if (S.choChon.coTheHopKich) act = 'hop-kich';
        else if (S.choChon.coTheTuyetKy) act = 'chieu-cuoi';
        else if (S.choChon.coTheChienKy && (S.diemChienKy >= 2 || alive.length >= 2)) act = 'chien-ky';
        else if (!S.choChon.coTheDanh) act = 'hut';
        buocKe = null;
        raDon(p, act, target);
      }, 1150 / speed));
    }
  }

  setInterval(() => {
    if (!S || tamDung || !buocKe) return;
    conMs -= 250;
    const giay = Math.max(0, Math.ceil((conMs * speed) / 1000));
    if ((S.giaiDoan === 'cau-hoi' || S.giaiDoan === 'chon-don') && giay !== S.conLai) {
      S.conLai = giay;
      gui();
    }
    if (conMs <= 0) { const f = buocKe; buocKe = null; f(); }
  }, 250);

  return {
    get toi() { return myId; },
    luat: sao(LUAT),
    init(o) {
      myRole = (o && o.vaiTro) || 'hoc-sinh';
      speed = (o && o.tocDo > 0) ? o.tocDo : 1;
      if (myRole === 'hoc-sinh') myId = 'me_demo';
      phat('ketNoi', true);
      resetMatch();
    },
    thamGia(ten, nvId, partnerNvId) {
      if (!myId || !S) return;
      addPlayer(myId, ten || 'Học trò', nvId);
      if (S.nguoiChoi.length < 2) {
        const botNv = partnerNvId || (nvId === 'mage' ? 'knight' : 'mage');
        addPlayer('bot_friend', 'Minh', botNv);
        botIds = ['bot_friend'];
      }
      if (S.giaiDoan === 'cho') sang('cho', 1.1, batDauTran);
      else gui();
    },
    daThamGia() { return !!(S && myId && S.nguoiChoi.some(p => p.id === myId)); },
    traLoi(idx) {
      if (!S || S.giaiDoan !== 'cau-hoi' || !myId || (myId in chon)) return;
      const p = S.nguoiChoi.find(x => x.id === myId);
      if (!p) return;
      chon[myId] = Number(idx);
      p.daTraLoi = true;
      gui();
      if (S.nguoiChoi.every(x => x.id in chon) && conMs > ms(0.55)) conMs = ms(0.55);
    },
    chonDon(loai, mucTieu) {
      if (!S || S.giaiDoan !== 'chon-don' || !S.choChon || S.choChon.id !== myId) return;
      const p = S.nguoiChoi.find(x => x.id === myId);
      if (!p) return;
      if (loai === 'hop-kich' && !S.choChon.coTheHopKich) return;
      if (loai === 'chieu-cuoi' && !S.choChon.coTheTuyetKy) return;
      if (loai === 'chien-ky' && !S.choChon.coTheChienKy) return;
      buocKe = null;
      raDon(p, loai === 'thuong' && !S.choChon.coTheDanh ? 'hut' : loai, mucTieu || 'boss');
    },
    batDau() { if (S && S.giaiDoan === 'cho') { buocKe = null; batDauTran(); } },
    tamDung() { tamDung = !tamDung; if (S) { S.tamDung = tamDung; gui(); } return tamDung; },
    choiLai() { resetMatch(); },
    baoCao() {
      const D = new Date();
      let out = 'ĐÁNH BOSS ÔN HÓA · ' + D.toLocaleDateString('vi-VN') + '\n\n';
      (S ? S.nguoiChoi : []).forEach(p => {
        const ds = nhatKy[p.id] || [];
        out += p.ten + ': đúng ' + ds.filter(x => x.dung).length + '/' + ds.length + ' câu, gây ' + p.satThuongTong + ' sát thương\n';
        ds.filter(x => !x.dung).forEach(x => { out += '  - Sai (' + x.goc + '): ' + x.cau + ' | chọn: ' + (x.chon == null ? 'không trả lời' : x.chon) + ' | đúng: ' + x.dapAn + '\n'; });
        out += '\n';
      });
      return out;
    },
    trangThai() { return makeStateOut(); },
    on(ten, f) { if (nghe[ten] && typeof f === 'function') nghe[ten].push(f); }
  };
}

const useHsrDemo = choiThu && !(window.Game && window.Game.luat && window.Game.luat.coChienKy);
const ActiveGame = useHsrDemo ? createHsrDemoEngine() : window.Game;

/* ==================== TRẠNG THÁI GIAO DIỆN & TUỘT MÁU BOSS TRỰC TIẾP ==================== */
let selectedNvId = (window.NHAN_VAT && window.NHAN_VAT[0]) ? window.NHAN_VAT[0].id : 'knight';
let partnerNvIdx = 2; // Mặc định đồng đội ở #demo là Pháp Sư (bấm đổi được cả 6 class để thử trọn 15 Hợp Kích!)
let myPickedChoice = null;
let myPickedQuestionNo = -1;
let myJoinedLocally = false;
let armedAction = 'thuong';   // 'thuong' | 'chien-ky' | 'chieu-cuoi'
let selectedTarget = 'boss';  // 'boss' | 'm1' | 'm2' | 'm3' | 'm4'
let diceTimers = [];
let bannerTimer = null;
let impactFlashTimer = null;
let lastState = null;

// Giữ thanh máu Boss đứng ở giá trị TRƯỚC ĐÒN và chỉ tuột dần đúng khoảnh khắc vũ khí/phép chạm trúng!
const bossVis = {
  frozen: false,
  initialized: false,
  hpFrom: 0,
  hpAfterHit: 0,
  hpFinal: 0,
  hpShown: 0,
  hpMax: 1,
  ghostPct: 100,
  ghostTimer: null,
  barHitTimer: null,
  toughFrom: 10,
  toughTarget: 10,
  toughMax: 10
};
const localStreak = {};     // chuỗi đúng theo id (dùng khi engine chưa có p.chuoiDung)
const myWrongLog = [];      // danh sách câu bé trả lời sai để ôn gọn lúc kết trận
let lastLoggedQNo = -1;
let pendingAfterHits = null;

function veSucBen(val, max) {
  const f = el.bossToughFill; if (!f) return;
  const n = Math.max(1, Math.round(max)), con = Math.max(0, Math.round(val));
  if (f.childElementCount !== n) { f.textContent = ''; for (let i = 0; i < n; i++) { const k = document.createElement('i'); k.className = 'sb-khuc'; f.appendChild(k); } }
  for (let i = 0; i < n; i++) f.children[i].classList.toggle('mat', i >= con);
}
window.__veSucBen = veSucBen;   // để chạy thử

function applyBossBarVisual(hpVal, hpMax, toughVal, toughMax, popKind) {
  const prevShown = bossVis.hpShown;
  bossVis.hpShown = Math.max(0, Math.round(hpVal));
  const pct = Math.max(0, Math.min(100, (bossVis.hpShown / Math.max(1, hpMax)) * 100));
  const tPct = Math.max(0, Math.min(100, (toughVal / Math.max(1, toughMax)) * 100));
  el.bossHpNum.textContent = String(bossVis.hpShown);
  el.bossHpFill.style.width = pct + '%';
  veSucBen(toughVal, toughMax);   // (Claude 16/12) từng khúc cố định, mất khúc nào tắt khúc đó, không co cả thanh

  if (el.bossHpGhost) {
    if (pct < bossVis.ghostPct - 0.05) {
      // Giữ vệt đỏ-vàng ở mức máu TRƯỚC ĐÒN trong lúc liên kích nổ liên tiếp, rồi quét trượt cực đã sau khi dứt đòn!
      if (bossVis.ghostTimer) clearTimeout(bossVis.ghostTimer);
      el.bossHpGhost.style.transition = 'none';
      el.bossHpGhost.style.width = bossVis.ghostPct + '%';
      bossVis.ghostTimer = setTimeout(() => {
        bossVis.ghostPct = pct;
        el.bossHpGhost.style.transition = 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
        el.bossHpGhost.style.width = pct + '%';
      }, 420);
    } else if (pct > bossVis.ghostPct || !popKind) {
      if (bossVis.ghostTimer) { clearTimeout(bossVis.ghostTimer); bossVis.ghostTimer = null; }
      bossVis.ghostPct = pct;
      el.bossHpGhost.style.transition = 'none';
      el.bossHpGhost.style.width = pct + '%';
    }
  }

  if (popKind) {
    el.bossHpNum.classList.remove('hit', 'heal');
    void el.bossHpNum.offsetWidth;
    el.bossHpNum.classList.add(popKind);
    setTimeout(() => el.bossHpNum.classList.remove(popKind), 180);

    if (popKind === 'hit' && bossVis.hpShown < prevShown) {
      const hud = $('boss-hud');
      if (hud) {
        if (bossVis.barHitTimer) clearTimeout(bossVis.barHitTimer);
        hud.classList.remove('bar-hit');
        void hud.offsetWidth;
        hud.classList.add('bar-hit');
        bossVis.barHitTimer = setTimeout(() => hud.classList.remove('bar-hit'), 170);
      }
    }
  }
}

const hsrFallback = { sp: 3, spMax: 5, tough: 10, toughMax: 10, minions: [] };
function resetFallbackTough(phaseIdx) {
  const gd = window.BOSS_THONG_TIN.giaiDoan[phaseIdx || 0] || window.BOSS_THONG_TIN.giaiDoan[0];
  hsrFallback.toughMax = gd.sucBenToiDa || 10;
  hsrFallback.tough = hsrFallback.toughMax;
}
function getSP(t) {
  const ok = t && typeof t.diemChienKy === 'number';
  return { val: ok ? t.diemChienKy : hsrFallback.sp, max: ok ? (t.diemChienKyToiDa || 5) : hsrFallback.spMax };
}
function getTough(t) {
  const ok = t && t.boss && typeof t.boss.sucBen === 'number';
  return { val: ok ? t.boss.sucBen : hsrFallback.tough, max: ok ? (t.boss.sucBenToiDa || 10) : hsrFallback.toughMax };
}
function getMinions(t) { return (t && Array.isArray(t.quaiNho)) ? t.quaiNho : hsrFallback.minions; }

/* ==================== ÂM THANH & ĐIỀU HƯỚNG ==================== */
function updateMuteLabels() {
  const icon = window.AmThanh.dangTat() ? '🔇' : '🔊';
  el.btnMute.textContent = icon;
  el.btnMuteJoin.textContent = icon;
}
function toggleMute() {
  window.AmThanh.moKhoa();
  window.AmThanh.batTat();
  updateMuteLabels();
}
el.btnMute.addEventListener('click', toggleMute);
el.btnMuteJoin.addEventListener('click', toggleMute);
updateMuteLabels();

if (el.btnGoDemo) el.btnGoDemo.addEventListener('click', () => { location.hash = 'demo'; });
if (el.btnGoTeacherDemo) el.btnGoTeacherDemo.addEventListener('click', () => { location.hash = 'giao-vien-demo'; });
if (el.btnGoTeacher) el.btnGoTeacher.addEventListener('click', () => { location.hash = 'giao-vien'; });
if (el.btnCyclePartner && choiThu && !laGiaoVien) {
  const refreshPartnerBtn = () => {
    const pNv = (window.NHAN_VAT || [])[partnerNvIdx] || window.NHAN_VAT[0];
    el.btnCyclePartner.textContent = `Đồng đội: ${pNv.ten} ↻`;
  };
  el.btnCyclePartner.classList.remove('hidden');
  refreshPartnerBtn();
  el.btnCyclePartner.addEventListener('click', () => {
    window.AmThanh.click();
    partnerNvIdx = (partnerNvIdx + 1) % (window.NHAN_VAT || []).length;
    refreshPartnerBtn();
  });
}
if (el.btnWaitDemo) el.btnWaitDemo.addEventListener('click', () => { location.hash = 'demo'; });
if (el.btnWaitBack) el.btnWaitBack.addEventListener('click', () => {
  myJoinedLocally = false;
  el.waitActions.classList.add('hidden');
  el.centerHint.classList.add('hidden');
  el.hud.classList.add('hidden');
  el.joinScreen.classList.remove('hidden');
  if (window.SanKhau.ready) window.SanKhau.cheDoChonNhanVat(selectedNvId);
});

/* ==================== MÀN CHỌN NHÂN VẬT ==================== */
function buildCharSelector() {
  el.charStrip.innerHTML = '';
  (window.NHAN_VAT || []).forEach(nv => {
    const btn = document.createElement('button');
    btn.className = 'char-tab' + (nv.id === selectedNvId ? ' sel' : '');
    btn.style.setProperty('--tab-col', nv.mauSac);
    btn.textContent = nv.ten;
    btn.addEventListener('click', () => {
      window.AmThanh.click();
      selectHeroPreview(nv.id);
    });
    el.charStrip.appendChild(btn);
  });
  updateHeroPreviewText(selectedNvId);
}
const BT = () => window.BIEU_TUONG || {};
function updateHeroPreviewText(nvId) {
  const nv = timNV(nvId);
  el.pvName.textContent = nv.ten;
  const info = $('pv-info');
  if (info) {
    const mau = ['basic', 'skill', 'ult'];
    info.innerHTML = `<div class="pv-chieu">` +
      (nv.baChieu || []).map((c, i) => `<div class="pv-c ${mau[i]}"><img src="${BT()[c.icon] || ''}" alt=""><b>${escapeHtml(c.ten)}</b><span>${escapeHtml(c.mo)}</span></div>`).join('') + '</div>';
  }
  Array.from(el.charStrip.children).forEach((b, i) => b.classList.toggle('sel', window.NHAN_VAT[i].id === nvId));
}
function selectHeroPreview(nvId) {
  selectedNvId = nvId;
  updateHeroPreviewText(nvId);
  if (window.SanKhau.ready) window.SanKhau.cheDoChonNhanVat(nvId);
}

try {
  const savedName = localStorage.getItem('bosshoa-name');
  if (savedName) el.inpName.value = savedName;
} catch (e) {}

el.btnJoin.addEventListener('click', () => {
  window.AmThanh.moKhoa();
  window.AmThanh.click();
  const ten = (el.inpName.value || '').trim() || 'Học trò';
  try { localStorage.setItem('bosshoa-name', ten); } catch (e) {}
  myJoinedLocally = true;

  const pNv = (window.NHAN_VAT || [])[partnerNvIdx];
  ActiveGame.thamGia(ten, selectedNvId, pNv ? pNv.id : null);
  window.AmThanh.batNhacNen(0);
  el.joinScreen.classList.add('hidden');
  el.hud.classList.remove('hidden');

  const st = ActiveGame.trangThai();
  if (st) {
    renderState(st);
  } else {
    const nv = timNV(selectedNvId);
    const localPlayer = { id: ActiveGame.toi, ten, nhanVat: selectedNvId, mau: nv.mau, mauToiDa: nv.mau, nangLuong: 0, nangLuongToiDa: 3, daTraLoi: false, ketNoi: true };
    if (window.SanKhau.ready) {
      window.SanKhau.cheDoChienDau([localPlayer], 0);
      window.SanKhau.datMayQuayMacDinh();
    }
    renderParty({ giaiDoan: 'cho', nguoiChoi: [localPlayer] });
    renderSP(null);
    el.centerHint.textContent = 'Chờ giáo viên';
    el.centerHint.classList.remove('hidden');
    if (!choiThu) el.waitActions.classList.remove('hidden');
  }
});
el.inpName.addEventListener('keydown', e => { if (e.key === 'Enter') el.btnJoin.click(); });

// Hai chế độ: 1 người (tự chơi trên điện thoại) và 2 người (vào phòng do máy giáo viên mở)
(function cheDo() {
  const n1 = $('btn-mot-nguoi'), n2 = $('btn-hai-nguoi');
  if (!n1 || !n2) return;
  if (BT().player) n1.querySelector('img').src = BT().player;
  if (BT()['4-players']) n2.querySelector('img').src = BT()['4-players'];
  if (choiThu || laGiaoVien) { n1.classList.add('hidden'); n2.classList.add('hidden'); return; }
  el.btnJoin.classList.add('hidden');
  if (motNguoi) n1.classList.add('sel'); else n2.classList.add('sel');
  n1.addEventListener('click', () => {
    if (motNguoi) return el.btnJoin.click();
    try { localStorage.setItem('bosshoa-name', (el.inpName.value || '').trim()); localStorage.setItem('bosshoa-nv', selectedNvId); localStorage.setItem('bosshoa-tu-vao', '1'); } catch (e) {}
    location.hash = 'mot-nguoi';
  });
  n2.addEventListener('click', () => {
    if (!motNguoi) return el.btnJoin.click();
    try { localStorage.setItem('bosshoa-name', (el.inpName.value || '').trim()); localStorage.setItem('bosshoa-nv', selectedNvId); localStorage.setItem('bosshoa-tu-vao', '1'); } catch (e) {}
    location.hash = '';
  });
})();

/* ==================== ĐIỀU KHIỂN GIÁO VIÊN ==================== */
el.btnStart.addEventListener('click', () => { window.AmThanh.moKhoa(); window.AmThanh.click(); ActiveGame.batDau(); });
function handlePauseToggle() {
  if (!laGiaoVien) return;
  window.AmThanh.click();
  const paused = ActiveGame.tamDung();
  el.btnPause.textContent = paused ? 'Tiếp' : 'Dừng';
}
el.btnPause.addEventListener('click', handlePauseToggle);
window.addEventListener('keydown', e => {
  if (laGiaoVien && e.code === 'Space' && document.activeElement.tagName !== 'INPUT') {
    e.preventDefault();
    handlePauseToggle();
  }
});
el.btnRestart.addEventListener('click', () => {
  window.AmThanh.click();
  bossVis.frozen = false;
  hsrFallback.sp = 3;
  hsrFallback.minions = [];
  resetFallbackTough(0);
  ActiveGame.choiLai();
});

function downloadReport() {
  window.AmThanh.click();
  const txt = ActiveGame.baoCao() || 'Chưa có dữ liệu.';
  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const d = new Date();
  a.download = `ket-qua-on-hoa-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.txt`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
}
el.btnReport.addEventListener('click', downloadReport);

/* ==================== CHỌN CHIÊU & CHẠM TRỰC TIẾP LÊN QUÁI 3D CHUẨN HSR ==================== */
function isMyActionTurn(t) {
  return !laGiaoVien && t && t.giaiDoan === 'chon-don' && t.choChon && t.choChon.id === ActiveGame.toi;
}

function getActiveHeroForChoice(t) {
  if (!t || !t.choChon) return null;
  const idx = t.nguoiChoi.findIndex(p => p.id === t.choChon.id);
  const p = t.nguoiChoi[idx];
  return p ? { p, idx, nv: timNV(p.nhanVat) } : null;
}

function syncTargetingVisuals(t) {
  if (!t || t.giaiDoan !== 'chon-don' || !window.SanKhau.ready) return;
  const info = getActiveHeroForChoice(t);
  if (!info) return;
  const aliveIds = getMinions(t).filter(m => m.mau > 0).map(m => m.id);
  if (selectedTarget !== 'boss' && !aliveIds.includes(selectedTarget)) selectedTarget = 'boss';

  const scope = getActionScope(info.nv, armedAction);
  const targets = resolveTargets(scope, selectedTarget, aliveIds);
  const primaryForReticle = scope === 'toan-san' ? 'all' : selectedTarget;
  window.SanKhau.cheDoChonMucTieu(info.idx, primaryForReticle, targets);
}

let inUltStance = null; // null | 'chieu-cuoi' | 'hop-kich'

function enterUltStance(loai) {
  if (!isMyActionTurn(lastState)) return;
  const info = getActiveHeroForChoice(lastState);
  if (!info) return;
  inUltStance = loai;
  armedAction = loai;
  if (el.hsrDeck) el.hsrDeck.classList.add('hidden');
  if (el.btnUseCombo) el.btnUseCombo.classList.add('hidden');
  if (el.ultStanceBar) el.ultStanceBar.classList.remove('hidden');
  if (el.btnStanceFire) {
    if (loai === 'hop-kich' && lastState.nguoiChoi.length >= 2 && window.timHopKich) {
      const ck = window.timHopKich(lastState.nguoiChoi[0].nhanVat, lastState.nguoiChoi[1].nhanVat);
      el.btnStanceFire.textContent = ck.ten.toUpperCase();
    } else {
      el.btnStanceFire.textContent = (info.nv && info.nv.chieuCuoiTen ? info.nv.chieuCuoiTen : 'TUYỆT KỸ').toUpperCase();
    }
  }
  if (window.SanKhau.ready) {
    const m = mucTieuTuThe(loai);
    window.SanKhau.cheDoVaoTheTuyetKy(info.idx, loai === 'hop-kich', m.chinh, m.ds);
  }
}

// (Claude 16/12) mục tiêu của tuyệt kỹ đang giữ thế: chiêu một mục tiêu thì theo con đang chọn
function mucTieuTuThe(loai) {
  const info = getActiveHeroForChoice(lastState);
  const aliveIds = getMinions(lastState).filter(m => m.mau > 0).map(m => m.id);
  if (selectedTarget !== 'boss' && !aliveIds.includes(selectedTarget)) selectedTarget = 'boss';
  const scope = info ? getActionScope(info.nv, loai) : 'toan-san';
  return { scope, chinh: scope === 'toan-san' ? 'boss' : selectedTarget, ds: resolveTargets(scope, selectedTarget, aliveIds) };
}

function exitUltStance(restoreCam) {
  const wasInStance = !!inUltStance;
  inUltStance = null;
  if (el.ultStanceBar) el.ultStanceBar.classList.add('hidden');
  if (el.hsrDeck) el.hsrDeck.classList.remove('hidden');
  if (wasInStance && window.SanKhau.ready) {
    window.SanKhau.thoatTheTuyetKy();
  }
  if (restoreCam && isMyActionTurn(lastState)) {
    renderActionDeck(lastState);
    syncTargetingVisuals(lastState);
  }
}

function fireStancedUlt() {
  if (!inUltStance || !isMyActionTurn(lastState)) return;
  const loai = inUltStance;
  inUltStance = null;
  if (el.ultStanceBar) el.ultStanceBar.classList.add('hidden');
  if (el.hsrDeck) el.hsrDeck.classList.remove('hidden');
  armedAction = loai;
  executeArmedAction();
}

function executeArmedAction() {
  if (!isMyActionTurn(lastState)) return;
  const info = getActiveHeroForChoice(lastState);
  const scope = info ? getActionScope(info.nv, armedAction) : 'don';
  const sendLoai = (armedAction === 'chien-ky' && typeof lastState.diemChienKy !== 'number') ? 'thuong' : armedAction;
  window.AmThanh.click();
  ActiveGame.chonDon(sendLoai, scope === 'toan-san' ? 'boss' : selectedTarget);
  el.ultChoiceZone.classList.add('hidden');
}

function handleActionButtonTap(loai) {
  if (!isMyActionTurn(lastState)) return;
  if (loai === 'chien-ky' && el.btnUseSkill.disabled) return;
  if (loai === 'chieu-cuoi' && el.btnUseUlt.disabled) return;
  if (loai === 'hop-kich' && el.btnUseCombo.classList.contains('hidden')) return;

  // Chuẩn Honkai: Star Rail — bấm Tuyệt Kỹ / Hợp Kích lần 1 vào thế cận mặt tụ khí, bấm lần 2 mới tung ra!
  if (loai === 'chieu-cuoi' || loai === 'hop-kich') {
    enterUltStance(loai);
    return;
  }

  const info = getActiveHeroForChoice(lastState);
  const scope = info ? getActionScope(info.nv, loai) : 'don';
  const hasMinions = getMinions(lastState).some(m => m.mau > 0);

  // Chiêu đánh lan toàn sân hoặc trên sân chỉ còn Boss -> TUNG NGAY TRONG 1 CHẠM cực mượt!
  if (armedAction === loai || scope === 'toan-san' || !hasMinions) {
    armedAction = loai;
    executeArmedAction();
  } else {
    window.AmThanh.click();
    armedAction = loai;
    renderActionDeck(lastState);
    syncTargetingVisuals(lastState);
  }
}

function onFastTap(btn, fn) {
  if (!btn) return;
  let lastTouch = 0;
  btn.addEventListener('pointerdown', e => {
    if (btn.disabled) return;
    lastTouch = performance.now();
    e.preventDefault();
    fn(e);
  });
  btn.addEventListener('click', e => {
    if (btn.disabled || performance.now() - lastTouch < 420) return;
    fn(e);
  });
}

onFastTap(el.btnUseCombo, () => handleActionButtonTap('hop-kich'));
onFastTap(el.btnUseNormal, () => handleActionButtonTap('thuong'));
onFastTap(el.btnUseSkill, () => handleActionButtonTap('chien-ky'));
onFastTap(el.btnUseUlt, () => handleActionButtonTap('chieu-cuoi'));
onFastTap(el.btnStanceFire, () => fireStancedUlt());
onFastTap(el.btnStanceCancel, () => { window.AmThanh.click(); exitUltStance(true); });

// Chạm TRỰC TIẾP lên Boss hoặc bất kỳ con Quái nào trên sân 3D để chọn mục tiêu / tung chiêu!
el.canvas.addEventListener('pointerdown', e => {
  if (!isMyActionTurn(lastState) || !window.SanKhau.ready) return;
  // (Claude 16/12) Đang giữ thế tuyệt kỹ: chạm quái khác thì đổi mục tiêu, chạm lại đúng mục tiêu đang ngắm thì tung chiêu
  if (inUltStance) {
    const trung = window.SanKhau.chonMucTieuTaiDiem(e.clientX, e.clientY);
    if (!trung) return;
    const m = mucTieuTuThe(inUltStance);
    if (m.scope === 'toan-san' || trung === selectedTarget) { fireStancedUlt(); return; }
    window.AmThanh.click();
    selectedTarget = trung;
    const m2 = mucTieuTuThe(inUltStance);
    if (window.SanKhau.capNhatMucTieuTuThe) window.SanKhau.capNhatMucTieuTuThe(m2.chinh, m2.ds, false);
    return;
  }
  const hitId = window.SanKhau.chonMucTieuTaiDiem(e.clientX, e.clientY);
  if (!hitId) return;

  const info = getActiveHeroForChoice(lastState);
  const scope = info ? getActionScope(info.nv, armedAction) : 'don';

  if (scope === 'toan-san') {
    // Chiêu Đánh lan cả 5 mục tiêu -> bấm vào quái là tung chiêu ngay (không cần chọn từng con)!
    executeArmedAction();
    return;
  }

  if (hitId === selectedTarget) {
    // Bấm vào đúng con ĐANG KHÓA MỤC TIÊU -> TUNG CHIÊU NGAY!
    executeArmedAction();
  } else {
    // Bấm sang con khác -> chuyển vòng ngắm 3D (1 hoặc 3 mục tiêu) sang con đó!
    window.AmThanh.click();
    selectedTarget = hitId;
    syncTargetingVisuals(lastState);
  }
});

/* ==================== FLASH, SỐ SÁT THƯƠNG, THANH MÁU CREEP ==================== */
function flashImpact(colorHex, strength) {
  if (!el.impactFlash) return;
  if (impactFlashTimer) clearTimeout(impactFlashTimer);
  const alpha = Math.max(0.14, Math.min(0.34, (strength || 0.32) * 0.65));
  el.impactFlash.style.opacity = String(alpha);
  impactFlashTimer = setTimeout(() => { el.impactFlash.style.opacity = '0'; }, 80);
}

function popDamage(x, y, text, kind) {
  const div = document.createElement('div');
  div.className = 'dmg-pop ' + (kind || '');
  div.textContent = text;
  div.style.left = Math.max(58, Math.min(window.innerWidth - 58, x)) + 'px';
  div.style.top = Math.max(76, Math.min(window.innerHeight - 96, y)) + 'px';
  el.dmgLayer.appendChild(div);
  setTimeout(() => div.remove(), 1200);
}

// Tái sử dụng đúng 4 phần tử thanh máu Quái nhỏ, dịch chuyển bằng GPU translate3d -> 60fps cực mượt, ZERO innerHTML mỗi khung hình!
const minionBarPool = {};
function hideAllMinionBars() {
  Object.values(minionBarPool).forEach(n => { if (n.style.display !== 'none') n.style.display = 'none'; });
}
function tickMinionBars() {
  requestAnimationFrame(tickMinionBars);
  if (!window.SanKhau || !window.SanKhau.ready || window.SanKhau.mode !== 'battle') {
    hideAllMinionBars();
    return;
  }
  const list = getMinions(lastState).filter(m => m.mau > 0);
  const posList = window.SanKhau.viTriQuaiNho();
  if (!list.length || !posList.length) {
    hideAllMinionBars();
    return;
  }
  const posMap = {};
  posList.forEach(p => { posMap[p.id] = p.pos; });
  const lockedIds = (lastState && lastState.giaiDoan === 'chon-don') ? (window.SanKhau.reticleTargets || []) : [];
  const activeSet = new Set();

  list.forEach(m => {
    const sc = posMap[m.id];
    if (!sc) return;
    activeSet.add(m.id);
    let node = minionBarPool[m.id];
    if (!node) {
      node = document.createElement('div');
      node.className = 'minion-bar';
      node.innerHTML = '<div class="minion-bar-fill"></div>';
      el.minionLayer.appendChild(node);
      minionBarPool[m.id] = node;
    }
    if (node.style.display !== '') node.style.display = '';
    const x = Math.round(sc.x), y = Math.round(sc.y);
    const tf = `translate3d(${x}px,${y}px,0) translate(-50%,-100%)`;
    if (node._tf !== tf) { node.style.transform = tf; node._tf = tf; }
    const pct = Math.max(0, Math.min(100, (m.mau / Math.max(1, m.mauToiDa)) * 100));
    const pw = pct.toFixed(1) + '%';
    const fill = node.firstElementChild;
    if (fill._pw !== pw) { fill.style.width = pw; fill._pw = pw; }
    node.classList.toggle('locked', lockedIds.includes(m.id));
  });

  Object.keys(minionBarPool).forEach(id => {
    if (!activeSet.has(id) && minionBarPool[id].style.display !== 'none') minionBarPool[id].style.display = 'none';
  });
}
tickMinionBars();

/* ==================== XÚC SẮC ==================== */
const DICE_PATTERNS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function drawDiceFace(val) {
  const dots = el.diceCube.children;
  const set = DICE_PATTERNS[val] || DICE_PATTERNS[1];
  for (let i = 0; i < 9; i++) {
    dots[i].classList.toggle('on', set.includes(i));
    dots[i].classList.toggle('red', val === 1 || val === 4);
  }
}
function clearDiceAnim() {
  diceTimers.forEach(t => clearTimeout(t));
  diceTimers = [];
  el.diceStage.classList.add('hidden');
  el.diceCube.classList.remove('locked', 'gold');
  highlightPartyCard(-1);
}
function highlightPartyCard(idx) {
  Array.from(el.partyBar.children).forEach((card, i) => card.classList.toggle('active-dice', i === idx));
}
function runDiceAnimation(t) {
  clearDiceAnim();
  if (!t.xucXac) return;
  const finalFace = t.xucXac.mat;
  const winnerIdx = t.nguoiChoi.findIndex(p => p.id === t.xucXac.id);
  const winner = t.nguoiChoi[winnerIdx];
  const dongTam = !!(t.xucXac.dongTam || (t.nguoiChoi.length >= 2 && t.nguoiChoi.every(p => p.dung)));
  const s = 1 / tocDo;

  el.diceStage.classList.remove('hidden');
  el.diceCube.classList.toggle('gold', dongTam);
  el.diceCaption.textContent = '';

  const delays = [0, 80, 170, 270, 380, 510, 670, 860, 1080, 1340];
  delays.forEach((msDelay, step) => {
    diceTimers.push(setTimeout(() => {
      const pool = (step % 2 === 0) ? [1, 3, 5] : [2, 4, 6];
      const curFace = pool[step % pool.length];
      drawDiceFace(curFace);
      const rot = (step % 2 === 0 ? 1 : -1) * (12 + (delays.length - step) * 2.5);
      el.diceCube.style.transform = `rotate(${rot}deg) scale(${1 + (step % 2) * 0.06})`;
      const litIdx = (curFace % 2 === 1) ? 0 : (t.nguoiChoi.length > 1 ? 1 : 0);
      highlightPartyCard(litIdx);
      window.SanKhau.datDenXucXac(litIdx, false);
      window.AmThanh.xucXacTick(step);
    }, msDelay * s));
  });

  diceTimers.push(setTimeout(() => {
    drawDiceFace(finalFace);
    el.diceCube.classList.add('locked');
    highlightPartyCard(winnerIdx);
    window.SanKhau.datDenXucXac(winnerIdx, true);
    window.AmThanh.xucXacChot();
    el.diceCaption.textContent = winner ? winner.ten : '';
  }, 1580 * s));
}

function showBanner(title, sub, durationMs, actionsHtml, lowPos, isCombo) {
  if (bannerTimer) { clearTimeout(bannerTimer); bannerTimer = null; }
  el.cbTitle.textContent = title || '';
  el.cbTitle.classList.toggle('combo', !!isCombo);
  el.cbSub.textContent = sub || '';
  el.cbSub.classList.toggle('hidden', !sub);
  el.cinemaBanner.classList.toggle('low', !!lowPos);
  if (actionsHtml) { el.cbActions.innerHTML = actionsHtml; el.cbActions.classList.remove('hidden'); }
  else { el.cbActions.innerHTML = ''; el.cbActions.classList.add('hidden'); }
  el.cinemaBanner.classList.remove('hidden');
  if (durationMs > 0) bannerTimer = setTimeout(() => el.cinemaBanner.classList.add('hidden'), durationMs);
}
let turnRibbonTimer = null;
function showTurnRibbon(text, side) {
  if (!el.turnRibbon || !el.turnRibbonText) return;
  if (turnRibbonTimer) { clearTimeout(turnRibbonTimer); turnRibbonTimer = null; }
  el.turnRibbonText.textContent = text;
  el.turnRibbon.classList.remove('ally', 'enemy', 'show');
  void el.turnRibbon.offsetWidth;
  el.turnRibbon.classList.add(side === 'enemy' ? 'enemy' : 'ally', 'show');
  turnRibbonTimer = setTimeout(() => {
    el.turnRibbon.classList.remove('show');
    turnRibbonTimer = null;
  }, Math.round(1150 / tocDo));
}

function hideBanner() {
  if (bannerTimer) { clearTimeout(bannerTimer); bannerTimer = null; }
  el.cinemaBanner.classList.add('hidden');
  if (el.reviewBox) { el.reviewBox.innerHTML = ''; el.reviewBox.classList.add('hidden'); }
}

/* ==================== LÊN CẤP: chọn 1 trong 3 thẻ ==================== */
/* ==================== CHÚC PHÚC: chọn 1 trong 3 (đầu trận và mỗi lần lên cấp) ====================
   Mỗi thẻ: biểu tượng Vận Mệnh, số sao, tên, hiệu ứng một dòng ngắn, và 3 chấm cho biết đã gom mấy chúc phúc
   của Vận Mệnh đó (đủ 3 là Cộng Hưởng). Màu quầng sáng theo Vận Mệnh, thẻ 3 sao sáng nhấp nháy. */
let lenCapKhoa = '';
function renderLenCap(t) {
  let lop = $('len-cap');
  const open = !!(t && t.giaiDoan === 'len-cap' && t.lenCap);
  document.body.classList.toggle('lc-open', open);
  if (!open) { if (lop) lop.classList.add('hidden'); lenCapKhoa = ''; return; }
  if (!lop) { lop = document.createElement('div'); lop.id = 'len-cap'; lop.className = 'interactive'; el.hud.appendChild(lop); }
  lop.classList.remove('hidden');
  const DS = window.THE_LEN_CAP || [], VM = window.VAN_MENH || {};
  const the = id => DS.find(x => x.id === id) || { ten: id, mo: '', sao: 1, vm: '' };
  const cuaToi = !laGiaoVien && t.lenCap.find(x => x.id === ActiveGame.toi);
  const ds = cuaToi ? [cuaToi] : t.lenCap;
  const khoa = JSON.stringify(ds.map(x => [x.id, x.chon]));
  if (khoa === lenCapKhoa) return;
  lenCapKhoa = khoa;
  lop.innerHTML = ds.map(x => {
    const p = t.nguoiChoi.find(y => y.id === x.id) || {};
    const laToi = cuaToi && x.id === ActiveGame.toi;
    const demVM = v => (p.the || []).filter(id => the(id).vm === v).length;
    return `<div class="lc-hang"><div class="lc-tieu"><span>${x.dauTran ? 'CHÚC PHÚC' : 'LV ' + x.cap}</span>${laToi ? '' : '<em>' + escapeHtml(p.ten || '') + '</em>'}</div><div class="lc-the">` +
      x.the.map((id, i) => {
        const c = the(id), v = VM[c.vm] || { mau: '#fff', icon: 'star' };
        const trangThai = x.chon == null ? '' : (x.chon === i ? ' chon' : ' mo');
        const co = Math.min(3, demVM(c.vm));
        const cham = [0, 1, 2].map(k => `<i class="${k < co ? 'co' : k === co ? 'sap' : ''}"></i>`).join('');
        return `<button class="lc-c s${c.sao}${trangThai}" data-i="${i}" ${laToi && x.chon == null ? '' : 'disabled'} style="--vm:${v.mau}">` +
          `<img src="${BT()[v.icon] || ''}" alt=""><em class="lc-sao">${'★'.repeat(c.sao)}</em><b>${escapeHtml(c.ten)}</b><span>${escapeHtml(c.mo)}</span><u class="lc-cham">${cham}</u></button>`;
      }).join('') + '</div></div>';
  }).join('');
  lop.querySelectorAll('.lc-c:not([disabled])').forEach(b => onFastTap(b, () => {
    if (b.disabled) return;
    window.AmThanh.chonDapAn();
    ActiveGame.chonThe(Number(b.dataset.i));
    b.classList.add('chon');
    lop.querySelectorAll('.lc-c').forEach(o => { o.disabled = true; if (o !== b) o.classList.add('mo'); });
  }));
}
// Vừa gom đủ 3 chúc phúc một Vận Mệnh: hiện tên Vận Mệnh và hiệu ứng Cộng Hưởng (một dòng)
let congHuongDaHien = '';
function hienCongHuong(t) {
  const ds = t && t.congHuongMoi;
  if (!ds || !ds.length) return;
  const khoa = JSON.stringify(ds) + t.luot;
  if (khoa === congHuongDaHien) return;
  congHuongDaHien = khoa;
  const x = laGiaoVien ? ds[0] : (ds.find(y => y.id === ActiveGame.toi) || ds[0]);
  const v = (window.VAN_MENH || {})[x.vm]; if (!v) return;
  showBanner('CỘNG HƯỞNG ' + v.ten.toUpperCase(), v.congHuong, 2600, null, true);
  if (window.AmThanh.lenCap) window.AmThanh.lenCap();
  if (window.SanKhau && window.SanKhau.ready && window.SanKhau.dienCongHuong) {
    ds.forEach(item => {
      const vm = (window.VAN_MENH || {})[item.vm];
      if (vm) window.SanKhau.dienCongHuong(item.id, vm.mau);
    });
  }
}

/* ==================== CẬP NHẬT HUD ==================== */
function renderSP(t) {
  const sp = getSP(t);
  const stars = el.spBar.children;
  for (let i = 0; i < stars.length; i++) stars[i].classList.toggle('on', i < sp.val);
}

function renderBoss(t) {
  const b = t.boss;
  const gd = window.BOSS_THONG_TIN.giaiDoan[b.giaiDoan] || window.BOSS_THONG_TIN.giaiDoan[0];
  const tough = getTough(t);
  const aliveC = getMinions(t).filter(m => m.mau > 0).length;

  el.bossName.textContent = gd.ten;
  el.bossHpFill.style.background = gd.mauThanh;

  if (!bossVis.frozen || !bossVis.initialized) {
    bossVis.initialized = true;
    bossVis.hpMax = b.mauToiDa;
    bossVis.toughMax = tough.max;
    applyBossBarVisual(b.mau, b.mauToiDa, tough.val, tough.max, null);
  }

  const tags = [];
  if (aliveC > 0) tags.push(`-${aliveC * 12}%`);
  if (tags.length) {
    el.bossShieldTag.textContent = tags.join('  ');
    el.bossShieldTag.classList.remove('hidden');
  } else {
    el.bossShieldTag.classList.add('hidden');
  }

  const dots = el.phaseDots.children;
  const rem = Math.max(1, (b.tong || 3) - b.giaiDoan);
  for (let i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i < rem);
}

/* Thanh học sinh: dựng một lần rồi chỉ cập nhật số, để thanh máu trượt mượt, khúc máu mất lùi lại chậm.
   Lúc boss ra đòn, máu hiện trên thanh đứng yên tới đúng khoảnh khắc đòn trúng (SanKhau.onHeroHit). */
/* ==================== THANH HỌC SINH ====================
   Vòng kinh nghiệm quanh chữ Lv. Máu: số chạy đếm, mất máu thì khúc trắng đứng lại rồi lùi, hồi máu thì khúc xanh lá
   vươn ra trước rồi thanh đuổi theo, có số +N bay lên ngay trên thanh. Khiên là lớp xanh nhạt phủ trên máu.
   Lúc rồng đánh hoặc lúc chiêu hút máu, máu trên thanh đứng yên tới đúng khoảnh khắc chạm (onHeroHit, onHeroHeal). */
const partyVis = { giu: false, hien: {} };
const soDangChay = {};
function mauHien(p) { return partyVis.giu && partyVis.hien[p.id] != null ? partyVis.hien[p.id] : Math.max(0, p.mau); }
function chaySo(elSo, den, key) {   // số máu chạy đếm lên xuống cho mắt kịp theo
  const tu = Number(elSo.dataset.v != null ? elSo.dataset.v : den);
  elSo.dataset.v = den;
  if (tu === den) { elSo.textContent = den; return; }
  cancelAnimationFrame(soDangChay[key]);
  const t0 = performance.now(), dur = 420;
  const buoc = now => {
    const f = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - f, 3);
    elSo.textContent = Math.round(tu + (den - tu) * e);
    if (f < 1) soDangChay[key] = requestAnimationFrame(buoc);
  };
  soDangChay[key] = requestAnimationFrame(buoc);
}
function soBayThanh(div, text, loai) {   // số +N hoặc -N bay lên ngay trên thanh máu
  const n = document.createElement('b');
  n.className = 'hs-bay ' + loai;
  n.textContent = text;
  div.appendChild(n);
  setTimeout(() => n.remove(), 1100);
}
function veThanhHS(div, p, t) {
  const nv = timNV(p.nhanVat);
  const mau = mauHien(p), max = Math.max(1, p.mauToiDa), pct = Math.max(0, Math.min(100, mau / max * 100));
  div.classList.toggle('down', mau <= 0);
  div.classList.toggle('thap', pct > 0 && pct < 30);
  div.style.setProperty('--hero-color', nv.mauSac);
  const q = c => div.querySelector(c);
  // vòng kinh nghiệm
  const knPct = p.knCan ? Math.min(100, (p.kn || 0) / p.knCan * 100) : 0;
  const vong = q('.hs-vong');
  vong.style.setProperty('--kn', knPct + '%');
  const lv = q('.hs-lv');
  if (lv.textContent !== String(p.cap || 1)) {
    if (lv.textContent) { vong.classList.remove('len'); void vong.offsetWidth; vong.classList.add('len'); }
    lv.textContent = p.cap || 1;
  }
  q('.hs-ten').textContent = p.ten;
  let mark = '';
  if (t.giaiDoan === 'cau-hoi' && p.daTraLoi) mark = '✓';
  else if (t.giaiDoan === 'dap-an') mark = p.dung ? '✓' : '✕';
  const mk = q('.hs-dau'); mk.textContent = mark; mk.className = 'hs-dau' + (t.giaiDoan === 'dap-an' ? (p.dung ? ' ok' : ' no') : '');
  // Cộng Hưởng đã bật: chấm màu Vận Mệnh cạnh tên, không chữ
  const ch = q('.hs-ch'), VM = window.VAN_MENH || {};
  const chHtml = (p.congHuong || []).map(v => `<i style="background:${(VM[v] || {}).mau || '#fff'}"></i>`).join('');
  if (ch.dataset.h !== chHtml) { ch.innerHTML = chHtml; ch.dataset.h = chHtml; }
  chaySo(q('.hs-mau'), mau, p.id);
  q('.hs-max').textContent = '/' + max;
  const fill = q('.hs-fill'), bong = q('.hs-bong'), hoi = q('.hs-hoi'), khien = q('.hs-khien');
  const truoc = Number(fill.dataset.v != null ? fill.dataset.v : pct);
  fill.dataset.v = pct;
  fill.style.background = pct >= 50 ? 'linear-gradient(90deg,#2fbf6f,#8ff0b2)' : pct >= 25 ? 'linear-gradient(90deg,#e0a21b,#ffd66a)' : 'linear-gradient(90deg,#d8333f,#ff7a7a)';
  if (pct < truoc - 0.01) {          // mất máu: thanh tụt ngay, khúc trắng đứng lại một nhịp rồi lùi
    fill.style.transition = 'width 0.12s ease-out, background 0.3s';
    fill.style.width = pct + '%';
    bong.style.transition = 'width 0.6s ease 0.4s'; bong.style.width = pct + '%';
    hoi.style.transition = 'none'; hoi.style.width = pct + '%';
    soBayThanh(div, '-' + Math.round((truoc - pct) / 100 * max), 'mat');
  } else if (pct > truoc + 0.01) {   // hồi máu: khúc xanh lá vươn ra trước, thanh đuổi theo chậm, thanh sáng xanh
    hoi.style.transition = 'width 0.18s ease-out'; hoi.style.width = pct + '%';
    fill.style.transition = 'width 0.9s cubic-bezier(.2,.8,.2,1) 0.25s, background 0.3s'; fill.style.width = pct + '%';
    bong.style.transition = 'none'; bong.style.width = pct + '%';
    soBayThanh(div, '+' + Math.round((pct - truoc) / 100 * max), 'hoi');
    div.classList.remove('dang-hoi'); void div.offsetWidth; div.classList.add('dang-hoi');
  } else {
    fill.style.width = pct + '%'; bong.style.width = pct + '%'; hoi.style.width = pct + '%';
  }
  khien.style.width = Math.min(100, (p.khien || 0) / max * 100) + '%';
  // năng lượng chiêu cuối: vạch mảnh chia ô, đầy thì sáng
  const nl = q('.hs-nl'), can = p.nangLuongToiDa || 3;
  if (nl.children.length !== can) nl.innerHTML = '<i></i>'.repeat(can);
  Array.from(nl.children).forEach((o, k) => o.classList.toggle('on', k < p.nangLuong));
  nl.classList.toggle('day', p.nangLuong >= can);
}
function renderParty(t) {
  const ds = t.nguoiChoi || [];
  if (el.partyBar.children.length !== ds.length || Array.from(el.partyBar.children).some((d, i) => d.dataset.id !== ds[i].id)) {
    el.partyBar.innerHTML = '';
    ds.forEach((p, idx) => {
      const div = document.createElement('div');
      div.className = 'hero-strip hs' + (idx === 1 ? ' right' : '');
      div.dataset.id = p.id;
      div.innerHTML = `<div class="hs-vong"><b class="hs-lv"></b></div><div class="hs-than">
        <div class="hs-dong"><span class="hs-ten-cum"><span class="hs-ten"></span><span class="hs-ch"></span><b class="hs-dau"></b></span><span class="hs-so"><b class="hs-mau"></b><small class="hs-max"></small></span></div>
        <div class="hs-track"><div class="hs-hoi"></div><div class="hs-bong"></div><div class="hs-fill"></div><div class="hs-khien"></div></div>
        <div class="hs-nl"></div></div>`;
      el.partyBar.appendChild(div);
    });
  }
  ds.forEach((p, idx) => veThanhHS(el.partyBar.children[idx], p, t));
}
function veLaiMotBe(id) {
  if (!lastState) return;
  const p = lastState.nguoiChoi.find(x => x.id === id); if (!p) return;
  const idx = lastState.nguoiChoi.indexOf(p);
  if (el.partyBar.children[idx]) veThanhHS(el.partyBar.children[idx], p, lastState);
  return el.partyBar.children[idx];
}
// Đòn trúng bé nào thì thanh máu bé đó mới tụt (gọi từ boss-chieu.js)
function hsTrungDon(id, mat) {
  if (!laGiaoVien && id === ActiveGame.toi && mat > 0) {
    if (navigator.vibrate) navigator.vibrate([90]);
    el.hitFlash.classList.add('show');
    setTimeout(() => el.hitFlash.classList.remove('show'), 220);
  }
  if (!partyVis.giu || !lastState) return;
  const p = lastState.nguoiChoi.find(x => x.id === id); if (!p) return;
  const cu = partyVis.hien[id] != null ? partyVis.hien[id] : p.mau;
  partyVis.hien[id] = Math.max(Math.max(0, p.mau), cu - (mat || 0));
  const d = veLaiMotBe(id);
  if (d) { d.classList.remove('trung'); void d.offsetWidth; d.classList.add('trung'); }
}
window.__renderParty = renderParty;   // để chạy thử thanh máu
// Hồi máu đúng lúc (hút máu, chiêu hồi máu): nhả máu thật ra thanh, và cho thanh hiện rõ cả khi đang quay cận cảnh
function hsHoiMau(id) {
  document.body.classList.add('hien-thanh');
  clearTimeout(hsHoiMau.hen);
  hsHoiMau.hen = setTimeout(() => document.body.classList.remove('hien-thanh'), 1900);
  const ids = id ? [id] : (lastState ? lastState.nguoiChoi.map(p => p.id) : []);
  ids.forEach(x => { delete partyVis.hien[x]; veLaiMotBe(x); });
}

let lastQRenderKey = '';
function renderQuestion(t) {
  const show = (t.giaiDoan === 'cau-hoi' || t.giaiDoan === 'dap-an') && t.cau;
  el.questionZone.classList.toggle('hidden', !show);
  document.body.classList.toggle('q-open', !!show);
  if (!show) { lastQRenderKey = ''; return; }

  const q = t.cau;
  const maxSec = (ActiveGame.luat && ActiveGame.luat.thoiGianCau) || 45;
  el.qTimerFill.style.width = (t.giaiDoan === 'cau-hoi' ? Math.max(0, Math.min(100, (t.conLai / maxSec) * 100)) : 0) + '%';
  el.qSec.textContent = t.giaiDoan === 'cau-hoi' ? String(t.conLai) : '';

  const me = !laGiaoVien ? t.nguoiChoi.find(p => p.id === ActiveGame.toi) : null;
  const locked = laGiaoVien || !me || me.daTraLoi || t.giaiDoan !== 'cau-hoi';
  const myPickNow = myPickedQuestionNo === q.so ? myPickedChoice : 'n';
  const qKey = `${q.so}|${t.giaiDoan}|${locked ? 1 : 0}|${myPickNow}|${me ? me.chon : 'n'}|${t.dapAn}`;
  // Chỉ dựng lại nút đáp án khi câu hỏi / trạng thái THỰC SỰ đổi — KHÔNG phá DOM mỗi giây theo đồng hồ (tránh nuốt thao tác chạm!)
  if (qKey === lastQRenderKey) return;
  lastQRenderKey = qKey;

  if (el.qRevenge) el.qRevenge.classList.toggle('hidden', !q.phucThu);
  if (q.dan || q.danHtml) {
    el.qDan.innerHTML = q.danHtml || formatBoldHtml(q.dan);
    el.qDan.classList.remove('hidden');
  } else el.qDan.classList.add('hidden');
  el.qText.innerHTML = q.noiDungHtml || formatBoldHtml(q.noiDung);

  const letters = ['A', 'B', 'C', 'D'];
  el.qChoices.className = 'q-choices' + (q.loai === 'ds' ? ' ds-2' : '');
  el.qChoices.innerHTML = '';

  q.luaChon.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'q-choice';
    btn.disabled = locked;
    const pickedByMe = !laGiaoVien && (
      (myPickedQuestionNo === q.so && myPickedChoice === idx) ||
      (t.giaiDoan === 'dap-an' && me && me.chon === idx)
    );
    if (pickedByMe) btn.classList.add('picked');
    if (t.giaiDoan === 'dap-an') {
      if (idx === t.dapAn) btn.classList.add('correct');
      else if (pickedByMe) btn.classList.add('wrong');
      else btn.classList.add('dim');
    }
    btn.innerHTML = q.loai === 'ds'
      ? `<span>${escapeHtml(opt)}</span>`
      : `<span class="q-key">${letters[idx]}</span><span>${escapeHtml(opt)}</span>`;

    if (!locked) {
      onFastTap(btn, () => {
        if (myPickedQuestionNo === q.so && myPickedChoice !== null) return;
        myPickedQuestionNo = q.so;
        myPickedChoice = idx;
        window.AmThanh.chonDapAn();
        ActiveGame.traLoi(idx);
        renderQuestion(t);
      });
    }
    el.qChoices.appendChild(btn);
  });
}

function renderActionDeck(t) {
  const isMine = isMyActionTurn(t);
  el.ultChoiceZone.classList.toggle('hidden', !isMine);
  if (!isMine) {
    if (inUltStance) {
      inUltStance = null;
      if (el.ultStanceBar) el.ultStanceBar.classList.add('hidden');
      if (el.hsrDeck) el.hsrDeck.classList.remove('hidden');
    }
    return;
  }

  const maxCh = (ActiveGame.luat && ActiveGame.luat.thoiGianChonDon) || 16;
  el.choiceTimerFill.style.width = Math.max(0, Math.min(100, ((t.conLai || 0) / maxCh) * 100)) + '%';

  // Đang vào thế Tuyệt Kỹ / Hợp Kích: giữ nguyên thanh kích hoạt + ẩn 3 nút thường
  if (inUltStance) {
    if (el.hsrDeck) el.hsrDeck.classList.add('hidden');
    if (el.btnUseCombo) el.btnUseCombo.classList.add('hidden');
    if (el.ultStanceBar) el.ultStanceBar.classList.remove('hidden');
    return;
  }
  if (el.ultStanceBar) el.ultStanceBar.classList.add('hidden');
  if (el.hsrDeck) el.hsrDeck.classList.remove('hidden');

  const me = t.nguoiChoi.find(p => p.id === ActiveGame.toi);
  const nv = timNV(me && me.nhanVat);
  const sp = getSP(t);
  const canAttack = !!t.choChon.coTheDanh;
  const canSkill = t.choChon.coTheChienKy != null ? !!t.choChon.coTheChienKy : (canAttack && sp.val > 0);
  const canUlt = t.choChon.coTheTuyetKy != null ? !!t.choChon.coTheTuyetKy : (me && me.nangLuong >= me.nangLuongToiDa);
  const canCombo = t.choChon.coTheHopKich != null
    ? !!t.choChon.coTheHopKich
    : (t.nguoiChoi.length >= 2 && t.nguoiChoi.every(x => x.mau > 0 && x.nangLuong >= x.nangLuongToiDa));

  if (armedAction === 'chien-ky' && !canSkill) armedAction = 'thuong';
  if (armedAction === 'chieu-cuoi' && !canUlt) armedAction = 'thuong';
  if (armedAction === 'hop-kich' && !canCombo) armedAction = 'thuong';

  if (el.btnUseCombo) {
    el.btnUseCombo.classList.toggle('hidden', !canCombo);
    if (canCombo && t.nguoiChoi.length >= 2 && window.timHopKich) {
      const ck = window.timHopKich(t.nguoiChoi[0].nhanVat, t.nguoiChoi[1].nhanVat);
      el.lblComboName.textContent = ck.ten;
    }
    el.btnUseCombo.classList.toggle('armed', armedAction === 'hop-kich');
  }

  el.btnUseNormal.querySelector('.hsr-act-name').textContent = canAttack ? 'Đánh' : 'Bỏ qua';
  el.btnUseNormal.querySelector('.hsr-act-cost').textContent = canAttack ? '+1 ✦' : '';
  el.lblSkillName.textContent = nv.chienKyTen;
  el.lblSkillCost.textContent = '-1 ✦';
  el.btnUseSkill.disabled = !canSkill;

  el.lblUltName.textContent = nv.chieuCuoiTen;
  el.lblUltCost.textContent = canUlt ? 'SẴN' : `${me ? me.nangLuong : 0}/${me ? me.nangLuongToiDa : 3}`;
  el.btnUseUlt.disabled = !canUlt;
  el.btnUseUlt.classList.toggle('ready', canUlt);

  el.btnUseNormal.classList.toggle('armed', armedAction === 'thuong');
  el.btnUseSkill.classList.toggle('armed', armedAction === 'chien-ky');
  el.btnUseUlt.classList.toggle('armed', armedAction === 'chieu-cuoi');
}

function chuanHoaFirebase(t) {
  if (!t) return;
  if (!Array.isArray(t.nguoiChoi)) t.nguoiChoi = [];
  if (!Array.isArray(t.quaiNho)) t.quaiNho = [];
  if (t.bossDanh) {
    if (!Array.isArray(t.bossDanh.trung)) t.bossDanh.trung = [];
    if (!Array.isArray(t.bossDanh.quaiHanhDong)) t.bossDanh.quaiHanhDong = [];
    if (!Array.isArray(t.bossDanh.dot)) t.bossDanh.dot = [];
  }
  if (t.pheDanh && !Array.isArray(t.pheDanh.mucTieuTrung)) t.pheDanh.mucTieuTrung = [];
}

let prevState = null;
function renderState(t) {
  chuanHoaFirebase(t);
  if (lastState && lastState.giaiDoan !== 'boss-danh') prevState = lastState;
  lastState = t;
  if (!t) return;

  if (!laGiaoVien && !ActiveGame.daThamGia() && !myJoinedLocally) {
    el.joinScreen.classList.remove('hidden');
    el.hud.classList.add('hidden');
    el.waitActions.classList.add('hidden');
    return;
  }

  el.joinScreen.classList.add('hidden');
  el.hud.classList.remove('hidden');

  if (window.SanKhau.ready) {
    window.SanKhau.cheDoChienDau(t.nguoiChoi, t.boss.giaiDoan);
    if (t.giaiDoan !== 'phe-danh') {
      window.SanKhau.dongBoQuaiNho(getMinions(t), t.giaiDoan === 'cho');
    }
    if (t.giaiDoan !== 'phe-danh' && t.giaiDoan !== 'boss-danh') {
      window.SanKhau.datChoangBoss(!!(t.boss && t.boss.biChoang));
    }
    window.SanKhau.tamDung(t.tamDung);
  }
  window.AmThanh.tamDungNhac(t.tamDung);
  window.AmThanh.doiGiaiDoanNhac(t.boss.giaiDoan);

  el.progressText.textContent = `${t.soCauDaHoi}/${t.tongCau}`;
  el.btnStart.classList.toggle('hidden', !laGiaoVien || t.giaiDoan !== 'cho');
  el.btnPause.textContent = t.tamDung ? 'Tiếp' : 'Dừng';

  renderBoss(t);
  renderSP(t);
  renderParty(t);
  renderQuestion(t);
  renderActionDeck(t);
  renderLenCap(t);
  hienCongHuong(t);

  const chuaVaoDuoc = !laGiaoVien && !ActiveGame.daThamGia();
  el.waitActions.classList.toggle('hidden', !chuaVaoDuoc || choiThu);

  if (t.tamDung) {
    el.centerHint.textContent = 'TẠM DỪNG';
    el.centerHint.classList.remove('hidden');
  } else if (chuaVaoDuoc && t.giaiDoan !== 'cho') {
    el.centerHint.textContent = 'Chờ ván mới';
    el.centerHint.classList.remove('hidden');
  } else if (t.giaiDoan === 'cho') {
    el.centerHint.textContent = t.nguoiChoi.length >= 2 ? 'Sẵn sàng!' : `Đang chờ (${t.nguoiChoi.length}/2)`;
    el.centerHint.classList.remove('hidden');
  } else if (t.giaiDoan === 'chon-don' && t.choChon && (laGiaoVien || t.choChon.id !== ActiveGame.toi)) {
    const p = t.nguoiChoi.find(x => x.id === t.choChon.id);
    el.centerHint.textContent = p ? p.ten : '';
    el.centerHint.classList.remove('hidden');
  } else {
    el.centerHint.classList.add('hidden');
  }
}

/* ==================== SỰ KIỆN CHUYỂN BƯỚC ==================== */
function onStepEvent(ev, t) {
  chuanHoaFirebase(t);
  const s = 1 / tocDo;
  if (ev.loai !== 'xuc-xac') clearDiceAnim();
  if (ev.loai !== 'chon-don') {
    inUltStance = null;
    if (el.ultStanceBar) el.ultStanceBar.classList.add('hidden');
    if (el.hsrDeck) el.hsrDeck.classList.remove('hidden');
    if (ev.loai !== 'phe-danh' && window.SanKhau.ready && window.SanKhau._inUltStance) {
      window.SanKhau.thoatTheTuyetKy();
    }
  }
  document.body.classList.remove('ult-lines');
  const engineHasHSR = t && typeof t.diemChienKy === 'number';

  if (ev.loai !== 'phe-danh' && ev.loai !== 'boss-danh') {
    bossVis.frozen = false;
  }
  if (ev.loai !== 'boss-danh' && ev.loai !== 'phe-danh' && partyVis.giu) { partyVis.giu = false; partyVis.hien = {}; }

  if (ev.loai === 'cho') {
    hideBanner();
    myPickedChoice = null;
    myPickedQuestionNo = -1;
    lastLoggedQNo = -1;
    myWrongLog.length = 0;
    Object.keys(localStreak).forEach(k => delete localStreak[k]);
    selectedTarget = 'boss';
    armedAction = 'thuong';
    hsrFallback.sp = 3;
    hsrFallback.minions = [];
    resetFallbackTough(0);
    if (window.SanKhau.ready) { window.SanKhau.dongBoQuaiNho([], true); window.SanKhau.datMayQuayMacDinh(); }
  } else if (ev.loai === 'gioi-thieu') {
    window.AmThanh.batNhacNen(0);
    resetFallbackTough(0);
    if (window.SanKhau.ready) window.SanKhau.dienGioiThieu(tocDo);
    // Đặt chữ giới thiệu ở dải thấp (lowPos = true) để KHÔNG che đầu Băng Long đang gầm!
    showBanner(window.COT_TRUYEN.tieuDe, '', 3800 * s, null, true);
  } else if (ev.loai === 'cau-hoi') {
    hideBanner();
    showTurnRibbon('LƯỢT PHE TA', 'ally');
    myPickedChoice = null;
    if (window.SanKhau.ready) {
      window.SanKhau.veDoiHinh();
      window.SanKhau.datDenXucXac(-1, false);
      window.SanKhau.datMayQuayMacDinh();
    }
  } else if (ev.loai === 'dap-an') {
    // Cập nhật chuỗi đúng cục bộ & sổ câu sai để ôn lại cuối trận
    if (t.cau && t.cau.so !== lastLoggedQNo) {
      lastLoggedQNo = t.cau.so;
      (t.nguoiChoi || []).forEach(p => {
        localStreak[p.id] = p.dung ? ((localStreak[p.id] || 0) + 1) : 0;
      });
      const targetP = laGiaoVien ? null : t.nguoiChoi.find(p => p.id === ActiveGame.toi);
      const someoneWrong = laGiaoVien ? t.nguoiChoi.some(p => !p.dung) : (targetP && !targetP.dung);
      const qKey = stripStars(t.cau.noiDung);
      const correctAns = (t.cau.luaChon && t.dapAn != null) ? t.cau.luaChon[t.dapAn] : '';
      const existingIdx = myWrongLog.findIndex(x => x.q === qKey);
      if (someoneWrong) {
        if (existingIdx < 0 && qKey && correctAns) myWrongLog.push({ q: qKey, a: correctAns });
      } else if (!laGiaoVien && targetP && targetP.dung && existingIdx >= 0) {
        // Bé đã phục thù đúng câu này -> gỡ khỏi danh sách cần nhắc
        myWrongLog.splice(existingIdx, 1);
      }
    }
    if (laGiaoVien) {
      if (t.nguoiChoi.some(p => p.dung)) window.AmThanh.dung(); else window.AmThanh.sai();
    } else {
      const me = t.nguoiChoi.find(p => p.id === ActiveGame.toi);
      if (me && me.dung) window.AmThanh.dung(); else window.AmThanh.sai();
    }
    if (window.SanKhau.ready) t.nguoiChoi.forEach(p => {   // gục mà trả lời đúng thì đứng dậy; hoặc có Tái Sinh / Khiên Học thì lóe sáng
      const hr = window.SanKhau.heroes.find(x => x.id === p.id); if (!hr) return;
      if (p.hoiSinh) {
        const sc = window.SanKhau.chieuLenManHinh(hr.basePos.clone().add(new window.THREE.Vector3(0, 2.4, 0)));
        popDamage(sc.x, sc.y, 'HỒI SINH', 'heal');
        if (window.AmThanh.hoiMau) window.AmThanh.hoiMau();
        window.SanKhau.phatPVFX('revive-pillar', hr.basePos.clone().add(new window.THREE.Vector3(0, 1.8, 0)), { size: 3.4, tint: 0x6ef7a9 });
      } else if (p.vuaHoi) {
        if (window.AmThanh.hoiMau) window.AmThanh.hoiMau();
        window.SanKhau.phatPVFX('healing-circle', hr.basePos.clone().add(new window.THREE.Vector3(0, 0.08, 0)), { size: 2.8, flat: true });
      } else if (p.dung && p.buff && p.buff.khienDung > 0) {
        if (window.AmThanh.khien) window.AmThanh.khien();
        window.SanKhau._spawnImpactDome(hr.basePos.clone().add(new window.THREE.Vector3(0, 1.2, 0)), 0x7ad8ff, 2.2, 0.55);
      }
    });
  } else if (ev.loai === 'len-cap') {
    if (window.AmThanh.lenCap) window.AmThanh.lenCap(); else window.AmThanh.dung();
    renderLenCap(t);
  } else if (ev.loai === 'xuc-xac') {
    runDiceAnimation(t);
  } else if (ev.loai === 'chon-don' && t.choChon) {
    armedAction = t.choChon.coTheDanh ? 'thuong' : (t.choChon.coTheTuyetKy ? 'chieu-cuoi' : 'thuong');
    const aliveIds = getMinions(t).filter(m => m.mau > 0).map(m => m.id);
    if (selectedTarget !== 'boss' && !aliveIds.includes(selectedTarget)) selectedTarget = 'boss';
    syncTargetingVisuals(t);
  } else if (ev.loai === 'phe-danh' && t.pheDanh) {
    if (t.pheDanh.hutMau > 0 || t.pheDanh.hoiMau > 0) {   // chiêu có hồi máu: giữ máu cũ, tới lúc hồi mới tăng
      partyVis.giu = true; partyVis.hien = {};
      (lastState || t).nguoiChoi.forEach(p => { partyVis.hien[p.id] = Math.max(0, p.mau); });
      setTimeout(() => { if (Object.keys(partyVis.hien).length) hsHoiMau(null); }, 6500);
    }
    const p = t.nguoiChoi.find(x => x.id === t.pheDanh.id);
    const nv = timNV(p && p.nhanVat);
    const act = Object.assign({}, t.pheDanh);

    if (!engineHasHSR && act.loai === 'thuong') {
      hsrFallback.sp = Math.min(hsrFallback.spMax, hsrFallback.sp + 1);
      hsrFallback.tough = Math.max(0, hsrFallback.tough - 1);
      if (hsrFallback.tough === 0) {
        act.phaVoSucBen = true;
        setTimeout(() => { resetFallbackTough(t.boss.giaiDoan); renderBoss(t); }, 3000 * s);
      }
    }

    // Đóng băng thanh máu Boss ở giá trị TRƯỚC ĐÒN để máu tuột ngay khoảnh khắc đánh trúng!
    const toughNow = getTough(t);
    const prevHp = (typeof act.bossMauTruoc === 'number') ? act.bossMauTruoc : Math.min(t.boss.mauToiDa, t.boss.mau + (act.satThuong || 0));
    const afterDirectHp = (typeof act.bossMauSauDon === 'number') ? act.bossMauSauDon : t.boss.mau;
    const finalHp = (typeof act.bossMauCuoi === 'number') ? act.bossMauCuoi : t.boss.mau;
    bossVis.frozen = true;
    bossVis.hpFrom = prevHp;
    bossVis.hpAfterHit = afterDirectHp;
    bossVis.hpFinal = finalHp;
    bossVis.hpMax = t.boss.mauToiDa;
    bossVis.toughFrom = (typeof act.bossSucBenTruoc === 'number') ? act.bossSucBenTruoc : toughNow.val;
    bossVis.toughTarget = toughNow.val;
    bossVis.toughMax = toughNow.max;
    applyBossBarVisual(prevHp, t.boss.mauToiDa, bossVis.toughFrom, toughNow.max, null);

    if (act.loai === 'hop-kich') {
      const ck = act.hopKich || (t.nguoiChoi.length >= 2 && window.timHopKich ? window.timHopKich(t.nguoiChoi[0].nhanVat, t.nguoiChoi[1].nhanVat) : { ten: 'HỢP KÍCH' });
      const nv1 = timNV(t.nguoiChoi[0] && t.nguoiChoi[0].nhanVat);
      const nv2 = timNV(t.nguoiChoi[1] && t.nguoiChoi[1].nhanVat);
      document.body.classList.add('ult-lines');
      setTimeout(() => document.body.classList.remove('ult-lines'), 1700 * s);
      showBanner(ck.ten.toUpperCase(), '', 1700 * s, null, true, true);   // hai bé đứng chung tụ khí: chỉ hiện tên chiêu hợp kích
    } else if (act.loai === 'chieu-cuoi') {
      document.body.classList.add('ult-lines');
      setTimeout(() => document.body.classList.remove('ult-lines'), 1900 * s);
      showBanner(nv.chieuCuoiTen.toUpperCase(), '', 1600 * s, null, true);
    } else if (act.loai === 'chien-ky') {
      showBanner(nv.chienKyTen.toUpperCase(), '', 1100 * s, null, true);
    } else if (act.loai === 'yem-tro') {
      showBanner('YỂM TRỢ', '', 950 * s, null, true);
    }

    if (act.hoiMau > 0 && window.SanKhau.ready) {
      setTimeout(() => {
        window.SanKhau.heroes.forEach(hr => {
          if (!hr.alive) return;
          const sc = window.SanKhau.chieuLenManHinh(hr.basePos.clone().add(new window.THREE.Vector3(0, 2.2, 0)));
          popDamage(sc.x, sc.y, `+${act.hoiMau}`, 'heal');
        });
        hsHoiMau(null);
      }, (act.loai === 'hop-kich' ? 4750 : 900) * s);
    }

    renderSP(t);
    if (window.SanKhau.ready) {
      const snapMinions = getMinions(t).map(m => Object.assign({}, m));
      let finalized = false;
      const finishAfterHits = () => {
        if (finalized) return;
        finalized = true;
        pendingAfterHits = null;
        if (window.SanKhau.ready) window.SanKhau.dongBoQuaiNho(snapMinions, false);
        if (!act.gietCreep) {
          bossVis.frozen = false;
          if (lastState) applyBossBarVisual(lastState.boss.mau, lastState.boss.mauToiDa, getTough(lastState).val, getTough(lastState).max, null);
        } else {
          setTimeout(() => {
            bossVis.frozen = false;
            if (lastState) applyBossBarVisual(lastState.boss.mau, lastState.boss.mauToiDa, getTough(lastState).val, getTough(lastState).max, null);
          }, 900 * s);
        }
      };
      pendingAfterHits = finishAfterHits;
      window.SanKhau.dienPheDanh(act, tocDo);
      // An toàn: chỉ giải phóng sau khi toàn bộ các nhát liên kích đã thực sự chạm (hoặc hết thời gian dư giả)
      const fallbackMs = (act.loai === 'hop-kich' ? 5400 : act.loai === 'chieu-cuoi' ? 4200 : act.loai === 'chien-ky' ? 3200 : 2200) * s;
      setTimeout(finishAfterHits, fallbackMs);
    }
  } else if (ev.loai === 'boss-danh' && t.bossDanh) {
    partyVis.giu = true;   // giữ máu cũ trên thanh, đòn trúng tới đâu tụt tới đó
    partyVis.hien = {};
    ((lastState && lastState.giaiDoan !== 'boss-danh' ? lastState : prevState) || t).nguoiChoi.forEach(p => { partyVis.hien[p.id] = Math.max(0, p.mau); });
    renderParty(t);
    setTimeout(() => { if (partyVis.giu && lastState && lastState.giaiDoan === 'boss-danh') { partyVis.giu = false; renderParty(lastState); } }, 9000);
    // Nếu có Cốt Pháp hồi máu Boss: giữ máu Boss trước khi hồi, rồi nhảy tăng xanh lá đúng lúc tia hồi máu bay vào Boss!
    if (typeof t.bossDanh.bossMauTruocHoi === 'number' && t.bossDanh.bossMauTruocHoi < t.boss.mau) {
      bossVis.frozen = true;
      bossVis.hpShown = t.bossDanh.bossMauTruocHoi;
      bossVis.hpMax = t.boss.mauToiDa;
      const tn = getTough(t);
      applyBossBarVisual(t.bossDanh.bossMauTruocHoi, t.boss.mauToiDa, tn.val, tn.max, null);
    }
    const chiu = t.bossDanh.chiuThuc || (t.bossDanh.kieu === 'ca' ? (t.boss.giaiDoan >= 1 ? 'long-tuc' : 'quet-duoi') : 'can');
    if (chiu !== 'choang' || (t.bossDanh.quaiHanhDong && t.bossDanh.quaiHanhDong.length)) {
      showTurnRibbon('LƯỢT PHE ĐỊCH', 'enemy');
    }
    if (window.SanKhau.ready) {
      window.SanKhau.datChoangBoss(chiu === 'choang');
      window.SanKhau.veDoiHinh();
      window.SanKhau.dienBossDanh(t.bossDanh, tocDo);
    }
  } else if (ev.loai === 'qua-giai-doan') {
    const nextPhase = Math.min(2, t.boss.giaiDoan + 1);
    const gd = window.BOSS_THONG_TIN.giaiDoan[nextPhase];
    resetFallbackTough(nextPhase);
    window.AmThanh.quaGiaiDoan();
    if (window.SanKhau.ready) {
      window.SanKhau.doiGiaiDoanBoss(nextPhase, true);
      window.SanKhau.dongBoQuaiNho(getMinions(t), false);
    }
    showBanner(gd.ten.toUpperCase(), '', 3300 * s, null, true);
  } else if (ev.loai === 'thua') {
    window.AmThanh.thua();
    if (window.SanKhau.ready) window.SanKhau.dienThua();
    showBanner('THỬ LẠI', '', 4800 * s);
  } else if (ev.loai === 'thang') {
    window.AmThanh.thang();
    hsrFallback.minions = [];
    if (window.SanKhau.ready) window.SanKhau.dienThang();
    const tong = t.nguoiChoi.map(p => `${p.ten}: ${p.dungTong} đúng`).join('   ');
    const btns = laGiaoVien
      ? '<button class="cb-btn" id="win-report">Tải kết quả</button><button class="cb-btn ghost" id="win-replay">Chơi lại</button>'
      : '';
    showBanner('CHIẾN THẮNG', tong, 0, btns);
    if (el.reviewBox) {
      if (myWrongLog.length > 0) {
        const items = myWrongLog.slice(0, 6).map(it =>
          `<div class="rev-item"><div class="rev-q">${escapeHtml(it.q)}</div><div class="rev-a">→ ${escapeHtml(it.a)}</div></div>`
        ).join('');
        el.reviewBox.innerHTML = `<div class="rev-head">Cần nhớ lại (${myWrongLog.length} câu)</div>${items}`;
        el.reviewBox.classList.remove('hidden');
      } else {
        el.reviewBox.innerHTML = '';
        el.reviewBox.classList.add('hidden');
      }
    }
    if (laGiaoVien) {
      const wr = $('win-report'), wp = $('win-replay');
      if (wr) wr.addEventListener('click', downloadReport);
      if (wp) wp.addEventListener('click', () => ActiveGame.choiLai());
    }
  }
}

/* ==================== KHỞI ĐỘNG ==================== */
async function boot() {
  try { const nvLuu = localStorage.getItem('bosshoa-nv'); if (nvLuu && (window.NHAN_VAT || []).some(x => x.id === nvLuu)) selectedNvId = nvLuu; } catch (e) {}
  buildCharSelector();
  window.SanKhau.onDamagePop = popDamage;
  window.SanKhau.onHeroHit = hsTrungDon;
  window.SanKhau.onHeroHeal = hsHoiMau;
  window.SanKhau.onCinemaBars = active => document.body.classList.toggle('cinema', !!active);
  window.SanKhau.onImpactFlash = flashImpact;

  // Tuột thanh máu Boss TRỰC TIẾP đúng từng nhát đánh trúng!
  window.SanKhau.onHitProgress = frac => {
    if (!bossVis.frozen) return;
    const f = Math.max(0, Math.min(1, frac));
    const curHp = Math.round(bossVis.hpFrom + (bossVis.hpAfterHit - bossVis.hpFrom) * f);
    const curTough = Math.round(bossVis.toughFrom + (bossVis.toughTarget - bossVis.toughFrom) * f);
    const changed = curHp < bossVis.hpShown;
    applyBossBarVisual(curHp, bossVis.hpMax, curTough, bossVis.toughMax, changed ? 'hit' : null);
  };
  window.SanKhau.onAttackHitsDone = () => {
    if (typeof pendingAfterHits === 'function') {
      const fn = pendingAfterHits;
      setTimeout(fn, 240);
    }
  };

  // Tuột thêm 1 khúc máu lớn khi Phản chấn từ Creep nổ thẳng vào Boss!
  window.SanKhau.onCreepChainHit = () => {
    const nextHp = Math.max(bossVis.hpFinal, bossVis.hpShown - 140);
    applyBossBarVisual(nextHp, bossVis.hpMax, bossVis.toughTarget, bossVis.toughMax, 'hit');
    if (nextHp <= bossVis.hpFinal) bossVis.frozen = false;
  };

  // Tăng máu Boss xanh lá đúng lúc Cốt Pháp truyền năng lượng hồi máu!
  window.SanKhau.onBossHeal = amt => {
    const targetMax = lastState ? lastState.boss.mauToiDa : bossVis.hpMax;
    const nextHp = Math.min(targetMax, bossVis.hpShown + (amt || 45));
    const tn = lastState ? getTough(lastState) : { val: bossVis.toughTarget, max: bossVis.toughMax };
    applyBossBarVisual(nextHp, targetMax, tn.val, tn.max, 'heal');
  };

  try {
    await window.SanKhau.khoiTao(el.canvas, p => { el.loadFill.style.width = Math.round(p * 100) + '%'; });
  } catch (err) {
    console.error(err);
    return;
  }

  ActiveGame.on('ketNoi', ok => { el.connDot.classList.toggle('off', !ok); });
  ActiveGame.on('suKien', onStepEvent);
  ActiveGame.on('trangThai', renderState);

  ActiveGame.init({ vaiTro: laGiaoVien ? 'giao-vien' : 'hoc-sinh', demo: choiThu || motNguoi, motNguoi, tocDo });

  if (laGiaoVien) {
    window.SanKhau.cheDoChienDau([], 0);
    window.SanKhau.datMayQuayMacDinh();
    el.hud.classList.remove('hidden');
  } else {
    window.SanKhau.cheDoChonNhanVat(selectedNvId);
    el.joinScreen.classList.remove('hidden');
    let tuVao = false;
    try { tuVao = localStorage.getItem('bosshoa-tu-vao') === '1'; localStorage.removeItem('bosshoa-tu-vao'); } catch (e) {}
    if (tuVao) setTimeout(() => el.btnJoin.click(), 400);   // vừa đổi chế độ thì vào luôn
  }

  const initSt = ActiveGame.trangThai();
  if (initSt) renderState(initSt);

  el.loadVeil.classList.add('hide');
  setTimeout(() => el.loadVeil.remove(), 350);
}

boot();
})();
