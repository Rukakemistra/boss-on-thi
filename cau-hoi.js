/* cau-hoi.js · Claude làm · 42 câu Hóa lấy nguyên từ ĐỀ CƯƠNG ÔN TẬP HKI MÔN KHTN 6 (phân môn Hóa).
   Định dạng mỗi câu:
     loai: 'tn' (trắc nghiệm 4 lựa chọn) hoặc 'ds' (một ý của câu Đúng Sai, 2 lựa chọn Đúng / Sai)
     dan:  câu dẫn của câu Đúng Sai (hiện nhỏ phía trên), câu trắc nghiệm không có
     h:    nội dung câu hỏi; chữ nằm giữa hai cặp dấu ** là từ khóa, engine tự in hoa (và có bản in đậm cho giao diện)
     d:    các lựa chọn, giữ đúng thứ tự trong đề cương
     dung: số thứ tự lựa chọn đúng, đếm từ 0
     goc:  câu này nằm ở đâu trong đề cương                                                      */
window.CAU_HOI = [
  { loai: 'tn', goc: 'Phần I câu 1', h: 'Vật thể nào sau đây là vật **vô sinh**?', d: ['Con mèo', 'Cây lúa', 'Quyển sách', 'Con cá chép'], dung: 2 },
  { loai: 'tn', goc: 'Phần I câu 2', h: 'Vật thể nào sau đây là vật **hữu sinh**?', d: ['Cái bàn gỗ', 'Con gà mái', 'Hòn sỏi', 'Ly thủy tinh'], dung: 1 },
  { loai: 'tn', goc: 'Phần I câu 3', h: 'Khi đưa nước từ ngăn mát tủ lạnh vào **ngăn đá** để **đông đặc**, quá trình nào đang xảy ra?', d: ['Nước tỏa nhiệt và chuyển từ thể lỏng sang thể rắn', 'Nước thu nhiệt và chuyển từ thể rắn sang thể lỏng', 'Nước chuyển từ thể lỏng sang thể khí', 'Nước chuyển từ thể khí sang thể lỏng'], dung: 0 },
  { loai: 'tn', goc: 'Phần I câu 4', h: 'Nguồn nào sau đây là nguồn **gây ô nhiễm** không khí đáng kể?', d: ['Rừng cây xanh bạt ngàn vào ban ngày', 'Khí thải từ phương tiện giao thông, nhà máy, đốt rác thải, cháy rừng', 'Gió nhẹ thổi qua hồ nước sạch', 'Mưa rào làm sạch bụi'], dung: 1 },
  { loai: 'tn', goc: 'Phần I câu 5', h: 'Vật thể nào sau đây là vật thể **nhân tạo**?', d: ['Con sông', 'Cây xoài', 'Viên đá cuội', 'Chiếc xe đạp'], dung: 3 },
  { loai: 'tn', goc: 'Phần I câu 6', h: 'Đặc điểm cơ bản của chất ở **thể rắn** là:', d: ['Có hình dạng và thể tích cố định, khó bị nén', 'Không có hình dạng cố định, dễ bị nén mạnh', 'Có hình dạng của bình chứa, luôn bay lên cao', 'Không có thể tích xác định, chảy tràn trên mọi bề mặt'], dung: 0 },
  { loai: 'tn', goc: 'Phần I câu 7', h: 'Tính chất nào sau đây là **tính chất vật lí** của chất?', d: ['Gỗ cháy tạo thành than và khí carbon dioxide', 'Đinh sắt để lâu ngày trong không khí ẩm bị gỉ', 'Đường có vị ngọt, màu trắng, tan được trong nước', 'Vôi sống tác dụng với nước tỏa nhiệt'], dung: 2 },
  { loai: 'tn', goc: 'Phần I câu 8', h: 'Tính chất nào sau đây là **tính chất hóa học** của chất?', d: ['Nhiệt độ nóng chảy, nhiệt độ sôi', 'Màu sắc, mùi, vị', 'Khối lượng riêng, tính tan', 'Khả năng bị cháy, bị phân hủy tạo ra chất mới'], dung: 3 },
  { loai: 'tn', goc: 'Phần I câu 9', h: 'Sự **nóng chảy** là quá trình chuyển từ:', d: ['Thể lỏng sang thể rắn', 'Thể rắn sang thể lỏng', 'Thể lỏng sang thể khí', 'Thể khí sang thể lỏng'], dung: 1 },
  { loai: 'tn', goc: 'Phần I câu 10', h: 'Sự **sôi** là quá trình chuyển từ thể lỏng sang thể khí xảy ra:', d: ['Chỉ trên bề mặt chất lỏng ở mọi nhiệt độ', 'Cả trong lòng và trên bề mặt chất lỏng khi đạt nhiệt độ sôi', 'Khi hơi nước gặp lạnh', 'Khi chất lỏng hạ nhiệt độ xuống thấp'], dung: 1 },
  { loai: 'tn', goc: 'Phần I câu 11', h: 'Sự **bay hơi** là quá trình chuyển từ:', d: ['Thể rắn sang thể khí', 'Thể lỏng sang thể khí', 'Thể khí sang thể lỏng', 'Thể lỏng sang thể rắn'], dung: 1 },
  { loai: 'tn', goc: 'Phần I câu 12', h: 'Sự **ngưng tụ** và sự **đông đặc** lần lượt là quá trình chuyển từ:', d: ['Khí sang lỏng; lỏng sang rắn', 'Lỏng sang khí; rắn sang lỏng', 'Rắn sang lỏng; lỏng sang khí', 'Lỏng sang rắn; khí sang lỏng'], dung: 0 },
  { loai: 'tn', goc: 'Phần I câu 13', h: 'Đun sáp nến thì nến chuyển từ **rắn sang lỏng**; để nguội thì nến chuyển lại từ **lỏng sang rắn**. Đây là cặp quá trình nào?', d: ['Bay hơi và ngưng tụ', 'Nóng chảy và đông đặc', 'Sôi và ngưng tụ', 'Nóng chảy và bay hơi'], dung: 1 },
  { loai: 'tn', goc: 'Phần I câu 14', h: 'Ở điều kiện thường, **oxygen** là chất khí:', d: ['Không màu, không mùi, không vị', 'Có màu xanh nhạt, mùi hắc', 'Có màu nâu đỏ, mùi khai', 'Có màu vàng lục, vị chua'], dung: 0 },
  { loai: 'tn', goc: 'Phần I câu 15', h: 'Tầm quan trọng của **oxygen** đối với **sự sống** là:', d: ['Giúp thực vật quang hợp tạo tinh bột', 'Duy trì sự hô hấp của sinh vật (động vật, thực vật, con người)', 'Làm lạnh môi trường', 'Ngăn cản mọi sự cháy'], dung: 1 },
  { loai: 'tn', goc: 'Phần I câu 16', h: 'Vai trò của **oxygen** đối với **sự cháy** và quá trình đốt nhiên liệu là:', d: ['Dập tắt mọi đám cháy', 'Duy trì sự cháy và quá trình đốt nhiên liệu', 'Biến nhiên liệu thành chất rắn', 'Làm nhiên liệu không thể bốc cháy'], dung: 1 },
  { loai: 'tn', goc: 'Phần I câu 17', h: 'Biểu hiện của không khí **bị ô nhiễm** thường gặp là:', d: ['Trời quang đãng, không khí trong lành, dễ thở', 'Khói bụi mù mịt, mùi khó chịu, tầm nhìn giảm, dễ bị kích ứng mắt, ho, khó thở', 'Nước mưa trong suốt không lẫn tạp chất', 'Cây cối xanh tốt bất thường'], dung: 1 },
  { loai: 'tn', goc: 'Phần I câu 18', h: 'Đốt nến trong cốc úp ngược trên đĩa nước. Nến tắt rồi, đưa que đóm đang cháy vào phần khí còn lại trong cốc thì que đóm **tắt**, vì:', d: ['Phần khí còn lại chủ yếu là nitrogen và khí khác, không duy trì sự cháy như oxygen', 'Không khí bị hút hết ra ngoài', 'Que đóm bị ướt', 'Trong cốc có quá nhiều oxygen'], dung: 0 }
];

(function () {   // Phần II: mỗi ý Đúng Sai là một câu 2 lựa chọn
  const DS = ['Đúng', 'Sai'];
  const nhom = [
    { goc: 'Phần II câu 1', dan: 'Hai đĩa nước bằng nhau: đĩa thứ nhất để nơi thoáng gió, đĩa thứ hai để nơi ít gió. Sau một thời gian, nước ở đĩa thứ nhất giảm nhanh hơn.', y: [
      ['a', 'Nước trong hai đĩa **bay hơi** và chuyển từ thể lỏng sang thể khí.', true],
      ['b', '**Gió** làm cho quá trình bay hơi của nước diễn ra **nhanh hơn**.', true],
      ['c', 'Để kết quả chính xác hơn, cần dùng hai đĩa có kích thước **khác nhau** và lượng nước ban đầu **không bằng nhau**.', false],
      ['d', 'Có thể dùng kết quả này để giải thích vì sao quần áo phơi nơi **thoáng gió** thường **nhanh khô** hơn.', true]] },
    { goc: 'Phần II câu 2', dan: 'Một gia đình dùng nước đá để bảo quản thực phẩm.', y: [
      ['a', 'Nước đá tan thành nước lỏng là sự **nóng chảy**.', true],
      ['b', 'Muốn nước chuyển từ thể lỏng sang thể rắn cần **làm lạnh** nước.', true],
      ['c', 'Khi nước bay hơi, khối lượng nước luôn **tăng lên**.', false],
      ['d', 'Để nước đá tan nhanh hơn, có thể đặt nước đá ở nơi có nhiệt độ **cao hơn**.', true]] },
    { goc: 'Phần II câu 3', dan: 'Không khí là hỗn hợp nhiều chất khí.', y: [
      ['a', 'Không khí là **hỗn hợp** nhiều chất khí.', true],
      ['b', 'Khí **nitrogen** chiếm khoảng **78%** thể tích không khí.', true],
      ['c', 'Khí **oxygen** chiếm khoảng **78%** thể tích không khí.', false],
      ['d', 'Trong không khí còn có một lượng nhỏ khí **carbon dioxide**, hơi nước và các khí khác.', true]] },
    { goc: 'Phần II câu 4', dan: 'Úp một cốc thủy tinh lên ngọn nến đang cháy, sau một thời gian ngọn nến tắt.', y: [
      ['a', 'Ngọn nến tắt do lượng **oxygen** trong cốc **giảm dần**.', true],
      ['b', 'Oxygen là chất khí có khả năng **duy trì sự cháy**.', true],
      ['c', 'Ngọn nến tắt chứng tỏ oxygen **không có** trong không khí.', false],
      ['d', 'Khi **không** được cung cấp đủ oxygen, sự cháy **không thể** tiếp tục duy trì.', true]] },
    { goc: 'Phần II câu 5', dan: 'Ô nhiễm không khí là vấn đề đáng quan tâm hiện nay.', y: [
      ['a', 'Khói bụi từ các **phương tiện giao thông** có thể gây ô nhiễm không khí.', true],
      ['b', '**Đốt rác** ngoài trời có thể làm phát sinh các chất gây ô nhiễm không khí.', true],
      ['c', 'Trồng cây xanh **không có tác dụng** góp phần cải thiện chất lượng không khí.', false],
      ['d', 'Không khí bị ô nhiễm có thể ảnh hưởng **xấu** đến sức khỏe con người.', true]] },
    { goc: 'Phần II câu 6', dan: 'Các vật thể: cây mía, chiếc cốc thủy tinh, nước biển, cây bút nhựa.', y: [
      ['a', 'Cây mía là vật thể **tự nhiên** và là **vật sống** (vật hữu sinh).', true],
      ['b', 'Nước biển là vật thể **nhân tạo** vì có chứa nhiều chất khác nhau như muối ăn và nước.', false],
      ['c', 'Chiếc cốc thủy tinh là vật thể **nhân tạo** và được làm từ chất là **thủy tinh**.', true],
      ['d', 'Cây bút nhựa là **vật không sống** (vật vô sinh) và là vật thể **tự nhiên**.', false]] }
  ];
  nhom.forEach(n => n.y.forEach(([kt, h, dung]) =>
    window.CAU_HOI.push({ loai: 'ds', goc: n.goc + kt, dan: n.dan, h, d: DS, dung: dung ? 0 : 1 })));
})();
