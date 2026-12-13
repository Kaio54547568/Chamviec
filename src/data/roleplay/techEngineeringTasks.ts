import type { CareerTask } from '../../types/index.ts';
import { buildRoleplayTask, type RoleplayScenarioSeed } from './roleplayBuilder.ts';

const SEEDS: RoleplayScenarioSeed[] = [
  {
    id: 'task-rp-001',
    careerId: 'lap-trinh-vien-fullstack',
    careerTitle: 'Lập trình viên Full-stack (Full-stack Web Developer)',
    title: 'Thử vai Full-stack: Xử lý nghẽn API trang đăng ký thi thử 15.000 thí sinh',
    scenario: 'Website luyện thi của trường mở cổng lúc 20:00 và có 15.000 học sinh truy cập cùng lúc khiến API nộp bài chậm 12 giây. Em cần chẩn đoán điểm nghẽn và đưa hệ thống ổn định trong 30 phút.',
    instructions: [
      'Giai đoạn 1: Đọc log truy vấn để tìm nguyên nhân chậm ở backend hay frontend.',
      'Giai đoạn 2: Chọn giải pháp tối ưu truy vấn cơ sở dữ liệu và bộ nhớ đệm.',
      'Giai đoạn 3: Bảo toàn dữ liệu bài làm đang nộp dở của thí sinh.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khoanh vùng nút thắt cổ chai',
        description: 'Log giám sát cho thấy CPU máy chủ DB chạm 98%, trong khi băng thông mạng chỉ dùng 20%. Em kiểm tra gì đầu tiên?',
        options: [
          { label: 'Kiểm tra các truy vấn SQL chưa có Index và lỗi N+1 query trên bảng kết quả', reasoning: 'CPU DB tăng vọt thường do quét toàn bảng (Full Table Scan) lặp lại nhiều lần.', outcome: 'Phát hiện ngay truy vấn lịch sử làm bài đang chạy 40 lần cho mỗi yêu cầu!', tone: 'positive', score: 3 },
          { label: 'Đổi màu nút bấm giao diện và nén lại ảnh logo', reasoning: 'Tối ưu tài nguyên tĩnh không giải quyết được tình trạng quá tải truy vấn DB.', outcome: 'Trang vẫn treo khi nộp bài vì DB tiếp tục kẹt hàng đợi.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 2: Triển khai khắc phục an toàn',
        description: 'Sau khi xác định bảng lịch sử thi thiếu Index trên cột user_id và đề thi bị đọc lại liên tục từ DB, em làm gì?',
        options: [
          { label: 'Thêm Composite Index không khóa bảng (CONCURRENTLY) và cache đề thi tĩnh lên Redis', reasoning: 'Giảm 90% lượt đọc DB cho dữ liệu đề thi dùng chung mà không làm gián đoạn truy cập.', outcome: 'Thời gian phản hồi API giảm từ 12 giây xuống còn 140 ms!', tone: 'positive', score: 3 },
          { label: 'Khởi động lại toàn bộ máy chủ DB mà không sửa câu truy vấn', reasoning: 'Khởi động lại chỉ xóa kết nối tạm thời và làm mất phiên đang chờ xử lý.', outcome: 'Hệ thống sập tiếp sau 2 phút vì lượng truy cập lại dồn về.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chống mất bài cho thí sinh',
        description: 'Để những lần sau dù mạng yếu thí sinh vẫn không mất đáp án đã chọn, em bổ sung cơ chế nào?',
        options: [
          { label: 'Lưu nháp tự động ở trình duyệt kết hợp khóa chống nộp trùng (Idempotency Key)', reasoning: 'Đảm bảo người dùng bấm nộp nhiều lần vẫn chỉ ghi nhận đúng 1 bài làm hoàn chỉnh.', outcome: '15.000 học sinh hoàn tất kỳ thi thử trơn tru với 0 phản ánh mất bài.', tone: 'positive', score: 3 },
          { label: 'Yêu cầu thí sinh tự ghi đáp án ra giấy phòng khi lỗi mạng', reasoning: 'Đẩy rủi ro kỹ thuật về phía người dùng làm giảm uy tín sản phẩm.', outcome: 'Nhiều học sinh phàn nàn trải nghiệm bất tiện.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy khoanh vùng sự cố hệ thống', description: 'Đọc đúng chỉ số CPU/DB thay vì đoán mò.' },
      { criterion: 'Kiến trúc hiệu năng Web', description: 'Biết kết hợp Index DB, Cache và Idempotency.' },
      { criterion: 'Trách nhiệm với người dùng', description: 'Ưu tiên không làm mất dữ liệu thí sinh.' },
    ],
  },
  {
    id: 'task-rp-002',
    careerId: 'ky-su-ai-machine-learning',
    careerTitle: 'Kỹ sư Trí tuệ nhân tạo (AI / Machine Learning Engineer)',
    title: 'Thử vai AI Engineer: Sửa mô hình AI nhận diện sâu bệnh bị thiên lệch dữ liệu',
    scenario: 'Mô hình AI phân loại bệnh lá lúa đạt độ chính xác 96% trong phòng lab nhưng khi đưa ra ruộng thực tế ở Đồng bằng sông Cửu Long chỉ đạt 58%. Em cần tìm nguyên nhân và cải tiến mô hình.',
    instructions: [
      'Giai đoạn 1: Kiểm tra phân phối tập dữ liệu huấn luyện (Train) so với ảnh thực tế.',
      'Giai đoạn 2: Xử lý tình trạng quá khớp (Overfitting) và nhiễu ánh sáng ngoài trời.',
      'Giai đoạn 3: Thiết kế vòng kiểm thử thực địa và giám sát sai số sau triển khai.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tìm nguyên nhân tụt độ chính xác',
        description: 'Khi soi lại bộ ảnh huấn luyện, em thấy toàn bộ ảnh bệnh lá đều được chụp trong phòng nền trắng, còn ảnh nông dân gửi về có nền bùn đất và nắng gắt.',
        options: [
          { label: 'Xác định lỗi lệch phân phối dữ liệu (Domain Shift) và mô hình đang học nhầm màu nền', reasoning: 'AI thường bám vào đặc trưng nền dễ học thay vì vết bệnh trên lá nếu dữ liệu thiếu đa dạng.', outcome: 'Bản đồ nhiệt Grad-CAM xác nhận mô hình đang nhìn vào nền trắng thay vì đốm lá!', tone: 'positive', score: 3 },
          { label: 'Tăng số tầng mạng nơ-ron lên gấp 3 lần với cùng tập ảnh cũ', reasoning: 'Mô hình lớn hơn trên dữ liệu lệch chỉ khiến tình trạng học vẹt nặng hơn.', outcome: 'Độ chính xác thực địa tiếp tục giảm xuống 54%.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Làm sạch & Tăng cường dữ liệu',
        description: 'Trong khi chờ thu thập thêm 2.000 ảnh ngoài đồng ruộng, em xử lý bộ dữ liệu hiện có thế nào?',
        options: [
          { label: 'Bổ sung ảnh thực địa nhiều điều kiện nắng/mưa và dùng Data Augmentation xoay, đổi sáng, cắt nền', reasoning: 'Giúp mô hình tập trung vào kết cấu vết bệnh thay vì ánh sáng hay phông nền.', outcome: 'Độ chính xác F1-score trên tập kiểm thử ngoài đồng tăng vọt lên 87%!', tone: 'positive', score: 3 },
          { label: 'Xóa hết các ảnh chụp ngoài đồng khó nhận diện khỏi tập kiểm thử', reasoning: 'Làm đẹp báo cáo giả tạo sẽ gây hậu quả cho nông dân khi dùng thật.', outcome: 'Báo cáo trông đẹp nhưng nông dân vẫn nhận chẩn đoán sai.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Cơ chế an toàn khi AI không chắc chắn',
        description: 'Khi độ tự tin dự đoán của AI dưới 65% trên một bức ảnh mờ, ứng dụng nên phản hồi ra sao?',
        options: [
          { label: 'Hiển thị thông báo chưa đủ chắc chắn, hướng dẫn chụp lại rõ nét hoặc chuyển chuyên gia nông nghiệp', reasoning: 'AI có trách nhiệm phải biết từ chối đoán mò khi độ tin cậy thấp.', outcome: 'Nông dân tin tưởng ứng dụng hơn vì không bị khuyến nghị phun thuốc sai.', tone: 'positive', score: 3 },
          { label: 'Vẫn in tên bệnh có xác suất cao nhất để giao diện trông thông minh', reasoning: 'Đoán bừa dễ dẫn đến dùng sai thuốc bảo vệ thực vật, tốn kém và hại cây.', outcome: 'Gây thiệt hại cho một số hộ thử nghiệm.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Hiểu bản chất dữ liệu ML', description: 'Nhận diện đúng Domain Shift và Overfitting.' },
      { criterion: 'Trung thực khoa học', description: 'Không cắt bỏ ca khó để làm đẹp số liệu test.' },
      { criterion: 'AI có trách nhiệm', description: 'Biết đặt ngưỡng tin cậy và fallback về con người.' },
    ],
  },
  {
    id: 'task-rp-003',
    careerId: 'ky-su-du-lieu-lon',
    careerTitle: 'Kỹ sư Dữ liệu lớn (Data Engineer)',
    title: 'Thử vai Data Engineer: Dựng luồng ETL xử lý 5 triệu giao dịch không trùng lặp',
    scenario: 'Công ty bán lẻ gặp lỗi doanh thu báo cáo buổi sáng cao gấp đôi thực tế vì luồng đồng bộ dữ liệu ban đêm chạy lại 2 lần sau khi mất mạng giữa chừng.',
    instructions: [
      'Giai đoạn 1: Kiểm tra nguyên nhân trùng lặp bản ghi trong Data Warehouse.',
      'Giai đoạn 2: Thiết kế pipeline bất biến (Idempotent) và kiểm tra chất lượng dữ liệu.',
      'Giai đoạn 3: Tối ưu chi phí lưu trữ và tốc độ truy vấn báo cáo.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Truy vết dữ liệu trùng',
        description: 'Bảng hóa đơn trong kho dữ liệu đang dùng lệnh INSERT nối đuôi mỗi khi job chạy lại. Em phát hiện điều gì?',
        options: [
          { label: 'Thiếu khóa duy nhất transaction_id và cơ chế MERGE/UPSERT theo phân vùng ngày', reasoning: 'Pipeline không có tính idempotent sẽ nhân đôi bản ghi mỗi lần retry.', outcome: 'Tìm ra đúng 1,2 triệu dòng giao dịch bị nhân bản từ lần chạy retry lúc 2h sáng.', tone: 'positive', score: 3 },
          { label: 'Chia đôi tổng doanh thu trên dashboard để bù trừ tạm', reasoning: 'Làm sai lệch số liệu các ngày không bị lỗi retry.', outcome: 'Số liệu tài chính sai hoàn toàn giữa các chi nhánh.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chuẩn hóa Pipeline Idempotent',
        description: 'Em thiết kế lại quy trình nạp dữ liệu đêm như thế nào để chạy lại bao nhiêu lần kết quả vẫn đúng?',
        options: [
          { label: 'Khử trùng tại tầng Staging theo transaction_id và ghi đè sạch phân vùng ngày (Partition Overwrite)', reasoning: 'Đảm bảo chạy lại 1 hay 10 lần đều cho đúng 1 tập dữ liệu duy nhất.', outcome: 'Báo cáo sáng hôm sau khớp 100% với sổ kế toán POS tại cửa hàng!', tone: 'positive', score: 3 },
          { label: 'Tắt hoàn toàn cơ chế tự động chạy lại khi có lỗi mạng', reasoning: 'Nếu mất mạng giữa đêm, sáng hôm sau sẽ thiếu dữ liệu hoàn toàn.', outcome: 'Ban giám đốc không có số liệu đầu ngày để họp.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kiểm soát chất lượng tự động (Data Quality)',
        description: 'Trước khi công bố dữ liệu lên báo cáo điều hành, bước kiểm tra tự động nào cần chạy?',
        options: [
          { label: 'Kiểm tra Not-Null, Unique ID, giá trị dương và đối soát tổng tiền so với nguồn gốc', reasoning: 'Chặn dữ liệu lỗi ngay trước khi chạm tới người ra quyết định.', outcome: 'Hệ thống cảnh báo sớm ngay khi nguồn POS gửi sai định dạng tiền tệ.', tone: 'positive', score: 3 },
          { label: 'Chờ bộ phận kinh doanh thấy số lạ thì báo lại để sửa tay', reasoning: 'Phát hiện muộn làm mất niềm tin vào hệ thống dữ liệu.', outcome: 'Đội dữ liệu mất cả tuần đi giải trình sự cố.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thiết kế Pipeline Idempotent', description: 'Đảm bảo tính nhất quán khi chạy lại.' },
      { criterion: 'Kiểm soát chất lượng dữ liệu', description: 'Chủ động kiểm tra ràng buộc và đối soát.' },
      { criterion: 'Tư duy hệ thống quy mô lớn', description: 'Quản lý phân vùng dữ liệu khoa học.' },
    ],
  },
  {
    id: 'task-rp-004',
    careerId: 'ky-su-dien-toan-dam-may-devops',
    careerTitle: 'Kỹ sư Điện toán đám mây & DevOps (DevOps / Cloud Engineer)',
    title: 'Thử vai DevOps: Cắt giảm 40% hóa đơn Cloud tăng vọt bất thường',
    scenario: 'Hóa đơn đám mây tháng này tăng vọt từ 80 triệu lên 145 triệu đồng dù lượng người dùng không tăng nhiều. Giám đốc kỹ thuật giao em rà soát trong 1 ngày.',
    instructions: [
      'Giai đoạn 1: Phân tích chi phí theo dịch vụ để tìm nguồn đốt tiền nhiều nhất.',
      'Giai đoạn 2: Tối ưu tài nguyên dư thừa và bật cơ chế co giãn tự động (Autoscaling).',
      'Giai đoạn 3: Thiết lập cảnh báo ngân sách tự động cho tháng tiếp theo.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Soi hóa đơn theo dịch vụ',
        description: 'Bảng phân bổ chi phí cho thấy: cụm máy chủ thử nghiệm (Staging) chạy 24/7 ở cấu hình cao nhất, và 4 TB log lỗi cũ không có lịch xóa.',
        options: [
          { label: 'Phân loại rõ tài nguyên Production vs Staging và chi phí lưu trữ log dư thừa', reasoning: 'Môi trường thử nghiệm không cần chạy ban đêm hoặc cuối tuần ở mức tải tối đa.', outcome: 'Tìm ra 52 triệu đồng/tháng đang bị đốt vào máy chủ thử nghiệm nhàn rỗi và log rác!', tone: 'positive', score: 3 },
          { label: 'Tắt bớt 50% máy chủ Production ngay lập tức vào giờ hành chính', reasoning: 'Cắt nhầm máy chủ phục vụ khách hàng thật sẽ làm sập ứng dụng.', outcome: 'Khách hàng không truy cập được dịch vụ và gọi khiếu nại liên tục.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Áp dụng FinOps & Autoscaling',
        description: 'Em triển khai biện pháp kỹ thuật nào để giảm tiền mà vẫn giữ nguyên tốc độ cho người dùng?',
        options: [
          { label: 'Hẹn giờ tự tắt Staging ngoài giờ làm, bật Autoscaling cho Production và đặt vòng đời xóa log sau 30 ngày', reasoning: 'Tối ưu đúng chỗ lãng phí mà vẫn bảo toàn khả năng chịu tải khi cao điểm.', outcome: 'Hóa đơn ước tính giảm ngay xuống còn 74 triệu đồng/tháng!', tone: 'positive', score: 3 },
          { label: 'Xóa toàn bộ log hệ thống ngay lập tức kể cả log kiểm toán bảo mật', reasoning: 'Xóa sạch log bảo mật vi phạm quy định truy vết khi có sự cố.', outcome: 'Không còn dấu vết để kiểm tra khi phát sinh lỗi giao dịch.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Phòng ngừa tái diễn',
        description: 'Làm thế nào để đội ngũ phát hiện sớm ngay nếu chi phí lại tăng bất thường giữa tháng?',
        options: [
          { label: 'Gắn nhãn (Cost Tagging) theo từng nhóm tính năng và đặt cảnh báo ngân sách ở ngưỡng 50%, 80%, 100%', reasoning: 'Minh bạch chi phí theo đội ngũ và cảnh báo sớm theo thời gian thực.', outcome: 'Tháng sau đội phát hiện ngay một vòng lặp vô hạn làm tăng log chỉ sau 2 giờ.', tone: 'positive', score: 3 },
          { label: 'Đợi cuối tháng kế toán nhận hóa đơn rồi mới kiểm tra lại', reasoning: 'Phát hiện chậm đồng nghĩa đã trả xong tiền cho sự lãng phí.', outcome: 'Ngân sách quý vẫn có nguy cơ vượt định mức.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy FinOps trên đám mây', description: 'Phân biệt môi trường chạy thật và thử nghiệm.' },
      { criterion: 'Tự động hóa vận hành', description: 'Dùng lịch tắt mở, lifecycle log và budget alert.' },
      { criterion: 'An toàn dịch vụ', description: 'Không cắt nhầm năng lực phục vụ khách hàng.' },
    ],
  },
  {
    id: 'task-rp-005',
    careerId: 'lap-trinh-vien-ung-dung-di-dong',
    careerTitle: 'Lập trình viên Ứng dụng di động (Mobile App Developer)',
    title: 'Thử vai Mobile Dev: Sửa lỗi app học tập ngốn pin & giật lag trên máy Android tầm trung',
    scenario: 'Ứng dụng học tập của đội em chạy mượt trên máy cao cấp, nhưng học sinh dùng điện thoại Android phổ thông phản ánh máy nóng ran, pin tụt nhanh và cuộn danh sách bị khựng.',
    instructions: [
      'Giai đoạn 1: Dùng công cụ Profiler đo nguyên nhân hao pin và rớt khung hình.',
      'Giai đoạn 2: Tối ưu danh sách cuộn dài và tiến trình chạy ngầm.',
      'Giai đoạn 3: Kiểm thử thực tế trên thiết bị cấu hình thấp và hỗ trợ offline.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chẩn đoán hiệu năng trên máy thật',
        description: 'Android Profiler cho thấy ứng dụng đang tải toàn bộ 200 ảnh độ phân giải 4K cùng lúc trong danh sách bài học và gọi API đồng bộ mỗi 3 giây.',
        options: [
          { label: 'Xác định nguyên nhân do giải mã ảnh quá lớn trên luồng UI và polling mạng liên tục', reasoning: 'Tải ảnh 4K cho ô nhỏ 120px làm tràn RAM và CPU giải mã liên tục gây nóng máy.', outcome: 'Bắt trúng cả hai thủ phạm chính gây giật khung hình và hao pin!', tone: 'positive', score: 3 },
          { label: 'Khuyên người dùng mua điện thoại mới mạnh hơn để học', reasoning: 'Bỏ qua người dùng phổ thông là sai lầm lớn của sản phẩm giáo dục.', outcome: 'Điểm đánh giá app trên CH Play tụt xuống 2.8 sao.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Tối ưu danh sách & Tiết kiệm pin',
        description: 'Em sẽ chỉnh sửa mã nguồn thế nào để app mượt 60 FPS và mát máy?',
        options: [
          { label: 'Dùng danh sách tái sử dụng (Virtualized List), nén/resize ảnh đúng kích thước hiển thị và chuyển đồng bộ theo sự kiện', reasoning: 'Giảm 80% bộ nhớ RAM và cho CPU nghỉ ngơi khi người dùng không thao tác.', outcome: 'Mức tiêu thụ pin giảm một nửa và cuộn danh sách mượt mà ngay trên máy RAM 3GB!', tone: 'positive', score: 3 },
          { label: 'Tăng tốc độ quay vòng gọi API lên 1 giây/lần cho dữ liệu mới hơn', reasoning: 'Đánh thức modem 4G/Wi-Fi liên tục sẽ càng đốt pin nhanh hơn.', outcome: 'Điện thoại nóng hơn và tốn thêm dung lượng 4G của học sinh.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Hỗ trợ học tập khi mất sóng',
        description: 'Nhiều học sinh vùng xa hay mất kết nối 4G khi đi xe buýt. Em thêm cải tiến gì?',
        options: [
          { label: 'Lưu bài học đã mở vào bộ nhớ đệm cục bộ (Offline Cache) và đồng bộ lại khi có mạng', reasoning: 'Trải nghiệm liên tục không gián đoạn là lợi thế lớn của ứng dụng di động.', outcome: 'Tỷ lệ học sinh hoàn thành bài học mỗi ngày tăng thêm 35%.', tone: 'positive', score: 3 },
          { label: 'Hiện màn hình trắng khóa toàn bộ app ngay khi rớt mạng', reasoning: 'Không thân thiện với học sinh có kết nối chập chờn.', outcome: 'Người dùng thoát app ngay lập tức mỗi khi qua vùng sóng yếu.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tối ưu hiệu năng di động', description: 'Quản lý RAM, ảnh và khung hình trên thiết bị phổ thông.' },
      { criterion: 'Tiết kiệm năng lượng', description: 'Tránh polling liên tục gây hao pin.' },
      { criterion: 'Thấu hiểu bối cảnh người dùng', description: 'Thiết kế tốt cho cả thiết bị yếu và mạng chập chờn.' },
    ],
  },
  {
    id: 'task-rp-006',
    careerId: 'ky-su-kiem-thu-phan-mem-qa-qc',
    careerTitle: 'Kỹ sư Kiểm thử phần mềm (Software QA / Automation Tester)',
    title: 'Thử vai QA/QC: Phát hiện lỗ hổng tính tiền trước giờ phát hành App Đặt vé',
    scenario: 'Chỉ còn 3 giờ nữa là đội lập trình bấm nút phát hành phiên bản mới của app đặt vé xe khách. Khi kiểm thử lần cuối, em phát hiện một lỗi lạ khi người dùng áp mã giảm giá và bấm Back.',
    instructions: [
      'Giai đoạn 1: Tái hiện chính xác các bước gây lỗi để chứng minh lỗi có thật.',
      'Giai đoạn 2: Đánh giá mức độ nghiêm trọng và báo cáo rõ ràng cho lập trình viên.',
      'Giai đoạn 3: Bổ sung ca kiểm thử tự động để lỗi không bao giờ lặp lại.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tái hiện lỗi âm thầm',
        description: 'Em thấy nếu nhập mã giảm 50.000đ, quay lại đổi ghế, rồi bấm thanh toán thật nhanh thì hệ thống trừ 2 lần mã giảm giá, giá vé còn 0 đồng.',
        options: [
          { label: 'Ghi lại đầy đủ các bước tái hiện (Steps to Reproduce), quay video màn hình và log API lỗi', reasoning: 'Bằng chứng tái hiện rõ ràng giúp lập trình viên tìm đúng dòng code trong vài phút.', outcome: 'Lập trình viên xác nhận lỗi Race Condition ngay lập tức và cảm ơn em!', tone: 'positive', score: 3 },
          { label: 'Cho qua vì nghĩ người dùng bình thường chắc ít ai bấm nhanh như vậy', reasoning: 'Lỗi liên quan đến tiền luôn bị khai thác rất nhanh sau khi phát hành.', outcome: 'Sau khi mở bán 1 tiếng, hàng trăm vé bị đặt với giá 0 đồng gây thiệt hại lớn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Đề xuất quyết định phát hành (Go / No-Go)',
        description: 'Quản lý dự án hỏi liệu có thể cứ phát hành đúng giờ rồi tuần sau sửa sau không. Em phản hồi thế nào?',
        options: [
          { label: 'Đề nghị hoãn phát hành khẩn (Blocker Severity) vì đây là lỗi sai lệch thanh toán tài chính trực tiếp', reasoning: 'Bảo vệ doanh nghiệp khỏi rủi ro tài chính là trách nhiệm cốt lõi của QA.', outcome: 'Quản lý đồng ý lùi 2 giờ để vá triệt để điều kiện kiểm tra mã giảm giá ở Backend.', tone: 'positive', score: 3 },
          { label: 'Đồng ý phát hành luôn miễn giao diện trông đẹp mắt', reasoning: 'Đánh đổi an toàn tài chính lấy tiến độ là quyết định rủi ro cao.', outcome: 'Công ty phải tạm đóng app khẩn cấp trong đêm để hoàn vé.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chặn lỗi tái diễn (Regression Test)',
        description: 'Sau khi lập trình viên sửa xong ở Backend, em làm gì tiếp theo?',
        options: [
          { label: 'Viết test case tự động bắn 2 yêu cầu áp mã đồng thời để kiểm chứng bản vá và chạy trước mọi bản build sau', reasoning: 'Kiểm thử hồi quy tự động giúp lỗi cũ không bao giờ quay lại.', outcome: 'Bản vá vượt qua 100% kiểm thử tải đồng thời và phát hành an toàn.', tone: 'positive', score: 3 },
          { label: 'Chỉ bấm thử 1 lần bằng tay rồi đóng ticket', reasoning: 'Thao tác tay khó kiểm tra lại được tình huống 2 request đến cùng mili-giây.', outcome: 'Nguy cơ tái phát vẫn còn khi code thanh toán được sửa về sau.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nhạy bén phát hiện ca biên (Edge Cases)', description: 'Nghĩ ra thao tác quay lại và bấm đồng thời.' },
      { criterion: 'Bản lĩnh bảo vệ chất lượng', description: 'Dám chặn phát hành khi có lỗi nghiêm trọng.' },
      { criterion: 'Tư duy tự động hóa kiểm thử', description: 'Biến lỗi thực tế thành regression test.' },
    ],
  },
  {
    id: 'task-rp-007',
    careerId: 'quan-ly-san-pham-cong-nghe',
    careerTitle: 'Quản lý sản phẩm công nghệ (Product Manager - PM)',
    title: 'Thử vai Product Manager: Quyết định tính năng ưu tiên khi nguồn lực có hạn',
    scenario: 'Đội sản phẩm app học tiếng Anh của em chỉ đủ thời gian làm 1 tính năng lớn trong quý này, nhưng sếp muốn làm Bảng xếp hạng bạn bè, đội Sale muốn làm Gói VIP mới, còn dữ liệu cho thấy 70% học sinh bỏ app sau ngày thứ 3.',
    instructions: [
      'Giai đoạn 1: Đặt mục tiêu ưu tiên dựa trên dữ liệu giữ chân người dùng.',
      'Giai đoạn 2: Thuyết phục các bên liên quan bằng bằng chứng thực tế.',
      'Giai đoạn 3: Thiết kế thử nghiệm gọn nhẹ (MVP) trước khi đầu tư lớn.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chẩn đoán điểm rơi người dùng',
        description: 'Phân tích phễu cho thấy học sinh bỏ app sau 3 ngày vì bài đầu quá khó và không biết hôm nay nên ôn phần nào. Em ưu tiên giải quyết gì?',
        options: [
          { label: 'Ưu tiên cải thiện luồng làm quen (Onboarding) cá nhân hóa trình độ và nhắc ôn tập thông minh', reasoning: 'Nếu cái xô đang thủng đáy ở ngày thứ 3, thêm tính năng mới cũng không giữ được người học.', outcome: 'Nhóm dữ liệu đồng tình đây là đòn bẩy lớn nhất để tăng tỷ lệ học đều.', tone: 'positive', score: 3 },
          { label: 'Làm ngay Bảng xếp hạng phức tạp vì đối thủ cũng có', reasoning: 'Sao chép đối thủ khi chưa sửa lỗi trải nghiệm cốt lõi dễ lãng phí công sức.', outcome: 'Người dùng mới bỏ đi trước khi kịp kết bạn để xem bảng xếp hạng.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 2: Giao tiếp với Sếp và đội Sale',
        description: 'Làm sao để trả lời đội Sale đang muốn ưu tiên gói VIP ngay lập tức?',
        options: [
          { label: 'Trình bày số liệu tỷ lệ rời bỏ ngày 3 và chứng minh giữ chân tốt sẽ giúp tăng doanh thu VIP gấp đôi ở quý sau', reasoning: 'PM giỏi dùng dữ liệu tác động kinh doanh chung để thống nhất các phòng ban.', outcome: 'Sếp và đội Sale đồng ý lùi gói VIP lại 1 chặng để sửa luồng Onboarding trước.', tone: 'positive', score: 3 },
          { label: 'Đồng ý làm tất cả mọi yêu cầu cùng lúc để khỏi mất lòng ai', reasoning: 'Ôm đồm quá tải khiến đội kỹ thuật kiệt sức và mọi tính năng đều dở dang.', outcome: 'Quý kết thúc mà không tính năng nào kịp hoàn thiện.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Thử nghiệm A/B Test gọn nhẹ',
        description: 'Trước khi viết code hoàn chỉnh mất 6 tuần, em thử nghiệm giả thuyết bằng cách nào?',
        options: [
          { label: 'Chạy A/B Test bài kiểm tra xếp lớp nhanh 3 câu trên 20% người dùng mới trong 1 tuần', reasoning: 'Kiểm chứng nhanh giảm rủi ro đầu tư sai hướng.', outcome: 'Nhóm thử nghiệm có tỷ lệ quay lại ngày thứ 7 tăng từ 18% lên 34%!', tone: 'positive', score: 3 },
          { label: 'Xây hẳn hệ thống AI phức tạp suốt 3 tháng rồi mới cho người dùng thử', reasoning: 'Chu kỳ phản hồi quá chậm nếu giả thuyết ban đầu sai.', outcome: 'Mất 3 tháng mới phát hiện người dùng ngại làm bài test dài.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy ưu tiên dựa trên dữ liệu', description: 'Sửa điểm nghẽn cốt lõi trước khi mở rộng.' },
      { criterion: 'Kỹ năng thuyết phục đa phòng ban', description: 'Kết nối mục tiêu người dùng với doanh thu.' },
      { criterion: 'Thử nghiệm tinh gọn (MVP / A/B Test)', description: 'Kiểm chứng nhanh trước khi mở rộng.' },
    ],
  },
  {
    id: 'task-rp-008',
    careerId: 'lap-trinh-vien-tro-choi-dien-tu',
    careerTitle: 'Lập trình viên Trò chơi điện tử (Game Developer)',
    title: 'Thử vai Game Dev: Cân chỉnh cảm giác điều khiển & Va chạm cho game Platformer',
    scenario: 'Game nhảy vượt chướng ngại vật của nhóm em bị người chơi thử chê "nhảy rất khó chịu, hay bị rơi oan ở mép vực và nhấn nhảy hơi muộn là không ăn". Em cần sửa lại Game Feel.',
    instructions: [
      'Giai đoạn 1: Khắc phục cảm giác bấm nhảy sát mép vực và trước khi chạm đất.',
      'Giai đoạn 2: Tinh chỉnh khung va chạm (Hitbox) công bằng cho người chơi.',
      'Giai đoạn 3: Bổ sung phản hồi thị giác – âm thanh (Game Juice) mượt mà.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Giải quyết lỗi bấm nhảy không ăn',
        description: 'Người chơi thường bấm phím Nhảy chậm hơn 0.08 giây khi vừa bước ra khỏi mép bục. Kỹ thuật kinh điển nào giải quyết triệt để?',
        options: [
          { label: 'Cài đặt Coyote Time (cho phép nhảy thêm 0.1s sau khi rời mép) và Jump Buffering (nhớ phím bấm trước khi chạm đất)', reasoning: 'Đây là tiêu chuẩn vàng giúp điều khiển platformer nhạy và khoan dung tự nhiên.', outcome: 'Người chơi thử khen ngay cảm giác điều khiển mượt và "đã tay" hơn hẳn!', tone: 'positive', score: 3 },
          { label: 'Thông báo trên màn hình rằng người chơi bấm sai nhịp ráng chịu', reasoning: 'Game hay phải hỗ trợ phản xạ tự nhiên của con người.', outcome: 'Người chơi bực mình và thoát game ngay màn đầu tiên.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chỉnh Hitbox công bằng',
        description: 'Khi nhân vật sượt nhẹ qua góc gai nhọn mà mắt thường thấy chưa chạm nhưng vẫn mất mạng, em chỉnh gì?',
        options: [
          { label: 'Thu gọn Hitbox gai nhỏ hơn hình vẽ một chút (Forgiving Hitbox) để ưu tiên trải nghiệm người chơi', reasoning: 'Hitbox công bằng khiến người chơi cảm thấy mình thoát hiểm ngoạn mục thay vì chết oan.', outcome: 'Tỷ lệ qua màn đầu tăng từ 35% lên 78% mà vẫn giữ được độ thử thách!', tone: 'positive', score: 3 },
          { label: 'Phóng to Hitbox gai gấp đôi cho game khó hơn', reasoning: 'Khó vì lỗi va chạm vô lý sẽ khiến người chơi cảm thấy game ăn gian.', outcome: 'Người chơi đánh giá tiêu cực vì mất mạng không rõ lý do.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Thêm phản hồi sinh động (Game Juice)',
        description: 'Làm sao để cú nhảy và tiếp đất có lực và sống động hơn ở 60 FPS?',
        options: [
          { label: 'Thêm co giãn nhẹ (Squash & Stretch), bụi chân khi tiếp đất và âm thanh nhịp nhàng', reasoning: 'Phản hồi đa giác quan giúp người chơi cảm nhận rõ trọng lượng nhân vật.', outcome: 'Bản demo nhận được 9/10 điểm hài lòng từ nhóm chơi thử!', tone: 'positive', score: 3 },
          { label: 'Rung lắc toàn bộ màn hình cực mạnh mỗi lần nhân vật bước đi', reasoning: 'Rung màn hình quá đà gây chóng mặt và khó nhìn chướng ngại vật.', outcome: 'Người chơi mỏi mắt chỉ sau 2 phút.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Hiểu sâu về Game Feel', description: 'Biết ứng dụng Coyote Time và Jump Buffering.' },
      { criterion: 'Thiết kế Hitbox lấy người chơi làm tâm', description: 'Tạo thử thách công bằng, không gây ức chế.' },
      { criterion: 'Tinh tế trong phản hồi hình âm', description: 'Dùng animation và hiệu ứng vừa đủ.' },
    ],
  },
  {
    id: 'task-rp-009',
    careerId: 'chuyen-vien-khoa-hoc-du-lieu',
    careerTitle: 'Kỹ sư Khoa học dữ liệu (Data Scientist)',
    title: 'Thử vai Data Scientist: Giải bài toán dự báo học sinh cần hỗ trợ sớm',
    scenario: 'Trường THPT muốn xây mô hình dự báo sớm học sinh có nguy cơ sa sút học lực giữa kỳ để thầy cô kịp thời kèm cặp, nhưng dữ liệu có nhiều cột nhạy cảm và mất cân bằng lớp.',
    instructions: [
      'Giai đoạn 1: Làm sạch dữ liệu và loại bỏ các đặc trưng gây rò rỉ tương lai hoặc định kiến.',
      'Giai đoạn 2: Chọn chỉ số đánh giá phù hợp cho bài toán phát hiện sớm.',
      'Giai đoạn 3: Giải thích kết quả mô hình minh bạch cho giáo viên sử dụng.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chọn đặc trưng đầu vào hợp đạo đức',
        description: 'Bảng dữ liệu gồm điểm kiểm tra gần đây, tỷ lệ đi học chuyên cần, hoàn cảnh gia đình và điểm thi cuối kỳ (cột kết quả). Em loại bỏ cột nào khỏi đầu vào?',
        options: [
          { label: 'Loại điểm cuối kỳ (chống Data Leakage) và loại biến nhạy cảm dễ gây phân biệt đối xử', reasoning: 'Dùng thông tin tương lai là gian lận kỹ thuật; dùng biến nhạy cảm dễ tạo định kiến bất công.', outcome: 'Mô hình học hoàn toàn từ tiến độ học tập thực tế theo tuần.', tone: 'positive', score: 3 },
          { label: 'Giữ nguyên mọi cột kể cả điểm cuối kỳ để độ chính xác đạt 99.9%', reasoning: 'Mô hình sẽ vô dụng trong thực tế vì giữa kỳ chưa hề có điểm cuối kỳ.', outcome: 'Khi chạy thật đầu năm học, mô hình báo lỗi thiếu dữ liệu.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chọn thước đo đánh giá mô hình',
        description: 'Chỉ có 8% học sinh thực sự gặp khó khăn cần hỗ trợ. Nếu dùng Accuracy thông thường, mô hình đoán tất cả đều ổn vẫn đạt 92%. Em chọn chỉ số nào?',
        options: [
          { label: 'Tối ưu Recall và F1-Score cho nhóm cần hỗ trợ để không bỏ sót học sinh gặp khó khăn', reasoning: 'Với bài toán cảnh báo sớm, bỏ sót học sinh cần giúp nghiêm trọng hơn báo nhầm nhẹ.', outcome: 'Mô hình phát hiện đúng 86% các bạn đang chững lại ngay từ tuần thứ 5!', tone: 'positive', score: 3 },
          { label: 'Vẫn giữ Accuracy làm thước đo duy nhất cho đơn giản', reasoning: 'Accuracy bị đánh lừa nặng trong tập dữ liệu mất cân bằng.', outcome: 'Mô hình bỏ sót gần như toàn bộ học sinh cần hỗ trợ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Giải thích kết quả (Explainability)',
        description: 'Giáo viên hỏi "Tại sao hệ thống lại gợi ý quan tâm em A?". Em thiết kế báo cáo thế nào?',
        options: [
          { label: 'Hiển thị các yếu tố đóng góp (như điểm bài tập 2 tuần gần đây giảm và vắng 3 buổi) để thầy cô tự quyết định', reasoning: 'AI hỗ trợ giáo viên bằng lý do minh bạch, con người luôn giữ quyền quyết định cuối.', outcome: 'Thầy cô chủ động trò chuyện động viên và giúp em A lấy lại phong độ kịp thời.', tone: 'positive', score: 3 },
          { label: 'Chỉ hiện một điểm số bí mật từ 0-100 và yêu cầu giáo viên tự tin theo', reasoning: 'Hộp đen thiếu minh bạch khiến nhà trường không dám sử dụng.', outcome: 'Giáo viên từ chối dùng công cụ vì không hiểu cơ sở.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Đạo đức dữ liệu & Chống Leakage', description: 'Loại biến tương lai và yếu tố định kiến.' },
      { criterion: 'Hiểu chỉ số bài toán mất cân bằng', description: 'Biết chọn Recall/F1 thay vì Accuracy mù quáng.' },
      { criterion: 'Tính giải thích được (XAI)', description: 'Cung cấp lý do rõ ràng cho người dùng chuyên môn.' },
    ],
  },
  {
    id: 'task-rp-010',
    careerId: 'ky-su-thiet-ke-vi-mach-front-end',
    careerTitle: 'Kỹ sư thiết kế vi mạch số (RTL Design Engineer)',
    title: 'Thử vai Thiết kế Vi mạch: Sửa lỗi đồng bộ xung nhịp (CDC) trong chip IoT',
    scenario: 'Nhóm thiết kế chip cảm biến của em gặp lỗi dữ liệu bị hỏng ngẫu nhiên khi truyền tín hiệu từ khối đo 12 MHz sang khối xử lý chính 100 MHz.',
    instructions: [
      'Giai đoạn 1: Nhận diện hiện tượng siêu ổn định (Metastability) giữa hai miền xung nhịp.',
      'Giai đoạn 2: Chọn mạch đồng bộ phần cứng phù hợp cho bus dữ liệu nhiều bit.',
      'Giai đoạn 3: Kiểm chứng mô phỏng thời gian trước khi chuyển sang giai đoạn Layout.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chẩn đoán lỗi Clock Domain Crossing',
        description: 'Tín hiệu điều khiển đi thẳng từ Flip-Flop 12 MHz sang Flip-Flop 100 MHz không qua bộ đệm, đôi lúc chuyển trạng thái ngay cạnh lên xung clock.',
        options: [
          { label: 'Xác định lỗi vi phạm Setup/Hold gây Metastability tại ranh giới hai miền xung nhịp', reasoning: 'Hai xung nhịp không đồng bộ sẽ cắt nhau ngẫu nhiên làm đầu ra Flip-Flop dao động bất định.', outcome: 'Xác nhận đúng nguyên nhân qua báo cáo phân tích CDC!', tone: 'positive', score: 3 },
          { label: 'Thay đổi tên biến trong file Verilog cho gọn hơn', reasoning: 'Đổi tên không thay đổi hành vi vật lý của mạch số.', outcome: 'Chip mô phỏng vẫn bị lỗi dữ liệu ngẫu nhiên.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chọn kiến trúc đồng bộ hóa',
        description: 'Với bus dữ liệu 16-bit truyền liên tục giữa hai miền xung nhịp khác nhau, em dùng giải pháp RTL nào?',
        options: [
          { label: 'Dùng Asynchronous FIFO với bộ đếm mã Gray để truyền an toàn cả khối dữ liệu 16-bit', reasoning: 'Đồng bộ từng bit riêng lẻ bằng 2-FF sẽ làm lệch bit trên bus nhiều bit; Async FIFO + Gray code bảo toàn toàn vẹn từ dữ liệu.', outcome: 'Mô phỏng RTL chạy 1 triệu chu kỳ với 0 lỗi mất hay sai lệch bit!', tone: 'positive', score: 3 },
          { label: 'Nối dây trực tiếp và hy vọng xác suất lỗi thấp', reasoning: 'Lỗi phần cứng sau khi đúc chip (Tape-out) không thể sửa bằng phần mềm.', outcome: 'Loại chip lỗi gây thiệt hại hàng trăm nghìn USD chi phí làm lại mặt nạ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Phối hợp đội Verification',
        description: 'Trước khi bàn giao RTL sang đội thiết kế vật lý, em cần làm gì cùng kỹ sư kiểm thử?',
        options: [
          { label: 'Chạy bộ kiểm tra Static CDC sign-off và mô phỏng lệch pha xung nhịp ngẫu nhiên', reasoning: 'Kiểm chứng cả tĩnh và động đảm bảo không sót đường truyền chéo nào.', outcome: 'Khối RTL đạt chuẩn Sign-off sạch sẽ và chuyển sang Layout đúng lịch.', tone: 'positive', score: 3 },
          { label: 'Bỏ qua kiểm tra thời gian vì code chạy đúng ở mô phỏng lý tưởng', reasoning: 'Mô phỏng lý tưởng không bắt được sai lệch pha xung nhịp thực tế.', outcome: 'Lỗi phát sinh ở giai đoạn hậu kiểm làm trễ lịch trình chip.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nền tảng logic số & RTL', description: 'Hiểu đúng hiện tượng Metastability và CDC.' },
      { criterion: 'Chọn đúng mạch đồng bộ', description: 'Biết dùng Async FIFO và Gray Code cho bus nhiều bit.' },
      { criterion: 'Kỷ luật Sign-off vi mạch', description: 'Kiểm chứng kỹ lưỡng trước khi Tape-out.' },
    ],
  },
  {
    id: 'task-rp-011',
    careerId: 'ky-su-kiem-thu-vi-mach',
    careerTitle: 'Kỹ sư kiểm thử vi mạch (Design Verification Engineer)',
    title: 'Thử vai Verification Chip: Đạt 100% độ phủ kiểm thử cho bộ điều khiển SPI',
    scenario: 'Em phụ trách kiểm thử (Verify) khối giao tiếp SPI trước khi chốt thiết kế chip. Đội RTL khẳng định code đã sạch, nhưng báo cáo độ phủ chức năng (Functional Coverage) mới đạt 72%.',
    instructions: [
      'Giai đoạn 1: Đọc báo cáo Coverage để tìm các tình huống biên chưa từng được kiểm tra.',
      'Giai đoạn 2: Viết kịch bản kiểm thử ngẫu nhiên có ràng buộc (Constrained Random).',
      'Giai đoạn 3: Phát hiện lỗi ẩn trước khi đưa chip đi chế tạo.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Soi khoảng trống độ phủ',
        description: 'Báo cáo cho thấy mới chỉ kiểm tra truyền 8-bit tốc độ chậm, chưa từng kiểm tra 4 chế độ cực/pha (CPOL/CPHA) và ngắt truyền giữa chừng.',
        options: [
          { label: 'Lập ma trận Covergroup cho cả 4 chế độ CPOL/CPHA và tình huống Reset khi đang truyền', reasoning: 'Khách hàng ngoài thực tế sẽ kết nối đủ loại cảm biến theo cả 4 chuẩn SPI.', outcome: 'Khoanh vùng chính xác 28% kịch bản quan trọng còn thiếu!', tone: 'positive', score: 3 },
          { label: 'Sửa cấu hình báo cáo để ẩn các trường hợp khó đạt cho đủ 100%', reasoning: 'Che giấu lỗ hổng kiểm thử là rủi ro cực lớn trong ngành bán dẫn.', outcome: 'Chip chế tạo xong không giao tiếp được với cảm biến chế độ Mode 3.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Viết môi trường kiểm thử UVM',
        description: 'Làm sao để kiểm tra hàng nghìn tổ hợp dữ liệu nhanh mà không viết tay từng dòng?',
        options: [
          { label: 'Dùng Constrained Random Stimulus kết hợp Scoreboard tự so sánh dữ liệu mong đợi', reasoning: 'Tự động sinh hàng nghìn ca thử hợp lệ lẫn ca biên và đối chiếu tự động.', outcome: 'Phát hiện ngay một lỗi treo máy trạng thái khi Reset ngay cạnh xuống xung SCK!', tone: 'positive', score: 3 },
          { label: 'Ngồi viết tay 5 kịch bản đơn giản rồi dừng lại', reasoning: 'Test tay quá ít so với độ phức tạp trạng thái của vi mạch.', outcome: 'Lỗi treo máy trạng thái lọt qua vòng kiểm thử.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Xác nhận bản sửa lỗi',
        description: 'Sau khi đội RTL vá lỗi máy trạng thái, em làm gì để đóng lỗi hoàn toàn?',
        options: [
          { label: 'Chạy lại toàn bộ Regression Suite cùng Assertion SVA và đạt 100% Coverage', reasoning: 'Đảm bảo sửa chỗ này không làm hỏng chỗ khác.', outcome: 'Khối SPI đạt 100% pass & coverage, sẵn sàng đóng gói chip!', tone: 'positive', score: 3 },
          { label: 'Chỉ chạy lại đúng 1 test bị lỗi trước đó', reasoning: 'Thiếu kiểm tra hồi quy có thể bỏ sót tác dụng phụ của bản vá.', outcome: 'Một nhánh logic khác bị ảnh hưởng nhưng không được phát hiện.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy săn lỗi phần cứng', description: 'Biết đọc Coverage và tìm ca biên.' },
      { criterion: 'Phương pháp kiểm thử hiện đại', description: 'Hiểu Constrained Random, Scoreboard và Assertion.' },
      { criterion: 'Tính kỷ luật tuyệt đối', description: 'Không cắt xén tiêu chí kiểm thử.' },
    ],
  },
  {
    id: 'task-rp-012',
    careerId: 'ky-su-phan-mem-nhung',
    careerTitle: 'Kỹ sư phần mềm nhúng (Embedded Firmware Engineer)',
    title: 'Thử vai Firmware: Tối ưu pin thiết bị IoT nông nghiệp chạy 12 tháng bằng 1 viên pin',
    scenario: 'Cảm biến độ ẩm đất dùng vi điều khiển của em hiện chỉ chạy được 4 ngày là hết pin, trong khi yêu cầu dự án là hoạt động ngoài đồng suốt 1 năm.',
    instructions: [
      'Giai đoạn 1: Đo dòng tiêu thụ theo từng trạng thái (Chạy, Truyền Wi-Fi/LoRa, Ngủ).',
      'Giai đoạn 2: Tối ưu phần mềm dùng chế độ ngủ sâu (Deep Sleep) và ngắt phần cứng.',
      'Giai đoạn 3: Xử lý cơ chế tự phục hồi nếu cảm biến bị treo ngoài ruộng.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tìm chỗ ngốn pin',
        description: 'Đo dòng cho thấy CPU luôn thức ở 48 MHz trong vòng lặp `while(1)` chờ đủ 15 phút để đo lại, tiêu thụ tới 22 mA liên tục.',
        options: [
          { label: 'Phát hiện lỗi bận chờ (Busy-Wait) khiến CPU và bộ ổn áp không bao giờ vào trạng thái ngủ', reasoning: 'Trong nhúng chạy pin, 99% thời gian thiết bị phải ở chế độ Deep Sleep vài micro-ampe.', outcome: 'Xác định đúng điểm lãng phí năng lượng lớn gấp 1.000 lần mức cho phép!', tone: 'positive', score: 3 },
          { label: 'Gắn thêm một tấm pin to gấp 10 lần dù hộp máy không chứa nổi', reasoning: 'Không giải quyết gốc rễ phần mềm nhúng.', outcome: 'Thiết bị cồng kềnh, đội chi phí gấp 5 lần.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Lập trình Deep Sleep & RTC Wakeup',
        description: 'Em sửa Firmware thế nào để mỗi 15 phút chỉ thức dậy đo và gửi dữ liệu đúng 200 mili-giây?',
        options: [
          { label: 'Ngắt nguồn cảm biến qua chân GPIO, dùng bộ định thời RTC đánh thức CPU từ Deep Sleep rồi gửi gói LoRa gọn nhẹ', reasoning: 'Đưa dòng ngủ xuống dưới 15 µA giúp kéo dài tuổi thọ pin hàng chục lần.', outcome: 'Tính toán dòng trung bình cho thấy thiết bị chạy được tới 14 tháng!', tone: 'positive', score: 3 },
          { label: 'Giữ CPU thức nhưng giảm độ sáng đèn LED báo hiệu', reasoning: 'Tiết kiệm quá ít so với mức tiêu thụ của lõi CPU và module thu phát.', outcome: 'Pin vẫn cạn sạch sau 6 ngày.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chống treo thiết bị ngoài thực địa',
        description: 'Nếu mạch bị nhiễu sét nhẹ khiến Firmware treo giữa đồng không có ai bấm nút Reset, em cài tính năng gì?',
        options: [
          { label: 'Kích hoạt Hardware Watchdog Timer để tự động khởi động lại an toàn khi phần mềm treo', reasoning: 'Watchdog phần cứng là lưới an toàn bắt buộc cho thiết bị IoT không người giám sát.', outcome: 'Hệ thống vượt qua thử nghiệm nhiễu 30 ngày với 100% gói tin ổn định.', tone: 'positive', score: 3 },
          { label: 'Thuê nhân viên đi bộ khắp cánh đồng bấm nút Reset mỗi sáng', reasoning: 'Hoàn toàn phi thực tế và tốn chi phí vận hành.', outcome: 'Dự án không thể mở rộng quy mô.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy tiết kiệm năng lượng nhúng', description: 'Tối ưu chu kỳ Deep Sleep và ngắt nguồn ngoại vi.' },
      { criterion: 'Làm chủ phần cứng mức thấp', description: 'Biết dùng RTC, GPIO và Watchdog Timer.' },
      { criterion: 'Độ tin cậy thực địa', description: 'Đảm bảo thiết bị tự phục hồi không cần con người.' },
    ],
  },
  {
    id: 'task-rp-013',
    careerId: 'chuyen-gia-kiem-thu-xam-nhap-hacker-mu-trang',
    careerTitle: 'Chuyên gia kiểm thử xâm nhập (Penetration Tester / Ethical Hacker)',
    title: 'Thử vai Pentester: Kiểm tra an toàn cổng thông tin trường học đúng chuẩn đạo đức',
    scenario: 'Nhà trường thuê đội an toàn thông tin của em kiểm thử đánh giá bảo mật cổng tra cứu điểm trước kỳ tuyển sinh. Em phát hiện một tham số URL có thể sửa ID để xem hồ sơ bạn khác (IDOR).',
    instructions: [
      'Giai đoạn 1: Tuân thủ phạm vi hợp đồng kiểm thử có phép (Rules of Engagement).',
      'Giai đoạn 2: Xác minh lỗ hổng phân quyền IDOR ở mức tối thiểu an toàn.',
      'Giai đoạn 3: Viết báo cáo khắc phục rõ ràng cho đội phát triển.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Nguyên tắc đạo đức Hacker mũ trắng',
        description: 'Khi thấy đường dẫn `/api/student?id=1024`, em cần làm gì để kiểm chứng lỗ hổng mà không vi phạm quyền riêng tư thật?',
        options: [
          { label: 'Chỉ kiểm thử giữa 2 tài khoản thử nghiệm (Test Account A và B) được nhà trường cấp phép sẵn', reasoning: 'Tuyệt đối không tải hay đọc dữ liệu thật của học sinh khác khi kiểm thử.', outcome: 'Xác nhận chính xác lỗi thiếu kiểm tra quyền sở hữu trên 2 tài khoản giả lập!', tone: 'positive', score: 3 },
          { label: 'Tải toàn bộ dữ liệu thật của 2.000 học sinh về máy cá nhân để làm bằng chứng', reasoning: 'Vi phạm nghiêm trọng phạm vi kiểm thử và quy định bảo vệ dữ liệu cá nhân.', outcome: 'Vi phạm đạo đức nghề nghiệp và bị đình chỉ kiểm thử ngay lập tức.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Xử lý thông báo khẩn',
        description: 'Lỗ hổng này có mức độ rủi ro cao vì lộ thông tin cá nhân nếu bị kẻ xấu khai thác. Em hành động thế nào?',
        options: [
          { label: 'Gửi cảnh báo bảo mật khẩn qua kênh mã hóa nội bộ cho trưởng nhóm kỹ thuật của trường ngay lập tức', reasoning: 'Lỗ hổng nghiêm trọng cần được vá sớm trước khi kết thúc đợt kiểm thử.', outcome: 'Đội kỹ thuật tiếp nhận ngay trong ngày và khóa tạm endpoint dễ tổn thương.', tone: 'positive', score: 3 },
          { label: 'Đăng ảnh lỗi lên mạng xã hội khoe tài trước khi trường kịp sửa', reasoning: 'Công khai lỗ hổng chưa vá (Zero-day exposure) tiếp tay cho kẻ xấu.', outcome: 'Gây khủng hoảng truyền thông và rủi ro lộ dữ liệu cho học sinh.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đề xuất giải pháp gốc rễ',
        description: 'Trong báo cáo gửi lập trình viên, em khuyên họ sửa mã nguồn thế nào cho triệt để?',
        options: [
          { label: 'Lấy userId từ phiên đăng nhập (JWT/Session) ở Backend thay vì tin tham số id từ client, và kiểm tra quyền sở hữu', reasoning: 'Chặn đứng lỗi IDOR từ tầng xác thực máy chủ.', outcome: 'Sau khi vá và kiểm tra lại (Retest), cổng tra cứu vượt qua kiểm định an toàn 100%.', tone: 'positive', score: 3 },
          { label: 'Chỉ ẩn số ID trên giao diện web nhưng vẫn giữ nguyên API cũ', reasoning: 'Kẻ tấn công gọi thẳng API chứ không cần qua giao diện.', outcome: 'Lỗ hổng vẫn tồn tại nguyên vẹn khi kiểm tra lại.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Đạo đức nghề An ninh mạng', description: 'Luôn kiểm thử trong phạm vi cho phép với dữ liệu giả lập.' },
      { criterion: 'Quy trình báo cáo có trách nhiệm', description: 'Thông báo kín, kịp thời để bảo vệ hệ thống.' },
      { criterion: 'Tư duy phòng thủ tận gốc', description: 'Đề xuất kiểm tra phân quyền ở Backend.' },
    ],
  },
  {
    id: 'task-rp-014',
    careerId: 'ky-su-bao-mat-dam-may-cloud-security',
    careerTitle: 'Kỹ sư Bảo mật điện toán đám mây (Cloud Security Engineer)',
    title: 'Thử vai Cloud Security: Chặn rò rỉ kho lưu trữ S3 & Khóa API trên Git',
    scenario: 'Hệ thống quét bảo mật báo động: một lập trình viên vừa vô tình đẩy file `.env` chứa khóa truy cập kho lưu trữ đám mây công khai lên kho mã nguồn, đồng thời một bucket ảnh nội bộ đang mở quyền Public.',
    instructions: [
      'Giai đoạn 1: Ngăn chặn truy cập trái phép ngay lập tức.',
      'Giai đoạn 2: Xử lý khóa bị lộ đúng quy trình và dọn sạch lịch sử.',
      'Giai đoạn 3: Thiết lập hàng rào phòng ngừa tự động (Guardrails).',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Ứng phó trong 5 phút đầu',
        description: 'Khi biết API Key bị đẩy lên kho mã nguồn, thao tác ưu tiên số 1 là gì?',
        options: [
          { label: 'Thu hồi (Revoke) ngay khóa cũ, cấp khóa mới giới hạn quyền tối thiểu và tắt quyền Public của bucket', reasoning: 'Bot quét Git tự động thu thập key lộ chỉ trong vài giây; xóa commit sau không đủ nếu chưa thu hồi key.', outcome: 'Chặn đứng mọi yêu cầu truy cập từ khóa cũ chỉ sau 90 giây!', tone: 'positive', score: 3 },
          { label: 'Chỉ sửa file xóa dòng key rồi commit đè lên mà giữ nguyên key cũ', reasoning: 'Lịch sử commit trước đó vẫn lưu trọn vẹn khóa cũ cho bất kỳ ai xem.', outcome: 'Kẻ xấu đọc lịch sử Git và dùng khóa cũ tải dữ liệu trái phép.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Kiểm tra dấu vết truy cập',
        description: 'Sau khi khóa quyền, làm sao biết trong 90 giây đó đã có ai đọc trộm dữ liệu chưa?',
        options: [
          { label: 'Kiểm tra CloudTrail / Access Logs của khóa vừa thu hồi và bucket bị mở công khai', reasoning: 'Điều tra nhật ký là bắt buộc để đánh giá phạm vi ảnh hưởng thực tế.', outcome: 'Xác nhận log không có IP lạ tải tệp nhạy cảm về trước khi khóa.', tone: 'positive', score: 3 },
          { label: 'Không cần xem log vì đã đổi mật khẩu rồi', reasoning: 'Không thể báo cáo trung thực mức độ an toàn nếu chưa kiểm tra dấu vết.', outcome: 'Ban giám đốc không nắm được rủi ro tuân thủ dữ liệu.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chặn lặp lại bằng tự động hóa',
        description: 'Em thiết lập cơ chế nào để lập trình viên không bao giờ đẩy nhầm key lên nữa?',
        options: [
          { label: 'Bật Secret Scanning trên CI/CD, dùng IAM Role tạm thời (OIDC) và khóa mặc định Public Bucket ở cấp tài khoản', reasoning: 'Bảo mật theo lớp (Guardrails) loại bỏ sai sót thủ công của con người.', outcome: 'Các lần đẩy code sau đều tự động chặn mọi chuỗi nghi là mật khẩu trước khi lên kho chung.', tone: 'positive', score: 3 },
          { label: 'Gửi email nhắc nhở chung rồi thôi', reasoning: 'Nhắc nhở thủ công không ngăn được sơ suất khi làm việc áp lực.', outcome: 'Sự cố tương tự tái diễn sau 2 tháng.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Phản ứng sự cố Cloud nhanh chuẩn', description: 'Biết Revoke key trước khi dọn lịch sử.' },
      { criterion: 'Truy vết nhật ký đám mây', description: 'Kiểm tra log để xác định phạm vi lộ lọt.' },
      { criterion: 'Kiến trúc phòng ngừa tự động', description: 'Dùng Secret Scanning, OIDC và Block Public Access.' },
    ],
  },
  {
    id: 'task-rp-015',
    careerId: 'ky-su-devsecops',
    careerTitle: 'Kỹ sư DevSecOps (Development, Security & Operations Engineer)',
    title: 'Thử vai DevSecOps: Chặn thư viện nhiễm lỗ hổng nghiêm trọng trong Pipeline',
    scenario: 'Máy quét phụ thuộc (SCA) vừa báo động phiên bản thư viện xử lý ảnh trong dự án chứa lỗ hổng thực thi mã từ xa (CVE nghiêm trọng) ngay trước bản cập nhật cuối tuần.',
    instructions: [
      'Giai đoạn 1: Đánh giá mức độ ảnh hưởng thực tế của lỗ hổng trong mã nguồn.',
      'Giai đoạn 2: Nâng cấp và kiểm tra container an toàn trong Pipeline.',
      'Giai đoạn 3: Cân bằng tốc độ phát hành và cổng kiểm duyệt bảo mật.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Đánh giá rủi ro lỗ hổng CVE',
        description: 'Báo cáo cho thấy app có dùng đúng hàm phân tích ảnh từ người dùng tải lên của thư viện lỗi. Em xử lý thế nào?',
        options: [
          { label: 'Xác nhận lỗ hổng có khả năng bị khai thác trực tiếp và kích hoạt quy trình nâng cấp khẩn lên bản đã vá', reasoning: 'Không bỏ qua CVE điểm cao khi đường dẫn dữ liệu người dùng chạm trực tiếp tới hàm lỗi.', outcome: 'Tìm thấy bản vá an toàn của nhà phát triển và ghi nhận thay đổi API tối thiểu.', tone: 'positive', score: 3 },
          { label: 'Tắt máy quét bảo mật đểPipeline hiện màu xanh cho kịp giờ nghỉ', reasoning: 'Tắt cảnh báo không làm lỗ hổng biến mất.', outcome: 'Hệ thống bị chèn mã độc qua ảnh đại diện chỉ sau 2 ngày.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Gia cố Container (Hardening)',
        description: 'Trong Dockerfile đóng gói ứng dụng, em áp dụng nguyên tắc gì để hạn chế thiệt hại nếu có lỗ hổng mới?',
        options: [
          { label: 'Dùng ảnh nền tối giản (Distroless/Alpine), chạy dưới quyền user không phải root và quét ảnh trước khi đẩy Registry', reasoning: 'Nguyên tắc đặc quyền tối thiểu làm giảm mạnh bề mặt tấn công.', outcome: 'Kích thước ảnh giảm 60% và vượt qua kiểm tra bảo mật Container.', tone: 'positive', score: 3 },
          { label: 'Chạy mọi tiến trình bằng tài khoản root trong container cho đỡ lỗi quyền', reasoning: 'Quyền root giúp kẻ tấn công chiếm quyền sâu hơn nếu lọt vào container.', outcome: 'Điểm đánh giá an toàn hệ thống bị hạ xuống mức không đạt.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Phối hợp mượt mà với lập trình viên',
        description: 'Làm sao để đội lập trình không thấy bảo mật là rào cản chậm chạp?',
        options: [
          { label: 'Tích hợp công cụ tự tạo Pull Request gợi ý bản vá kèm giải thích ngắn ngay trên IDE/Git', reasoning: 'DevSecOps giỏi biến bảo mật thành trợ thủ tự động cho lập trình viên.', outcome: 'Thời gian vá lỗ hổng trung bình của cả công ty giảm từ 14 ngày xuống còn 1 ngày.', tone: 'positive', score: 3 },
          { label: 'Gửi file PDF 200 trang bảo mật mỗi tháng một lần bắt tự đọc', reasoning: 'Quá tải thông tin khiến đội phát triển phớt lờ.', outcome: 'Các lỗ hổng tồn đọng kéo dài qua nhiều quý.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Đánh giá lỗ hổng thực chất', description: 'Kiểm tra khả năng khai thác thay vì làm ngơ.' },
      { criterion: 'Bảo mật Container chuẩn mực', description: 'Áp dụng non-root và ảnh tối giản.' },
      { criterion: 'Văn hóa hợp tác DevSecOps', description: 'Tự động hóa phản hồi nhanh cho lập trình viên.' },
    ],
  },
  {
    id: 'task-rp-016',
    careerId: 'ky-su-dien-cong-nghiep-tu-dieu-khien',
    careerTitle: 'Kỹ sư Điện công nghiệp & Tủ điều khiển (Industrial Electrical & Control Panel Engineer)',
    title: 'Thử vai Điện công nghiệp: Chẩn đoán sự cố nhảy rơ-le nhiệt băng tải nhà máy',
    scenario: 'Ca sản xuất sáng báo động động cơ 3 pha 15 kW của băng tải chính liên tục nhảy rơ-le nhiệt sau 10 phút chạy. Công nhân đề nghị vặn tăng ngưỡng rơ-le lên mức tối đa cho khỏi nhảy.',
    instructions: [
      'Giai đoạn 1: Tuân thủ quy trình an toàn điện LOTO và đo kiểm thực tế.',
      'Giai đoạn 2: Tìm nguyên nhân dòng điện tăng cao bất thường.',
      'Giai đoạn 3: Khắc phục tận gốc và đặt lại ngưỡng bảo vệ chuẩn.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phản ứng với đề nghị vặn tăng rơ-le',
        description: 'Công nhân muốn vặn tăng dòng cắt rơ-le nhiệt lên gấp rưỡi để băng tải chạy tiếp cho kịp đơn hàng. Em quyết định thế nào?',
        options: [
          { label: 'Từ chối tăng bừa ngưỡng bảo vệ; thực hiện LOTO cô lập nguồn và dùng ampe kìm kiểm tra dòng 3 pha', reasoning: 'Rơ-le nhiệt nhảy là dấu hiệu bảo vệ động cơ khỏi cháy cuộn dây; tăng ngưỡng sẽ làm cháy motor.', outcome: 'Đo cho thấy pha B đang ăn dòng cao hơn 35% so với pha A và C (mất cân bằng pha + kẹt cơ khí)!', tone: 'positive', score: 3 },
          { label: 'Đồng ý vặn lên mức cao nhất cho dây chuyền chạy trước đã', reasoning: 'Bỏ qua cơ chế bảo vệ quá tải gây nguy cơ cháy motor và chập điện tủ điều khiển.', outcome: 'Sau 25 phút cuộn dây motor bốc khói cháy đen, dây chuyền dừng hẳn 3 ngày!', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Tìm gốc rễ nguyên nhân',
        description: 'Kiểm tra tiếp điểm khởi động từ và ổ bi băng tải, em thấy 1 đầu cốt cáp pha B bị lỏng oxy hóa nóng đỏ và vòng bi trục chính bị kẹt khô dầu.',
        options: [
          { label: 'Bấm lại đầu cốt chuẩn lực siết, vệ sinh tiếp điểm và phối hợp đội cơ khí thay vòng bi bị kẹt', reasoning: 'Xử lý triệt để cả nguyên nhân điện (mối nối phát nhiệt) lẫn cơ khí (tăng tải trục).', outcome: 'Dòng điện 3 pha trở về cân bằng 26A đều trên cả 3 pha, nhiệt độ tủ mát ổn định!', tone: 'positive', score: 3 },
          { label: 'Chỉ xịt nước làm mát lên thân động cơ rồi bật chạy lại', reasoning: 'Nước gần thiết bị điện 380V cực kỳ nguy hiểm và không sửa được vòng bi kẹt.', outcome: 'Gây rò điện nhảy át chống giật toàn phân xưởng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chốt hồ sơ bảo trì',
        description: 'Sau khi động cơ chạy êm ổn định, em hoàn tất bước cuối thế nào?',
        options: [
          { label: 'Đặt lại rơ-le nhiệt đúng dòng định mức motor (28A), chụp ảnh nhiệt kiểm chứng và ghi nhật ký bảo trì', reasoning: 'Bảo đảm bảo vệ an toàn lâu dài và có dữ liệu theo dõi tuổi thọ thiết bị.', outcome: 'Dây chuyền chạy thông suốt cả tuần không một lần báo lỗi.', tone: 'positive', score: 3 },
          { label: 'Bỏ trống bảng ghi chép để về nghỉ sớm', reasoning: 'Thiếu nhật ký khiến ca sau không biết lịch sử thay vòng bi và siết cốt.', outcome: 'Đội bảo trì khó theo dõi chu kỳ kiểm tra định kỳ.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Kỷ luật an toàn điện LOTO', description: 'Không bao giờ vô hiệu hóa thiết bị bảo vệ.' },
      { criterion: 'Tư duy đo kiểm nguyên nhân gốc', description: 'Đọc ampe 3 pha và phân biệt lỗi điện – cơ khí.' },
      { criterion: 'Lưu vết kỹ thuật chuẩn mực', description: 'Khôi phục ngưỡng chuẩn và ghi nhật ký.' },
    ],
  },
  {
    id: 'task-rp-017',
    careerId: 'ky-su-nhiet-lanh-hvac',
    careerTitle: 'Kỹ sư Nhiệt lạnh & Hệ thống HVAC (HVAC & Refrigeration Systems Engineer)',
    title: 'Thử vai Kỹ sư HVAC: Cân bằng nhiệt ẩm phòng sạch bệnh viện & Tiết kiệm điện',
    scenario: 'Tòa nhà văn phòng hạng A phàn nàn tầng 8 vừa nóng vừa ngột ngạt buổi chiều, trong khi tiền điện hệ thống Chiller tháng này lại tăng 22%.',
    instructions: [
      'Giai đoạn 1: Kiểm tra lưu lượng gió, chênh áp lọc AHU và nhiệt độ nước lạnh.',
      'Giai đoạn 2: Xử lý điểm nghẽn trao đổi nhiệt và cân bằng lưu lượng gió (TAB).',
      'Giai đoạn 3: Tối ưu lịch vận hành biến tần theo tải thực tế.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Kiểm tra thông số thực địa',
        description: 'Đo tại phòng máy AHU tầng 8 thấy chênh áp qua phin lọc bụi cao gấp 3 lần chuẩn và dàn ngưng Chiller bám bụi bẩn.',
        options: [
          { label: 'Kết luận phin lọc AHU tắc làm thiếu lưu lượng gió lạnh và dàn ngưng bẩn khiến máy nén ăn điện cao', reasoning: 'Tắc lọc giảm trao đổi nhiệt; dàn ngưng bẩn làm tăng áp suất ngưng tụ và công suất kW.', outcome: 'Kiểm tra trực quan xác nhận lọc AHU phủ kín bụi mịn sau 6 tháng chưa vệ sinh!', tone: 'positive', score: 3 },
          { label: 'Hạ nhiệt độ cài đặt phòng từ 25°C xuống 16°C để ép lạnh hơn', reasoning: 'Gió không qua được lọc thì hạ setpoint chỉ làm máy nén chạy hết công suất vô ích.', outcome: 'Điện năng tăng vọt thêm 15% mà phòng tầng 8 vẫn nóng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Bảo trì & Cân bằng gió TAB',
        description: 'Sau khi thay lọc AHU sạch và rửa dàn ngưng, một số phòng gần trục chính quá lạnh còn phòng góc cuối tầng vẫn hơi ấm.',
        options: [
          { label: 'Dùng máy đo gió cân chỉnh lại van gió VAV/Damper từng nhánh cho đều lưu lượng thiết kế', reasoning: 'Cân bằng thủy lực và gió (TAB) đưa khí lạnh tới đúng các vùng xa.', outcome: 'Nhiệt độ toàn tầng ổn định đều ở 24.5°C và công suất điện Chiller giảm 18%!', tone: 'positive', score: 3 },
          { label: 'Bịt kín miệng gió các phòng gần trục bằng băng keo', reasoning: 'Làm tăng áp suất đường ống gây tiếng ồn rít gió khó chịu.', outcome: 'Nhân viên các phòng gần trục phàn nàn tiếng gió ù tai.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Duy trì hiệu quả dài hạn',
        description: 'Để không lặp lại tình trạng tắc lọc âm thầm gây tốn điện, em đề xuất cài đặt gì trên hệ thống điều khiển?',
        options: [
          { label: 'Gắn cảnh báo chênh áp lọc tự động trên BMS và chỉnh biến tần quạt theo cảm biến CO₂/nhiệt độ', reasoning: 'Bảo trì dự báo theo chênh áp kết hợp điều chỉnh tốc độ quạt theo nhu cầu thực.', outcome: 'Tòa nhà tiết kiệm đều đặn 16% điện năng điều hòa mỗi tháng.', tone: 'positive', score: 3 },
          { label: 'Chờ khi nào khách thuê than nóng mới đi kiểm tra lại', reasoning: 'Bảo trì phản ứng bị động luôn gây tốn điện và khó chịu kéo dài.', outcome: 'Chi phí vận hành tăng cao trở lại sau 2 quý.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Hiểu chu trình truyền nhiệt HVAC', description: 'Liên kết tắc lọc/bẩn dàn ngưng với kW tiêu thụ.' },
      { criterion: 'Kỹ năng cân bằng gió TAB', description: 'Điều tiết van phân phối khí đồng đều.' },
      { criterion: 'Tối ưu năng lượng tòa nhà', description: 'Ứng dụng cảm biến BMS và biến tần VFD.' },
    ],
  },
  {
    id: 'task-rp-018',
    careerId: 'ky-su-van-hanh-bms-toa-nha',
    careerTitle: 'Kỹ sư Vận hành Hệ thống Quản lý Tòa nhà (Building Management System - BMS Engineer)',
    title: 'Thử vai BMS Engineer: Xử lý cảnh báo giả & Tích hợp liên động báo cháy',
    scenario: 'Tối thứ 6, trung tâm BMS tòa nhà 30 tầng liên tục nháy cảnh báo nhiệt độ phòng bơm tăng vọt lên 95°C cùng lúc quạt tăng áp cầu thang không tự tắt.',
    instructions: [
      'Giai đoạn 1: Kiểm tra đối chiếu tín hiệu cảm biến analog với thực tế hiện trường.',
      'Giai đoạn 2: Đảm bảo chuỗi liên động an toàn phòng cháy chữa cháy (Fire Interlock).',
      'Giai đoạn 3: Lập lịch chạy tiết kiệm điện cuối tuần cho hệ thống tòa nhà.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Xác minh cảnh báo 95°C',
        description: 'Trong khi phòng bơm chỉ có thiết bị nguội, bộ điều khiển DDC đọc giá trị 95°C từ cảm biến 4–20 mA. Em nghi ngờ điều gì?',
        options: [
          { label: 'Cử kỹ thuật viên kiểm tra thực địa và đo dòng tín hiệu 4–20 mA xem dây cảm biến có bị đứt/oxy hóa đầu nối không', reasoning: 'Tín hiệu analog lỗi hoặc nhiễu điện từ thường nhảy kịch trần thang đo.', outcome: 'Phát hiện đầu nối dây cảm biến bị ẩm mốc khiến tín hiệu nhảy sai; phòng bơm hoàn toàn bình thường!', tone: 'positive', score: 3 },
          { label: 'Bấm nút tắt luôn toàn bộ hệ thống bơm cấp nước của tòa nhà từ xa', reasoning: 'Ngắt nhầm bơm nước sinh hoạt và chữa cháy chỉ vì một cảm biến lỗi sẽ gây hỗn loạn.', outcome: 'Cả tòa nhà mất nước sinh hoạt trong giờ cao điểm tối.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Kiểm tra liên động báo cháy (Fire Matrix)',
        description: 'Nhân dịp kiểm tra định kỳ cuối tháng, em phát hiện kịch bản liên động báo cháy ở tầng 12 đang cài sai: khi có khói lại bật quạt cấp gió tươi thay vì ngắt AHU và bật hút khói.',
        options: [
          { label: 'Cập nhật lại bảng ma trận liên động Fire Matrix theo chuẩn PCCC: ngắt AHU, chạy quạt hút khói và tăng áp buồng thang', reasoning: 'Cấp gió tươi khi có cháy sẽ thổi thêm oxy làm lửa lan nhanh qua ống gió.', outcome: 'Thử nghiệm diễn tập liên động PCCC hoạt động chính xác 100%!', tone: 'positive', score: 3 },
          { label: 'Giữ nguyên cấu hình cũ vì sợ chỉnh sửa mất thời gian kiểm tra', reasoning: 'Lỗi liên động PCCC đe dọa trực tiếp tính mạng người trong tòa nhà khi có sự cố.', outcome: 'Không đạt kiểm định an toàn PCCC định kỳ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tối ưu lịch vận hành cuối tuần',
        description: 'Cuối tuần tòa nhà chỉ có 15% nhân viên làm thêm ở tầng 3–4. Em thiết lập lịch BMS thế nào?',
        options: [
          { label: 'Cài lịch chỉ cấp lạnh/đèn cho vùng tầng 3–4 theo giờ làm việc và chuyển các tầng trống sang chế độ nghỉ', reasoning: 'Phân vùng vận hành (Zoning) giúp cắt giảm lãng phí điện ngoài giờ.', outcome: 'Tiền điện cuối tuần giảm 48% mà người làm thêm vẫn thoải mái.', tone: 'positive', score: 3 },
          { label: 'Cho toàn bộ 30 tầng chạy điều hòa hết công suất như ngày thường', reasoning: 'Lãng phí điện năng khổng lồ cho những không gian hoàn toàn trống.', outcome: 'Chi phí vận hành tòa nhà vượt ngân sách năm.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Chẩn đoán tín hiệu điều khiển DDC', description: 'Biết phân biệt lỗi cảm biến với sự cố thiết bị.' },
      { criterion: 'Tuân thủ an toàn liên động PCCC', description: 'Nắm chắc logic hút khói và tăng áp buồng thang.' },
      { criterion: 'Quản trị vận hành thông minh', description: 'Lập lịch phân vùng tiết kiệm năng lượng.' },
    ],
  },
  {
    id: 'task-rp-019',
    careerId: 'ky-su-robot-va-canh-tay-may',
    careerTitle: 'Kỹ sư Robot và cánh tay máy công nghiệp (Industrial Robotics Engineer)',
    title: 'Thử vai Robotics: Thiết kế quỹ đạo tránh va chạm cho ô robot hàn 2 cánh tay',
    scenario: 'Hai cánh tay robot 6 trục cùng làm việc trên một khung xe máy tại nhà máy. Khi tăng tốc chu kỳ thêm 15%, hai cánh tay có nguy cơ quệt vào nhau ở vùng chồng lấn giữa bàn hàn.',
    instructions: [
      'Giai đoạn 1: Khóa vùng giao thoa an toàn (Interference Zone) giữa hai robot.',
      'Giai đoạn 2: Tối ưu quỹ đạo mượt mà bằng chuyển động cong thay vì dừng gắt.',
      'Giai đoạn 3: Kiểm tra rèm sáng và hàng rào an toàn con người (ISO 10218).',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Ngăn va chạm hai robot',
        description: 'Hai robot cùng vươn vào tâm bàn đồ gá. Em dùng cơ chế đồng bộ nào trong bộ điều khiển PLC/Robot?',
        options: [
          { label: 'Thiết lập vùng khóa chéo (Interlock Zone): chỉ khi Robot A rút ra ngoài vùng an toàn thì Robot B mới được phép tiến vào', reasoning: 'Khóa liên động phần cứng/PLC đảm bảo hai tay máy không bao giờ có mặt cùng lúc ở tọa độ chồng lấn.', outcome: 'Mô phỏng 500 chu kỳ tốc độ cao với 0 lần tiệm cận nguy hiểm!', tone: 'positive', score: 3 },
          { label: 'Canh bằng đồng hồ bấm giờ thủ công để hai robot không đụng nhau', reasoning: 'Chỉ cần một robot trễ 0.2 giây do chờ linh kiện, hai cánh tay sẽ đâm nát nhau.', outcome: 'Hai đầu mỏ hàn va chạm mạnh khi một băng tải dừng đột ngột.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Tối ưu thời gian chu kỳ (Cycle Time)',
        description: 'Làm sao để giữ tốc độ chu kỳ nhanh hơn 15% mà không bị rung giật ở cổ tay robot?',
        options: [
          { label: 'Dùng quỹ đạo bo góc mượt (Zone/Blend radius) tại các điểm trung gian không cần dừng hẳn', reasoning: 'Giữ quán tính mượt mà vừa rút ngắn thời gian di chuyển vừa bảo vệ hộp số servo.', outcome: 'Chu kỳ hàn giảm từ 24 giây xuống 19.5 giây, vượt chỉ tiêu nhà máy!', tone: 'positive', score: 3 },
          { label: 'Tăng gia tốc khớp lên 100% và cho robot thắng gấp ở mọi điểm', reasoning: 'Gây rung lắc đầu hàn làm lệch mối hàn và mòn nhanh vòng bi hộp số.', outcome: 'Tỷ lệ mối hàn lệch vị trí tăng 8% sau 2 ngày chạy.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: An toàn cho kỹ thuật viên vận hành',
        description: 'Khi công nhân cần bước vào vùng bàn hàn để thay cuộn dây hàn, hệ thống an toàn phải hoạt động ra sao?',
        options: [
          { label: 'Kết nối rèm sáng an toàn và cửa khóa liên động để ngắt nguồn servo (Safe Stop) ngay khi có người mở cửa', reasoning: 'An toàn con người là tuyệt đối theo chuẩn robot công nghiệp ISO 10218.', outcome: 'Xưởng đạt chứng nhận an toàn lao động và năng suất ổn định.', tone: 'positive', score: 3 },
          { label: 'Chỉ dán tờ giấy "Cấm lại gần" và để robot chạy tiếp khi công nhân đổi dây', reasoning: 'Cực kỳ nguy hiểm cho tính mạng người vận hành.', outcome: 'Bị thanh tra an toàn đình chỉ vận hành ngay lập tức.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Đồng bộ đa robot an toàn', description: 'Biết dùng vùng khóa liên động Interference Zone.' },
      { criterion: 'Tối ưu động học & Quỹ đạo', description: 'Hiểu làm mượt điểm trung gian giảm rung và cycle time.' },
      { criterion: 'An toàn ô robot (ISO 10218)', description: 'Ưu tiên khóa liên động ngắt servo cho con người.' },
    ],
  },
  {
    id: 'task-rp-020',
    careerId: 'ky-su-pin-va-tram-sac-xe-dien',
    careerTitle: 'Kỹ sư Pin và Trạm sạc xe điện (EV Battery & Charging Station Engineer)',
    title: 'Thử vai Kỹ sư Pin EV: Xử lý cụm cell mất cân bằng khi sạc nhanh DC 150 kW',
    scenario: 'Trạm sạc nhanh báo lỗi tự động cắt sạc ở mức 78% trên một mẫu xe điện thử nghiệm vì cụm Cell số 4 nóng tới 51°C và chênh áp 140 mV so với các cụm còn lại.',
    instructions: [
      'Giai đoạn 1: Đọc dữ liệu hệ thống quản lý pin BMS để xác định nguyên nhân quá nhiệt.',
      'Giai đoạn 2: Điều chỉnh đường cong sạc (Charging Curve) và mạch cân bằng cell.',
      'Giai đoạn 3: Bảo đảm an toàn cao áp và tuổi thọ bộ pin dài hạn.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phân tích dữ liệu BMS',
        description: 'Nhật ký BMS ghi nhận Cell 4 chạm 4.22V sớm hơn các cell khác khi dòng sạc vẫn giữ ở 250A, đồng thời lưu lượng bơm làm mát chất lỏng tấm đáy chỉ đạt 40%.',
        options: [
          { label: 'Xác định nguyên nhân kép: mất cân bằng điện áp giữa các cụm cell và nghẽn mạch làm mát tấm đáy', reasoning: 'Cell yếu/điện trở trong cao nóng rất nhanh nếu tiếp tục bơm dòng 250A mà thiếu làm mát.', outcome: 'Kiểm tra van tấm làm mát thấy bọt khí kẹt dòng chảy ngay dưới cụm Cell 4!', tone: 'positive', score: 3 },
          { label: 'Tắt giới hạn cảnh báo nhiệt 50°C trong phần mềm BMS để trạm tiếp tục bơm 150 kW', reasoning: 'Ép dòng sạc khi pin quá nhiệt dẫn đến nguy cơ mất kiểm soát nhiệt (Thermal Runaway).', outcome: 'Cụm pin phồng rộp và kích hoạt van xả áp khẩn cấp!', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Hiệu chỉnh thuật toán sạc BMS',
        description: 'Sau khi xả khí đường ống làm mát về 100%, em thiết lập chiến lược sạc và cân bằng nào cho BMS?',
        options: [
          { label: 'Kích hoạt hạ dòng theo bậc nhiệt độ (Derating) từ 70% SoC và bật mạch cân bằng chủ động giữa các cụm cell', reasoning: 'Đường cong sạc giảm dòng ở cuối chu kỳ bảo vệ cell khỏi quá áp và kéo dài tuổi thọ pin.', outcome: 'Chênh lệch điện áp thu hẹp xuống dưới 15 mV và nhiệt độ ổn định ở 36°C!', tone: 'positive', score: 3 },
          { label: 'Giữ nguyên dòng sạc tối đa 150 kW cho tới tận 100% SoC', reasoning: 'Vùng trên 80% điện trở sạc tăng mạnh, giữ dòng cao làm suy giảm nhanh cực âm pin.', outcome: 'Pin chai nhanh chỉ sau vài trăm chu kỳ sạc.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Quy trình an toàn trạm sạc',
        description: 'Trước khi cho kỹ thuật viên mở kiểm tra phần cứng bộ pin cao áp 400V–800V, yêu cầu bắt buộc là gì?',
        options: [
          { label: 'Ngắt công tắc dịch vụ cao áp (MSD), chờ xả tụ và đo xác nhận 0V với găng tay cách điện 1000V', reasoning: 'An toàn cao áp DC là quy tắc sống còn với mọi kỹ sư xe điện.', outcome: 'Đội ngũ hoàn tất kiểm thử bộ pin an toàn tuyệt đối, sẵn sàng sản xuất.', tone: 'positive', score: 3 },
          { label: 'Dùng tuốc-nơ-vít thường mở thẳng nắp pin khi xe vừa rút súng sạc', reasoning: 'Hồ quang điện cao áp DC cực kỳ nguy hiểm đến tính mạng.', outcome: 'Vi phạm nghiêm trọng quy trình an toàn xưởng xe điện.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Đọc hiểu thông số BMS & Nhiệt pin', description: 'Liên kết chênh áp cell với dòng sạc và làm mát.' },
      { criterion: 'Thiết kế đường cong sạc an toàn', description: 'Biết dùng Derating và Cell Balancing.' },
      { criterion: 'Kỷ luật an toàn cao áp EV', description: 'Tuân thủ ngắt MSD và đồ bảo hộ cách điện.' },
    ],
  },
];

export const TECH_ENGINEERING_ROLEPLAY_TASKS: CareerTask[] = SEEDS.map(buildRoleplayTask);
