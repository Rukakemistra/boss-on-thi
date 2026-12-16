/* hop-kich.js · Trọn bộ 15 chiêu Hợp Kích cho mọi cặp 2 class bất kỳ (+ 6 chiêu đồng hệ khi 2 bé chọn trùng nhân vật) */
(function () {
'use strict';

// Khóa luôn sắp theo bảng chữ cái: [id1, id2].sort().join('+')
window.HOP_KICH = {
  // === 15 CẶP 2 CLASS KHÁC NHAU ===
  'barbarian+knight': {
    id: 'barbarian+knight',
    ten: 'Thánh Lôi Phá Trận',
    mau1: 0xf4c95d, mau2: 0xff7b3a,
    kieu: 'thanh-loi-pha-tran',
    khien: true, hoiMau: 0, themPhaGiap: 2, nhanSatThuong: 2.6, hoanSP: 0
  },
  'knight+mage': {
    id: 'knight+mage',
    ten: 'Tinh Kiếm Giáng Lâm',
    mau1: 0xf4c95d, mau2: 0x62c4ff,
    kieu: 'tinh-kiem-giang-lam',
    khien: true, hoiMau: 0, themPhaGiap: 1, nhanSatThuong: 2.65, hoanSP: 0
  },
  'knight+ranger': {
    id: 'knight+ranger',
    ten: 'Thánh Tiễn Phán Quyết',
    mau1: 0xf4c95d, mau2: 0x5ee39a,
    kieu: 'thanh-tien-phan-quyet',
    khien: true, hoiMau: 0, themPhaGiap: 3, nhanSatThuong: 2.55, hoanSP: 0
  },
  'knight+rogue': {
    id: 'knight+rogue',
    ten: 'Quang Ảnh Song Trảm',
    mau1: 0xf4c95d, mau2: 0xff5d8f,
    kieu: 'quang-anh-song-tram',
    khien: true, hoiMau: 0, themPhaGiap: 1, nhanSatThuong: 2.9, hoanSP: 0
  },
  'knight+rogue-hooded': {
    id: 'knight+rogue-hooded',
    ten: 'Thánh Thương Hộ Mệnh',
    mau1: 0xf4c95d, mau2: 0xb97aff,
    kieu: 'thanh-thuong-ho-menh',
    khien: true, hoiMau: 100, themPhaGiap: 1, nhanSatThuong: 2.45, hoanSP: 0
  },
  'barbarian+mage': {
    id: 'barbarian+mage',
    ten: 'Hỏa Lôi Thiên Thạch',
    mau1: 0xff7b3a, mau2: 0x62c4ff,
    kieu: 'hoa-loi-thien-thach',
    khien: false, hoiMau: 0, themPhaGiap: 2, nhanSatThuong: 2.85, hoanSP: 0
  },
  'barbarian+ranger': {
    id: 'barbarian+ranger',
    ten: 'Bão Tên Lôi Chấn',
    mau1: 0xff7b3a, mau2: 0x5ee39a,
    kieu: 'bao-ten-loi-chan',
    khien: false, hoiMau: 0, themPhaGiap: 3, nhanSatThuong: 2.7, hoanSP: 0
  },
  'barbarian+rogue': {
    id: 'barbarian+rogue',
    ten: 'Cuồng Phong Huyết Trảm',
    mau1: 0xff7b3a, mau2: 0xff5d8f,
    kieu: 'cuong-phong-huyet-tram',
    khien: false, hoiMau: 0, themPhaGiap: 1, nhanSatThuong: 3.05, hoanSP: 0
  },
  'barbarian+rogue-hooded': {
    id: 'barbarian+rogue-hooded',
    ten: 'Song Phủ Liệt Địa',
    mau1: 0xff7b3a, mau2: 0xb97aff,
    kieu: 'song-phu-liet-dia',
    khien: false, hoiMau: 85, themPhaGiap: 2, nhanSatThuong: 2.65, hoanSP: 0
  },
  'mage+ranger': {
    id: 'mage+ranger',
    ten: 'Tinh Vân Mưa Tiễn',
    mau1: 0x62c4ff, mau2: 0x5ee39a,
    kieu: 'tinh-van-mua-tien',
    khien: false, hoiMau: 0, themPhaGiap: 3, nhanSatThuong: 2.75, hoanSP: 0
  },
  'mage+rogue': {
    id: 'mage+rogue',
    ten: 'Ảo Ảnh Không Gian',
    mau1: 0x62c4ff, mau2: 0xff5d8f,
    kieu: 'ao-anh-khong-gian',
    khien: false, hoiMau: 0, themPhaGiap: 1, nhanSatThuong: 3.0, hoanSP: 0
  },
  'mage+rogue-hooded': {
    id: 'mage+rogue-hooded',
    ten: 'Tinh Lốc Tái Sinh',
    mau1: 0x62c4ff, mau2: 0xb97aff,
    kieu: 'tinh-loc-tai-sinh',
    khien: false, hoiMau: 110, themPhaGiap: 1, nhanSatThuong: 2.6, hoanSP: 0
  },
  'ranger+rogue': {
    id: 'ranger+rogue',
    ten: 'Ưng Ảnh Tuyệt Sát',
    mau1: 0x5ee39a, mau2: 0xff5d8f,
    kieu: 'ung-anh-tuyet-sat',
    khien: false, hoiMau: 0, themPhaGiap: 2, nhanSatThuong: 3.0, hoanSP: 0
  },
  'ranger+rogue-hooded': {
    id: 'ranger+rogue-hooded',
    ten: 'Phong Thương Liên Xạ',
    mau1: 0x5ee39a, mau2: 0xb97aff,
    kieu: 'phong-thuong-lien-xa',
    khien: false, hoiMau: 85, themPhaGiap: 2, nhanSatThuong: 2.65, hoanSP: 0
  },
  'rogue+rogue-hooded': {
    id: 'rogue+rogue-hooded',
    ten: 'Huyết Ảnh Toàn Phong',
    mau1: 0xff5d8f, mau2: 0xb97aff,
    kieu: 'huyet-anh-toan-phong',
    khien: false, hoiMau: 75, themPhaGiap: 1, nhanSatThuong: 2.95, hoanSP: 0
  },

  // === 6 CHIÊU ĐỒNG HỆ (KHI 2 BÉ CHỌN TRÙNG CLASS) ===
  'knight+knight': {
    id: 'knight+knight', ten: 'Song Kiếm Thánh Quang',
    mau1: 0xf4c95d, mau2: 0xfff0a8, kieu: 'dong-he-knight',
    khien: true, hoiMau: 60, themPhaGiap: 2, nhanSatThuong: 2.6, hoanSP: 2
  },
  'barbarian+barbarian': {
    id: 'barbarian+barbarian', ten: 'Song Lôi Phá Địa',
    mau1: 0xff7b3a, mau2: 0xffd25a, kieu: 'dong-he-barbarian',
    khien: false, hoiMau: 0, themPhaGiap: 3, nhanSatThuong: 2.85, hoanSP: 2
  },
  'mage+mage': {
    id: 'mage+mage', ten: 'Song Tinh Hủy Diệt',
    mau1: 0x62c4ff, mau2: 0xff8a3c, kieu: 'dong-he-mage',
    khien: false, hoiMau: 0, themPhaGiap: 2, nhanSatThuong: 2.9, hoanSP: 2
  },
  'ranger+ranger': {
    id: 'ranger+ranger', ten: 'Song Tiễn Xuyên Vân',
    mau1: 0x5ee39a, mau2: 0xaaffcc, kieu: 'dong-he-ranger',
    khien: false, hoiMau: 0, themPhaGiap: 3, nhanSatThuong: 2.75, hoanSP: 2
  },
  'rogue+rogue': {
    id: 'rogue+rogue', ten: 'Song Ảnh Đoạt Mệnh',
    mau1: 0xff5d8f, mau2: 0xffa6c9, kieu: 'dong-he-rogue',
    khien: false, hoiMau: 0, themPhaGiap: 1, nhanSatThuong: 3.1, hoanSP: 2
  },
  'rogue-hooded+rogue-hooded': {
    id: 'rogue-hooded+rogue-hooded', ten: 'Song Thương Bão Tố',
    mau1: 0xb97aff, mau2: 0x6ef7a9, kieu: 'dong-he-halberd',
    khien: false, hoiMau: 120, themPhaGiap: 2, nhanSatThuong: 2.6, hoanSP: 2
  }
};

window.timHopKich = function (nvId1, nvId2) {
  const a = String(nvId1 || 'knight');
  const b = String(nvId2 || 'mage');
  const key = [a, b].sort().join('+');
  return window.HOP_KICH[key] || window.HOP_KICH['knight+mage'];
};
})();
