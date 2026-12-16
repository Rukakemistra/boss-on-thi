/* chon-mon.js · Claude 16/12: màn chọn môn ôn lúc mới vào, và bản riêng cho học sinh (ẩn các nút của giáo viên) */
(function () {
  // Calasu không muốn điện thoại rung khi bị đánh: tắt rung cho cả game
  try { navigator.vibrate = function () { return false; }; } catch (e) {}
  const h = location.hash;
  if (h.includes('hoc-sinh')) document.body.classList.add('ban-hs');
  if (h.includes('demo')) return;                       // chơi thử: vào thẳng
  let daChon = null;
  try { daChon = sessionStorage.getItem('boss-mon'); } catch (e) {}
  if (daChon) { window.MON_ON = daChon; return; }
  const MON = [
    { id: 'hoa', ten: 'HÓA HỌC', mo: true },
    { id: 'ly', ten: 'VẬT LÝ', mo: false },
    { id: 'sinh', ten: 'SINH HỌC', mo: false }
  ];
  const lop = document.createElement('div');
  lop.id = 'chon-mon';
  lop.innerHTML = '<div class="cm-tieu">ÔN TẬP MÔN</div><div class="cm-hang">' +
    MON.map(m => `<button class="cm-mon${m.mo ? '' : ' khoa'}" data-id="${m.id}"${m.mo ? '' : ' disabled'}>${m.ten}${m.mo ? '' : '<small>Sắp có</small>'}</button>`).join('') + '</div>';
  document.body.appendChild(lop);
  lop.querySelectorAll('.cm-mon:not(.khoa)').forEach(b => b.addEventListener('click', () => {
    window.MON_ON = b.dataset.id;
    try { sessionStorage.setItem('boss-mon', b.dataset.id); } catch (e) {}
    if (window.AmThanh && window.AmThanh.moKhoa) { window.AmThanh.moKhoa(); window.AmThanh.click(); }
    lop.classList.add('an');
    setTimeout(() => lop.remove(), 260);
  }));
})();
