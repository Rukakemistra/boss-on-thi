/* engine.js · Claude làm · Antigravity KHÔNG sửa file này (cần gì thì ghi vào YEU-CAU-CHO-CLAUDE.md)
   Bộ máy chạy game đánh lượt kiểu Honkai: Star Rail: 2 học sinh hợp lực đánh 1 boss.
   Lo phần bên dưới: nối các máy, thứ tự lượt, câu hỏi, xúc sắc, máu, năng lượng, chiêu cuối, boss đánh. */
(function () {
'use strict';

/* ===================== LUẬT CHƠI =====================
   Calasu chốt 15/12/2026: đánh theo lượt như HSR, 2 bé mỗi đứa một điện thoại, chọn nhân vật.
   Mỗi lượt phe mình: cả hai cùng trả lời câu hỏi, rồi tung xúc sắc chọn 1 bé ra đòn (50 50, không bảo đảm gì).
   Calasu chốt 16/12/2026 (theo đề xuất của Antigravity): giữ 4 quái nhỏ, chọn mục tiêu mỗi lượt,
   điểm chiến kỹ, sức bền boss và vỡ giáp, hợp kích khi cả hai đầy năng lượng.
   Luật chi tiết chép đúng bản chơi thử Antigravity viết trong giao-dien.js để hai bản chạy giống hệt nhau. */
const LUAT = {
  coChienKy: true,          // báo cho giao diện biết engine này đã có chiến kỹ, mục tiêu, quái nhỏ, hợp kích
  thoiGianCau: 45,
  thoiGianDapAn: 2.5,
  thoiGianXucXac: 2.1,
  thoiGianDapAnDung: 1.6,   // cả hai đúng: thấy xanh là đánh luôn
  thoiGianDapAnSai: 3.8,    // có bé sai: đủ lâu để đọc đáp án đúng
  chuoiDungCong: 0.15, chuoiDungToiDa: 0.3,   // đúng liên tiếp từ câu thứ 2: +15% mỗi mốc, tối đa +30%
  phucThuNhan: 1.5,         // trả lời đúng câu từng sai: đòn lượt đó gấp rưỡi
  yemTroNhan: 0.6,          // xúc xắc trúng bé sai: bé đúng tung đòn yểm trợ
  thoiGianChonDon: 16,
  thoiGianPheDanh: 3.1,
  thoiGianHut: 2.0,
  thoiGianChieuCuoi: 5.6,
  thoiGianHopKich: 6.2,
  thoiGianBossDanh: 3.8,          // đòn đánh 1 bé (lao tới cắn), có quái nhỏ đánh theo
  thoiGianBossDanhKhongQuai: 2.9,
  thoiGianBossDanhCa: 4.2,        // đòn đánh cả hai (quật đuôi, long tức)
  thoiGianBossDanhCaKhongQuai: 3.3,
  thoiGianBossTuLuc: 3.8,         // boss tụ lực, cảnh báo đòn khủng lượt sau
  thoiGianBossTuLucKhongQuai: 3.2,
  thoiGianBossBungNo: 6.4,        // boss bung đòn khủng
  thoiGianBossBungNoKhongQuai: 5.8,
  thoiGianBossChoang: 2.8,
  thoiGianBossChoangKhongQuai: 2.0,
  thoiGianGioiThieu: 4.2,
  thoiGianQuaGiaiDoan: 3.6,
  thuaChoiLaiSau: 5.0,
  soNguoiChoi: 2,
  giaiDoanBoss: [12000, 14000, 16000],   // (16/12 15:25) sát thương mới cao hơn và đã bỏ khóa 1 máu: máu dày để trận vẫn đi gần hết đề cương   // dày gấp 3 bản chơi thử của Antigravity để trận đủ dài, hỏi hết 42 câu đề cương
  bossDanhMot: [32, 44],
  bossDanhCa: [20, 28],
  tiLeDanhCa: 0.35,
  tiLeTuLuc: 0.3,           // mỗi lượt boss có 30% bắt đầu tụ lực (cách lần trước ít nhất 3 lượt boss)
  tuLucCachLuot: 3,
  bossBungNo: [56, 70],
  // Luật riêng từng giai đoạn (Calasu chọn 16/12/2026)
  dongBangTiLe: 0.5,        // Băng Long: bé trả lời sai mà bị boss đánh trúng thì 50% bị đóng băng, lượt sau xúc sắc không chọn bé đó
  dotMau: 8,                // Hỏa Long, Thiêu đốt: trả lời sai bị dính lửa, mỗi lượt boss mất 8 máu tới khi trả lời đúng
  giapLuaCach: 3,           // Hỏa Long, Giáp dung nham: cứ 3 lượt boss phủ giáp lửa, đánh thường không xuyên, chiến kỹ, chiêu cuối, hợp kích phá giáp
  demNguocTanThe: 6,        // Hắc Long: đếm ngược 6 lượt boss, về 0 là Hắc Diệt cực mạnh; vỡ giáp thì đếm lại từ đầu
  tanTheMau: [105, 125],
  danhDauNhan: 2,           // Hắc Long, Đánh dấu: bé bị đánh dấu mà trả lời sai thì boss nhắm thẳng, sát thương gấp đôi     // đòn khủng sau khi tụ lực: mỗi bé mất 38 tới 52 máu. Đánh vỡ giáp trước lúc đó thì phá được chiêu
  tenChieu: {               // tên chiêu từng giai đoạn: Băng Long, Hỏa Long, Hắc Long
    mot: ['Băng Nha', 'Viêm Trảo', 'Ảnh Tập'],
    ca: ['Băng Vĩ Tảo', 'Hỏa Long Tức', 'Hắc Long Tức'],
    tuLuc: ['Tụ Băng', 'Tụ Hỏa', 'Tụ Ám'],
    bungNo: ['Băng Phong Bạo', 'Hỏa Ngục Thiên Thạch', 'Hắc Diệt']
  },
  nangLuongToiDa: 3,
  diemChienKyToiDa: 5,
  diemChienKyBatDau: 3,
  quaiNho: [
    { id: 'm1', loai: 'warrior', ten: 'Cốt Kiếm', mau: 125 },
    { id: 'm2', loai: 'mage',    ten: 'Cốt Pháp', mau: 115 },
    { id: 'm3', loai: 'mage',    ten: 'Cốt Pháp', mau: 115 },
    { id: 'm4', loai: 'warrior', ten: 'Cốt Kiếm', mau: 125 }
  ],
  quaiGiamSatThuong: 0.12,  // mỗi quái nhỏ còn sống giảm 12% sát thương lên boss, tối đa giảm 48%
  quaiWarriorDanh: 16, quaiMageDanh: 14, quaiMageHoiBoss: 45,
  phanChanMau: 140,         // hạ 1 quái nhỏ: boss mất 140 máu, 1 sức bền, phe mình +1 điểm chiến kỹ
  voGiapMau: 120,           // boss hết sức bền: mất thêm 120 máu và choáng 1 lượt
  hopKichDanhQuai: 360,
  hoiMauChienKy: 65,
  nhanVatMacDinh: { mau: 300, tanCong: 100 },
  // Cân bằng 16/12 chiều: game khó hơn, máu hay xuống dưới 30%, nhưng trả lời đúng vẫn là cách sống sót
  nhanGiaiDoan: [1.3, 1.6, 1.9],  // boss giai đoạn sau đánh đau hơn
  giamKhiDung: 0.7,             // bé trả lời đúng chỉ nhận 70% sát thương (thủ thế được)
  uuTienSai: 0.75,              // đòn đánh một bé: 75% nhắm bé vừa trả lời sai
  hoiKhiQuaGiaiDoan: 0.35,      // qua giai đoạn chỉ hồi 35% máu (bé gục thì đứng dậy với 35%)
  hoiSinhKhiDung: 0.35,         // bé đã gục mà trả lời đúng thì đứng dậy với 35% máu
  motNguoiMauBoss: 0.6,         // chơi 1 người: boss còn 60% máu
  motNguoiDanh: 0.8,            // chơi 1 người: boss đánh nhẹ hơn 20% vì một mình gánh hết đòn
  // Lên cấp kiểu roguelike: kinh nghiệm từ trả lời đúng, diệt quái, phá giáp, qua giai đoạn
  kinhNghiem: { dung: 10, dietQuai: 3, voGiap: 4, quaGiaiDoan: 20 },
  kinhNghiemCap: [45, 60, 75, 90, 105, 120, 140, 160],
  thoiGianLenCap: 10,   // tối đa; ai cũng chọn xong là vào trận ngay
  // Bậc sát thương rõ ràng (16/12 15:15, Calasu chê hợp kích yếu hơn chiến kỹ Xạ Thủ):
  // đánh thường 1 < chiến kỹ ~2 < chiêu cuối ~4 < hợp kích = (chiêu cuối bé 1 + chiêu cuối bé 2) x 1,3.
  // hệ số theo phạm vi: [mục tiêu chính, mục tiêu phụ]
  heSoChienKy: { don: [2.2, 0], 'khuech-tan': [1.6, 1.0], 'toan-san': [1.3, 1.0] },
  heSoChieuCuoi: { don: [5.0, 0], 'khuech-tan': [4.0, 2.5], 'toan-san': [3.6, 2.4] },
  heSoHopKich: 1.15,
  xuyenKhien: { thuong: 0, 'chien-ky': 0, 'chieu-cuoi': 0.5, 'hop-kich': 1 },   // quái nhỏ giảm sát thương lên boss; chiêu cuối xuyên một nửa, hợp kích xuyên hết
  tiLeSao: [0.55, 0.33, 0.12],   // tỉ lệ ra thẻ 1, 2, 3 sao
  lenCapCong: 0.08, lenCapMau: 0.1   // mỗi cấp: +8% tấn công, +10% máu tối đa
};
// Chúc phúc theo Vận Mệnh, lấy ý từ Vũ Trụ Mô Phỏng (Star Rail): mỗi lần lên cấp chọn 1 trong 3.
// Gom đủ 3 chúc phúc cùng một Vận Mệnh thì bật Cộng Hưởng (mạnh hẳn). Bốc được bộ xịn thì game dễ hẳn: đó là phần thưởng.
// sao: 1 thường, 2 hiếm, 3 truyền thuyết. toiDa: số lần được lấy chồng.
const VAN_MENH = {
  'huy-diet':  { ten: 'Hủy Diệt',  mau: '#ff5a4a', icon: 'fire',        congHuong: 'Mọi đòn +50% sát thương' },
  'bao-ho':    { ten: 'Bảo Hộ',    mau: '#5aa8ff', icon: 'shield',      congHuong: 'Đòn boss giảm một nửa' },
  'phong-phu': { ten: 'Phong Phú', mau: '#4fe08a', icon: 'green-heart', congHuong: 'Hồi đầy máu, hút máu +35%' },
  'san-ban':   { ten: 'Săn Bắn',   mau: '#ffd15a', icon: 'target',      congHuong: '+50% chí mạng' },
  'tri-tue':   { ten: 'Trí Tuệ',   mau: '#c07aff', icon: 'aura-purple', congHuong: 'Trả lời đúng: đòn gấp rưỡi' }
};
const THE = [
  { id: 'cuong-no',   vm: 'huy-diet',  sao: 1, toiDa: 3, ten: 'Cuồng Nộ',   mo: '+30% sát thương' },
  { id: 'lieu-mang',  vm: 'huy-diet',  sao: 2, toiDa: 2, ten: 'Liều Mạng',  mo: 'Dưới nửa máu: +80% sát thương' },
  { id: 'diet-the',   vm: 'huy-diet',  sao: 3, toiDa: 1, ten: 'Diệt Thế',   mo: 'Chiêu cuối gấp đôi' },
  { id: 'giap-day',   vm: 'bao-ho',    sao: 1, toiDa: 3, ten: 'Giáp Dày',   mo: 'Nhận ít hơn 20% sát thương' },
  { id: 'khien-dung', vm: 'bao-ho',    sao: 2, toiDa: 2, ten: 'Khiên Học',  mo: 'Trả lời đúng: khiên 60' },
  { id: 'bat-tu',     vm: 'bao-ho',    sao: 3, toiDa: 1, ten: 'Bất Tử',     mo: 'Gục còn 1 máu, mỗi giai đoạn' },
  { id: 'suc-song',   vm: 'phong-phu', sao: 1, toiDa: 3, ten: 'Sức Sống',   mo: '+30% máu tối đa, hồi đầy' },
  { id: 'hut-mau',    vm: 'phong-phu', sao: 2, toiDa: 2, ten: 'Hút Máu',    mo: 'Hồi 35% sát thương gây ra' },
  { id: 'tai-sinh',   vm: 'phong-phu', sao: 3, toiDa: 1, ten: 'Tái Sinh',   mo: 'Trả lời đúng: hồi 20% máu' },
  { id: 'ngam-chuan', vm: 'san-ban',   sao: 1, toiDa: 3, ten: 'Ngắm Chuẩn', mo: '+25% chí mạng' },
  { id: 'diem-yeu',   vm: 'san-ban',   sao: 2, toiDa: 1, ten: 'Điểm Yếu',   mo: '+15% chí mạng, chí mạng gấp ba' },
  { id: 'song-kich',  vm: 'san-ban',   sao: 3, toiDa: 1, ten: 'Song Kích',  mo: 'Đánh thường đánh hai lần' },
  { id: 'tu-khi',     vm: 'tri-tue',   sao: 1, toiDa: 2, ten: 'Tụ Khí',     mo: 'Trả lời đúng: +1 năng lượng' },
  { id: 'tiep-suc',   vm: 'tri-tue',   sao: 2, toiDa: 2, ten: 'Tiếp Sức',   mo: 'Đánh thường +2 điểm chiến kỹ' },
  { id: 'tinh-thong', vm: 'tri-tue',   sao: 3, toiDa: 1, ten: 'Tinh Thông', mo: 'Chiêu cuối chỉ cần 2 năng lượng' }
];
window.THE_LEN_CAP = THE;
window.VAN_MENH = VAN_MENH;
const THU_TU_O = ['m1', 'm2', 'boss', 'm3', 'm4'];

/* ===================== Công cụ ===================== */
const D = new Date();
const NGAY = D.getFullYear() + String(D.getMonth() + 1).padStart(2, '0') + String(D.getDate()).padStart(2, '0');
const GOC = 'calasu-khtn6-bosshoa/' + NGAY + '/';
const TRAM = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
const so = x => Number(x) || 0;
const chuoi = (x, n) => String(x == null ? '' : x).slice(0, n || 40);
const tron = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sao = o => JSON.parse(JSON.stringify(o));
const ngauNhien = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
const boDau = t => String(t || '').replace(/\*\*(.+?)\*\*/g, '$1');                       // bỏ dấu đánh dấu từ khóa
const inHoa = t => String(t || '').replace(/\*\*(.+?)\*\*/g, (m, x) => x.toUpperCase());  // từ khóa in hoa
const thoat = t => String(t || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inDam = t => thoat(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');                        // bản in đậm, dùng innerHTML được
function tronXen(ds) {      // trộn ngẫu nhiên, rồi tách các ý cùng một câu Đúng Sai để không đi liền nhau
  const nhom = i => { const q = cauHoi()[i]; return q && q.loai === 'ds' ? String(q.goc || '').replace(/[a-d]$/, '') : 'tn' + i; };
  const a = tron(ds.slice());
  for (let lan = 0; lan < 4; lan++) for (let i = 1; i < a.length; i++) {
    if (nhom(a[i]) !== nhom(a[i - 1])) continue;
    for (let j = 0; j < a.length; j++) {
      const t = a.slice(); [t[i], t[j]] = [t[j], t[i]];
      const ok = k => k < 0 || k >= t.length - 1 || nhom(t[k]) !== nhom(t[k + 1]);
      if (ok(i - 1) && ok(i) && ok(j - 1) && ok(j)) { [a[i], a[j]] = [a[j], a[i]]; break; }
    }
  }
  return a;
}
function idMay() {
  let id = null;
  try { id = sessionStorage.getItem('bosshoa-id'); } catch (e) {}
  if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem('bosshoa-id', id); } catch (e) {} }
  return id;
}
const cauHoi = () => Array.isArray(window.CAU_HOI) ? window.CAU_HOI : [];
function timNhanVat(id) {
  const ds = Array.isArray(window.NHAN_VAT) ? window.NHAN_VAT : [];
  const nv = ds.find(x => x && x.id === id) || {};
  const md = LUAT.nhanVatMacDinh;
  return { mau: so(nv.mau) > 0 ? so(nv.mau) : md.mau, tanCong: so(nv.tanCong) > 0 ? so(nv.tanCong) : md.tanCong };
}

/* ===================== Đường truyền ===================== */
function DuongMang() {           // nối thật qua 2 trạm MQTT công cộng, gửi qua cả hai cho chắc
  const ds = [], nghe = [];
  let baoKetNoi = () => {};
  const coMang = () => ds.some(c => c.connected);
  if (typeof mqtt !== 'undefined') {
    TRAM.forEach(url => {
      let c;
      try { c = mqtt.connect(url, { clientId: 'bh_' + Math.random().toString(16).slice(2, 10), connectTimeout: 8000, reconnectPeriod: 3000, clean: true }); } catch (e) { return; }
      c.on('connect', () => { c.subscribe(GOC + '#', { qos: 1 }); baoKetNoi(coMang()); });
      c.on('close', () => baoKetNoi(coMang()));
      c.on('offline', () => baoKetNoi(coMang()));
      c.on('error', () => {});
      c.on('message', (topic, payload) => {
        let m; try { m = JSON.parse(payload.toString()); } catch (e) { return; }
        if (!m || typeof m !== 'object') return;
        const k = topic.slice(GOC.length);
        nghe.forEach(f => { try { f(k, m); } catch (e) { console.error(e); } });
      });
      ds.push(c);
    });
  } else console.error('Chưa nạp thư viện mqtt: không nối được các máy với nhau.');
  return {
    gui(k, obj, giu) { const s = JSON.stringify(obj); ds.forEach(c => { if (c.connected) c.publish(GOC + k, s, { qos: 1, retain: !!giu }); }); },
    nghe(f) { nghe.push(f); },
    coMang,
    khiKetNoi(f) { baoKetNoi = f; setTimeout(() => f(coMang()), 0); }
  };
}
function DuongFirebase(cfg) {    // (Claude 16/12) nối các máy qua Firebase Realtime Database của Calasu
  const nghe = [];
  let baoKetNoi = () => {}, ketNoi = false, lech = 0;
  const ma = k => String(k).replace(/\//g, '|');            // khóa Firebase không được chứa dấu /
  const giai = k => String(k).replace(/\|/g, '/');
  let goc = null;
  try {
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
    const db = app.database();
    const phong = ((location.hash.match(/phong=([\w-]{1,24})/) || [])[1]) || '';   // thêm #phong=ten vào link để mở một phòng riêng, khỏi đụng phòng đang dạy
    goc = db.ref('boss-on-thi-v2/' + NGAY + (phong ? '-' + phong : '') + '/kenh');
    db.ref('.info/connected').on('value', s => { ketNoi = !!s.val(); baoKetNoi(ketNoi); });
    db.ref('.info/serverTimeOffset').on('value', s => { lech = Number(s.val()) || 0; });
    const batDau = Date.now();
    const nhan = snap => {
      const v = snap.val(); if (!v || typeof v.s !== 'string') return;
      let m; try { m = JSON.parse(v.s); } catch (e) { return; }   // gửi dạng chuỗi JSON: Firebase tự bỏ mảng rỗng và giá trị null nếu gửi thẳng object
      if (!m || typeof m !== 'object') return;
      // tin cũ từ trước lúc mở trang thì bỏ, trừ tin được giữ lại (trạng thái trận)
      if (!v.g && typeof v.t === 'number' && v.t < batDau + lech - 4000) return;
      const k = giai(snap.key);
      nghe.forEach(f => { try { f(k, m); } catch (e) { console.error(e); } });
    };
    goc.on('child_added', nhan);
    goc.on('child_changed', nhan);
  } catch (e) { console.error('Không nối được Firebase', e); }
  return {
    gui(k, obj, giu) { if (goc) goc.child(ma(k)).set({ s: JSON.stringify(obj), g: !!giu, t: firebase.database.ServerValue.TIMESTAMP, n: Math.random() }); },
    nghe(f) { nghe.push(f); },
    coMang: () => ketNoi,
    khiKetNoi(f) { baoKetNoi = f; setTimeout(() => f(ketNoi), 0); }
  };
}
function DuongNoiBo() {          // chế độ chơi thử: mọi thứ chạy trong một trang, không cần mạng
  const nghe = [], giuLai = {};
  return {
    gui(k, obj, giu) { const s = JSON.stringify(obj); if (giu) giuLai[k] = s; setTimeout(() => nghe.forEach(f => { try { f(k, JSON.parse(s)); } catch (e) { console.error(e); } }), 0); },
    nghe(f) { nghe.push(f); Object.keys(giuLai).forEach(k => setTimeout(() => { try { f(k, JSON.parse(giuLai[k])); } catch (e) { console.error(e); } }, 0)); },
    coMang: () => true,
    khiKetNoi(f) { setTimeout(() => f(true), 0); }
  };
}

/* ===================== Máy giáo viên: giữ trận đấu ===================== */
function nvCua(id) {
  const ds = Array.isArray(window.NHAN_VAT) ? window.NHAN_VAT : [];
  return ds.find(x => x && x.id === id) || ds[0] || {};
}
function phamViCua(nv, loai) {
  if (loai === 'hop-kich') return 'toan-san';
  if (loai === 'chien-ky') return (nv && nv.chienKyPhamVi) || 'don';
  if (loai === 'chieu-cuoi') return (nv && nv.chieuCuoiPhamVi) || 'toan-san';
  return 'don';
}
function mucTieuTheoPhamVi(phamVi, chinh, quaiSong) {
  const con = new Set(['boss', ...quaiSong]);
  if (phamVi === 'toan-san') return THU_TU_O.filter(id => con.has(id));
  const giua = con.has(chinh) ? chinh : 'boss';
  if (phamVi === 'khuech-tan') {
    const i = THU_TU_O.indexOf(giua), out = [];
    if (i > 0 && con.has(THU_TU_O[i - 1])) out.push(THU_TU_O[i - 1]);
    out.push(giua);
    if (i >= 0 && i < THU_TU_O.length - 1 && con.has(THU_TU_O[i + 1])) out.push(THU_TU_O[i + 1]);
    return out;
  }
  return [giua];
}
function sucBenGiaiDoan(i) {
  const gd = (window.BOSS_THONG_TIN && window.BOSS_THONG_TIN.giaiDoan) || [];
  return so((gd[i] || gd[0] || {}).sucBenToiDa) || [10, 12, 14][i] || 10;
}

function ChuPhong(duong, tocDo, laDemo, motNguoi) {
  let phucThuCau = false;
  let S, chon = {}, kho = [], hoiLai = [], daHoi = new Set(), conMs = 0, buocKe = null, tamDung = false, songCuoi = {};
  let khienDoi = false, luotItQuai = 0, nhatKy = {}, luotBoss = 0, luotTuLucCuoi = -99, luotBossGD = 0;
  const ms = giay => giay * 1000 / tocDo;
  // (Claude 16/12) Một phòng chỉ một màn giáo viên điều khiển: màn nào mở sau thấy màn khác đang chạy thì tự nhường, chỉ đứng xem
  const chuId = 'h' + Math.random().toString(36).slice(2, 9), chuBd = Date.now();
  let nhuong = false;
  const chuKhac = {};

  function boss0(i) { const sb = sucBenGiaiDoan(i), m = Math.round(LUAT.giaiDoanBoss[i] * ((S && S.heSoMau) || 1)); return { giaiDoan: i, tong: LUAT.giaiDoanBoss.length, mau: m, mauToiDa: m, sucBen: sb, sucBenToiDa: sb, biChoang: false, tuLuc: false, giapLua: false, demNguoc: i === 2 ? LUAT.demNguocTanThe : null, danhDau: null }; }
  function moi() {
    S = {
      gid: Math.random().toString(36).slice(2, 8), v: 0, giaiDoan: 'cho', tamDung: false, nguoiChoi: [],
      boss: boss0(0), diemChienKy: LUAT.diemChienKyBatDau, diemChienKyToiDa: LUAT.diemChienKyToiDa, quaiNho: [],
      luot: 0, cau: null, dapAn: null, conLai: 0, xucXac: null, choChon: null, pheDanh: null, bossDanh: null,
      daHoiHet: false, soCauDaHoi: 0, tongCau: cauHoi().length
    };
    chon = {}; hoiLai = []; daHoi = new Set(); buocKe = null; conMs = 0; tamDung = false; khienDoi = false; luotItQuai = 0; nhatKy = {}; luotBoss = 0; luotTuLucCuoi = -99; luotBossGD = 0;
    kho = tronXen(cauHoi().map((q, i) => i));
    S.heSoMau = 1; S.boss = boss0(0); S.lenCap = null;
  }
  /* ---------- Lên cấp ---------- */
  const buff0 = () => ({ st: 1, giap: 0, chiMang: 0.1, chiMangX: 2, hutMau: 0, phaGiap: 0, tiepSuc: 0, songKich: false, batTu: 0, batTuMoiGD: false,
    lieuMang: 0, cuoiX2: false, khienDung: 0, hoiDung: 0, nlDung: 0, nuaDon: false, triTue: false });
  const tcCua = p => {
    const b = p.buff || {};
    let tc = (p.tanCong || 100) * (b.st || 1);
    if (b.lieuMang && p.mau < p.mauToiDa * 0.5) tc *= 1 + b.lieuMang;   // Liều Mạng
    if (b.triTue && p.dung) tc *= 1.5;                                  // Cộng Hưởng Trí Tuệ
    if (p.dung && (p.chuoiDung || 0) >= 2) tc *= 1 + Math.min(LUAT.chuoiDungToiDa, LUAT.chuoiDungCong * (p.chuoiDung - 1));   // chuỗi đúng
    if (p.phucThu) tc *= LUAT.phucThuNhan;                              // đúng câu từng sai
    return tc;
  };
  const themKN = (p, n) => { if (p) p.kn = (p.kn || 0) + n; };
  function rutThe(p) {                     // 3 thẻ khác nhau; ưu tiên Vận Mệnh bé đã có để dễ gom Cộng Hưởng
    const dem = id => (p.the || []).filter(x => x === id).length;
    const conLai = THE.filter(t => dem(t.id) < t.toiDa);
    const coVM = [...new Set((p.the || []).map(id => (THE.find(t => t.id === id) || {}).vm).filter(Boolean))];
    const tay = [];
    for (let k = 0; k < 3; k++) {
      const r = Math.random(), tl = LUAT.tiLeSao;
      const sao = r < tl[2] ? 3 : r < tl[2] + tl[1] ? 2 : 1;
      const daVM = tay.map(id => THE.find(t => t.id === id).vm);
      let ds = conLai.filter(t => !tay.includes(t.id) && !daVM.includes(t.vm));
      if (coVM.length && Math.random() < 0.5) { const uu = ds.filter(t => coVM.includes(t.vm)); if (uu.length) ds = uu; }
      const dungSao = ds.filter(t => t.sao === sao);
      if (dungSao.length) ds = dungSao;
      if (!ds.length) ds = conLai.filter(t => !tay.includes(t.id));
      if (ds.length) tay.push(ds[Math.floor(Math.random() * ds.length)].id);
    }
    return tay;
  }
  function apThe(p, id) {
    const b = p.buff, the = THE.find(t => t.id === id);
    if (!the) return;
    if (id === 'cuong-no') b.st += 0.3;
    else if (id === 'lieu-mang') b.lieuMang += 0.8;
    else if (id === 'diet-the') b.cuoiX2 = true;
    else if (id === 'giap-day') b.giap = Math.min(0.7, b.giap + 0.2);
    else if (id === 'khien-dung') b.khienDung += 60;
    else if (id === 'bat-tu') { b.batTu = 1; b.batTuMoiGD = true; }
    else if (id === 'suc-song') { p.mauToiDa = Math.round(p.mauToiDa * 1.3); p.mau = p.mauToiDa; p.vuaHoi = true; }
    else if (id === 'hut-mau') b.hutMau = Math.min(0.9, b.hutMau + 0.35);
    else if (id === 'tai-sinh') b.hoiDung += 0.2;
    else if (id === 'ngam-chuan') b.chiMang = Math.min(0.95, b.chiMang + 0.25);
    else if (id === 'diem-yeu') { b.chiMangX = 3; b.chiMang = Math.min(0.95, b.chiMang + 0.15); }
    else if (id === 'song-kich') b.songKich = true;
    else if (id === 'tu-khi') b.nlDung += 1;
    else if (id === 'tiep-suc') b.tiepSuc += 1;
    else if (id === 'tinh-thong') { p.nangLuongToiDa = 2; p.nangLuong = Math.min(2, p.nangLuong); }
    (p.the = p.the || []).push(id);
    // đủ 3 chúc phúc cùng Vận Mệnh: Cộng Hưởng
    const vm = the.vm;
    p.congHuong = p.congHuong || [];
    if (!p.congHuong.includes(vm) && p.the.filter(x => (THE.find(t => t.id === x) || {}).vm === vm).length >= 3) {
      p.congHuong.push(vm);
      if (vm === 'huy-diet') b.st += 0.5;
      else if (vm === 'bao-ho') b.nuaDon = true;
      else if (vm === 'phong-phu') { p.mau = p.mauToiDa; b.hutMau = Math.min(0.9, b.hutMau + 0.35); p.vuaHoi = true; }
      else if (vm === 'san-ban') b.chiMang = Math.min(0.95, b.chiMang + 0.5);
      else if (vm === 'tri-tue') b.triTue = true;
      (S.congHuongMoi = S.congHuongMoi || []).push({ id: p.id, vm });
    }
  }
  function moLenCap(ke, dauTran) {          // lên cấp: tăng tấn công, máu tối đa, rồi chọn 1 trong 3 chúc phúc. Đầu trận: ai cũng chọn 1
    const ds = dauTran ? S.nguoiChoi.slice() : S.nguoiChoi.filter(p => (p.kn || 0) >= p.knCan);
    if (!ds.length) return ke();
    S.lenCap = ds.map(p => {
      if (!dauTran) {
        p.kn -= p.knCan; p.cap++;
        p.knCan = LUAT.kinhNghiemCap[Math.min(p.cap - 1, LUAT.kinhNghiemCap.length - 1)];
        p.tanCong = Math.round(p.tanCong * (1 + LUAT.lenCapCong));
        const them = Math.round(p.mauToiDa * LUAT.lenCapMau);
        p.mauToiDa += them; if (p.mau > 0) p.mau += them;
      }
      return { id: p.id, cap: p.cap, dauTran: !!dauTran, the: rutThe(p), chon: null };
    });
    sang('len-cap', LUAT.thoiGianLenCap, () => {
      S.lenCap.forEach(x => {
        const p = nguoi(x.id); if (!p) return;
        if (x.chon == null) x.chon = Math.floor(Math.random() * x.the.length);
        apThe(p, x.the[x.chon]);
      });
      S.lenCap = null;
      ke();
    });
  }

  const gui = () => { if (nhuong) return; S.v++; S.chu = { id: chuId, bd: chuBd }; S.luc = Date.now(); duong.gui('trang-thai', S, true); };
  const nguoi = id => S.nguoiChoi.find(p => p.id === id);
  const conDung = () => S.nguoiChoi.filter(p => p.mau > 0);
  const quaiSong = () => (S.quaiNho || []).filter(m => m.mau > 0);
  function sang(giaiDoan, giay, ke) { S.giaiDoan = giaiDoan; conMs = ms(giay); buocKe = ke; S.conLai = Math.ceil(giay); gui(); }
  function goiQuai() { S.quaiNho = LUAT.quaiNho.map(q => ({ id: q.id, loai: q.loai, ten: q.ten, mau: q.mau, mauToiDa: q.mau })); luotItQuai = 0; }

  setInterval(() => {                       // đồng hồ chung của trận, đứng yên khi tạm dừng
    if (nhuong || tamDung || !buocKe) return;
    conMs -= 250;
    const giay = Math.max(0, Math.ceil(conMs * tocDo / 1000));
    if ((S.giaiDoan === 'cau-hoi' || S.giaiDoan === 'chon-don') && giay !== S.conLai) { S.conLai = giay; gui(); }
    if (conMs <= 0) { const f = buocKe; buocKe = null; f(); }
  }, 250);

  function layCau() {                       // hỏi hết đề cương trước, rồi hỏi lại câu sai, rồi trộn lại từ đầu
    phucThuCau = false;
    if (kho.length) return kho.shift();
    if (hoiLai.length) { phucThuCau = true; return hoiLai.shift(); }
    kho = tronXen(cauHoi().map((q, i) => i)); return kho.shift();
  }
  function batDauTran() {
    if (S.giaiDoan !== 'cho' || !S.nguoiChoi.length) return;
    S.heSoMau = S.nguoiChoi.length === 1 ? LUAT.motNguoiMauBoss : 1; S.boss = boss0(0);   // chơi 1 người: boss yếu hơn
    sang('gioi-thieu', LUAT.thoiGianGioiThieu, () => moLenCap(cauMoi, true));   // vừa vào trận: chọn chúc phúc đầu tiên
  }
  function cauMoi() {
    const i = layCau(), q = cauHoi()[i];
    if (!q) { console.error('Không có câu hỏi'); return; }
    S.luot++; S.qi = i;
    if (S.luot === 1) goiQuai();
    else if (quaiSong().length <= 1) { luotItQuai++; if (luotItQuai >= 2) goiQuai(); }
    let thuTu = q.d.map((x, k) => k);
    if (q.loai === 'tn') thuTu = tron(thuTu);          // câu Đúng Sai giữ nguyên thứ tự Đúng, Sai
    S.thuTu = thuTu;
    S.cau = { so: S.luot, loai: q.loai, dan: inHoa(q.dan), noiDung: inHoa(q.h), noiDungHtml: inDam(q.h), danHtml: inDam(q.dan), luaChon: thuTu.map(k => q.d[k]), goc: q.goc || '', phucThu: phucThuCau };
    S.dapAn = null; S.xucXac = null; S.choChon = null; S.pheDanh = null; S.bossDanh = null;
    chon = {}; S.nguoiChoi.forEach(p => { p.daTraLoi = false; p.chon = null; p.dung = null; p.hoiSinh = false; p.vuaHoi = false; p.phucThu = false; });
    sang('cau-hoi', LUAT.thoiGianCau, chotCau);
  }
  function chotCau() {
    if (S.giaiDoan !== 'cau-hoi') return;
    const q = cauHoi()[S.qi], dung = S.thuTu.indexOf(q.dung);
    S.dapAn = dung;
    S.congHuongMoi = null;
    let coSai = false;
    S.nguoiChoi.forEach(p => {
      p.chon = (p.id in chon) ? chon[p.id] : null;
      p.dung = p.chon === dung;
      p.chuoiDung = p.dung ? (p.chuoiDung || 0) + 1 : 0;
      p.phucThu = !!(p.dung && S.cau.phucThu);
      if (p.dung) {
        p.dungTong++; themKN(p, LUAT.kinhNghiem.dung);
        const b = p.buff || {};
        p.nangLuong = Math.min(p.nangLuongToiDa, p.nangLuong + 1 + (b.nlDung || 0));        // Tụ Khí
        if (b.khienDung && p.mau > 0) p.khien = Math.max(p.khien || 0, b.khienDung);    // Khiên Học
        if (b.hoiDung && p.mau > 0 && p.mau < p.mauToiDa) { p.mau = Math.min(p.mauToiDa, p.mau + Math.round(p.mauToiDa * b.hoiDung)); p.vuaHoi = true; }   // Tái Sinh
      } else coSai = true;
      if (p.dung && p.mau <= 0) { p.mau = Math.round(p.mauToiDa * LUAT.hoiSinhKhiDung); p.hoiSinh = true; }   // gục rồi mà trả lời đúng thì đứng dậy
      if (p.dung) p.biDot = false; else if (S.boss.giaiDoan === 1 && p.mau > 0) p.biDot = true;   // Thiêu đốt
      (nhatKy[p.id] = nhatKy[p.id] || []).push({ goc: q.goc, cau: boDau(q.h), chon: p.chon == null ? null : S.cau.luaChon[p.chon], dapAn: q.d[q.dung], dung: p.dung });
    });
    if (coSai && !hoiLai.includes(S.qi)) hoiLai.push(S.qi);
    daHoi.add(S.qi); S.soCauDaHoi = daHoi.size; S.daHoiHet = daHoi.size >= cauHoi().length;
    sang('dap-an', coSai ? LUAT.thoiGianDapAnSai : LUAT.thoiGianDapAnDung, () => moLenCap(tungXucXac));
  }
  function tungXucXac() {
    let ds = conDung();
    if (!ds.length) return;
    const bang = ds.filter(x => x.dongBang), tuDo = ds.filter(x => !x.dongBang);
    if (tuDo.length) ds = tuDo;               // Đóng băng: xúc sắc không chọn bé đang bị đóng băng
    let mat = 1 + Math.floor(Math.random() * 6);
    let p = S.nguoiChoi[(mat % 2 === 1) ? 0 : 1] || S.nguoiChoi[0];
    if (!ds.includes(p)) {                    // chỉ còn một bé đứng: xúc sắc ra mặt của bé đó
      p = ds[0];
      const le = S.nguoiChoi.indexOf(p) === 0;
      if ((mat % 2 === 1) !== le) mat = mat === 6 ? 5 : mat + 1;
    }
    const dongTam = S.nguoiChoi.length >= 2 && S.nguoiChoi.every(x => x.dung);
    if (dongTam) S.diemChienKy = Math.min(LUAT.diemChienKyToiDa, S.diemChienKy + 1);   // cả hai cùng đúng: thêm 1 chiến kỹ chung
    S.xucXac = { mat, id: p.id, boQua: bang.map(x => x.id), dongTam };
    const biBang = !!p.dongBang;
    const biBangCua = {}; S.nguoiChoi.forEach(x => { biBangCua[x.id] = !!x.dongBang; });
    S.nguoiChoi.forEach(x => { x.dongBang = false; });
    const sauXucXac = () => {
      if (biBang && S.nguoiChoi.length === 1) return ra(p, 'hut', 'boss');   // chơi 1 người mà bị đóng băng: mất lượt
      const coCuoi = p.nangLuong >= p.nangLuongToiDa;
      const coHopKich = S.nguoiChoi.length >= 2 && S.nguoiChoi.every(x => x.mau > 0 && x.nangLuong >= x.nangLuongToiDa);
      if (!p.dung && !coCuoi) {
        const ban = S.nguoiChoi.find(x => x !== p && x.dung && x.mau > 0 && !biBangCua[x.id]);
        return ban ? ra(ban, 'yem-tro', 'boss') : ra(p, 'hut', 'boss');   // bé sai bị xúc xắc trúng: bạn đúng tung đòn yểm trợ
      }
      S.choChon = { id: p.id, coTheDanh: !!p.dung, coTheChienKy: !!p.dung && S.diemChienKy > 0, coTheTuyetKy: coCuoi, coTheHopKich: coHopKich };
      sang('chon-don', LUAT.thoiGianChonDon, () => ra(p, p.dung ? 'thuong' : 'hut', 'boss'));
    };
    if (S.nguoiChoi.length === 1) { S.xucXac = null; return sauXucXac(); }   // chơi 1 người: không gieo xúc xắc
    sang('xuc-xac', LUAT.thoiGianXucXac, sauXucXac);
  }
  function danhBoss(tho, xuyenKhien) {   // xuyenKhien: true hoặc 1 là xuyên hết, 0,5 là xuyên một nửa lớp giảm của quái nhỏ
    let st = Math.max(0, Math.round(tho));
    const xuyen = xuyenKhien === true ? 1 : (Number(xuyenKhien) || 0);
    if (xuyen < 1) st = Math.round(st * (1 - quaiSong().length * LUAT.quaiGiamSatThuong * (1 - xuyen)));
    st = Math.min(st, S.boss.mau);
    // (16/12 15:20) bỏ khóa boss 1 máu chờ hỏi hết đề cương: đánh ra 0 sát thương nhìn như lỗi, Calasu chơi mãi không thắng. Máu boss được chỉnh để trận vẫn đi gần hết đề cương.
    S.boss.mau = Math.max(0, S.boss.mau - st);
    return st;
  }
  function danhQuai(id, tho) {
    const m = S.quaiNho.find(x => x.id === id);
    if (!m || m.mau <= 0) return null;
    const st = Math.min(m.mau, Math.round(tho)); m.mau -= st; return st;
  }
  function ra(p, loai, mucTieu) {
    S.choChon = null;
    const nv = nvCua(p.nhanVat);
    const songIds = quaiSong().map(m => m.id);
    const phamVi = phamViCua(nv, loai);
    const chinh = (mucTieu === 'boss' || songIds.includes(mucTieu)) ? mucTieu : 'boss';
    const trungDs = mucTieuTheoPhamVi(phamVi, chinh, songIds);
    const bossMauTruoc = S.boss.mau, bossSucBenTruoc = S.boss.sucBen;
    let phaVo = false, hoiMau = 0, batKhien = false, truSucBen = 0, hopKich = null, stChinh = 0;
    const mucTieuTrung = [];

    if (loai === 'hut') {
      S.pheDanh = { id: p.id, loai: 'hut', mucTieu: 'boss', satThuong: 0, bossMauTruoc, bossMauSauDon: bossMauTruoc, bossMauCuoi: bossMauTruoc, bossSucBenTruoc };
      return sang('phe-danh', LUAT.thoiGianHut, sauPheDanh);
    }
    const ghi = (id, st, laChinh) => { if (st == null) return; mucTieuTrung.push({ id, satThuong: st, chinh: laChinh }); if (laChinh || !stChinh) stChinh = st; };
    const chiMang = Math.random() < Math.min(1, ((p.buff && p.buff.chiMang) || 0) * (loai === 'chieu-cuoi' ? 1.5 : 1));   // chiêu cuối có tỉ lệ chí mạng gấp rưỡi, để chiến kỹ chí mạng khó vượt mặt chiêu cuối
    const tc = tcCua(p) * (chiMang ? ((p.buff && p.buff.chiMangX) || 2) : 1) * (loai === 'chieu-cuoi' && p.buff && p.buff.cuoiX2 ? 2 : 1);
    let chanGiap = false, phaGiapLua = false;
    if (S.boss.giapLua && loai !== 'thuong' && loai !== 'yem-tro' && trungDs.includes('boss')) { S.boss.giapLua = false; phaGiapLua = true; }   // chiến kỹ, chiêu cuối, hợp kích phá giáp lửa

    if (loai === 'hop-kich') {
      const p1 = S.nguoiChoi[0] || p, p2 = S.nguoiChoi[1] || p;
      hopKich = (typeof window.timHopKich === 'function' && window.timHopKich(p1.nhanVat, p2.nhanVat)) || { ten: 'Hợp Kích', kieu: 'hop-kich', nhanSatThuong: 2.7, themPhaGiap: 2 };
      S.nguoiChoi.forEach(x => { x.nangLuong = 0; });
      if (hopKich.khien) { khienDoi = true; batKhien = true; }
      if (so(hopKich.hoiMau) > 0) { hoiMau = so(hopKich.hoiMau); S.nguoiChoi.forEach(x => { if (x.mau > 0) x.mau = Math.min(x.mauToiDa, x.mau + hoiMau); }); }
      if (so(hopKich.hoanSP) > 0) S.diemChienKy = Math.min(LUAT.diemChienKyToiDa, S.diemChienKy + so(hopKich.hoanSP));
      // mỗi bé góp nguyên một chiêu cuối của mình (có tính chí mạng, Diệt Thế), cộng lại rồi nhân 1,3
      const cuoiCua = x => {
        const b = x.buff || {}, nvx = nvCua(x.nhanVat);
        const pv = (nvx && nvx.chieuCuoiPhamVi) || 'toan-san';
        const crit = Math.random() < Math.min(1, (b.chiMang || 0) * 1.5) ? (b.chiMangX || 2) : 1;
        return tcCua(x) * crit * (b.cuoiX2 ? 2 : 1) * LUAT.heSoChieuCuoi[pv][0];
      };
      const tcHop = (p1 === p2 ? cuoiCua(p1) : cuoiCua(p1) + cuoiCua(p2)) * LUAT.heSoHopKich * ((hopKich.nhanSatThuong || 2.7) / 2.7);
      trungDs.forEach(id => {
        if (id === 'boss') { ghi('boss', danhBoss(tcHop, LUAT.xuyenKhien['hop-kich']), true); truSucBen += 6 + so(hopKich.themPhaGiap); }
        else ghi(id, danhQuai(id, LUAT.hopKichDanhQuai), false);
      });
    } else if (loai === 'yem-tro') {          // bạn bị xúc xắc trúng mà sai: bé đúng tung đòn nhanh, không chọn chiêu
      S.diemChienKy = Math.min(LUAT.diemChienKyToiDa, S.diemChienKy + 1);
      const tcY = tc * LUAT.yemTroNhan;
      if (S.boss.giapLua) { ghi('boss', 0, true); chanGiap = true; }
      else { ghi('boss', danhBoss(tcY, false), true); truSucBen = 1; }
    } else if (loai === 'thuong') {
      S.diemChienKy = Math.min(LUAT.diemChienKyToiDa, S.diemChienKy + 1 + ((p.buff && p.buff.tiepSuc) || 0));
      const tcT = tc * (p.buff && p.buff.songKich ? 2 : 1);
      if (chinh === 'boss' && S.boss.giapLua) { ghi('boss', 0, true); chanGiap = true; }   // giáp lửa chặn đánh thường
      else if (chinh === 'boss') { ghi('boss', danhBoss(tcT, false), true); truSucBen = 1; }
      else ghi(chinh, danhQuai(chinh, tcT * 1.15), true);
    } else if (loai === 'chien-ky') {
      if (S.diemChienKy <= 0) return ra(p, 'thuong', chinh);
      S.diemChienKy = Math.max(0, S.diemChienKy - 1);
      if (nv.chienKyLoai === 'khien') { khienDoi = true; batKhien = true; }
      if (nv.chienKyLoai === 'hoi-mau') { hoiMau = LUAT.hoiMauChienKy; S.nguoiChoi.forEach(x => { if (x.mau > 0) x.mau = Math.min(x.mauToiDa, x.mau + hoiMau); }); }
      trungDs.forEach(id => {
        const laChinh = phamVi === 'toan-san' ? id === 'boss' : id === chinh;
        const hs = LUAT.heSoChienKy[phamVi] || LUAT.heSoChienKy.don;
        const nhan = (laChinh ? hs[0] : hs[1]) * (phamVi === 'don' && nv.chienKyLoai !== 'don' ? 0.75 : 1);   // chiến kỹ kèm khiên, hồi máu thì đánh nhẹ hơn
        if (id === 'boss') { ghi('boss', danhBoss(tc * nhan, LUAT.xuyenKhien['chien-ky']), laChinh); truSucBen += (phamVi === 'don' && nv.chienKyLoai === 'don') ? 3 : 2; }
        else ghi(id, danhQuai(id, tc * nhan * 1.15), laChinh);
      });
    } else if (loai === 'chieu-cuoi') {
      p.nangLuong = 0;
      trungDs.forEach(id => {
        const laChinh = phamVi === 'toan-san' ? id === 'boss' : id === chinh;
        const hs = LUAT.heSoChieuCuoi[phamVi] || LUAT.heSoChieuCuoi['toan-san'];
        const nhan = laChinh ? hs[0] : hs[1];
        if (id === 'boss') { ghi('boss', danhBoss(tc * nhan, LUAT.xuyenKhien['chieu-cuoi']), laChinh); truSucBen += 4; }
        else ghi(id, danhQuai(id, tc * nhan), laChinh);
      });
    }
    const bossMauSauDon = S.boss.mau;
    const gietQuai = songIds.filter(id => { const m = S.quaiNho.find(x => x.id === id); return m && m.mau <= 0; }).length;
    if (gietQuai > 0) {                       // phản chấn
      p.satThuongTong += danhBoss(LUAT.phanChanMau * gietQuai, true);
      truSucBen += gietQuai;
      themKN(p, LUAT.kinhNghiem.dietQuai * gietQuai);   // diệt quái không còn cho điểm chiến kỹ (trước đây xài hoài không hết)
    }
    if (truSucBen > 0 && p.buff && p.buff.phaGiap && trungDs.includes('boss')) truSucBen += p.buff.phaGiap;
    if (truSucBen > 0 && !S.boss.biChoang && S.boss.mau > 0) {
      S.boss.sucBen = Math.max(0, S.boss.sucBen - truSucBen);
      if (S.boss.sucBen === 0) {
        phaVo = true; S.boss.biChoang = true; p.satThuongTong += danhBoss(LUAT.voGiapMau, true); themKN(p, LUAT.kinhNghiem.voGiap);
        if (S.boss.giaiDoan === 2) S.boss.demNguoc = LUAT.demNguocTanThe;   // vỡ giáp: đếm ngược tận thế làm lại từ đầu
      }
    }
    const tongGay = mucTieuTrung.reduce((t, x) => t + x.satThuong, 0);
    p.satThuongTong += tongGay;
    let hutMau = 0;
    if (p.buff && p.buff.hutMau && p.mau > 0 && tongGay > 0) { hutMau = Math.min(p.mauToiDa - p.mau, Math.round(tongGay * p.buff.hutMau)); p.mau += hutMau; }
    S.pheDanh = {
      id: p.id, loai, phamVi, mucTieu: chinh, mucTieuTrung, hopKich,
      satThuong: stChinh, phaVoSucBen: phaVo, hoiMau, batKhien, gietCreep: gietQuai, chanGiap, phaGiapLua, chiMang, hutMau,
      songKich: loai === 'thuong' && !!(p.buff && p.buff.songKich),
      bossMauTruoc, bossMauSauDon, bossMauCuoi: S.boss.mau, bossSucBenTruoc
    };
    sang('phe-danh', loai === 'hop-kich' ? LUAT.thoiGianHopKich : loai === 'chieu-cuoi' ? LUAT.thoiGianChieuCuoi : LUAT.thoiGianPheDanh, sauPheDanh);
  }
  function sauPheDanh() {
    if (S.boss.mau <= 0) {
      if (S.boss.giaiDoan + 1 >= S.boss.tong) return sang('thang', 1, () => {});
      return sang('qua-giai-doan', LUAT.thoiGianQuaGiaiDoan, () => {
        S.boss = boss0(S.boss.giaiDoan + 1); luotBossGD = 0;
        S.nguoiChoi.forEach(p => {   // qua giai đoạn chỉ hồi một phần, ai gục thì đứng dậy
          p.mau = Math.min(p.mauToiDa, Math.max(0, p.mau) + Math.round(p.mauToiDa * LUAT.hoiKhiQuaGiaiDoan));
          p.biDot = false; p.dongBang = false; themKN(p, LUAT.kinhNghiem.quaGiaiDoan);
          if (p.buff && p.buff.batTuMoiGD) p.buff.batTu = 1;   // Bất Tử nạp lại mỗi giai đoạn
        });
        goiQuai();
        cauMoi();
      });
    }
    bossDanh();
  }
  function bossDanh() {
    if (!conDung().length) return;
    const bossMauTruocHoi = S.boss.mau;
    const nhan = khienDoi ? 0.5 : 1;
    khienDoi = false;
    const gd0 = Math.min(2, S.boss.giaiDoan);
    // Sát thương thật lên một bé: boss giai đoạn sau đau hơn, trả lời đúng thì thủ được, có giáp, có Bất Tử
    const chiu = (p, tho) => {
      let mat = Math.max(3, Math.round(tho * (LUAT.nhanGiaiDoan[gd0] || 1) * (S.nguoiChoi.length === 1 ? LUAT.motNguoiDanh : 1) * (p.dung ? LUAT.giamKhiDung : 1) * (1 - ((p.buff && p.buff.giap) || 0))));
      if (p.buff && p.buff.nuaDon) mat = Math.round(mat * 0.5);   // Cộng Hưởng Bảo Hộ
      let chan = 0;
      if (p.khien > 0) { chan = Math.min(p.khien, mat); p.khien -= chan; mat -= chan; }   // khiên đỡ trước
      mat = Math.min(p.mau, mat);
      let batTu = false;
      if (mat >= p.mau && p.buff && p.buff.batTu > 0) { mat = p.mau - 1; p.buff.batTu--; batTu = true; }
      p.mau -= mat;
      return { mat, batTu, chan };
    };
    const quaiHanhDong = [];
    let wIdx = Math.floor(Math.random() * 2);
    quaiSong().forEach(m => {
      const song = conDung(); if (!song.length) return;
      const h = m.loai === 'warrior' ? song[wIdx++ % song.length] : song[Math.floor(Math.random() * song.length)];   // hai Cốt Kiếm chia đều hai bé
      if (m.loai === 'warrior') {
        const d = chiu(h, LUAT.quaiWarriorDanh * nhan).mat;
        quaiHanhDong.push({ id: m.id, loai: 'warrior', tenChiu: 'Xung Kích', mucTieuHeroId: h.id, matMau: d, hoiMauBoss: 0 });
      } else {
        const d = chiu(h, LUAT.quaiMageDanh * nhan).mat;
        const hoi = Math.min(LUAT.quaiMageHoiBoss, S.boss.mauToiDa - S.boss.mau);
        S.boss.mau = Math.min(S.boss.mauToiDa, S.boss.mau + hoi);
        quaiHanhDong.push({ id: m.id, loai: 'mage', tenChiu: 'Hắc Cầu', mucTieuHeroId: h.id, matMau: d, hoiMauBoss: hoi });
      }
    });
    const sauBoss = () => {
      if (!conDung().length) return sang('thua', LUAT.thuaChoiLaiSau, () => {
        S.boss.mau = S.boss.mauToiDa; S.boss.sucBen = S.boss.sucBenToiDa; S.boss.biChoang = false; S.boss.tuLuc = false;
        S.boss.giapLua = false; if (S.boss.giaiDoan === 2) S.boss.demNguoc = LUAT.demNguocTanThe;
        S.nguoiChoi.forEach(p => { p.mau = p.mauToiDa; p.nangLuong = 0; p.biDot = false; p.dongBang = false; });
        cauMoi();
      });
      cauMoi();
    };
    luotBoss++; luotBossGD++;
    const gdi = Math.min(2, S.boss.giaiDoan), ten = LUAT.tenChieu;
    const coQuai = quaiHanhDong.length > 0;
    const dot = [];                           // Thiêu đốt: bé đang dính lửa mất máu mỗi lượt boss
    if (gdi === 1) S.nguoiChoi.forEach(p => {
      if (!p.biDot || p.mau <= 0) return;
      const d = Math.min(p.mau, LUAT.dotMau); p.mau -= d;
      dot.push({ id: p.id, matMau: d, guc: p.mau <= 0 });
    });
    const ket = (bd, dur) => {
      bd.dot = dot; bd.quaiHanhDong = quaiHanhDong; bd.bossMauTruocHoi = bossMauTruocHoi;
      if (gdi === 0) (bd.trung || []).forEach(tr => {   // Đóng băng
        const p = nguoi(tr.id);
        if (p && p.mau > 0 && !p.dung && Math.random() < LUAT.dongBangTiLe) { p.dongBang = true; tr.dongBang = true; }
      });
      if (gdi === 1 && bd.chiuThuc !== 'choang' && !S.boss.giapLua && luotBossGD % LUAT.giapLuaCach === 0) { S.boss.giapLua = true; bd.batGiapLua = true; }   // Giáp dung nham
      if (gdi === 2) {                        // Đánh dấu bé kế tiếp
        const song = conDung();
        S.boss.danhDau = song.length ? song[Math.floor(Math.random() * song.length)].id : null;
      }
      S.bossDanh = bd;
      sang('boss-danh', dur, sauBoss);
    };
    const danhTrung = (ds, khoang, nhanThem) => ds.map(p => {
      const r = chiu(p, ngauNhien(khoang) * nhan * (nhanThem || 1));
      return { id: p.id, matMau: r.mat, guc: p.mau <= 0, batTu: r.batTu, chan: r.chan };
    });
    if (S.boss.biChoang) {                    // choáng: bỏ lượt; nếu đang tụ lực thì chiêu khủng bị phá
      const phaChieu = !!S.boss.tuLuc;
      S.boss.biChoang = false; S.boss.sucBen = S.boss.sucBenToiDa; S.boss.tuLuc = false;
      return ket({ kieu: 'mot', chiuThuc: 'choang', phaChieu, tenChieu: phaChieu ? ten.bungNo[gdi] : '', trung: [] }, coQuai ? LUAT.thoiGianBossChoang : LUAT.thoiGianBossChoangKhongQuai);
    }
    const song = conDung();
    if (gdi === 2) {                          // Hắc Long: đếm ngược tận thế và đánh dấu
      S.boss.demNguoc = Math.max(0, (S.boss.demNguoc == null ? LUAT.demNguocTanThe : S.boss.demNguoc) - 1);
      if (S.boss.demNguoc <= 0) {
        S.boss.demNguoc = LUAT.demNguocTanThe;
        return ket({ kieu: 'ca', chiuThuc: 'bung-no', tanThe: true, tenChieu: ten.bungNo[2], trung: danhTrung(song, LUAT.tanTheMau) }, coQuai ? LUAT.thoiGianBossBungNo : LUAT.thoiGianBossBungNoKhongQuai);
      }
      const dd = S.boss.danhDau && song.find(p => p.id === S.boss.danhDau);
      if (dd && !dd.dung) return ket({ kieu: 'mot', chiuThuc: 'can', nhanDoi: true, tenChieu: 'Truy Sát', trung: danhTrung([dd], LUAT.bossDanhMot, LUAT.danhDauNhan) }, coQuai ? LUAT.thoiGianBossDanh : LUAT.thoiGianBossDanhKhongQuai);
    }
    if (S.boss.tuLuc) {                       // bung đòn khủng đã tụ từ lượt trước: đánh cả hai
      S.boss.tuLuc = false;
      return ket({ kieu: 'ca', chiuThuc: 'bung-no', tenChieu: ten.bungNo[gdi], trung: danhTrung(song, LUAT.bossBungNo) }, coQuai ? LUAT.thoiGianBossBungNo : LUAT.thoiGianBossBungNoKhongQuai);
    }
    if (gdi < 2 && luotBoss - luotTuLucCuoi > LUAT.tuLucCachLuot && Math.random() < LUAT.tiLeTuLuc) {   // bắt đầu tụ lực (Hắc Long dùng đếm ngược thay cho tụ lực)
      S.boss.tuLuc = true; luotTuLucCuoi = luotBoss;
      return ket({ kieu: 'mot', chiuThuc: 'tu-luc', tenChieu: ten.tuLuc[gdi], chieuSapToi: ten.bungNo[gdi], trung: [] }, coQuai ? LUAT.thoiGianBossTuLuc : LUAT.thoiGianBossTuLucKhongQuai);
    }
    const ca = song.length > 1 && Math.random() < LUAT.tiLeDanhCa;
    const saiDs = song.filter(p => !p.dung);   // đòn đánh một bé ưu tiên bé vừa trả lời sai
    const motBe = saiDs.length && Math.random() < LUAT.uuTienSai ? saiDs[Math.floor(Math.random() * saiDs.length)] : song[Math.floor(Math.random() * song.length)];
    const trung = song.length ? danhTrung(ca ? song : [motBe], ca ? LUAT.bossDanhCa : LUAT.bossDanhMot) : [];
    ket({ kieu: ca ? 'ca' : 'mot', chiuThuc: ca ? (S.boss.giaiDoan >= 1 ? 'long-tuc' : 'quet-duoi') : 'can', tenChieu: ca ? ten.ca[gdi] : ten.mot[gdi], trung },
      ca ? (coQuai ? LUAT.thoiGianBossDanhCa : LUAT.thoiGianBossDanhCaKhongQuai) : (coQuai ? LUAT.thoiGianBossDanh : LUAT.thoiGianBossDanhKhongQuai));
  }

  duong.nghe((k, m) => {
    if (k === 'trang-thai') {
      const c = m && m.chu;
      if (!nhuong && !laDemo && c && c.id !== chuId && Date.now() - so(m.luc) < 12000 && (so(c.bd) < chuBd || (so(c.bd) === chuBd && String(c.id) < chuId))) {
        // chỉ nhường khi màn kia còn sống thật: thấy nó gửi thêm ít nhất một lần nữa (tab vừa tải lại thì màn cũ đã tắt, không gửi nữa)
        const truoc = chuKhac[c.id]; chuKhac[c.id] = so(m.v);
        if (truoc === undefined || so(m.v) <= truoc) return;
        nhuong = true;   // màn kia mở trước và còn đang chạy: nhường cho nó
        console.warn('Đã có màn giáo viên khác điều khiển phòng này. Màn này chỉ đứng xem.');
      }
      return;
    }
    if (nhuong) return;
    const id = chuoi(m.id, 20);
    if (!id) return;
    if (k === 'song/' + id) { songCuoi[id] = Date.now(); return; }
    if (k === 'vao/' + id) {
      songCuoi[id] = Date.now();
      let p = nguoi(id);
      const nvId = chuoi(m.nhanVat, 40), ten = chuoi(m.ten, 24).trim() || 'Người chơi';
      if (!p) {
        if (S.nguoiChoi.length >= LUAT.soNguoiChoi || S.giaiDoan !== 'cho') return;
        const cs = timNhanVat(nvId);
        p = { id, ten, nhanVat: nvId, mau: cs.mau, mauToiDa: cs.mau, tanCong: cs.tanCong, nangLuong: laDemo && !motNguoi ? 2 : 0, nangLuongToiDa: LUAT.nangLuongToiDa,
              cap: 1, kn: 0, knCan: LUAT.kinhNghiemCap[0], buff: buff0(), the: [], congHuong: [], khien: 0, hoiSinh: false, vuaHoi: false,
              daTraLoi: false, chon: null, dung: null, dungTong: 0, satThuongTong: 0, ketNoi: true, dongBang: false, biDot: false };
        S.nguoiChoi.push(p); gui();
        if (S.nguoiChoi.length >= LUAT.soNguoiChoi) sang('cho', 3, batDauTran);
      } else if (S.giaiDoan === 'cho' && (p.ten !== ten || p.nhanVat !== nvId)) {
        const cs = timNhanVat(nvId);
        Object.assign(p, { ten, nhanVat: nvId, mau: cs.mau, mauToiDa: cs.mau, tanCong: cs.tanCong }); gui();
      }
      return;
    }
    if (m.gid !== S.gid) return;
    const p = nguoi(id); if (!p) return;
    songCuoi[id] = Date.now();
    if (k === 'tra-loi/' + id) {
      if (S.giaiDoan !== 'cau-hoi' || !S.cau || so(m.cau) !== S.cau.so || (id in chon)) return;
      const a = Number(m.a); if (!(a >= 0 && a < S.cau.luaChon.length)) return;
      chon[id] = a; p.daTraLoi = true; gui();
      if (S.nguoiChoi.every(x => x.id in chon) && conMs > ms(0.55)) conMs = ms(0.55);   // hai bé xong: chốt luôn
    } else if (k === 'chon-the/' + id) {
      const x = S.lenCap && S.lenCap.find(y => y.id === id);
      if (S.giaiDoan !== 'len-cap' || !x || x.chon != null) return;
      const i = Number(m.i); if (!(i >= 0 && i < x.the.length)) return;
      x.chon = i; gui();
      xongLenCap();
    } else if (k === 'chon-don/' + id) {
      const cc = S.choChon;
      if (S.giaiDoan !== 'chon-don' || !cc || cc.id !== id) return;
      const loai = chuoi(m.loai, 20), mt = chuoi(m.mucTieu, 8) || 'boss';
      if (loai === 'hop-kich' && !cc.coTheHopKich) return;
      if (loai === 'chieu-cuoi' && !cc.coTheTuyetKy) return;
      if (loai === 'chien-ky' && !cc.coTheChienKy) return;
      if (!['thuong', 'chien-ky', 'chieu-cuoi', 'hop-kich', 'hut'].includes(loai)) return;
      buocKe = null;
      ra(p, (loai === 'thuong' && !cc.coTheDanh) ? 'hut' : loai, mt);
    }
  });

  setInterval(() => {                       // theo dõi ai còn kết nối
    let doi = false; const now = Date.now();
    S.nguoiChoi.forEach(p => { const kn = now - (songCuoi[p.id] || 0) < 9000; if (kn !== p.ketNoi) { p.ketNoi = kn; doi = true; } });
    if (doi) { gui(); xongLenCap(); }   // máy rớt mạng hoặc tab cũ bỏ đó thì khỏi chờ nó chọn
  }, 2000);
  function xongLenCap() {                   // ai còn kết nối cũng đã chọn: vào trận gần như ngay
    if (S.giaiDoan !== 'len-cap' || !S.lenCap) return;
    if (S.lenCap.every(y => y.chon != null || !(nguoi(y.id) || {}).ketNoi) && conMs > ms(0.6)) conMs = ms(0.6);
  }
  setInterval(gui, 4000);                   // gửi lại định kỳ cho máy mới vào

  moi(); setTimeout(gui, 800);
  return {
    batDau: () => { if (S.giaiDoan === 'cho' && S.nguoiChoi.length >= 1) { buocKe = null; batDauTran(); } },
    tamDung() { tamDung = !tamDung; S.tamDung = tamDung; gui(); return tamDung; },
    choiLai() { moi(); gui(); },
    baoCao() {
      let out = 'ĐÁNH BOSS ÔN HÓA · ' + new Date().toLocaleDateString('vi-VN') + '\n\n';
      S.nguoiChoi.forEach(p => {
        const ds = nhatKy[p.id] || [];
        out += p.ten + ': đúng ' + ds.filter(x => x.dung).length + '/' + ds.length + ' câu, gây ' + p.satThuongTong + ' sát thương\n';
        ds.filter(x => !x.dung).forEach(x => { out += '  - Sai (' + x.goc + '): ' + x.cau + ' | chọn: ' + (x.chon == null ? 'không trả lời' : x.chon) + ' | đúng: ' + x.dapAn + '\n'; });
        out += '\n';
      });
      return out;
    }
  };
}

/* ===================== Máy chơi thử (chỉ dùng khi chơi thử) ===================== */
function MayAo(duong, ten, nhanVat, tiLeDung) {
  const id = 'bot' + Math.random().toString(36).slice(2, 6);
  let daCau = 0, daChon = 0, daThe = -1;   // -1: chọn được cả chúc phúc đầu trận (lượt 0)
  duong.gui('vao/' + id, { id, ten, nhanVat });
  setInterval(() => duong.gui('song/' + id, { id }), 3000);
  duong.nghe((k, S) => {
    if (k !== 'trang-thai' || S.tamDung) return;
    if (S.giaiDoan === 'cau-hoi' && S.cau && S.cau.so !== daCau) {
      daCau = S.cau.so; const cauSo = S.cau.so, gid = S.gid;
      const q = cauHoi().find(x => x.goc === S.cau.goc);
      const dung = q ? S.cau.luaChon.indexOf(q.d[q.dung]) : 0;
      const a = Math.random() < tiLeDung ? dung : Math.floor(Math.random() * S.cau.luaChon.length);
      setTimeout(() => duong.gui('tra-loi/' + id, { id, gid, cau: cauSo, a }), 400 + Math.random() * 1400);
    }
    if (S.giaiDoan === 'len-cap' && S.lenCap) {
      const x = S.lenCap.find(y => y.id === id);
      if (x && x.chon == null && daThe !== S.luot) { daThe = S.luot; const gid = S.gid; setTimeout(() => duong.gui('chon-the/' + id, { id, gid, i: Math.floor(Math.random() * x.the.length) }), 700); }
    }
    if (S.giaiDoan === 'chon-don' && S.choChon && S.choChon.id === id && daChon !== S.luot) {
      daChon = S.luot; const gid = S.gid, cc = S.choChon;
      const song = (S.quaiNho || []).filter(m => m.mau > 0);
      let loai = 'thuong';
      if (cc.coTheHopKich) loai = 'hop-kich';
      else if (cc.coTheTuyetKy) loai = 'chieu-cuoi';
      else if (cc.coTheChienKy && (S.diemChienKy >= 2 || song.length >= 2)) loai = 'chien-ky';
      else if (!cc.coTheDanh) loai = 'hut';
      setTimeout(() => duong.gui('chon-don/' + id, { id, gid, loai, mucTieu: song.length ? song[0].id : 'boss' }), 1100);
    }
  });
}

/* ===================== Game: thứ giao diện dùng ===================== */
const nghe = { trangThai: [], suKien: [], ketNoi: [] };
const phat = (ten, ...a) => (nghe[ten] || []).forEach(f => { try { f(...a); } catch (e) { console.error(e); } });
let duong = null, chuPhong = null, T = null, mocNhan = 0, khoaSuKien = '', toiDangKy = null, laDemoHocSinh = false, daCoBanAo = false, motNguoiTuChoi = false;

function trangThaiGuiRa() {
  if (!T) return null;
  const t = sao(T);
  delete t.v; delete t.gid; delete t.qi; delete t.thuTu;
  if (t.giaiDoan === 'cau-hoi') { t.dapAn = null; t.nguoiChoi.forEach(p => { p.chon = null; p.dung = null; }); }
  t.toi = Game.toi;
  return t;
}
function nhanTrangThai(m) {
  if (T && m.gid === T.gid && so(m.v) <= so(T.v)) return;
  T = m; mocNhan = Date.now();
  if (Game.toi && toiDangKy && T.giaiDoan === 'cho' && !T.nguoiChoi.some(p => p.id === Game.toi)) duong.gui('vao/' + Game.toi, toiDangKy);   // trận mới: tự vào lại
  const tt = trangThaiGuiRa();
  const khoa = T.gid + '|' + T.luot + '|' + T.giaiDoan + '|' + T.boss.giaiDoan;
  if (khoa !== khoaSuKien) { khoaSuKien = khoa; phat('suKien', { loai: T.giaiDoan }, tt); }   // một lần mỗi khi sang bước mới
  phat('trangThai', tt);
}

const Game = {
  toi: null,
  luat: sao(LUAT),
  init(tuyChon) {
    const o = tuyChon || {};
    if (duong) return;
    const tocDo = so(o.tocDo) > 0 ? so(o.tocDo) : 1;
    const coFirebase = !!(window.FIREBASE_CAU_HINH && window.FIREBASE_CAU_HINH.databaseURL && window.firebase && window.firebase.database);
    duong = o.demo ? DuongNoiBo() : coFirebase ? DuongFirebase(window.FIREBASE_CAU_HINH) : DuongMang();   // có cấu hình Firebase thì dùng Firebase, không thì dùng trạm MQTT
    duong.khiKetNoi(ok => phat('ketNoi', ok));
    duong.nghe((k, m) => { if (k === 'trang-thai') nhanTrangThai(m); });
    const nv = i => ((window.NHAN_VAT || [])[i] || {}).id;
    if (o.vaiTro === 'giao-vien') {
      chuPhong = ChuPhong(duong, tocDo, !!o.demo);
      if (o.demo) { MayAo(duong, 'An', 'barbarian', 0.8); MayAo(duong, 'Bình', 'mage', 0.8); }
    } else {
      Game.toi = idMay();
      setInterval(() => { if (toiDangKy) duong.gui('song/' + Game.toi, { id: Game.toi }); }, 3000);
      if (o.demo) { chuPhong = ChuPhong(duong, tocDo, true, !!o.motNguoi); laDemoHocSinh = !o.motNguoi; motNguoiTuChoi = !!o.motNguoi; }
    }
  },
  thamGia(ten, nhanVatId, banNhanVatId) {   // banNhanVatId: chỉ dùng khi chơi thử, nhân vật của máy ảo đánh cùng
    if (!duong || !Game.toi) return;
    toiDangKy = { id: Game.toi, ten: chuoi(ten, 24).trim(), nhanVat: chuoi(nhanVatId, 40) };
    duong.gui('vao/' + Game.toi, toiDangKy);
    if (motNguoiTuChoi) setTimeout(() => { if (chuPhong) chuPhong.batDau(); }, 600);   // chơi 1 người: vào là đánh luôn
    if (laDemoHocSinh && !daCoBanAo) { daCoBanAo = true; setTimeout(() => MayAo(duong, 'Minh', banNhanVatId || (nhanVatId === 'mage' ? 'knight' : 'mage'), 0.8), 300); }
  },
  daThamGia() { return !!(T && Game.toi && T.nguoiChoi.some(p => p.id === Game.toi)); },
  traLoi(i) {
    if (!T || T.giaiDoan !== 'cau-hoi' || !Game.toi) return;
    const p = T.nguoiChoi.find(x => x.id === Game.toi); if (!p || p.daTraLoi) return;
    const goi = { id: Game.toi, gid: T.gid, cau: T.cau.so, a: Number(i) };
    duong.gui('tra-loi/' + Game.toi, goi);
    setTimeout(() => { const q = T && T.nguoiChoi.find(x => x.id === Game.toi); if (q && !q.daTraLoi && T.giaiDoan === 'cau-hoi' && T.cau.so === goi.cau) duong.gui('tra-loi/' + Game.toi, goi); }, 2500);
  },
  chonThe(i) { if (T && Game.toi && T.giaiDoan === 'len-cap') duong.gui('chon-the/' + Game.toi, { id: Game.toi, gid: T.gid, i: Number(i) }); },
  chonDon(loai, mucTieu) { if (T && Game.toi && T.giaiDoan === 'chon-don') duong.gui('chon-don/' + Game.toi, { id: Game.toi, gid: T.gid, loai, mucTieu: mucTieu || 'boss' }); },
  batDau() { if (chuPhong) chuPhong.batDau(); },
  tamDung() { return chuPhong ? chuPhong.tamDung() : false; },
  choiLai() { if (chuPhong) chuPhong.choiLai(); },
  baoCao() { return chuPhong ? chuPhong.baoCao() : ''; },
  trangThai() { return trangThaiGuiRa(); },
  on(ten, f) { if (nghe[ten] && typeof f === 'function') nghe[ten].push(f); }
};
window.Game = Game;
})();
