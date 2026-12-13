import type { CareerTask } from '../../types/index.ts';
import { buildRoleplayTask, type RoleplayScenarioSeed } from './roleplayBuilder.ts';

const SEEDS: RoleplayScenarioSeed[] = [
  {
    id: 'task-rp-041',
    careerId: 'chuyen-vien-phan-tich-tai-chinh-cfa',
    careerTitle: 'Chuyên viên Phân tích tài chính đầu tư (Financial Analyst / CFA)',
    title: 'Thử vai Tài chính CFA: Soi báo cáo doanh nghiệp tăng lợi nhuận nhờ bán tài sản',
    scenario: 'Một công ty niêm yết công bố lợi nhuận quý 3 tăng 120% so với cùng kỳ. Nhiều nhà đầu tư cá nhân rủ nhau mua cổ phiếu, nhưng sếp giao em thẩm định chất lượng lợi nhuận thực sự.',
    instructions: [
      'Giai đoạn 1: Đọc báo cáo lưu chuyển tiền tệ (Cash Flow) và thuyết minh doanh thu.',
      'Giai đoạn 2: Phân biệt lợi nhuận cốt lõi với thu nhập bất thường một lần.',
      'Giai đoạn 3: Viết khuyến nghị đầu tư trung thực dựa trên bằng chứng.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Soi nguồn gốc lợi nhuận',
        description: 'Đọc sâu vào thuyết minh, em phát hiện doanh thu bán hàng giảm 15%, dòng tiền kinh doanh âm, còn lợi nhuận tăng vọt là nhờ bán một lô đất nhà xưởng cũ.',
        options: [
          { label: 'Tách riêng khoản thu nhập bất thường bán đất để tính lại lợi nhuận hoạt động kinh doanh cốt lõi (Core Earnings)', reasoning: 'Bán tài sản chỉ xảy ra một lần và không thể lặp lại hàng năm; hoạt động kinh doanh chính thực chất đang suy giảm.', outcome: 'Phát hiện lợi nhuận cốt lõi thực tế giảm 28% so với năm ngoái!', tone: 'positive', score: 3 },
          { label: 'Chỉ nhìn con số lãi ròng +120% ở trang nhất rồi khuyên mọi người mua mạnh', reasoning: 'Đọc bề mặt báo cáo tài chính là cái bẫy kinh điển dẫn tới thua lỗ.', outcome: 'Giá cổ phiếu giảm sâu khi thị trường nhận ra dòng tiền kinh doanh yếu.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Kiểm tra rủi ro nợ vay và hàng tồn kho',
        description: 'Tồn kho ứ đọng tăng gấp đôi và nợ vay ngắn hạn đến hạn trong 6 tháng tới lớn hơn lượng tiền mặt hiện có. Em đánh giá sao?',
        options: [
          { label: 'Cảnh báo rủi ro thanh khoản ngắn hạn và kiểm tra khả năng xoay vòng vốn lưu động', reasoning: 'Doanh nghiệp có lãi trên giấy vẫn có thể mất khả năng thanh toán nếu kẹt tiền mặt và tồn kho.', outcome: 'Báo cáo thẩm định chỉ rõ áp lực đáo hạn nợ quý tới rất căng thẳng.', tone: 'positive', score: 3 },
          { label: 'Bỏ qua bảng cân đối kế toán vì chỉ thích xem tốc độ tăng trưởng lãi', reasoning: 'Thiếu kiểm tra sức khỏe tài chính là thiếu sót nặng của phân tích CFA.', outcome: 'Quỹ đầu tư bỏ sót rủi ro trái phiếu đến hạn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đưa khuyến nghị giữ nguyên tắc đạo đức CFA',
        description: 'Công ty kia đang là khách hàng quen của bên môi giới, có người gợi ý em viết báo cáo khen cho đẹp. Em ứng xử thế nào?',
        options: [
          { label: 'Giữ vững tính độc lập khách quan (Independence & Objectivity), trình bày rõ cả cơ hội lẫn rủi ro để nhà đầu tư tự quyết', reasoning: 'Đạo đức chuẩn mực CFA cấm bóp méo phân tích vì xung đột lợi ích.', outcome: 'Quỹ đầu tư tránh được khoản lỗ lớn và tin tưởng tuyệt đối vào uy tín của em.', tone: 'positive', score: 3 },
          { label: 'Chiều lòng viết khuyến nghị Mua mạnh để giữ quan hệ', reasoning: 'Phản bội niềm tin nhà đầu tư và vi phạm chuẩn đạo đức tài chính.', outcome: 'Khách hàng thua lỗ nặng và mất uy tín nghề nghiệp vĩnh viễn.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Đọc hiểu báo cáo tài chính chuyên sâu', description: 'Biết soi dòng tiền và tách thu nhập bất thường.' },
      { criterion: 'Nhận diện rủi ro thanh khoản', description: 'Kiểm tra tồn kho và nợ ngắn hạn.' },
      { criterion: 'Liêm chính độc lập phân tích', description: 'Không viết báo cáo sai lệch vì lợi ích nhóm.' },
    ],
  },
  {
    id: 'task-rp-042',
    careerId: 'chuyen-vien-quan-he-khach-hang-doanh-nghiep',
    careerTitle: 'Chuyên viên Quan hệ khách hàng doanh nghiệp (Corporate Relationship Manager - RM)',
    title: 'Thử vai RM Doanh nghiệp: Thẩm định gói vay mở rộng xưởng may xuất khẩu',
    scenario: 'Một công ty may mặc vừa xin vay 15 tỷ đồng mở thêm 2 chuyền may mới vì vừa nhận được đơn hàng lớn từ Nhật Bản, nhưng báo cáo thuế năm trước lãi rất mỏng.',
    instructions: [
      'Giai đoạn 1: Tìm hiểu thực chất dòng tiền sản xuất qua hợp đồng và hóa đơn đầu vào.',
      'Giai đoạn 2: Thiết kế cấu trúc gói tín dụng khớp với chu kỳ thu tiền đơn hàng.',
      'Giai đoạn 3: Cân bằng giữa mục tiêu doanh số cho vay và kiểm soát rủi ro nợ xấu.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khảo sát thực địa nhà xưởng',
        description: 'Khi xuống thăm trực tiếp nhà máy, em cần kiểm tra những gì ngoài bộ hồ sơ giấy?',
        options: [
          { label: 'Kiểm tra công nhân làm việc thực tế, sổ chấm công, điện năng tiêu thụ hàng tháng và hợp đồng L/C từ đối tác Nhật', reasoning: 'Hóa đơn điện, bảng lương và L/C ngân hàng chứng minh năng lực sản xuất thật chính xác hơn lời nói.', outcome: 'Xưởng chạy 95% công suất, đối tác Nhật thanh toán qua L/C uy tín rất cao!', tone: 'positive', score: 3 },
          { label: 'Chỉ ngồi ở quán cà phê nghe giám đốc kể chuyện tương lai rồi duyệt ngay', reasoning: 'Cho vay thiếu kiểm chứng thực địa dễ gặp rủi ro xưởng ma hoặc kê khống.', outcome: 'Hồ sơ bị bộ phận thẩm định rủi ro bác bỏ ngay lập tức.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Cơ cấu kỳ hạn vay hợp lý',
        description: 'Tiền mua máy may là đầu tư dài hạn 4 năm, còn tiền mua vải là vốn lưu động 3 tháng. Em tư vấn gói vay thế nào?',
        options: [
          { label: 'Tách làm 2 phần: vay trung hạn 4 năm cho máy móc và hạn mức vốn lưu động ngắn hạn theo từng lô L/C', reasoning: 'Khớp kỳ hạn nguồn vốn (Maturity Matching) giúp doanh nghiệp không bị hụt tiền trả nợ gốc sớm.', outcome: 'Khách hàng rất hài lòng vì dòng tiền trả nợ nhẹ nhàng khớp lịch xuất hàng!', tone: 'positive', score: 3 },
          { label: 'Ép toàn bộ 15 tỷ vào khoản vay ngắn hạn 6 tháng cho nhanh thủ tục', reasoning: 'Máy móc 4 năm mới hoàn vốn mà bắt trả hết sau 6 tháng sẽ làm doanh nghiệp vỡ dòng tiền.', outcome: 'Khách hàng rơi vào nợ quá hạn dù đang có đơn hàng tốt.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Phản biện cùng bộ phận Rủi ro tín dụng',
        description: 'Bộ phận thẩm định lo ngại nếu đối tác Nhật cắt đơn thì sao. Em đề xuất điều kiện ràng buộc an toàn nào?',
        options: [
          { label: 'Giải ngân theo tiến độ lắp máy, cam kết luân chuyển doanh thu xuất khẩu về tài khoản ngân hàng mình và yêu cầu mua bảo hiểm nhà xưởng', reasoning: 'Bảo vệ dòng tiền thu nợ ngay trong tài khoản ngân hàng giúp giảm mạnh rủi ro tín dụng.', outcome: 'Khoản vay 15 tỷ được phê duyệt an toàn, doanh nghiệp tăng trưởng 40% doanh thu.', tone: 'positive', score: 3 },
          { label: 'Đòi bỏ hết mọi điều kiện đảm bảo để chạy chỉ tiêu cuối quý', reasoning: 'Nới lỏng kỷ luật tín dụng gây nợ xấu lâu dài cho ngân hàng.', outcome: 'Hội đồng tín dụng từ chối cấp hạn mức.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thẩm định thực chất doanh nghiệp', description: 'Biết đối chiếu thực địa, hóa đơn điện và L/C.' },
      { criterion: 'Cấu trúc sản phẩm tín dụng chuẩn', description: 'Phân tách vốn cố định và vốn lưu động.' },
      { criterion: 'Cân bằng kinh doanh & an toàn nợ', description: 'Đặt điều kiện ràng buộc dòng tiền thông minh.' },
    ],
  },
  {
    id: 'task-rp-043',
    careerId: 'ky-su-phat-trien-fintech-thanh-toan',
    careerTitle: 'Kỹ sư phát triển Fintech và Cổng thanh toán (Fintech Payment Engineer)',
    title: 'Thử vai Fintech Engineer: Ngăn lỗi trừ tiền 2 lần khi mạng 4G chập chờn',
    scenario: 'Ứng dụng ví điện tử của em bị khách hàng khiếu nại rằng khi bấm thanh toán hóa đơn điện lúc mạng yếu, hệ thống quay vòng rồi trừ tiền tài khoản tới 2 lần cho cùng 1 hóa đơn.',
    instructions: [
      'Giai đoạn 1: Tìm nguyên nhân lặp giao dịch giữa ứng dụng và cổng thanh toán.',
      'Giai đoạn 2: Áp dụng khóa giao dịch (Idempotency) và giao dịch nguyên tử (ACID).',
      'Giai đoạn 3: Xây dựng quy trình đối soát tự động (Reconciliation) cuối ngày.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tìm điểm gãy trong luồng thanh toán',
        description: 'Log cho thấy app tự động gửi lại request thanh toán sau 5 giây không thấy phản hồi, nhưng thực chất giao dịch đầu đang được ngân hàng xử lý xong ở giây thứ 6.',
        options: [
          { label: 'Bắt buộc mỗi giao dịch khởi tạo một mã định danh duy nhất (Idempotency-Key) từ lúc tạo đơn và kiểm tra trạng thái trước khi trừ tiền', reasoning: 'Dù app retry 5 lần vì rớt mạng, cổng thanh toán nhận cùng Idempotency-Key chỉ trừ tiền đúng 1 lần.', outcome: 'Triệt tiêu 100% tình trạng trừ tiền kép dù thử nghiệm tắt bật mạng liên tục!', tone: 'positive', score: 3 },
          { label: 'Khóa nút bấm trên màn hình điện thoại nhưng không kiểm tra gì ở máy chủ', reasoning: 'Lỗi retry ngầm hoặc người dùng mở 2 máy vẫn gọi trùng vào máy chủ.', outcome: 'Tình trạng trừ tiền kép vẫn tái diễn mỗi tuần.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 2: Bảo đảm an toàn số dư tài khoản',
        description: 'Trong cơ sở dữ liệu ví điện tử, thao tác trừ tiền ví người gửi và cộng tiền nhà cung cấp điện phải đảm bảo điều gì?',
        options: [
          { label: 'Bọc trong Transaction ACID với khóa hàng (Row Lock / Optimistic Lock) và kiểm tra số dư >= số tiền trừ ở ngay điều kiện cập nhật', reasoning: 'Ngăn chặn tình trạng số dư bị âm khi có 2 giao dịch bắn vào cùng mili-giây.', outcome: 'Hệ thống vượt qua bài kiểm tra áp lực 5.000 giao dịch đồng thời không sai 1 đồng!', tone: 'positive', score: 3 },
          { label: 'Đọc số dư ra biến rồi trừ bằng code JavaScript, không cần transaction DB', reasoning: 'Race Condition dễ khiến số dư âm hoặc mất dấu vết kế toán.', outcome: 'Kiểm thử đồng thời phát hiện lỗ hổng tiêu tiền vượt số dư.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đối soát sổ cái cuối ngày',
        description: 'Làm sao phát hiện sớm nhất nếu có 1 giao dịch nào đó bị treo giữa ví và ngân hàng đối tác?',
        options: [
          { label: 'Chạy hệ thống đối soát tự động hàng đêm giữa sổ cái nội bộ (Double-Entry Ledger) và sao kê ngân hàng để hoàn tiền/xử lý tự động', reasoning: 'Sổ cái kế toán kép + đối soát tự động là xương sống tin cậy của mọi hệ thống Fintech.', outcome: 'Mọi lệch trạng thái nhỏ đều được phát hiện và xử lý trước 06:00 sáng hôm sau.', tone: 'positive', score: 3 },
          { label: 'Đợi khách hàng gọi tổng đài phàn nàn mới tra cứu bằng tay', reasoning: 'Thụ động và gây mất uy tín ví điện tử nghiêm trọng.', outcome: 'Khách hàng mất niềm tin và chuyển sang dùng ví đối thủ.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy Idempotency thanh toán', description: 'Chống trừ tiền trùng lặp khi mạng bất ổn.' },
      { criterion: 'Toàn vẹn giao dịch ACID & Ledger', description: 'Bảo vệ số dư tuyệt đối trước Race Condition.' },
      { criterion: 'Quy trình đối soát tự động', description: 'Phát hiện lệch giao dịch kịp thời.' },
    ],
  },
  {
    id: 'task-rp-044',
    careerId: 'kiem-toan-vien-doc-lap-big4',
    careerTitle: 'Kiểm toán viên độc lập (Independent Auditor - Big 4)',
    title: 'Thử vai Kiểm toán viên: Kiểm kê kho cuối năm & Phát hiện hóa đơn khống',
    scenario: 'Trong đợt kiểm toán cuối năm cho một công ty phân phối thiết bị điện, em đi kiểm kê trực tiếp kho hàng và phát hiện một khu vực xếp toàn thùng carton ghi "Máy biến áp" nhưng nhẹ bỗng.',
    instructions: [
      'Giai đoạn 1: Thực hiện kiểm kê thực tế có hoài nghi nghề nghiệp (Professional Skepticism).',
      'Giai đoạn 2: Đối chiếu chéo chứng từ vận chuyển và công nợ khách hàng.',
      'Giai đoạn 3: Báo cáo trung thực phát hiện trọng yếu cho trưởng nhóm kiểm toán.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khi thủ kho ngăn không cho mở thùng',
        description: 'Thủ kho bảo "Hàng niêm phong chuẩn bị giao khách, kiểm toán chỉ cần đếm vỏ thùng ngoài là được rồi". Em phản ứng thế nào?',
        options: [
          { label: 'Yêu cầu mở ngẫu nhiên tối thiểu 10% thùng hàng (kèm các thùng nhẹ bất thường) trước sự chứng kiến của kế toán kho để kiểm tra vật phẩm thật bên trong', reasoning: 'Hoài nghi nghề nghiệp là nguyên tắc cốt lõi của kiểm toán viên; chỉ đếm vỏ hộp dễ bỏ sót gian lận hàng tồn kho.', outcome: 'Mở ra phát hiện nhiều thùng rỗng không có máy bên trong!', tone: 'positive', score: 3 },
          { label: 'Nghe lời thủ kho đếm nhanh vỏ thùng cho sớm xong việc', reasoning: 'Bỏ qua kiểm chứng vật chất làm vô hiệu hóa mục đích kiểm kê kho.', outcome: 'Báo cáo kiểm toán xác nhận sai hàng tồn kho trị giá hàng chục tỷ đồng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Truy vết giao dịch bất thường cuối năm',
        description: 'Xem sổ bán hàng ngày 30/12, em thấy một đơn hàng cực lớn bán cho công ty mới thành lập 2 tuần trước nhưng chưa thu được đồng tiền nào.',
        options: [
          { label: 'Gửi thư xác nhận công nợ độc lập trực tiếp tới bên mua và kiểm tra phiếu xuất kho bảo vệ cổng, vận đơn giao nhận', reasoning: 'Bằng chứng từ bên thứ ba độc lập đáng tin cậy hơn chứng từ tự in trong nội bộ công ty.', outcome: 'Phát hiện công ty kia không tồn tại ở địa chỉ đăng ký — dấu hiệu ghi nhận doanh thu ảo cuối năm!', tone: 'positive', score: 3 },
          { label: 'Chấp nhận ngay vì thấy có tờ hóa đơn đỏ công ty tự xuất', reasoning: 'Hóa đơn có thể bị xuất khống rồi hủy trả lại vào đầu tháng 1 năm sau.', outcome: 'Bỏ lọt sai phạm doanh thu trọng yếu.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Xử lý phát hiện kiểm toán',
        description: 'Kế toán trưởng công ty khách hàng năn nỉ em bỏ qua lỗi hàng tồn kho để báo cáo tài chính đẹp vay ngân hàng. Em làm gì?',
        options: [
          { label: 'Báo cáo ngay toàn bộ bằng chứng kiểm kê cho Partner/Trưởng đoàn kiểm toán để yêu cầu điều chỉnh sổ sách hoặc đưa ý kiến kiểm toán ngoại trừ', reasoning: 'Tính chính trực và độc lập bảo vệ toàn bộ thị trường tài chính, ngân hàng và cổ đông.', outcome: 'Báo cáo được điều chỉnh trung thực, bảo vệ ngân hàng khỏi cấp nhầm tín dụng rủi ro!', tone: 'positive', score: 3 },
          { label: 'Đồng ý bỏ qua vì ngại mất hợp đồng kiểm toán năm sau', reasoning: 'Thông đồng che giấu sai phạm vi phạm pháp luật kiểm toán độc lập.', outcome: 'Công ty kiểm toán đối mặt án phạt thu hồi giấy phép hành nghề.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Hoài nghi nghề nghiệp chuẩn mực', description: 'Không tin mù quáng, kiểm tra tận mắt bên trong thùng hàng.' },
      { criterion: 'Thu thập bằng chứng độc lập', description: 'Đối chiếu vận đơn cổng và xác nhận bên thứ ba.' },
      { criterion: 'Chính trực bảo vệ lợi ích công chúng', description: 'Kiên quyết không thỏa hiệp trước sai phạm trọng yếu.' },
    ],
  },
  {
    id: 'task-rp-045',
    careerId: 'chuyen-vien-quan-tri-rui-ro-ngan-hang',
    careerTitle: 'Chuyên viên Quản trị rủi ro ngân hàng (Banking Risk Management Specialist)',
    title: 'Thử vai Quản trị Rủi ro: Phát hiện đường dây lừa đảo mở tài khoản ngân hàng số',
    scenario: 'Hệ thống cảnh báo phát hiện 45 tài khoản ngân hàng mới mở online trong 2 ngày có cùng dải địa chỉ IP, cùng nhận tiền chuyển vào rồi lập tức rút chuyển đi qua nhiều ví trong dưới 90 giây.',
    instructions: [
      'Giai đoạn 1: Nhận diện mô hình rửa tiền / tài khoản thuê mướn (Money Mule).',
      'Giai đoạn 2: Thiết lập quy tắc chặn tự động mà không khóa nhầm khách hàng bình thường.',
      'Giai đoạn 3: Phối hợp bộ phận tuân thủ (AML) báo cáo giao dịch đáng ngờ.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phân tích hành vi bất thường',
        description: 'Các tài khoản này đều xác thực khuôn mặt eKYC hợp lệ của người thật ở vùng nông thôn, nhưng đăng nhập trên cùng 3 chiếc điện thoại giả lập ở thành phố lớn.',
        options: [
          { label: 'Xác định dấu hiệu tài khoản thuê/mua lại (Money Mule) phục vụ luân chuyển tiền lừa đảo và gắn cờ nhóm thiết bị trùng lặp', reasoning: 'Dấu vân tay thiết bị (Device Fingerprint) và tốc độ rút tiền tức thì là chỉ dấu chính xác của mạng lưới rửa tiền.', outcome: 'Khoanh vùng chính xác toàn bộ cụm 45 tài khoản liên quan chỉ trong 15 phút!', tone: 'positive', score: 3 },
          { label: 'Bỏ qua vì thấy ảnh eKYC khớp căn cước công dân', reasoning: 'Kẻ lừa đảo thường mua thông tin hoặc thuê người dân thật đứng tên mở hộ tài khoản.', outcome: 'Đường dây tiếp tục luân chuyển hàng tỷ đồng tiền lừa đảo qua hệ thống.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Thiết kế bộ lọc giảm cảnh báo giả',
        description: 'Nếu chặn mọi tài khoản chuyển tiền nhanh trên 5 triệu đồng, hàng chục nghìn tiểu thương bán hàng thật cũng bị kẹt. Em chỉnh luật thế nào?',
        options: [
          { label: 'Kết hợp đa điều kiện: Tài khoản mới < 30 ngày + Trùng Device ID nhiều người + Tốc độ nhận-rút < 3 phút mới yêu cầu xác thực sinh trắc bổ sung hoặc tạm treo', reasoning: 'Chính xác hóa quy tắc theo cụm rủi ro giúp bảo vệ hệ thống mà không làm phiền khách hàng lương thiện.', outcome: 'Chặn 98% giao dịch nghi ngờ mà tỷ lệ nhầm khách hàng thật dưới 0.3%!', tone: 'positive', score: 3 },
          { label: 'Khóa hết toàn bộ tài khoản mở mới trên toàn quốc trong 1 tháng', reasoning: 'Làm tê liệt hoạt động thu hút khách hàng bình thường của ngân hàng.', outcome: 'Khách hàng mới khiếu nại hàng loạt vì không chuyển được tiền học phí.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tuân thủ pháp luật phòng chống rửa tiền (AML)',
        description: 'Sau khi tạm giữ phong tỏa dòng tiền bất thường, trách nhiệm tiếp theo theo quy định Ngân hàng Nhà nước là gì?',
        options: [
          { label: 'Lập Báo cáo giao dịch đáng ngờ (STR) gửi Cục Phòng chống rửa tiền và bảo toàn nhật ký dữ liệu phối hợp cơ quan công an', reasoning: 'Tuân thủ AML giúp truy vết thu hồi tài sản cho nạn nhân bị lừa đảo.', outcome: 'Kịp thời giữ lại được phần lớn số tiền trước khi tẩu tán và hỗ trợ điều tra thành công.', tone: 'positive', score: 3 },
          { label: 'Âm thầm đóng tài khoản và cho họ rút nốt tiền ra cho êm chuyện', reasoning: 'Tiếp tay cho hành vi rửa tiền và vi phạm nghiêm trọng luật AML.', outcome: 'Ngân hàng bị thanh tra xử phạt hành chính nặng.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nhạy bén phân tích mẫu gian lận', description: 'Kết hợp Device ID, tốc độ luân chuyển và tuổi tài khoản.' },
      { criterion: 'Cân bằng An toàn & Trải nghiệm khách hàng', description: 'Giảm tối đa khóa nhầm người dùng thật.' },
      { criterion: 'Tuân thủ chuẩn AML/STR', description: 'Báo cáo kịp thời theo quy định pháp luật.' },
    ],
  },
  {
    id: 'task-rp-046',
    careerId: 'chuyen-vien-dinh-phi-bao-hiem-actuary',
    careerTitle: 'Chuyên viên Định phí bảo hiểm (Actuary)',
    title: 'Thử vai Actuary: Tính lại phí bảo hiểm sức khỏe khi tỷ lệ bồi thường tăng vọt',
    scenario: 'Sản phẩm bảo hiểm sức khỏe cho gia đình trẻ năm nay có tỷ lệ chi trả bồi thường lên tới 105% tiền thu phí (lỗ 5%), tập trung ở chi phí khám nhi và nằm viện tư nhân.',
    instructions: [
      'Giai đoạn 1: Phân tích dữ liệu tần suất khám (Frequency) và chi phí mỗi lần khám (Severity).',
      'Giai đoạn 2: Thiết kế lại quyền lợi đồng chi trả (Co-pay) hoặc mức miễn thường công bằng.',
      'Giai đoạn 3: Truyền thông minh bạch cho khách hàng tái tục.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Bóc tách nguyên nhân thâm hụt quỹ',
        description: 'Số liệu cho thấy 12% người mua dùng thẻ bảo hiểm đi khám các bệnh nhẹ (cảm sốt thông thường) ở bệnh viện quốc tế tới 10 lần/năm.',
        options: [
          { label: 'Phát hiện hiện tượng rủi ro đạo đức (Moral Hazard) ở quyền lợi ngoại trú không giới hạn đồng chi trả', reasoning: 'Khi khách không phải trả thêm đồng nào mỗi lần đi khám, tần suất khám các ca nhẹ tăng vọt gây vỡ quỹ chung.', outcome: 'Tìm ra đúng nhóm quyền lợi ngoại trú đang chiếm 45% tổng số tiền lỗ!', tone: 'positive', score: 3 },
          { label: 'Đề xuất từ chối chi trả toàn bộ hồ sơ bồi thường của khách hàng đang mắc bệnh nặng', reasoning: 'Vi phạm hợp đồng và đi ngược giá trị nhân văn bảo vệ rủi ro lớn của bảo hiểm.', outcome: 'Khách hàng kiện tụng và tẩy chay thương hiệu bảo hiểm.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Tái cấu trúc sản phẩm bền vững',
        description: 'Nếu tăng giá bán gấp đôi thì khách hàng khỏe mạnh sẽ bỏ đi hết (Adverse Selection). Em thiết kế phương án nào công bằng hơn?',
        options: [
          { label: 'Giữ nguyên quyền lợi bảo vệ cao cho nằm viện/phẫu thuật lớn, nhưng áp dụng đồng chi trả 20% cho khám ngoại trú bệnh nhẹ hoặc thưởng giảm phí nếu không đòi bồi thường', reasoning: 'Bảo vệ tối đa rủi ro tài chính lớn khi ốm nặng, đồng thời khuyến khích sử dụng y tế hợp lý ở bệnh nhẹ.', outcome: 'Tỷ lệ bồi thường mô phỏng giảm về mức bền vững 74% mà giá gói chỉ tăng nhẹ 6%!', tone: 'positive', score: 3 },
          { label: 'Cắt sạch quyền lợi nằm viện nặng, chỉ giữ lại khám cảm cúm nhẹ', reasoning: 'Bảo hiểm mất ý nghĩa bảo vệ biến cố tài chính lớn cho gia đình.', outcome: 'Khách hàng không thấy giá trị bảo vệ khi gặp bệnh nặng thực sự.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Trình bày và giải thích cho khách hàng',
        description: 'Làm sao để khách hàng cũ hiểu khi gia hạn năm mới có thêm điều khoản đồng chi trả 20% khám ngoại trú?',
        options: [
          { label: 'Giải thích rõ bảng so sánh giúp giữ phí bảo hiểm ổn định lâu dài cho cả gia đình và tăng thêm hạn mức phòng ngừa bệnh hiểm nghèo', reasoning: 'Minh bạch quyền lợi giúp người mua thấy sự công bằng cho cả tập thể tham gia.', outcome: '84% khách hàng đồng ý gia hạn gói mới.', tone: 'positive', score: 3 },
          { label: 'Giấu kỹ điều khoản mới vào dòng chữ siêu nhỏ cuối trang hợp đồng', reasoning: 'Gây bức xúc và khiếu nại gay gắt khi khách đi viện mới biết.', outcome: 'Làn sóng hủy hợp đồng hàng loạt sau 3 tháng.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Phân tích tần suất & mức độ tổn thất', description: 'Hiểu rõ Moral Hazard và Adverse Selection.' },
      { criterion: 'Cân bằng thiết kế quyền lợi bảo hiểm', description: 'Ưu tiên bảo vệ rủi ro lớn thay vì chi trả lặt vặt.' },
      { criterion: 'Minh bạch điều khoản với người mua', description: 'Giải thích rõ ràng lợi ích bền vững dài hạn.' },
    ],
  },
  {
    id: 'task-rp-047',
    careerId: 'quan-ly-gian-hang-san-tmdt',
    careerTitle: 'Quản lý Gian hàng sàn Thương mại điện tử (E-commerce Store Manager)',
    title: 'Thử vai Quản lý sàn TMĐT: Xử lý khủng hoảng bán quá tồn kho trong ngày Flash Sale',
    scenario: 'Trong chiến dịch siêu sale 12.12 lúc 00:00, gian hàng mỹ phẩm chính hãng của em bán hết 500 lọ kem chống nắng chỉ trong 3 phút, nhưng do lỗi đồng bộ giữa 2 sàn nên bị nhận dư thêm 120 đơn không còn hàng giao.',
    instructions: [
      'Giai đoạn 1: Khóa bán ngay lập tức để ngăn lỗ hổng tồn kho lan rộng.',
      'Giai đoạn 2: Xử lý khéo léo 120 đơn hàng thiếu để giữ điểm uy tín gian hàng (Shop Mall).',
      'Giai đoạn 3: Cài đặt hệ thống quản lý tồn kho tập trung (OMS).',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Cắt lỗ vận hành lúc 00:05',
        description: 'Đơn hàng vẫn đang đổ về thêm từng giây dù kho đã hết sạch hàng. Em làm gì đầu tiên?',
        options: [
          { label: 'Đặt ngay tồn kho sản phẩm về 0 trên tất cả các sàn và kiểm tra xem kho chi nhánh hoặc nhà phân phối có thể điều chuyển gấp trong 24h không', reasoning: 'Dừng phát sinh thêm đơn lỗi trước, rồi mới tìm nguồn bù đắp hợp lệ.', outcome: 'Ngăn được thêm hàng trăm đơn thiếu và điều chuyển kịp 40 lọ từ kho Hà Nội!', tone: 'positive', score: 3 },
          { label: 'Cứ để nhận đơn tới sáng mai rồi tự ý bấm hủy toàn bộ không nhắn tin', reasoning: 'Tỷ lệ hủy đơn do lỗi người bán vượt ngưỡng sẽ khiến gian hàng bị sàn phạt mất danh hiệu Mall.', outcome: 'Gian hàng bị khóa quyền tham gia Flash Sale tháng sau.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chăm sóc 80 khách hàng còn thiếu hàng',
        description: 'Vẫn còn 80 đơn chắc chắn phải đợi lô hàng mới từ nhà máy vào sau 4 ngày (trễ hạn sàn 2 ngày). Em xử lý thế nào?',
        options: [
          { label: 'Chủ động gọi/nhắn xin lỗi chân thành, tặng voucher bù và xin khách đồng ý đổi sang phiên bản dung tích tương đương hoặc chờ lô mới', reasoning: 'Chủ động thành thật kèm giải pháp đền bù biến khủng hoảng thành thiện cảm thương hiệu.', outcome: '72/80 khách vui vẻ đồng ý chờ hoặc đổi quà tặng kèm, chỉ hủy 8 đơn!', tone: 'positive', score: 3 },
          { label: 'Bỏ viên gạch hoặc gói hàng rỗng gửi đi lấy mã vận đơn đối phó với sàn', reasoning: 'Gian lận giao hàng dẫn tới khóa tài khoản vĩnh viễn và mất niềm tin khách hàng.', outcome: 'Khách đồng loạt báo cáo lừa đảo, shop bị khóa ngay lập tức.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Phòng ngừa trước các kỳ Sale lớn',
        description: 'Để không lặp lại lỗi đồng bộ chậm vào đợt Sale sau, em thay đổi quy trình gì?',
        options: [
          { label: 'Tích hợp phần mềm quản lý đa kênh OMS đồng bộ kho theo thời gian thực và luôn giữ 10% tồn kho đệm an toàn', reasoning: 'Đệm tồn kho hấp thụ độ trễ đồng bộ API giữa các sàn vào giây cao điểm 00:00.', outcome: 'Chiến dịch Sale quý tiếp theo đạt 2.000 đơn không trễ một đơn nào!', tone: 'positive', score: 3 },
          { label: 'Cấm không cho mở bán trên sàn thứ hai nữa', reasoning: 'Bỏ mất một kênh doanh thu lớn thay vì nâng cấp công cụ quản lý.', outcome: 'Doanh thu tăng trưởng chậm lại 35%.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Phản ứng nhanh ngắt sự cố tồn kho', description: 'Khóa kịp thời và tìm nguồn điều chuyển.' },
      { criterion: 'Xử lý khách hàng trung thực, khéo léo', description: 'Tuyệt đối không gửi hàng giả/rỗng đối phó.' },
      { criterion: 'Tự động hóa quản trị đa sàn', description: 'Biết dùng OMS và tồn kho đệm.' },
    ],
  },
  {
    id: 'task-rp-048',
    careerId: 'chuyen-vien-livestream-ban-hang',
    careerTitle: 'Chuyên viên Livestream bán hàng chuyên nghiệp (Live Commerce Host / Streamer)',
    title: 'Thử vai Live Commerce: Xử lý bình luận chê giá & Kiểm soát thông tin sản phẩm',
    scenario: 'Em đang đứng dẫn phiên livestream bán tai nghe chống ồn chính hãng cho 1.800 người xem. Bỗng có nhiều bình luận tràn vào chê đắt hơn hàng trôi nổi, đồng thời nhãn hàng thúc em nói quá rằng "chống nước đi bơi được" dù máy chỉ chuẩn IPX4 (chống mồ hôi).',
    instructions: [
      'Giai đoạn 1: Giữ năng lượng tích cực và giải thích giá trị sản phẩm khéo léo.',
      'Giai đoạn 2: Từ chối nói sai thông số kỹ thuật gây thiệt hại cho người mua.',
      'Giai đoạn 3: Đọc chỉ số phiên Live để cải thiện nội dung sau buổi phát.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phản hồi bình luận so sánh giá',
        description: 'Khán giả bình luận: "Hàng ngoài kia bán rẻ hơn một nửa kìa, shop bán cắt cổ à!". Em phản hồi ngay trên sóng thế nào?',
        options: [
          { label: 'Cảm ơn câu hỏi, thử trực tiếp mic lọc ồn tại chỗ và chỉ rõ sự khác biệt về bảo hành chính hãng 12 tháng, pin an toàn chống chai', reasoning: 'Không tranh cãi gay gắt; chứng minh giá trị thực bằng thử nghiệm trực quan và bảo hành minh bạch.', outcome: 'Người xem gật gù đồng tình và lượng bấm thêm vào giỏ tăng vọt!', tone: 'positive', score: 3 },
          { label: 'Nổi nóng mắng lại người bình luận là "không có tiền thì đừng xem"', reasoning: 'Thái độ thiếu chuyên nghiệp làm tụt mắt xem hàng loạt và ảnh hưởng xấu hình ảnh nhãn hàng.', outcome: 'Lượt xem tụt từ 1.800 xuống 300 chỉ trong 2 phút.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Giữ đạo đức quảng cáo trung thực',
        description: 'Người điều phối phía sau giơ bảng nhắc em đọc: "Tai nghe ngâm nước bơi lội thoải mái". Em biết rõ chuẩn IPX4 chỉ chống mồ hôi và mưa nhỏ.',
        options: [
          { label: 'Nói chính xác trên sóng: "Sản phẩm chuẩn IPX4 chống mồ hôi khi chạy bộ rất tốt, nhưng không dùng để ngâm bơi nhé cả nhà"', reasoning: 'Nói quá thông số khiến khách mua về làm hỏng máy, trả hàng hàng loạt và mất uy tín cá nhân.', outcome: 'Tỷ lệ hoàn trả hàng sau phiên Live cực thấp (chỉ 1.2%), khách đánh giá 5 sao về sự thật thà!', tone: 'positive', score: 3 },
          { label: 'Đọc bừa theo bảng nhắc để chốt thật nhiều đơn ngay lập tức', reasoning: 'Quảng cáo sai công dụng vi phạm quyền lợi người tiêu dùng.', outcome: 'Tuần sau hàng chục khách đòi trả hàng hoàn tiền và bóc phốt kênh livestream.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đọc số liệu tối ưu phiên sau',
        description: 'Sau khi tắt sóng, nhìn biểu đồ cho thấy người xem thoát ra nhiều ở phút thứ 25 khi em đọc thông số kỹ thuật dài dòng. Em rút kinh nghiệm gì?',
        options: [
          { label: 'Chuyển phần thông số thành tình huống dùng thực tế (nghe nhạc khi đi xe, họp online) và lặp lại chốt ưu đãi ngắn gọn mỗi 10 phút', reasoning: 'Kết hợp giải trí, trải nghiệm thật và nhịp dẫn gọn gàng giữ chân khán giả mới vào sau.', outcome: 'Phiên livestream tiếp theo có thời gian xem trung bình tăng gấp đôi!', tone: 'positive', score: 3 },
          { label: 'Không thèm xem lại số liệu vì cứ nói hết kịch bản là xong việc', reasoning: 'Livestream chuyên nghiệp dựa rất mạnh vào phân tích điểm rơi mắt xem.', outcome: 'Tỷ lệ chuyển đổi các buổi sau giậm chân tại chỗ.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Bản lĩnh tương tác trực tiếp', description: 'Bình tĩnh xử lý bình luận trái chiều bằng bằng chứng.' },
      { criterion: 'Trung thực thông số sản phẩm', description: 'Không nói quá công dụng để lừa người mua.' },
      { criterion: 'Tư duy phân tích dữ liệu phiên Live', description: 'Biết đọc biểu đồ giữ chân người xem.' },
    ],
  },
  {
    id: 'task-rp-049',
    careerId: 'chuyen-vien-toi-uu-hoa-chuyen-doi-cro',
    careerTitle: 'Chuyên viên Tối ưu hóa tỷ lệ chuyển đổi (Conversion Rate Optimization - CRO)',
    title: 'Thử vai CRO Specialist: Giảm tỷ lệ bỏ giỏ hàng 74% trên web bán giày',
    scenario: 'Website bán giày thể thao có 20.000 lượt ghé thăm mỗi tuần, khách bấm "Thêm vào giỏ" rất nhiều nhưng có tới 74% thoát ra ở bước thanh toán cuối cùng.',
    instructions: [
      'Giai đoạn 1: Dùng bản đồ nhiệt và phễu dữ liệu tìm đúng bước làm khách chùn bước.',
      'Giai đoạn 2: Đặt giả thuyết và thiết kế bài thử nghiệm A/B Test.',
      'Giai đoạn 3: Đo lường tác động lên doanh thu thực thay vì chỉ nhìn lượt click.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chẩn đoán điểm nghẽn thanh toán',
        description: 'Phân tích phễu cho thấy khách rớt hàng loạt ở màn hình: "Bắt buộc tạo tài khoản xác nhận email" trước khi xem được phí giao hàng.',
        options: [
          { label: 'Xác định 2 rào cản lớn: ép đăng ký tài khoản sớm (Forced Registration) và giấu phí ship tới tận bước cuối', reasoning: 'Người mua online ghét bất ngờ về phí ẩn và quy trình đăng ký rườm rà khi đang muốn trả tiền nhanh.', outcome: 'Khớp hoàn toàn với phản hồi từ khảo sát 100 khách rời trang!', tone: 'positive', score: 3 },
          { label: 'Chèn thêm 3 banner quảng cáo nhấp nháy vào trang thanh toán cho sinh động', reasoning: 'Thêm yếu tố gây xao nhãng ở bước thanh toán làm giảm tập trung mua hàng.', outcome: 'Tỷ lệ thoát trang tăng lên 80%.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Thiết kế phương án cải tiến A/B Test',
        description: 'Em đề xuất thay đổi phiên bản B (thử nghiệm) thế nào so với phiên bản A cũ?',
        options: [
          { label: 'Cho phép mua nhanh không cần đăng ký (Guest Checkout), hiển thị rõ phí ship ngay tại giỏ hàng và giữ 1 trang điền thông tin gọn', reasoning: 'Loại bỏ ma sát tâm lý và minh bạch tổng tiền sớm giúp tăng niềm tin.', outcome: 'Sau 2 tuần A/B Test trên 50% traffic, tỷ lệ hoàn tất đơn tăng từ 26% lên 41%!', tone: 'positive', score: 3 },
          { label: 'Bỏ luôn nút kiểm tra lại đơn hàng, hễ bấm vào giỏ là trừ tiền tự động luôn', reasoning: 'Gây mua nhầm và khiếu nại hoàn tiền hàng loạt.', outcome: 'Tỷ lệ trả hàng vì đặt nhầm size tăng gấp 4 lần.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đánh giá chỉ số cuối cùng',
        description: 'Phiên bản B có nút đặt hàng xanh lá được bấm nhiều hơn, nhưng em kiểm tra thêm chỉ số gì trước khi áp dụng cho 100% website?',
        options: [
          { label: 'Kiểm tra Giá trị đơn trung bình (AOV), tỷ lệ thanh toán thành công thật và tỷ lệ hoàn trả hàng trong 14 ngày', reasoning: 'Tối ưu CRO thực thụ phải tăng lợi nhuận ròng, không phải tăng đơn ảo hay giảm giá trị giỏ hàng.', outcome: 'Doanh thu ròng tăng +38% ổn định mà không làm tăng tỷ lệ hủy đơn!', tone: 'positive', score: 3 },
          { label: 'Chỉ cần thấy màu nút đẹp mắt hơn là đủ kết luận thắng', reasoning: 'Thiếu kiểm chứng thống kê (Statistical Significance) dễ dẫn tới quyết định cảm tính.', outcome: 'Kết quả không ổn định sang tháng sau.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy phân tích phễu hành vi', description: 'Tìm đúng bước tạo ma sát cho người mua.' },
      { criterion: 'Thiết kế thử nghiệm A/B có kiểm soát', description: 'Đưa giải pháp minh bạch, tinh gọn hợp lý.' },
      { criterion: 'Đo lường doanh thu thực chất', description: 'Theo dõi đến tỷ lệ thanh toán thành công và AOV.' },
    ],
  },
  {
    id: 'task-rp-050',
    careerId: 'chuyen-vien-tiep-thi-lien-ket-affiliate',
    careerTitle: 'Chuyên viên Tiếp thị liên kết (Affiliate Marketing Specialist)',
    title: 'Thử vai Affiliate Marketing: Phát hiện gian lận click ảo & Chọn KOC bền vững',
    scenario: 'Trong chiến dịch tiếp thị liên kết của nhãn hàng đồ gia dụng, một đối tác mới bỗng dưng mang về 10.000 lượt click mỗi ngày nhưng tỷ lệ đơn hàng thành công và thời gian ở lại trang chỉ 2 giây.',
    instructions: [
      'Giai đoạn 1: Kiểm tra chỉ số chất lượng lưu lượng để phát hiện gian lận (Ad Fraud).',
      'Giai đoạn 2: Sàng lọc mạng lưới nhà sáng tạo nội dung (Publishers/KOCs) chất lượng.',
      'Giai đoạn 3: Thiết kế chính sách hoa hồng công bằng theo đơn hàng thực.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Nhận diện lưu lượng bất thường',
        description: 'Đối tác kia đòi trả tiền theo lượt click (CPC) cho 10.000 lượt truy cập vừa rồi. Dữ liệu cho thấy 95% click đến từ 2 khung giờ 03:00 sáng và tỷ lệ thoát 99%.',
        options: [
          { label: 'Tạm giữ đối soát, kiểm tra log IP/User-Agent để chứng minh dấu hiệu Click Bot / Cookie Stuffing và chặn chi trả lưu lượng ảo', reasoning: 'Lưu lượng bot vào ban đêm thoát ngay sau 2 giây là dấu hiệu điển hình của gian lận click.', outcome: 'Tiết kiệm ngay 45 triệu đồng ngân sách quảng cáo khỏi bị rút ruột!', tone: 'positive', score: 3 },
          { label: 'Trả tiền ngay vì thấy số lượt click tăng rất đẹp trên báo cáo', reasoning: 'Chạy theo chỉ số ảo sẽ đốt sạch ngân sách mà không có doanh thu.', outcome: 'Ngân sách quý cạn sạch mà doanh số cửa hàng không tăng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Mở rộng kênh đối tác thực chất',
        description: 'Trong nhóm các bạn review đồ gia dụng chân thực, nhóm chỉ có 8.000 người theo dõi nhưng tỷ lệ chuyển đổi đạt 6%. Em hỗ trợ họ thế nào?',
        options: [
          { label: 'Chuyển sang mô hình trả hoa hồng theo đơn giao thành công (CPS), gửi sản phẩm trải nghiệm thật và mã giảm giá riêng cho fan của họ', reasoning: 'Các Micro-KOC có độ tin cậy cộng đồng cao tạo đơn hàng thật ổn định và bền vững.', outcome: 'Doanh thu từ nhóm KOC tăng 180% trong tháng tiếp theo!', tone: 'positive', score: 3 },
          { label: 'Chỉ trả tiền cho tài khoản có hàng triệu lượt xem ảo bất kể có bán được hàng không', reasoning: 'Không gắn kết quyền lợi với hiệu quả chuyển đổi thực tế.', outcome: 'Chi phí quảng cáo trên mỗi đơn hàng cao gấp 3 lần giá bán.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chống cạnh tranh thiếu lành mạnh',
        description: 'Một đối tác Affiliate lại chạy quảng cáo Google bằng chính tên thương hiệu công ty để cướp khách đã biết đến nhãn hàng từ trước. Em xử lý thế nào?',
        options: [
          { label: 'Bổ sung điều khoản cấm Brand Bidding (đấu giá từ khóa thương hiệu) vào quy định chương trình và nhắc nhở đối tác tuân thủ', reasoning: 'Affiliate phải mang về khách hàng mới, không phải đứng chặn ở cổng thu phí khách hàng cũ.', outcome: 'Chi phí quảng cáo tìm kiếm của công ty giảm 25% ngay lập tức.', tone: 'positive', score: 3 },
          { label: 'Để mặc vì nghĩ càng nhiều quảng cáo tên mình càng tốt', reasoning: 'Tự đẩy giá đấu thầu từ khóa thương hiệu của chính công ty lên cao.', outcome: 'Công ty phải trả tiền hai lần cho cùng một khách hàng cũ.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Phát hiện gian lận lưu lượng số', description: 'Biết soi giờ truy cập, tỷ lệ thoát và bot.' },
      { criterion: 'Xây dựng mạng lưới KOC hiệu quả', description: 'Gắn hoa hồng với đơn giao thành công (CPS).' },
      { criterion: 'Bảo vệ thương hiệu khi chạy Affiliate', description: 'Kiểm soát Brand Bidding minh bạch.' },
    ],
  },
  {
    id: 'task-rp-051',
    careerId: 'chuyen-vien-dieu-phoi-van-tai-da-phuong-thuc',
    careerTitle: 'Chuyên viên Điều phối vận tải đa phương thức (Multimodal Transport Coordinator)',
    title: 'Thử vai Vận tải Đa phương thức: Ghép tàu hỏa – xe tải giao hàng Bắc Nam khi bão lớn',
    scenario: 'Công ty cần chuyển 200 tấn hàng điện tử từ Bắc Ninh vào Khu công nghiệp Bình Dương trong 4 ngày, nhưng dự báo bão lớn làm tàu biển ven bờ trễ lịch và đường bộ miền Trung ngập cục bộ.',
    instructions: [
      'Giai đoạn 1: So sánh rủi ro và chi phí giữa đường bộ, đường biển và đường sắt.',
      'Giai đoạn 2: Kết hợp vận tải đa phương thức an toàn chống ẩm cho hàng điện tử.',
      'Giai đoạn 3: Cập nhật ETA chính xác và phương án dự phòng cho khách.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chọn trục vận chuyển chính',
        description: 'Máy bay chở 200 tấn quá đắt vượt ngân sách gấp 6 lần; tàu biển bị cấm rời cảng vì bão 3 ngày. Em chọn phương án nào?',
        options: [
          { label: 'Điều phối kết hợp Xe tải chặng ngắn (Bắc Ninh → ga Yên Viên) + Tàu hỏa container đường sắt Bắc Nam + Xe tải giao kho Bình Dương', reasoning: 'Đường sắt ít bị ảnh hưởng bởi bão biển và ngập đường bộ cục bộ, giữ chi phí hợp lý và lịch chạy ổn định.', outcome: 'Chuyến tàu hàng lăn bánh đúng giờ dù ngoài biển đang bão cấp 9!', tone: 'positive', score: 3 },
          { label: 'Cho đoàn xe container chạy thẳng vào vùng tâm bão cho kịp tiến độ', reasoning: 'Nguy hiểm tính mạng tài xế và kẹt xe hàng ngày trời tại điểm ngập sạt lở.', outcome: 'Xe kẹt cứng 48 giờ ở đèo, nguy cơ ướt hàng cao.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Bảo vệ hàng điện tử trong mưa bão',
        description: 'Hàng điện tử rất kỵ ẩm mốc và sốc nảy khi sang tải tại ga tàu. Em yêu cầu chuẩn bị gì?',
        options: [
          { label: 'Dùng container kín đạt chuẩn chống dột, đặt túi hút ẩm công nghiệp và chằng buộc (Lashing) kèm kiểm tra số seal niêm phong tại mỗi điểm chuyển tải', reasoning: 'Đảm bảo toàn vẹn vật lý và trách nhiệm bảo hiểm khi chuyển đổi phương thức.', outcome: '100% kiện hàng khô ráo nguyên niêm phong khi tới điểm đích!', tone: 'positive', score: 3 },
          { label: 'Xếp thẳng thùng giấy lên toa trần phủ bạt mỏng', reasoning: 'Mưa bão và gió tốc bạt làm ướt hỏng toàn bộ thiết bị điện tử.', outcome: 'Thiệt hại hàng tỷ đồng lô hàng và bị từ chối bảo hiểm.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Quản trị kỳ vọng thời gian giao (ETA)',
        description: 'Tàu hỏa về ga Sóng Thần sớm hơn dự kiến 4 tiếng. Em điều phối chặng cuối thế nào?',
        options: [
          { label: 'Báo trước đội xe đầu kéo vào ga đón container ngay khi tàu cập bến và thông báo giờ giao chính xác cho nhà máy Bình Dương', reasoning: 'Giảm thời gian chờ tại bãi ga (Demurrage) giúp hàng vào dây chuyền kịp giờ.', outcome: 'Toàn bộ 200 tấn hàng bàn giao sớm hơn cam kết 3 tiếng!', tone: 'positive', score: 3 },
          { label: 'Chờ tàu dừng hẳn nửa ngày mới bắt đầu gọi tìm xe tải chặng cuối', reasoning: 'Lãng phí thời gian bốc dỡ và phát sinh phí lưu bãi container.', outcome: 'Trễ mất ca nhận hàng chiều của đối tác.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Linh hoạt phối hợp phương thức vận tải', description: 'Biết chuyển sang đường sắt khi biển và bộ gặp bão.' },
      { criterion: 'An toàn đóng gói & Chuyển tải', description: 'Chú trọng chống ẩm, chằng buộc và seal niêm phong.' },
      { criterion: 'Khớp nhịp chặng đầu – giữa – cuối', description: 'Giảm thời gian chết tại điểm trung chuyển.' },
    ],
  },
  {
    id: 'task-rp-052',
    careerId: 'nhan-vien-chung-tu-xuat-nhap-khau',
    careerTitle: 'Nhân viên Chứng từ xuất nhập khẩu (Import-Export Documentation Officer)',
    title: 'Thử vai Chứng từ XNK: Phát hiện sai lệch L/C và mã HS trước giờ tàu chạy',
    scenario: 'Tàu chở lô cà phê rang xay đi Đức sẽ cắt máng (Cut-off) lúc 17:00 hôm nay. Khi kiểm tra bộ chứng từ thanh toán qua Thư tín dụng (L/C), em thấy tên cảng đích trên Vận đơn nhầm với L/C và mã HS chưa khớp giấy C/O.',
    instructions: [
      'Giai đoạn 1: Soi lỗi sai lệch chứng từ (Discrepancy) để không bị ngân hàng nước ngoài từ chối trả tiền.',
      'Giai đoạn 2: Sắp xếp chỉnh sửa vận đơn và C/O ưu đãi thuế quan EVFTA kịp giờ.',
      'Giai đoạn 3: Lưu trữ hồ sơ chuẩn phục vụ hậu kiểm hải quan.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Rà soát bộ chứng từ theo L/C',
        description: 'Thư tín dụng L/C ghi cảng dỡ hàng là "Hamburg Port", nhưng vận đơn nháp (Draft B/L) của hãng tàu ghi "Bremen Port". Nếu giữ nguyên thì sao?',
        options: [
          { label: 'Liên hệ ngay hãng tàu yêu cầu sửa lại đúng tên cảng "Hamburg Port" trên B/L và đối chiếu từng dấu chấm phẩy với L/C', reasoning: 'Thanh toán L/C tuân thủ nguyên tắc chặt chẽ tuyệt đối; sai dù 1 chữ sẽ bị ngân hàng từ chối thanh toán hoặc phạt phí bất hợp lệ.', outcome: 'Hãng tàu sửa kịp bản Draft B/L chuẩn xác 100% trước giờ tàu rời bến!', tone: 'positive', score: 3 },
          { label: 'Để mặc vì nghĩ hai cảng đều ở nước Đức chắc không sao', reasoning: 'Ngân hàng thanh toán chỉ làm việc trên chứng từ, không suy diễn địa lý.', outcome: 'Công ty bị ngân hàng Đức trừ phí phạt bất hợp lệ và treo tiền hàng suốt 3 tuần.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Kiểm tra giấy chứng nhận xuất xứ C/O Form EUR.1',
        description: 'Để đối tác Đức được hưởng thuế nhập khẩu 0% theo hiệp định EVFTA, bộ chứng từ xuất xứ cần khớp điều gì?',
        options: [
          { label: 'Khớp chính xác mã HS, khối lượng tịnh/cả bì, số hóa đơn thương mại giữa Invoice – Packing List – B/L và quy tắc xuất xứ nguyên liệu', reasoning: 'Chỉ cần lệch khối lượng hoặc mã HS là hải quan châu Âu bác bỏ C/O ưu đãi thuế.', outcome: 'Khách hàng Đức thông quan thuận lợi với thuế 0%, tiết kiệm hàng trăm triệu tiền thuế!', tone: 'positive', score: 3 },
          { label: 'Tự ý khai tăng tỷ lệ xuất xứ không đúng thực tế nguyên liệu', reasoning: 'Gian lận xuất xứ C/O bị điều tra chống lẩn tránh và tước quyền ưu đãi toàn doanh nghiệp.', outcome: 'Lô hàng bị hải quan đối tác giữ lại điều tra.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Lập danh mục kiểm tra phòng ngừa lỗi',
        description: 'Để không bao giờ lặp lại tình trạng sát giờ mới thấy lỗi chứng từ, em cải tiến quy trình phòng XNK thế nào?',
        options: [
          { label: 'Thiết lập Checklist đối chiếu chéo 15 điểm (Cross-check) tối thiểu 24 giờ trước giờ Cut-off', reasoning: 'Chuẩn hóa quy trình kiểm tra sớm tạo dư địa sửa sai kịp lúc.', outcome: 'Phòng chứng từ đạt chuỗi 6 tháng liên tiếp không phát sinh phí chỉnh sửa B/L.', tone: 'positive', score: 3 },
          { label: 'Chờ đến sát giờ tàu chạy mới bắt đầu gõ chứng từ', reasoning: 'Luôn bị động trước sai sót đánh máy của các bên liên quan.', outcome: 'Áp lực căng thẳng và dễ phát sinh phí phạt rớt tàu.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tỉ mỉ tuyệt đối với chứng từ L/C', description: 'Không bỏ qua sai lệch nhỏ giữa B/L, Invoice và L/C.' },
      { criterion: 'Hiểu quy tắc xuất xứ FTA trung thực', description: 'Đảm bảo khớp mã HS và khối lượng hợp lệ.' },
      { criterion: 'Quản trị thời gian trước Cut-off', description: 'Dùng Checklist kiểm tra sớm 24h.' },
    ],
  },
  {
    id: 'task-rp-053',
    careerId: 'chuyen-vien-khai-bao-hai-quan-dien-tu',
    careerTitle: 'Chuyên viên Khai báo hải quan điện tử (Customs Clearance Specialist)',
    title: 'Thử vai Hải quan Điện tử: Áp đúng mã HS & Giải phóng lô máy y tế khẩn',
    scenario: 'Bệnh viện nhập gấp một máy siêu âm chuyên dụng từ Nhật Bản qua sân bay Nội Bài. Hàng đang cần đưa vào sử dụng gấp nhưng phần mềm khai báo VNACCS phân vào luồng Đỏ do nghi ngờ áp sai mã HS.',
    instructions: [
      'Giai đoạn 1: Tra cứu biểu thuế và bản chất kỹ thuật để áp đúng mã HS hợp pháp.',
      'Giai đoạn 2: Chuẩn bị bộ hồ sơ kiểm tra chuyên ngành thiết bị y tế đầy đủ.',
      'Giai đoạn 3: Phối hợp kiểm hóa thực tế tại kho sân bay thông quan nhanh.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Kiểm tra mã HS hàng thiết bị y tế',
        description: 'Nhân viên mới định áp mã HS của "màn hình máy tính thông thường" thay vì mã "máy chẩn đoán siêu âm" để né giấy phép chuyên ngành. Em quyết định thế nào?',
        options: [
          { label: 'Áp đúng mã HS của thiết bị y tế siêu âm theo chú giải danh mục hàng hóa và đính kèm giấy phép lưu hành thiết bị y tế của Bộ Y tế', reasoning: 'Khai sai mã HS để né kiểm tra chuyên ngành là vi phạm pháp luật hải quan và bị phạt rất nặng.', outcome: 'Hải quan xác nhận phân loại đúng bản chất hàng hóa!', tone: 'positive', score: 3 },
          { label: 'Đồng ý khai lách sang mã màn hình văn phòng cho lọt luồng Xanh', reasoning: 'Khi kiểm tra thực tế hoặc hậu kiểm sẽ bị truy thu thuế, phạt hành chính và tịch thu hàng.', outcome: 'Lô máy bị tạm giữ điều tra gian lận khai báo, chậm mất 2 tuần!', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chuẩn bị kiểm tra thực tế (Luồng Đỏ)',
        description: 'Vì là lô thiết bị giá trị cao nên cần kiểm hóa tại kho hàng không. Em mang theo những tài liệu gì để quá trình kiểm tra xong trong một lần?',
        options: [
          { label: 'Mang đủ bản gốc/điện tử Invoice, Packing List, Vận đơn, Catalogue kỹ thuật tiếng Việt/Anh và giấy phép Bộ Y tế, đối chiếu số Serial máy trước khi mở kiện', reasoning: 'Chuẩn bị kỹ tài liệu kỹ thuật giúp cán bộ kiểm hóa xác minh nhanh model và số serial.', outcome: 'Kiểm hóa hoàn tất chỉ trong 45 phút không phát sinh vướng mắc!', tone: 'positive', score: 3 },
          { label: 'Đi tay không ra sân bay rồi mới gọi điện hỏi sếp số model máy', reasoning: 'Kéo dài thời gian nằm kho và tốn phí lưu kho hàng không đắt đỏ.', outcome: 'Phải hẹn lại sang ngày hôm sau.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Bàn giao hàng khẩn về bệnh viện',
        description: 'Ngay khi có lệnh thông quan trên hệ thống VNACCS, em điều phối bước cuối thế nào?',
        options: [
          { label: 'In mã vạch qua khu vực giám sát, bố trí xe tải thùng kín giảm xóc chở thẳng về khoa Chẩn đoán hình ảnh và lưu đủ bộ hồ sơ hoàn công 5 năm', reasoning: 'Bảo vệ máy móc nhạy cảm chặng cuối và lưu trữ đủ hồ sơ phục vụ kiểm tra sau thông quan.', outcome: 'Máy siêu âm về tới bệnh viện an toàn ngay trong chiều hôm đó!', tone: 'positive', score: 3 },
          { label: 'Thuê xe ba gác chở máy y tế tiền tỷ không che chắn', reasoning: 'Rủi ro rơi vỡ, mưa ướt thiết bị điện tử chính xác.', outcome: 'Thiết bị bị va đập lệch đầu dò.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tuân thủ áp mã HS trung thực', description: 'Không khai sai mã để trốn kiểm tra chuyên ngành.' },
      { criterion: 'Chuẩn bị hồ sơ kiểm hóa chuyên nghiệp', description: 'Đủ Catalogue, Serial và giấy phép y tế.' },
      { criterion: 'Trách nhiệm bảo vệ thiết bị & lưu hồ sơ', description: 'Đảm bảo vận chuyển an toàn và lưu chứng từ 5 năm.' },
    ],
  },
  {
    id: 'task-rp-054',
    careerId: 'quan-ly-kho-van-thong-minh',
    careerTitle: 'Quản lý Kho vận thông minh (Smart Warehouse Manager)',
    title: 'Thử vai Quản lý Kho: Tối ưu sơ đồ kệ (Slotting) giảm 40% quãng đường lấy hàng',
    scenario: 'Trung tâm chia chọn thương mại điện tử rộng 8.000 m² đang gặp tình trạng nhân viên đi bộ trung bình 14 km mỗi ca để lấy hàng nhưng năng suất đóng gói vẫn không kịp xe tải xuất bến 17:00.',
    instructions: [
      'Giai đoạn 1: Phân tích dữ liệu tần suất xuất hàng theo quy tắc ABC.',
      'Giai đoạn 2: Quy hoạch lại vị trí kệ hàng (Slotting) và nguyên tắc FEFO/FIFO.',
      'Giai đoạn 3: Bảo đảm an toàn giao thông nội bộ giữa xe nâng và nhân viên.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phân tích tần suất lấy hàng (ABC Analysis)',
        description: 'Dữ liệu WMS cho thấy 20% mặt hàng bán chạy nhất (nhóm A) chiếm tới 75% số đơn hàng, nhưng hiện đang bị cất tít ở dãy kệ cuối kho.',
        options: [
          { label: 'Dời toàn bộ mặt hàng nhóm A bán chạy ra dãy kệ vàng gần bàn đóng gói ở tầm với ngang hông (Golden Zone)', reasoning: 'Giảm quãng đường di chuyển cho 75% lượt lấy hàng và tránh phải leo thang hay cúi sâu liên tục.', outcome: 'Quãng đường đi bộ mỗi ca giảm từ 14 km xuống còn 7.8 km, tốc độ lấy hàng tăng 45%!', tone: 'positive', score: 3 },
          { label: 'Xếp hàng theo thứ tự bảng chữ cái A-Z cho dễ nhớ dù hàng bán chạy tên bắt đầu bằng chữ Z', reasoning: 'Xếp theo chữ cái làm nhân viên phải chạy đi chạy lại khắp kho một cách vô ích.', outcome: 'Năng suất đóng gói vẫn chậm trễ như cũ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Kiểm soát hạn sử dụng cho hàng tiêu dùng',
        description: 'Kho có cả mặt hàng thực phẩm đóng hộp và mỹ phẩm. Em cài đặt phần mềm WMS xuất hàng theo nguyên tắc nào?',
        options: [
          { label: 'Áp dụng FEFO (Hết hạn trước xuất trước) bằng quét mã vạch lô sản xuất ở mỗi lần lấy hàng', reasoning: 'Ngăn hàng cận date bị đẩy lùi vào trong gây hết hạn lãng phí.', outcome: 'Tỷ lệ hàng quá hạn phải hủy trong quý giảm từ 3.2% xuống còn 0.1%!', tone: 'positive', score: 3 },
          { label: 'Cứ lấy hộp nào ngoài cùng tiện tay nhất để xuất trước (LIFO)', reasoning: 'Lô hàng nhập cũ nằm sâu bên trong sẽ bị quá hạn ngay trên kệ.', outcome: 'Kho phải tiêu hủy hàng trăm thùng hàng hết hạn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: An toàn trong giờ cao điểm xuất kho',
        description: 'Lúc 16:00 xe nâng pallet và xe đẩy tay lấy hàng đi chung một lối hẹp gây suýt va chạm. Em giải quyết thế nào?',
        options: [
          { label: 'Kẻ vạch phân làn đi bộ riêng biệt, đặt gương cầu lồi tại ngã tư kệ và quy định tốc độ tối đa cho xe nâng/AGV', reasoning: 'An toàn kho vận là ưu tiên số một để tránh tai nạn lao động nghiêm trọng.', outcome: 'Kho vận hành trơn tru không tai nạn, toàn bộ xe tải xuất bến đúng 17:00.', tone: 'positive', score: 3 },
          { label: 'Yêu cầu nhân viên tự nhìn chừng khi xe nâng chạy lùi tốc độ cao', reasoning: 'Góc khuất giá kệ cao rất dễ gây tai nạn đáng tiếc.', outcome: 'Xảy ra va quệt làm đổ kệ hàng ở lối chính.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tối ưu bố trí kho bằng dữ liệu ABC', description: 'Đưa hàng bán chạy về vùng vàng gần bàn đóng gói.' },
      { criterion: 'Quản lý tồn kho theo FEFO/Mã vạch', description: 'Ngăn chặn thất thoát hàng hết hạn.' },
      { criterion: 'Kỷ luật an toàn giao thông kho bãi', description: 'Tách làn xe nâng và người đi bộ rõ ràng.' },
    ],
  },
  {
    id: 'task-rp-055',
    careerId: 'chuyen-vien-ke-hoach-chuoi-cung-ung',
    careerTitle: 'Chuyên viên Hoạch định nhu cầu & Chuỗi cung ứng (Supply Chain Planner)',
    title: 'Thử vai Supply Chain Planner: Xử lý hiệu ứng "Cái roi da" (Bullwhip Effect) dịp Tết',
    scenario: 'Trước Tết 2 tháng, nhu cầu mua bánh kẹo tại siêu thị tăng 30%, nhưng qua từng cấp đại lý đặt dư phòng nên đơn hàng dồn về nhà máy tăng ảo tới 250%, có nguy cơ thừa hàng cực lớn sau Tết.',
    instructions: [
      'Giai đoạn 1: Nhận diện sự khuếch đại nhu cầu ảo qua các tầng phân phối.',
      'Giai đoạn 2: Chia sẻ dữ liệu bán lẻ thực tế (POS) thay vì chỉ nhìn đơn đặt hàng.',
      'Giai đoạn 3: Lên kế hoạch tồn kho an toàn linh hoạt sau mùa cao điểm.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Đọc vị con số tăng 250%',
        description: 'Giám đốc nhà máy định đầu tư thuê thêm 2 dây chuyền ngoài để sản xuất đủ 250% đơn hàng từ các đại lý. Em cảnh báo điều gì?',
        options: [
          { label: 'Đối chiếu số bán lẻ thực tế ra tay người tiêu dùng (Sell-out) tại siêu thị và chỉ ra hiệu ứng Bullwhip do đại lý đặt gấp đôi để phòng thiếu', reasoning: 'Sản xuất theo đơn đặt ảo (Sell-in) sẽ khiến nhà máy ôm tồn kho khổng lồ khi đại lý đồng loạt hủy đơn sau Tết.', outcome: 'Kiểm tra hệ thống POS xác nhận sức mua thực tế chỉ tăng 38%, không phải 250%!', tone: 'positive', score: 3 },
          { label: 'Ủng hộ sản xuất tối đa 250% vì cứ thấy đại lý đặt là mừng', reasoning: 'Không phân biệt Sell-in và Sell-out dẫn đến khủng hoảng hàng tồn sau lễ.', outcome: 'Qua mùng 10 Tết, 150 tấn bánh nằm ứ trong kho đối mặt hết hạn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Phối hợp minh bạch cùng nhà phân phối',
        description: 'Làm sao để thuyết phục đại lý không đặt hàng ảo gây nghẽn sản xuất?',
        options: [
          { label: 'Chia sẻ lịch giao hàng cam kết đều hàng tuần theo dữ liệu bán thật (CPFR) và giữ hạn mức thưởng theo doanh số bán ra thực tế', reasoning: 'Cộng tác dự báo (CPFR) giúp làm phẳng đường nhu cầu và giảm tồn kho cả chuỗi.', outcome: 'Các đại lý đồng ý chia sẻ tồn kho hàng tuần để nhận hàng bổ sung đều đặn.', tone: 'positive', score: 3 },
          { label: 'Cắt phăng không giao hàng cho đại lý nhỏ nào cả', reasoning: 'Làm mất độ phủ sản phẩm ở các khu vực tỉnh lẻ.', outcome: 'Đối thủ chiếm hết kệ hàng tại các cửa hàng địa phương.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kế hoạch hạ cánh mềm sau Tết',
        description: 'Tuần giáp Tết, em điều chỉnh sản xuất thế nào để vừa đủ hàng bán vừa sạch kho ngày 29 Tết?',
        options: [
          { label: 'Giảm dần mẻ sản xuất bao bì Tết từ tuần trước đó, chuyển sang bao bì dùng quanh năm cho các dây chuyền cuối', reasoning: 'Hoãn phân hóa sản phẩm (Postponement) giúp hàng không bị lỗi mốt sau Tết.', outcome: 'Mùa Tết đạt doanh thu kỷ lục với lượng hàng tồn bao bì Tết dưới 1%!', tone: 'positive', score: 3 },
          { label: 'Sản xuất hộp quà Tết đến tận chiều 30 Tết', reasoning: 'Không kịp bán trước giao thừa và phải xé vỏ hộp đóng lại rất tốn kém.', outcome: 'Phát sinh chi phí nhân công tháo dỡ đóng gói lại sau kỳ nghỉ.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nhận diện hiệu ứng Bullwhip', description: 'Phân biệt rõ Sell-in và Sell-out thực tế.' },
      { criterion: 'Cộng tác chuỗi cung ứng CPFR', description: 'Làm việc minh bạch dữ liệu với nhà phân phối.' },
      { criterion: 'Quản trị vòng đời mùa vụ', description: 'Biết chuyển đổi bao bì đúng thời điểm.' },
    ],
  },
  {
    id: 'task-rp-056',
    careerId: 'dieu-do-cang-bien-container',
    careerTitle: 'Kỹ sư Điều độ cảng biển và Xếp dỡ container (Port Operations & Stowage Planner)',
    title: 'Thử vai Điều độ Cảng biển: Xếp dỡ 600 container đúng ổn định tàu & Hàng nguy hiểm',
    scenario: 'Một tàu feeder cập cầu cảng cần dỡ 300 container nhập và xếp 300 container xuất (trong đó có 20 container lạnh và 5 container hóa chất dễ cháy) trong thời gian neo đậu 10 tiếng.',
    instructions: [
      'Giai đoạn 1: Kiểm tra quy tắc tách biệt container nguy hiểm (IMDG) và container lạnh.',
      'Giai đoạn 2: Sắp xếp thứ tự cẩu STS để rút ngắn thời gian tàu nằm cầu.',
      'Giai đoạn 3: Bảo đảm cân bằng trọng lượng tàu trước khi rời cảng.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Quy tắc xếp hàng nguy hiểm và hàng lạnh',
        description: 'Người lập sơ đồ nháp đặt 5 container hóa chất dễ cháy ngay sát cạnh 20 container lạnh đang cắm điện trên boong. Em kiểm tra thấy sao?',
        options: [
          { label: 'Từ chối sơ đồ nháp; tách biệt container hóa chất IMDG khỏi khu vực cấp nguồn điện container lạnh và khu sinh hoạt thủy thủ theo chuẩn quốc tế', reasoning: 'Tia lửa điện từ ổ cắm lạnh hoặc thiết bị gần hóa chất dễ cháy cực kỳ nguy hiểm trên biển.', outcome: 'Sơ đồ xếp tàu được duyệt an toàn tuyệt đối theo Bộ luật hàng nguy hiểm IMDG!', tone: 'positive', score: 3 },
          { label: 'Giữ nguyên cho tiện cắm dây điện một chỗ', reasoning: 'Vi phạm nghiêm trọng quy định hàng hải quốc tế SOLAS/IMDG.', outcome: 'Thuyền trưởng và cảng vụ từ chối cho tàu rời bến.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Tối ưu năng suất hai cẩu giàn STS',
        description: 'Làm thế nào để hoàn thành 600 lần nhấc container kịp giờ tàu chạy lúc 22:00?',
        options: [
          { label: 'Bố trí 2 cẩu giàn làm việc song song ở hai khoang cách nhau tối thiểu 1 khoang đệm an toàn, đồng bộ xe đầu kéo vòng kín không chờ rỗng', reasoning: 'Dual-cycle vừa dỡ hàng xuống vừa xếp hàng lên giảm 25% thời gian cẩu chạy không.', outcome: 'Tốc độ đạt 34 moves/giờ/cẩu, hoàn thành sớm hơn kế hoạch 40 phút!', tone: 'positive', score: 3 },
          { label: 'Cho hai cẩu khổng lồ chạy sát vào cùng một khoang cho nhanh', reasoning: 'Hai cần cẩu va chạm nhau gây tai nạn cảng biển thảm khốc.', outcome: 'Hệ thống cảm biến chống va chạm tự ngắt liên tục khiến tiến độ tê liệt.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kiểm tra trọng lượng & độ nghiêng tàu',
        description: 'Trước khi chốt giao sơ đồ xếp hàng cuối cho thuyền trưởng, em kiểm tra thông số nào?',
        options: [
          { label: 'Kiểm tra trọng tâm ổn định tàu (GM), phân bổ container nặng ở tầng dưới và khớp 100% số lượng khai báo VGM (Verified Gross Mass)', reasoning: 'Container nặng đặt trên cao hoặc lệch mạn dễ làm lật tàu hoặc gãy cần cẩu khi gặp sóng lớn.', outcome: 'Thuyền trưởng ký xác nhận sơ đồ hoàn hảo, tàu nhổ neo an toàn đúng thủy triều!', tone: 'positive', score: 3 },
          { label: 'Cứ chất container nặng lên trên cùng cho dễ nhìn', reasoning: 'Làm tăng trọng tâm tàu gây mất ổn định nghiêm trọng trên biển.', outcome: 'Tàu nghiêng lệch mạn vượt ngưỡng an toàn khi thử tải.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'An toàn hàng nguy hiểm IMDG', description: 'Tách ly chuẩn xác nguồn nhiệt/điện khỏi hóa chất.' },
      { criterion: 'Tối ưu điều phối cẩu giàn', description: 'Giữ khoảng cách an toàn và đồng bộ xe đầu kéo.' },
      { criterion: 'Ổn định hàng hải & Trọng lượng VGM', description: 'Đặt hàng nặng dưới thấp, cân bằng hai mạn tàu.' },
    ],
  },
  {
    id: 'task-rp-057',
    careerId: 'bep-truong-dieu-hanh',
    careerTitle: 'Bếp trưởng điều hành (Executive Chef)',
    title: 'Thử vai Bếp trưởng: Xử lý thực đơn tiệc 150 khách khi thiếu nguyên liệu chính',
    scenario: '15:30 chiều, trước giờ tiệc tối 3 tiếng, nhà cung cấp báo xe chở cá hồi tươi bị hỏng giữa đường không thể giao kịp cho 150 suất món chính.',
    instructions: [
      'Giai đoạn 1: Giữ bình tĩnh và quyết định phương án nguyên liệu thay thế xứng tầm.',
      'Giai đoạn 2: Tổ chức chia dây chuyền sơ chế nhanh và giữ chuẩn HACCP.',
      'Giai đoạn 3: Giao tiếp chân thành với khách hàng đặt tiệc.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Quyết định ứng phó nguyên liệu',
        description: 'Trong kho lạnh có sẵn cá tuyết tươi đạt chuẩn vừa nhập sáng nay, hoặc có thể rã đông nhanh cá hồi đông lạnh bằng nước nóng. Em chọn hướng nào?',
        options: [
          { label: 'Chủ động trao đổi với chủ tiệc nâng cấp miễn phí sang món Cá tuyết áp chảo sốt chanh dây tươi đạt chuẩn cùng phân khúc cao cấp', reasoning: 'Rã đông bằng nước nóng làm bở thịt cá và vi khuẩn sinh sôi; dùng cá tươi tương đương/cao cấp hơn kèm sự đồng ý của khách giữ trọn chất lượng nhà hàng.', outcome: 'Chủ tiệc vui vẻ đồng ý và khen sự chu đáo chuyên nghiệp của nhà hàng!', tone: 'positive', score: 3 },
          { label: 'Ngâm cá đông lạnh trong nước nóng cho tan nhanh rồi âm thầm nấu đại', reasoning: 'Vi phạm nguyên tắc an toàn thực phẩm HACCP và làm chất lượng món ăn tệ hại.', outcome: 'Thực khách chê cá bở và một số bàn để thừa nguyên đĩa.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Điều phối dây chuyền 150 đĩa trong 15 phút',
        description: 'Để 150 phần cá tuyết nóng giòn cùng lúc tới tay khách mà không bị nguội hay chờ lâu, em tổ chức kíp bếp thế nào?',
        options: [
          { label: 'Chia rõ 4 trạm: Áp chảo – Sốt nóng – Rau củ nướng – Trình bày đĩa tại bàn Expo có đèn giữ nhiệt, đồng bộ nhịp với tổ phục vụ', reasoning: 'Phân công chuyên môn hóa theo trạm (Brigade de cuisine) là bí quyết của bếp chuyên nghiệp.', outcome: '150 đĩa nóng hổi đẹp như tranh được phục vụ đồng bộ chỉ trong 14 phút!', tone: 'positive', score: 3 },
          { label: 'Để một đầu bếp tự làm từ đầu đến cuối từng đĩa một', reasoning: 'Đĩa đầu tiên nguội lạnh từ lâu khi đĩa thứ 150 còn chưa xong.', outcome: 'Khách bàn cuối ngồi đợi gần 1 tiếng mới có đồ ăn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kiến tạo văn hóa bếp sau giờ cao điểm',
        description: 'Tiệc thành công rực rỡ. Khi cả đội mệt lử vào lúc 22:30, em kết thúc ca làm việc thế nào?',
        options: [
          { label: 'Cùng đội vệ sinh sạch sẽ bếp, kiểm tra lưu mẫu thức ăn 24h theo quy định và họp nhanh 5 phút khen ngợi sự phối hợp của các bạn phụ bếp', reasoning: 'Kỷ luật vệ sinh cuối ca kết hợp ghi nhận tinh thần đồng đội giúp giữ người tài trong ngành bếp.', outcome: 'Đội ngũ gắn kết phấn khởi và chuẩn bị sẵn sàng cho ngày làm việc hôm sau.', tone: 'positive', score: 3 },
          { label: 'Quát mắng chỉ trích vài lỗi nhỏ rồi bỏ về trước để phụ bếp tự dọn', reasoning: 'Áp lực bếp vốn đã cao; lãnh đạo thiếu ghi nhận dễ làm nhân sự nghỉ việc.', outcome: 'Hai phụ bếp giỏi xin nghỉ việc ngay tuần kế tiếp.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Ứng biến nguồn cung giữ chuẩn chất lượng', description: 'Không hạ chuẩn vệ sinh HACCP khi gặp sự cố.' },
      { criterion: 'Tổ chức dây chuyền bếp quy mô lớn', description: 'Chia trạm nhịp nhàng ra món đồng bộ.' },
      { criterion: 'Lãnh đạo kíp bếp kỷ luật & nhân văn', description: 'Giữ sạch bếp và truyền cảm hứng cho đồng đội.' },
    ],
  },
  {
    id: 'task-rp-058',
    careerId: 'quan-ly-khach-san-resort-quoc-te',
    careerTitle: 'Tổng quản lý Khách sạn / Resort quốc tế (Hotel General Manager - GM)',
    title: 'Thử vai Quản lý Khách sạn: Xử lý lỗi đặt vượt phòng (Overbooking) mùa cao điểm',
    scenario: 'Tối cuối tuần lễ hội, một đoàn khách gia đình đã đặt phòng qua app du lịch tới nhận phòng nhưng hệ thống báo đã hết sạch phòng vì lỗi đồng bộ chậm 10 phòng.',
    instructions: [
      'Giai đoạn 1: Đón tiếp đồng cảm để hạ nhiệt bức xúc của khách hàng mệt mỏi.',
      'Giai đoạn 2: Sắp xếp giải pháp thay thế xứng tầm (Walk-in / Relocate).',
      'Giai đoạn 3: Khắc phục triệt để đồng bộ kênh đặt phòng và đào tạo nhân viên.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Giao tiếp ngay tại quầy lễ tân',
        description: 'Gia đình có cả trẻ nhỏ vừa bay chuyến dài tới sảnh lúc 21:30 rất bực bội khi lễ tân lúng túng bảo "hết phòng rồi". Em ra mặt xử lý thế nào?',
        options: [
          { label: 'Mời cả gia đình vào phòng chờ VIP uống nước mát, trực tiếp xin lỗi chân thành không đổ lỗi cho app và cam kết lo chỗ nghỉ tương đương hoặc tốt hơn ngay', reasoning: 'Không đẩy trách nhiệm sang khách hay bên thứ ba; ưu tiên chăm sóc người mệt mỏi trước khi giải thích kỹ thuật.', outcome: 'Gia đình dịu xuống rõ rệt vì thấy sự tôn trọng và trách nhiệm của ban quản lý.', tone: 'positive', score: 3 },
          { label: 'Đứng đôi co tại sảnh bảo "Tại anh chị đặt qua app nên ráng chịu, khách sạn không giải quyết"', reasoning: 'Khách hàng đặt hợp lệ cần được bảo vệ; cãi tay đôi tại sảnh làm ảnh hưởng toàn bộ khách xung quanh.', outcome: 'Khách quay video đăng lên mạng xã hội gây khủng hoảng truyền thông.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Thực hiện quy trình "Walk Guest" chuẩn 5 sao',
        description: 'Sau khi rà soát chắc chắn không còn phòng trống (kể cả phòng nội bộ kiểm tra sửa xong), em bố trí phương án nào cho gia đình?',
        options: [
          { label: 'Liên hệ đặt ngay phòng hạng tương đương/cao hơn tại khách sạn 5 sao đối tác gần nhất, chịu toàn bộ phí chênh lệch + xe đưa đón + bữa sáng miễn phí', reasoning: 'Đây là chuẩn mực ngành khách sạn quốc tế (Walk Policy) biến trải nghiệm tệ thành ấn tượng phục vụ xuất sắc.', outcome: 'Gia đình bất ngờ cảm kích, thậm chí để lại đánh giá 5 sao khen cách xử lý có tâm!', tone: 'positive', score: 3 },
          { label: 'Đề nghị khách tự ra đầu ngõ thuê nhà nghỉ bình dân rồi hôm sau quay lại đòi tiền', reasoning: 'Thiếu tôn trọng đẳng cấp dịch vụ và để khách tự xoay xở lúc đêm khuya.', outcome: 'Khách khiếu nại lên hãng lữ hành yêu cầu bồi thường hợp đồng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chặn lỗi đồng bộ kênh đặt phòng',
        description: 'Sáng hôm sau họp giao ban toàn khách sạn, em đưa ra hành động khắc phục hệ thống nào?',
        options: [
          { label: 'Kiểm tra lại kết nối Channel Manager giữa các OTA, đặt ngưỡng tự đóng bán online khi phòng trống chỉ còn 3 căn cuối', reasoning: 'Ngưỡng đệm 3 phòng giúp lễ tân có thời gian kiểm tra thủ công các đặt phòng phút chót.', outcome: 'Suốt mùa cao điểm hè, tỷ lệ lấp đầy đạt 97% với 0 ca overbooking!', tone: 'positive', score: 3 },
          { label: 'Trừ hết lương bạn lễ tân trực tối hôm qua cho chừa', reasoning: 'Lỗi hệ thống đồng bộ phần mềm không phải lỗi cá nhân bạn lễ tân.', outcome: 'Nhân sự bất mãn vì bị quy trách nhiệm oan.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nghệ thuật giải quyết khủng hoảng dịch vụ', description: 'Đặt cảm xúc và sự thoải mái của khách lên trước.' },
      { criterion: 'Chuẩn Walk Policy chuyên nghiệp', description: 'Thu xếp nơi ở tương đương/tốt hơn với xe đưa đón.' },
      { criterion: 'Sửa lỗi hệ thống Channel Manager', description: 'Không đổ lỗi nhân viên tuyến đầu.' },
    ],
  },
  {
    id: 'task-rp-059',
    careerId: 'chuyen-vien-to-chuc-tiec-cuoi-va-su-kien-mice',
    careerTitle: 'Chuyên viên Tổ chức sự kiện & Tiệc cưới cao cấp (Event & Wedding Planner)',
    title: 'Thử vai Event Planner: Phương án dự phòng mưa bão cho sự kiện ngoài trời 300 khách',
    scenario: 'Sự kiện tri ân kết nối doanh nghiệp ngoài trời bên hồ bơi cho 300 khách mời chuẩn bị diễn ra lúc 18:00, nhưng 14:00 chiều radar thời tiết báo có dải mây giông lớn sẽ quét qua khu vực lúc 18:30.',
    instructions: [
      'Giai đoạn 1: Đưa ra mốc thời gian quyết định chuyển phương án dự phòng (Plan B).',
      'Giai đoạn 2: Đảm bảo an toàn điện sân khấu ngoài trời dưới nguy cơ mưa giông.',
      'Giai đoạn 3: Điều phối lại sảnh trong nhà mượt mà không để khách bối rối.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Thời điểm kích hoạt Plan B',
        description: 'Để chuyển toàn bộ âm thanh, ánh sáng, bàn tiệc 300 chỗ từ sân vườn vào sảnh Ballroom trong nhà cần tối thiểu 2.5 giờ. Lúc 14:30 em quyết định thế nào?',
        options: [
          { label: 'Kích hoạt ngay Plan B chuyển vào sảnh trong nhà có cửa kính nhìn ra hồ (hoặc dựng nhà rạp kín chịu gió đã thuê dự phòng) sau khi thống nhất với khách hàng', reasoning: 'Chờ tới 17:30 mới thấy mưa rơi thì đã quá trễ để di dời đồ điện và bàn tiệc.', outcome: 'Toàn bộ âm thanh ánh sáng và bàn tiệc hoàn tất chuyển vào sảnh đẹp mắt lúc 17:15!', tone: 'positive', score: 3 },
          { label: 'Chờ đến 18:00 khách tới nơi xem có mưa thật không rồi mới tính', reasoning: 'Đợi nước đến chân mới nhảy sẽ làm ướt toàn bộ thiết bị và đẩy khách vào hỗn loạn.', outcome: '18:30 mưa xối xả giữa lúc khai mạc, loa chập điện và khách ướt sũng chạy toán loạn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: An toàn kỹ thuật điện sự kiện',
        description: 'Một số đèn trang trí lối đi ngoài sảnh hiên vẫn cắm điện dẫn vào. Em yêu cầu kỹ thuật kiểm tra gì?',
        options: [
          { label: 'Cắt ngay các nhánh đèn ngoài trời không có chuẩn chống nước IP65, bọc kín mối nối trên cao và kiểm tra át chống giật ELCB', reasoning: 'An toàn điện trong thời tiết mưa ẩm là ranh giới sống còn ở mọi sự kiện.', outcome: 'Hệ thống điện sân khấu vận hành an toàn tuyệt đối suốt cơn giông ngoài trời.', tone: 'positive', score: 3 },
          { label: 'Cứ để dây điện nằm dưới vũng nước mưa vì thấy chưa sao', reasoning: 'Nguy cơ rò điện giật khách mời cực kỳ cao.', outcome: 'Vi phạm nghiêm trọng an toàn tổ chức sự kiện.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Điều hướng khách mời mượt mà',
        description: 'Thiệp mời ban đầu ghi "Khu vực Vườn Hồ Bơi". Làm sao để 300 khách không đi lạc ra trời mưa?',
        options: [
          { label: 'Gửi tin nhắn cập nhật địa điểm mới trước 2 tiếng, bố trí bảng chỉ dẫn lớn kèm đội lễ tân che dù đón ngay từ sảnh xe lên Ballroom', reasoning: 'Chủ động dẫn hướng từng điểm chạm giữ trải nghiệm sang trọng trọn vẹn.', outcome: 'Sự kiện diễn ra ấm cúng rực rỡ, khách hàng ký hợp đồng đặt luôn sự kiện năm tới!', tone: 'positive', score: 3 },
          { label: 'Để khách tự đi bộ ra ngoài sân ướt rồi tự tìm đường quay vào', reasoning: 'Trải nghiệm đầu buổi tệ sẽ phá hỏng ấn tượng cả chương trình.', outcome: 'Nhiều khách mời quan trọng bực mình ra về sớm.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Quản trị rủi ro Plan B quyết đoán', description: 'Kích hoạt chuyển đổi đúng thời gian đệm kỹ thuật.' },
      { criterion: 'An toàn điện & kết cấu sự kiện', description: 'Kiểm soát chống giật và chống thấm khi có mưa.' },
      { criterion: 'Điều hướng trải nghiệm khách mời', description: 'Thông báo sớm và đón tiếp chu đáo tại điểm chạm.' },
    ],
  },
  {
    id: 'task-rp-060',
    careerId: 'chuyen-vien-thuong-mai-da-kenh-omnichannel',
    careerTitle: 'Chuyên viên Thương mại đa kênh (Omnichannel Retail Specialist)',
    title: 'Thử vai Omnichannel: Hợp nhất trải nghiệm "Mua Online – Nhận tại Cửa hàng"',
    scenario: 'Chuỗi cửa hàng thời trang triển khai dịch vụ đặt online nhận tại cửa hàng gần nhất (Click & Collect), nhưng khách đặt xong tới nơi lại bị nhân viên cửa hàng báo hết size hoặc từ chối đổi trả hàng mua online.',
    instructions: [
      'Giai đoạn 1: Kết nối tồn kho trực tiếp và khóa hàng giữ chỗ cho đơn Click & Collect.',
      'Giai đoạn 2: Đồng bộ chính sách thưởng doanh số để cửa hàng nhiệt tình phục vụ khách online.',
      'Giai đoạn 3: Biến điểm nhận hàng thành cơ hội chăm sóc và bán thêm tinh tế.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Giải quyết lỗi khách tới không có hàng',
        description: 'Vì sao app báo cửa hàng còn 2 chiếc áo size M, nhưng 1 tiếng sau khách tới nhận lại hết?',
        options: [
          { label: 'Thiết lập quy trình nhân viên cửa hàng nhận thông báo trên máy POS ngay khi có đơn online để nhặt áo cất vào tủ giữ chỗ (Hold) trong 15 phút', reasoning: 'Nếu không nhặt cất riêng ngay, khách đi dạo trong tiệm sẽ mua mất chiếc áo cuối cùng đó.', outcome: 'Tỷ lệ khách tới nhận đúng hàng đạt 99% chỉ sau 1 tuần áp dụng!', tone: 'positive', score: 3 },
          { label: 'Bảo khách tự đi dạo quanh các chi nhánh khác tự tìm hàng', reasoning: 'Làm mất ý nghĩa tiện lợi của mô hình đa kênh.', outcome: 'Khách hủy đơn và đánh giá 1 sao cho cả hệ thống.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Gỡ nút thắt tâm lý nhân viên cửa hàng',
        description: 'Nhân viên cửa hàng thấy lơ là với đơn online vì họ không được tính doanh số cho đơn đặt trên app. Em đề xuất thay đổi gì?',
        options: [
          { label: 'Tính chia sẻ KPI doanh số cho cửa hàng thực hiện giao đơn Click & Collect và hỗ trợ đổi trả tại quầy', reasoning: 'Chỉ khi quyền lợi đo lường đồng nhất, kênh online và offline mới phối hợp ăn ý.', outcome: 'Nhân viên cửa hàng hào hứng chào đón khách nhận hàng online nhiệt tình như khách VIP!', tone: 'positive', score: 3 },
          { label: 'Bắt nhân viên phục vụ không công và phạt nếu không vui vẻ', reasoning: 'Áp lực không công bằng tạo thái độ phục vụ đối phó.', outcome: 'Nhân viên thường nói dối là hết hàng để khỏi xử lý đơn online.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Nâng tầm trải nghiệm đa kênh',
        description: 'Khi khách tới cửa hàng nhận chiếc áo đã đặt trên mạng, cơ hội tự nhiên nhất để tăng giá trị là gì?',
        options: [
          { label: 'Chuẩn bị sẵn phòng thử đồ sạch sẽ nếu khách muốn thử thêm size và gợi ý nhẹ 1–2 món phối đồ hợp gu dựa trên lịch sử xem app', reasoning: 'Thử trực tiếp giải quyết nỗi lo lệch size và thường dẫn tới mua thêm phụ kiện.', outcome: '32% khách tới nhận hàng online mua thêm ít nhất 1 sản phẩm khác tại tiệm!', tone: 'positive', score: 3 },
          { label: 'Ném túi hàng ra quầy không cho kiểm tra hay đổi size', reasoning: 'Phá vỡ lợi thế lớn nhất của cửa hàng vật lý so với sàn TMĐT thuần túy.', outcome: 'Khách hàng không thấy lý do gì để quay lại cửa hàng.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Đồng bộ quy trình Online – Offline', description: 'Biết cơ chế giữ chỗ đơn hàng nhanh tại quầy.' },
      { criterion: 'Thiết kế cơ chế KPI đa kênh', description: 'Xóa xung đột lợi ích giữa các kênh bán.' },
      { criterion: 'Tối ưu trải nghiệm tại điểm chạm vật lý', description: 'Tận dụng thử đồ và tư vấn cá nhân hóa.' },
    ],
  },
];

export const BUSINESS_FINANCE_LOGISTICS_ROLEPLAY_TASKS: CareerTask[] = SEEDS.map(buildRoleplayTask);
