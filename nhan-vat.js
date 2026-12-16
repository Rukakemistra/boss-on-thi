/* nhan-vat.js · 6 nhân vật tên 2 chữ · Phạm vi chuẩn HSR: Đơn thể (1), Khuếch tán (3), Đánh lan (5) · Boss Băng Long 3 giai đoạn */
(function () {
'use strict';

window.NHAN_VAT = [
  {
    id: 'knight',
    vaiTro: 'Che chắn cả đội',
    baChieu: [{ icon: 'sword', ten: 'Chém', mo: '1 mục tiêu' }, { icon: 'shield', ten: 'Khiên Quang', mo: 'Cả đội chịu nửa đòn' }, { icon: 'sword-2', ten: 'Thánh Kiếm', mo: '3 mục tiêu' }],
    ten: 'Hiệp Sĩ',
    mau: 340,
    tanCong: 95,
    mauSac: '#f4c95d',
    vuKhiPhai: 'sword_C',
    vuKhiTrai: 'shield_B',
    vuKhiCuoi: 'sword_E',
    loaiDanh: 'melee',
    chienKyTen: 'Khiên Quang',
    chienKyLoai: 'khien',
    chienKyPhamVi: 'don',
    chieuCuoiTen: 'Thánh Kiếm',
    chieuCuoiPhamVi: 'khuech-tan',
    loaiCuoi: 'holy-sword'
  },
  {
    id: 'barbarian',
    vaiTro: 'Đánh lan, máu trâu',
    baChieu: [{ icon: 'axe', ten: 'Bổ Rìu', mo: '1 mục tiêu' }, { icon: 'lightning', ten: 'Lôi Phủ', mo: 'Sét đánh 3 mục tiêu' }, { icon: 'hammer', ten: 'Búa Sấm', mo: 'Cả sân' }],
    ten: 'Chiến Binh',
    mau: 320,
    tanCong: 110,
    mauSac: '#ff7b3a',
    vuKhiPhai: 'axe_C',
    vuKhiTrai: null,
    vuKhiCuoi: 'hammer_C',
    loaiDanh: 'melee',
    chienKyTen: 'Lôi Phủ',
    chienKyLoai: 'khuech-tan',
    chienKyPhamVi: 'khuech-tan',
    chieuCuoiTen: 'Búa Sấm',
    chieuCuoiPhamVi: 'toan-san',
    loaiCuoi: 'hammer-quake'
  },
  {
    id: 'mage',
    vaiTro: 'Đánh cả sân, máu mỏng',
    baChieu: [{ icon: 'blue-star', ten: 'Cầu Phép', mo: '1 mục tiêu' }, { icon: 'lightning-blue', ten: 'Tinh Cầu', mo: 'Cả sân' }, { icon: 'planet', ten: 'Tinh Hà', mo: 'Cả sân, rất mạnh' }],
    ten: 'Pháp Sư',
    mau: 260,
    tanCong: 125,
    mauSac: '#62c4ff',
    vuKhiPhai: 'staff_B',
    vuKhiTrai: null,
    vuKhiCuoi: 'staff_A',
    loaiDanh: 'magic',
    chienKyTen: 'Tinh Cầu',
    chienKyLoai: 'toan-san',
    chienKyPhamVi: 'toan-san',
    chieuCuoiTen: 'Tinh Hà',
    chieuCuoiPhamVi: 'toan-san',
    loaiCuoi: 'meteor'
  },
  {
    id: 'ranger',
    vaiTro: 'Bắn liên hoàn một mục tiêu',
    baChieu: [{ icon: 'target', ten: 'Bắn Tên', mo: '2 mũi tên' }, { icon: 'fire', ten: 'Liên Tiễn', mo: '4 mũi tên' }, { icon: 'thunderstorm', ten: 'Mưa Tên', mo: 'Cả sân' }],
    ten: 'Xạ Thủ',
    mau: 280,
    tanCong: 115,
    mauSac: '#5ee39a',
    vuKhiPhai: null,
    vuKhiTrai: 'bow_B_withString',
    vuKhiCuoi: 'bow_B_withString',
    loaiDanh: 'ranged',
    chienKyTen: 'Liên Tiễn',
    chienKyLoai: 'don',
    chienKyPhamVi: 'don',
    chieuCuoiTen: 'Mưa Tên',
    chieuCuoiPhamVi: 'toan-san',
    loaiCuoi: 'arrow-rain'
  },
  {
    id: 'rogue',
    vaiTro: 'Dồn sát thương một mục tiêu',
    baChieu: [{ icon: 'purple-fire', ten: 'Song Đao', mo: '2 nhát' }, { icon: 'star', ten: 'Đột Kích', mo: '3 nhát' }, { icon: 'upgrade', ten: 'Liên Trảm', mo: 'Gấp 5 sát thương' }],
    ten: 'Sát Thủ',
    mau: 280,
    tanCong: 130,
    mauSac: '#ff5d8f',
    vuKhiPhai: 'dagger_B',
    vuKhiTrai: 'dagger_A',
    vuKhiCuoi: 'sword_D',
    loaiDanh: 'melee',
    chienKyTen: 'Đột Kích',
    chienKyLoai: 'don',
    chienKyPhamVi: 'don',
    chieuCuoiTen: 'Liên Trảm',
    chieuCuoiPhamVi: 'don',
    loaiCuoi: 'shadow-x'
  },
  {
    id: 'rogue-hooded',
    vaiTro: 'Hồi máu cả đội',
    baChieu: [{ icon: 'aura-purple', ten: 'Đâm Kích', mo: '1 mục tiêu' }, { icon: 'green-heart', ten: 'Hồi Huyết', mo: 'Hồi 65 máu cả đội' }, { icon: 'rebirth', ten: 'Lốc Xoáy', mo: 'Cả sân' }],
    ten: 'Thương Thủ',
    mau: 300,
    tanCong: 110,
    mauSac: '#b97aff',
    vuKhiPhai: 'halberd',
    vuKhiTrai: null,
    vuKhiCuoi: 'halberd',
    loaiDanh: 'melee',
    chienKyTen: 'Hồi Huyết',
    chienKyLoai: 'hoi-mau',
    chienKyPhamVi: 'khuech-tan',
    chieuCuoiTen: 'Lốc Xoáy',
    chieuCuoiPhamVi: 'toan-san',
    loaiCuoi: 'vortex'
  }
];

window.BOSS_THONG_TIN = {
  ten: 'Băng Long',
  giaiDoan: [
    { ten: 'Băng Long', mauCore: 0x62e5ff, mauTinhThe: 0x45c4ff, mauThanTint: 0xffffff, mauHaoQuang: 0x7ae8ff, mauTroi: 0x1a223b, mauThanh: '#64d2ff', sucBenToiDa: 10 },
    { ten: 'Hỏa Long', mauCore: 0xff6224, mauTinhThe: 0xff7b29, mauThanTint: 0xffd2b8, mauHaoQuang: 0xff7b36, mauTroi: 0x2c1622, mauThanh: '#ff7842', sucBenToiDa: 12 },
    { ten: 'Hắc Long', mauCore: 0xc85cff, mauTinhThe: 0xb84dff, mauThanTint: 0xd8c4ff, mauHaoQuang: 0xd270ff, mauTroi: 0x1b1033, mauThanh: '#c572ff', sucBenToiDa: 14 }
  ]
};

window.COT_TRUYEN = {
  tieuDe: 'ĐẠI CHIẾN TAM LONG',
  dong1: 'Trả lời đúng câu hỏi Hóa học để hạ gục Tam Long.'
};
})();
