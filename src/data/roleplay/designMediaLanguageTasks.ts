import type { CareerTask } from '../../types/index.ts';
import { buildRoleplayTask, type RoleplayScenarioSeed } from './roleplayBuilder.ts';

const SEEDS: RoleplayScenarioSeed[] = [
  {
    id: 'task-rp-061',
    careerId: 'kien-truc-su-cong-trinh',
    careerTitle: 'Kiến trúc sư công trình dân dụng (Architect)',
    title: 'Thử vai Kiến trúc sư: Cải tạo nhà ống 4m mặt tiền hướng Tây nóng bí thành tổ ấm thoáng sáng',
    scenario: 'Gia chủ muốn cải tạo ngôi nhà ống rộng 4m, sâu 18m ở hướng Tây tại Hà Nội. Căn nhà hiện rất tối ở giữa, nóng hầm hập buổi chiều và ồn bụi từ mặt đường.',
    instructions: [
      'Giai đoạn 1: Giải quyết bài toán thông gió và ánh sáng tự nhiên giữa nhà sâu.',
      'Giai đoạn 2: Xử lý lớp vỏ mặt tiền chống nắng hướng Tây và tiếng ồn.',
      'Giai đoạn 3: Thuyết phục gia chủ cân đối công năng thực tế với ngân sách.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Đưa nắng gió vào lõi nhà sâu 18m',
        description: 'Khu vực cầu thang và bếp ở giữa nhà luôn ẩm tối phải bật đèn cả ngày. Em đề xuất giải pháp kiến trúc nào?',
        options: [
          { label: 'Bố trí giếng trời thông tầng kết hợp cầu thang hở bậc và khoảng sân đệm xanh nhỏ ở giữa nhà', reasoning: 'Hiệu ứng ống khói (Stack Ventilation) kéo khí nóng thoát lên mái và đưa ánh sáng tán xạ dịu xuống các tầng.', outcome: 'Ánh sáng tự nhiên chan hòa khắp bếp và cầu thang, nhiệt độ trong nhà hạ 3°C!', tone: 'positive', score: 3 },
          { label: 'Xây kín bưng 100% diện tích đất rồi gắn thêm đèn neon trắng khắp trần', reasoning: 'Thiếu đối lưu khí tự nhiên gây bí bách, ẩm mốc và tốn điện chiếu sáng – điều hòa.', outcome: 'Ngôi nhà vẫn ngột ngạt như hộp kín.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chống nắng gắt hướng Tây',
        description: 'Gia chủ thích mặt tiền thoáng nhưng lại sợ nắng chiều xiên thẳng vào phòng ngủ tầng 2–3. Em thiết kế lớp vỏ thế nào?',
        options: [
          { label: 'Làm hệ mặt tiền 2 lớp (Double Skin): lớp lam gạch bông gió/lam xoay chắn nắng ngoài + ban công cây xanh + cửa kính 2 lớp cách âm bên trong', reasoning: 'Cản bức xạ mặt trời trước khi chạm vào kính giúp giảm nhiệt truyền vào phòng tới 60% và lọc ồn bụi.', outcome: 'Phòng ngủ hướng Tây mát dịu hẳn và tạo nét thẩm mỹ đặc trưng cho ngôi nhà!', tone: 'positive', score: 3 },
          { label: 'Làm toàn bộ mặt tiền bằng một tấm kính mỏng trong suốt sát vỉa hè', reasoning: 'Kính hướng Tây biến phòng ngủ thành nhà kính giữ nhiệt lúc 15h–18h.', outcome: 'Điều hòa chạy hết công suất vẫn không mát nổi buổi chiều.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Bảo toàn an toàn kết cấu khi cải tạo',
        description: 'Khi thi công mở ô giếng trời xuyên qua sàn nhà cũ, bước kỹ thuật bắt buộc nào em phải phối hợp với kỹ sư kết cấu?',
        options: [
          { label: 'Khảo sát dầm sàn hiện hữu và thiết kế dầm gia cường thép/bê tông xung quanh lỗ mở giếng trời trước khi đục cắt', reasoning: 'Cắt sàn tùy tiện làm mất khả năng chịu lực và gây nứt võng sàn tầng trên.', outcome: 'Công trình cải tạo hoàn thành an toàn tuyệt đối, không một vết nứt lún!', tone: 'positive', score: 3 },
          { label: 'Bảo thợ nề cứ đục đại một lỗ vuông giữa sàn rồi tính sau', reasoning: 'Có thể cắt trúng thép chịu lực chính gây sập cục bộ sàn bê tông.', outcome: 'Sàn tầng 3 bị võng nứt ngay khi khoan cắt.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy vi khí hậu nhà ống', description: 'Biết ứng dụng giếng trời thông gió đối lưu.' },
      { criterion: 'Xử lý mặt tiền 2 lớp hướng Tây', description: 'Cân bằng lấy sáng, cản nhiệt và giảm ồn.' },
      { criterion: 'Tôn trọng an toàn kết cấu cải tạo', description: 'Phối hợp gia cường trước khi đục sàn.' },
    ],
  },
  {
    id: 'task-rp-062',
    careerId: 'nha-thiet-ke-noi-that',
    careerTitle: 'Nhà thiết kế nội thất (Interior Designer)',
    title: 'Thử vai Thiết kế Nội thất: Tối ưu căn hộ 45m² cho gia đình có người lớn tuổi',
    scenario: 'Một gia đình trẻ mua căn hộ 45m² có bà ngoại lớn tuổi ở cùng để trông cháu. Em cần thiết kế không gian vừa rộng rãi đủ chỗ lưu trữ vừa an toàn chống trượt ngã cho người già và trẻ nhỏ.',
    instructions: [
      'Giai đoạn 1: Thiết kế giao thông công thái học và an toàn tiếp cận (Universal Design).',
      'Giai đoạn 2: Tối ưu nội thất đa năng gọn gàng cho diện tích nhỏ 45m².',
      'Giai đoạn 3: Chọn vật liệu không độc hại, dễ lau chùi và chiếu sáng dịu mắt.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Ưu tiên an toàn người lớn tuổi & trẻ nhỏ',
        description: 'Bà ngoại hay dậy đi vệ sinh ban đêm, còn bé 2 tuổi rất hiếu động hay chạy nhảy. Em bố trí sàn và lối đi thế nào?',
        options: [
          { label: 'Làm phẳng hoàn toàn cao độ sàn không gờ vấp, dùng gạch nhám chống trượt nhà tắm có tay vịn, bo tròn góc bàn và gắn đèn cảm biến chân tường ban đêm', reasoning: 'Thiết kế bao trùm (Universal Design) giảm tối đa tai nạn trượt ngã và va đập góc sắc trong gia đình.', outcome: 'Bà ngoại đi lại ban đêm rất tự tin và ba mẹ yên tâm cho bé chơi đùa!', tone: 'positive', score: 3 },
          { label: 'Lát sàn đá hoa cương bóng loáng, làm bậc giật cấp nhiều tầng và bàn kính góc nhọn cho sang', reasoning: 'Sàn trơn bóng + bậc cấp tối là nguyên nhân hàng đầu gây ngã gãy xương ở người cao tuổi.', outcome: 'Gia đình phải tự mua thảm xốp dán chắp vá khắp nhà ngay tuần đầu dọn vào.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Giải phóng không gian cho căn hộ 45m²',
        description: 'Làm sao để phòng khách ban ngày rộng thoáng cho bé chơi nhưng tối vẫn có chỗ ngủ riêng kín đáo?',
        options: [
          { label: 'Dùng hệ tủ kịch trần tích hợp bàn ăn gập gọn, cửa lùa ray treo tiết kiệm góc mở cánh và giường có hộc kéo lưu trữ', reasoning: 'Tận dụng chiều cao trần và loại bỏ diện tích chết của cánh cửa mở quay.', outcome: 'Diện tích sinh hoạt giữa nhà rộng hơn 35% mà đồ đạc vẫn gọn gàng!', tone: 'positive', score: 3 },
          { label: 'Mua sofa chữ L khổng lồ và kệ tivi rời chiếm hết lối đi', reasoning: 'Đồ nội thất quá khổ so với phòng nhỏ làm căn hộ chật chội nghẹt thở.', outcome: 'Lối đi chỉ còn rộng 40 cm, rất khó di chuyển.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chọn vật liệu & Ánh sáng lành mạnh',
        description: 'Khi chọn gỗ công nghiệp và sơn tường cho không gian kín có trẻ nhỏ, em kiểm soát tiêu chuẩn gì?',
        options: [
          { label: 'Chọn ván gỗ chuẩn phát thải Formaldehyde thấp (E0/E1), sơn không mùi Low-VOC và phối ánh sáng trung tính 3000K–4000K không chói lóa', reasoning: 'Bảo vệ hệ hô hấp của trẻ nhỏ và thị lực của người lớn tuổi.', outcome: 'Gia đình dọn vào ở không bị cay mắt mùi gỗ mới và rất hài lòng!', tone: 'positive', score: 3 },
          { label: 'Chọn loại ván rẻ nhất thị trường nồng mùi keo hóa chất để giảm giá', reasoning: 'Khí Formaldehyde tồn lưu lâu ngày gây hại sức khỏe gia đình.', outcome: 'Nhà bị mùi hắc kéo dài nhiều tháng khiến gia chủ khiếu nại.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy Universal Design an toàn', description: 'Chú ý chống trượt, bỏ gờ vấp và đèn dẫn lối.' },
      { criterion: 'Tối ưu công năng diện tích nhỏ', description: 'Dùng cửa lùa, tủ kịch trần và đồ gọn gàng.' },
      { criterion: 'Sức khỏe vật liệu nội thất', description: 'Ưu tiên chuẩn E0/E1 và ánh sáng dịu.' },
    ],
  },
  {
    id: 'task-rp-063',
    careerId: 'ky-su-giam-sat-thi-cong',
    careerTitle: 'Kỹ sư Giám sát thi công hiện trường (Site Construction Supervisor)',
    title: 'Thử vai Giám sát Thi công: Kiểm tra nghiệm thu thép sàn trước giờ đổ bê tông',
    scenario: '16:00 chiều nay xe bồn bê tông sẽ tới đổ sàn tầng 5. Khi đi nghiệm thu cốt thép lúc 14:00, em phát hiện tổ thợ đặt thiếu con kê bảo vệ thép lớp dưới và nối chồng thép sai vùng chịu lực.',
    instructions: [
      'Giai đoạn 1: Kiên quyết giữ chuẩn kỹ thuật nghiệm thu trước khi đổ bê tông.',
      'Giai đoạn 2: Hướng dẫn tổ đội sửa đúng bản vẽ thiết kế kết cấu.',
      'Giai đoạn 3: Kiểm tra chất lượng bê tông tươi tại công trường (độ sụt, lấy mẫu nén).',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Quyết định trước áp lực tiến độ',
        description: 'Nhà thầu thi công năn nỉ: "Xe bê tông sắp rời trạm rồi, anh ký nghiệm thu cho đổ luôn đi, mai bù sau chứ hủy chuyến tốn tiền lắm!". Em trả lời thế nào?',
        options: [
          { label: 'Kiên quyết chưa ký nghiệm thu và yêu cầu lùi giờ xe bê tông 2 tiếng để thợ kê đủ con kê nhựa/bê tông và chỉnh lại vị trí nối thép đúng chuẩn', reasoning: 'Bê tông đổ xuống rồi sẽ vĩnh viễn che lấp cốt thép; thiếu lớp bảo vệ khiến thép nhanh rỉ sét và nối sai vùng gây võng nứt sàn.', outcome: 'Chỉ huy trưởng công trường chấp hành sửa ngay trong 90 phút trước khi xe tới!', tone: 'positive', score: 3 },
          { label: 'Ký liều giấy nghiệm thu cho xong chuyện để khỏi mất lòng nhà thầu', reasoning: 'Thông đồng bỏ qua lỗi kết cấu tiềm ẩn nguy cơ sập nứt công trình sau này.', outcome: 'Sau 1 năm sàn tầng 5 xuất hiện vết nứt lớn và thấm nước rỉ thép.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Kiểm tra xe bê tông đầu tiên tới cổng',
        description: 'Xe bồn bê tông mác 300 tới công trường. Trước khi cho bơm lên sàn tầng 5, em kiểm tra bắt buộc những gì?',
        options: [
          { label: 'Kiểm tra phiếu xuất trạm (giờ trộn, mác bê tông), đo độ sụt bằng côn Abram và đúc tổ mẫu lập phương để nén kiểm chứng 7–28 ngày', reasoning: 'Bê tông quá giờ ninh kết hoặc bị pha thêm nước ở công trường sẽ tụt mác nghiêm trọng.', outcome: 'Phát hiện 1 xe vượt quá 90 phút bị tắc đường nên từ chối trả về trạm, bảo vệ chất lượng sàn!', tone: 'positive', score: 3 },
          { label: 'Cho tài xế tự bơm thẳng vào cốp pha không cần đo độ sụt hay lấy mẫu', reasoning: 'Không có mẫu đối chứng nếu kết cấu gặp sự cố sau này.', outcome: 'Thiếu hồ sơ chất lượng nghiệm thu hạng mục chịu lực.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Bảo dưỡng bê tông sau khi đổ',
        description: 'Đổ bê tông xong vào buổi tối trời hanh khô, ngày hôm sau em giám sát công tác gì để mặt sàn không bị rạn nứt chân chim?',
        options: [
          { label: 'Yêu cầu phủ bao bố ẩm / tưới nước giữ ẩm liên tục tối thiểu 7 ngày đầu và ghi nhật ký công trình đầy đủ', reasoning: 'Thủy hóa xi măng cần đủ ẩm để đạt cường độ thiết kế và tránh nứt co ngót.', outcome: 'Mặt sàn tầng 5 phẳng mịn không một vết rạn, kết quả nén mẫu 28 ngày vượt chuẩn!', tone: 'positive', score: 3 },
          { label: 'Để mặt sàn phơi nắng gió tự nhiên không tưới nước cho đỡ ướt', reasoning: 'Mất nước nhanh làm bề mặt bê tông yếu và nứt chằng chịt.', outcome: 'Sàn bị nứt bề mặt phải xử lý chống thấm tốn kém.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Bản lĩnh giám sát độc lập', description: 'Không ký nghiệm thu khi thép và cốp pha chưa đạt.' },
      { criterion: 'Kiểm soát đầu vào bê tông tươi', description: 'Đo độ sụt, giờ trộn và đúc mẫu kiểm định.' },
      { criterion: 'Giám sát bảo dưỡng sau đổ', description: 'Giữ ẩm đúng quy trình để đạt mác thiết kế.' },
    ],
  },
  {
    id: 'task-rp-064',
    careerId: 'ky-su-du-toan-va-dinh-gia-qs',
    careerTitle: 'Kỹ sư Dự toán và Định giá xây dựng (Quantity Surveyor - QS)',
    title: 'Thử vai Kỹ sư QS: Kiểm soát phát sinh chi phí (VO) khi giá thép tăng đột biến',
    scenario: 'Dự án xây trường học đang thi công phần thân thì giá thép thị trường tăng 18%, đồng thời nhà thầu nộp đề xuất phát sinh thêm 1.8 tỷ đồng tiền khối lượng thép móng.',
    instructions: [
      'Giai đoạn 1: Kiểm tra lại bản vẽ hoàn công và bóc tách khối lượng đối chiếu BOQ hợp đồng.',
      'Giai đoạn 2: Phân tích điều khoản hợp đồng (trọn gói hay đơn giá điều chỉnh).',
      'Giai đoạn 3: Đàm phán công bằng bảo vệ ngân sách chủ đầu tư nhưng vẫn giữ dự án chạy tiếp.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Thẩm tra đề xuất phát sinh khối lượng',
        description: 'Nhà thầu đòi tính thêm 1.8 tỷ với lý do "thi công thực tế tốn nhiều thép hơn dự toán". Em làm gì trước khi trình duyệt chi?',
        options: [
          { label: 'Bóc tách lại từ bản vẽ thiết kế thi công (Shop Drawing) được duyệt và đối chiếu điều kiện hợp đồng xem đây là thay đổi thiết kế hay lỗi tính thiếu của nhà thầu', reasoning: 'QS phải dựa trên số đo bản vẽ chuẩn và điều khoản hợp đồng (FIDIC/Hợp đồng xây dựng), không duyệt chi theo cảm tính.', outcome: 'Phát hiện 60% phần đòi thêm thực chất đã nằm trong đơn giá trọn gói ban đầu của nhà thầu!', tone: 'positive', score: 3 },
          { label: 'Ký duyệt chi luôn 1.8 tỷ cho nhà thầu vui vẻ làm tiếp', reasoning: 'Gây thất thoát ngân sách nghiêm trọng và vi phạm quy định quản lý chi phí đầu tư.', outcome: 'Dự án đội vốn vượt trần và bị kiểm toán xuất toán toàn bộ khoản chi sai.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Đàm phán biến động giá vật liệu công bằng',
        description: 'Hợp đồng cho phép điều chỉnh giá nếu biến động vượt 10% theo chỉ số giá Sở Xây dựng công bố. Nhà thầu chỉ có hóa đơn mua ở một cửa hàng lẻ giá cao hơn thị trường.',
        options: [
          { label: 'Áp dụng công thức bù giá minh bạch theo chỉ số giá vật liệu chính thức do Sở Xây dựng công bố cho khối lượng thi công thực tế trong kỳ', reasoning: 'Dùng chỉ số giá nhà nước công bố bảo đảm tính khách quan, công bằng cho cả hai bên.', outcome: 'Hai bên thống nhất mức bù hợp lý là 420 triệu đồng — tiết kiệm hơn 1.3 tỷ so với đề xuất ban đầu!', tone: 'positive', score: 3 },
          { label: 'Từ chối thẳng mọi điều khoản bù giá dù hợp đồng đã ký có quy định rõ', reasoning: 'Phá vỡ cam kết hợp đồng khiến nhà thầu dừng thi công hoặc kiện tụng.', outcome: 'Công trường đình trệ suốt 2 tháng vì tranh chấp hợp đồng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Quản trị dòng tiền thanh toán theo giai đoạn',
        description: 'Để dự án không đội vốn ở các hạng mục hoàn thiện sắp tới, em tư vấn chủ đầu tư điều chỉnh ngân sách thế nào?',
        options: [
          { label: 'Lập bảng cân đối giá trị (Value Engineering) cho phần vật liệu hoàn thiện tương đương chất lượng và giữ quỹ dự phòng 5%', reasoning: 'Chủ động tái cân bằng ngân sách tổng giúp dự án về đích đúng tổng mức đầu tư.', outcome: 'Trường học khánh thành đúng khai giảng mà không vượt tổng ngân sách phê duyệt!', tone: 'positive', score: 3 },
          { label: 'Cắt giảm hết thiết bị PCCC và chống thấm để bù tiền thép', reasoning: 'Không bao giờ được cắt các hạng mục an toàn cốt lõi của công trình.', outcome: 'Công trình không được nghiệm thu đưa vào sử dụng.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Bóc tách khối lượng & Soi hợp đồng sắc bén', description: 'Phân biệt phát sinh hợp lệ và lỗi tính thiếu.' },
      { criterion: 'Định giá công bằng theo chỉ số chuẩn', description: 'Áp dụng chỉ số giá chính thức thay vì hóa đơn lẻ.' },
      { criterion: 'Value Engineering thông minh', description: 'Tối ưu chi phí mà không hy sinh an toàn.' },
    ],
  },
  {
    id: 'task-rp-065',
    careerId: 'nha-thiet-ke-giao-dien-ui-ux',
    careerTitle: 'Nhà thiết kế giao diện và trải nghiệm người dùng (UI/UX Designer)',
    title: 'Thử vai UI/UX: Thiết kế lại quy trình đặt lịch khám bệnh cho người lớn tuổi dễ dùng',
    scenario: 'Bệnh viện nhận phản hồi app đặt lịch khám mới rất đẹp nhưng cô chú lớn tuổi bấm nhầm liên tục, chữ nhỏ khó đọc và không biết mình đã đặt thành công chưa.',
    instructions: [
      'Giai đoạn 1: Phỏng vấn người dùng thực tế để thấy rào cản thao tác.',
      'Giai đoạn 2: Áp dụng quy chuẩn khả năng tiếp cận (Accessibility) và luồng từng bước rõ ràng.',
      'Giai đoạn 3: Kiểm thử mẫu thử (Prototype) trước khi bàn giao đội lập trình.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Quan sát người dùng thật sử dụng app',
        description: 'Khi ngồi cạnh 5 bác 60–70 tuổi thử đặt lịch khám, em thấy các bác nheo mắt nhìn chữ xám nhạt 11px và bị rối vì cùng lúc màn hình có 12 ô lựa chọn chuyên khoa.',
        options: [
          { label: 'Ghi nhận cụ thể các điểm gây rối (quá tải lựa chọn, chữ nhỏ tương phản thấp, thiếu phản hồi xác nhận rõ ràng) thay vì chê người dùng "không rành công nghệ"', reasoning: 'Trong UX, khi nhiều người dùng bối rối thì đó là lỗi thiết kế, không phải lỗi của người dùng.', outcome: 'Tìm ra đúng 4 điểm cần đơn giản hóa ngay trên màn hình chính!', tone: 'positive', score: 3 },
          { label: 'Kết luận người lớn tuổi không nên dùng app, giữ nguyên giao diện tối giản chữ siêu nhỏ cho sành điệu', reasoning: 'Thiết kế chạy theo xu hướng thẩm mỹ mà bỏ rơi đối tượng sử dụng chính là thất bại UX.', outcome: 'Tỷ lệ đặt lịch thành công của nhóm trên 55 tuổi vẫn dưới 15%.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Thiết kế lại giao diện chuẩn tiếp cận (Accessibility)',
        description: 'Em chỉnh sửa màn hình đặt lịch mới theo nguyên tắc nào?',
        options: [
          { label: 'Chia quy trình từng bước rõ (1. Chọn ngày → 2. Chọn giờ → 3. Xác nhận), chữ tối thiểu 16px độ tương phản >= 4.5:1 và nút bấm cao >= 48px', reasoning: 'Giảm tải nhận thức (Cognitive Load) và đảm bảo vùng chạm rộng rãi dễ bấm chính xác.', outcome: 'Bản thiết kế mới rõ ràng mạch lạc, người mắt kém đọc rất thoải mái!', tone: 'positive', score: 3 },
          { label: 'Dùng toàn icon trừu tượng không có chữ chú thích bên dưới cho gọn màn hình', reasoning: 'Icon không kèm nhãn văn bản khiến người dùng mới không đoán được ý nghĩa.', outcome: 'Người dùng bấm nhầm liên tục vì không hiểu biểu tượng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Thiết kế trạng thái xác nhận & Bàn giao Dev',
        description: 'Làm sao để người dùng biết chắc chắn mình đã đặt lịch thành công và không bấm đặt lại 3–4 lần?',
        options: [
          { label: 'Hiển thị màn hình xác nhận màu xanh rõ ràng kèm mã số thứ tự, giờ khám, nút lưu lịch và hướng dẫn mang theo giấy tờ gì', reasoning: 'Phản hồi hệ thống minh bạch xóa bỏ sự lo âu cho người bệnh.', outcome: 'Kiểm thử lại cho thấy 9/10 cô chú tự đặt lịch thành công chỉ trong dưới 90 giây!', tone: 'positive', score: 3 },
          { label: 'Chỉ hiện dòng chữ nhỏ xíu góc màn hình biến mất sau 1 giây', reasoning: 'Thông báo thoáng qua dễ bị bỏ lỡ khiến khách bấm đặt trùng nhiều lần.', outcome: 'Bệnh viện nhận hàng trăm lịch đặt trùng từ cùng một bệnh nhân.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thấu cảm người dùng thực tế', description: 'Quan sát rào cản thật thay vì thiết kế theo cảm tính.' },
      { criterion: 'Tuân thủ Accessibility WCAG', description: 'Đảm bảo cỡ chữ, tương phản và vùng chạm >= 48px.' },
      { criterion: 'Thiết kế luồng trạng thái rõ ràng', description: 'Chia bước đơn giản và phản hồi xác nhận minh bạch.' },
    ],
  },
  {
    id: 'task-rp-066',
    careerId: 'nha-thiet-ke-do-hoa-nhan-dien',
    careerTitle: 'Nhà thiết kế đồ họa nhận diện thương hiệu (Brand Identity Graphic Designer)',
    title: 'Thử vai Graphic Designer: Thiết kế bộ nhận diện cho hợp tác xã nông sản địa phương',
    scenario: 'Một hợp tác xã trà cổ thụ vùng cao muốn đổi bao bì và logo để đưa sản phẩm vào hệ thống cửa hàng quà tặng sân bay, nhưng mẫu cũ rối rắm chữ nhỏ và in lên túi giấy bị nhòe màu.',
    instructions: [
      'Giai đoạn 1: Khai thác câu chuyện bản địa tạo biểu tượng logo cô đọng dễ nhớ.',
      'Giai đoạn 2: Kiểm tra khả năng thu nhỏ và hệ màu in ấn CMYK thực tế.',
      'Giai đoạn 3: Bàn giao bộ quy chuẩn thương hiệu (Brand Guidelines) đồng bộ.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Thiết kế Logo có tính nhận diện & ứng dụng cao',
        description: 'Hợp tác xã muốn nhét cả hình ngọn núi, 3 cô gái hái chè, mặt trời và 5 dòng chữ vào trong logo. Em tư vấn lại thế nào?',
        options: [
          { label: 'Chắt lọc hình tượng đặc trưng nhất (búp trà cổ thụ cách điệu ôm dáng núi sương mù) với nét vẽ cô đọng dễ nhận ra ngay cả khi thu nhỏ bằng tem 2cm', reasoning: 'Logo tốt phải tối giản, ghi nhớ nhanh trong 2 giây và không bị bết nét khi thu nhỏ hay dập nổi trên bao bì.', outcome: 'Ban chủ nhiệm hợp tác xã thích mê mẫu biểu tượng tinh gọn mang đậm hồn núi rừng!', tone: 'positive', score: 3 },
          { label: 'Vẽ chi tiết thật phức tạp hàng trăm nét mảnh như tranh sơn dầu vào logo', reasoning: 'Khi in lên tem nhỏ, thêu lên tạp dề hay hiển thị avatar điện thoại sẽ biến thành một mảng đen mờ.', outcome: 'Xưởng in báo không thể in nổi các nét mảnh dưới 0.2mm.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chuẩn bị file in ấn bao bì (Pre-press)',
        description: 'Trên màn hình máy tính màu xanh ngọc rất rực rỡ (hệ RGB), nhưng khi in thử lên hộp giấy kraft lại ra màu xỉn. Em xử lý kỹ thuật gì?',
        options: [
          { label: 'Chuyển hệ màu thiết kế sang CMYK / Pantone chuẩn in ấn, chừa bù xén (Bleed 3mm) và in thử mẫu thật (Proofing) trên đúng chất liệu giấy dự kiến', reasoning: 'Màn hình phát sáng (RGB) rộng dải màu hơn mực in (CMYK); luôn phải test màu trên chất liệu giấy thật.', outcome: 'Màu xanh ngọc trầm sang trọng in ra sắc nét, không lệch tông trên hộp thiếc và túi giấy!', tone: 'positive', score: 3 },
          { label: 'Gửi thẳng file PNG hệ màu RGB tải từ web cho nhà in tự xử lý', reasoning: 'Thiếu chuẩn hệ màu và bù xén dễ dẫn tới viền trắng lệch mép và sai màu toàn bộ lô hộp.', outcome: '1.000 vỏ hộp đầu tiên in sai màu xanh xám phải hủy bỏ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đóng gói Brand Guidelines cho khách hàng',
        description: 'Để hợp tác xã tự sử dụng bộ nhận diện lâu dài trên tem nhãn, biển hiệu và mạng xã hội không bị méo mó, em bàn giao gì?',
        options: [
          { label: 'Bàn giao file vector gốc (.AI/.SVG), quy chuẩn khoảng trống an toàn quanh logo, bảng mã màu HEX/CMYK và bộ phông chữ tiếng Việt có bản quyền', reasoning: 'Cẩm nang thương hiệu (Guidelines) kèm font có bản quyền giúp khách hàng tránh lỗi font và rắc rối pháp lý.', outcome: 'Sản phẩm trà lên kệ sân bay thu hút khách quốc tế, doanh số tăng gấp 3 lần!', tone: 'positive', score: 3 },
          { label: 'Chỉ gửi duy nhất 1 ảnh JPEG qua tin nhắn rồi xóa file gốc', reasoning: 'Ảnh JPEG nền trắng không thể tách nền hay phóng to in biển quảng cáo.', outcome: 'Khách hàng không dùng được cho các kích thước ấn phẩm mới.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy cô đọng biểu tượng Logo', description: 'Nhận diện rõ ở mọi kích thước từ tem nhỏ đến biển lớn.' },
      { criterion: 'Kỹ thuật chuẩn bị in ấn CMYK/Bleed', description: 'Hiểu khác biệt RGB vs CMYK và test mẫu giấy.' },
      { criterion: 'Bàn giao Brand Guidelines & Bản quyền font', description: 'Đủ file vector, mã màu và tài nguyên hợp pháp.' },
    ],
  },
  {
    id: 'task-rp-067',
    careerId: 'hoa-si-dien-hoat-2d-3d',
    careerTitle: 'Họa sĩ diễn hoạt hoạt hình (2D / 3D Animator)',
    title: 'Thử vai 3D Animator: Diễn hoạt cảnh nhân vật nhấc chiếc rương đá nặng',
    scenario: 'Trong bộ phim hoạt hình lịch sử 3D của studio, đạo diễn chê cảnh nhân vật nhấc chiếc rương kho báu trông "nhẹ bỗng như nhấc hộp xốp" và chuyển động cứng như robot.',
    instructions: [
      'Giai đoạn 1: Ứng dụng nguyên lý lấy đà (Anticipation) và trọng tâm trọng lượng (Weight).',
      'Giai đoạn 2: Tinh chỉnh nhịp giãn (Timing & Spacing) và chuyển động nối tiếp (Overlap).',
      'Giai đoạn 3: Tự quay video tham khảo (Reference) và tiếp nhận góp ý Dailies.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tạo cảm giác nặng thật sự cho chiếc rương',
        description: 'Hiện tại tay nhân vật chỉ giơ xuống chạm rương rồi kéo thẳng lên đều tăm tắp. Em sửa lại diễn xuất (Blocking) thế nào?',
        options: [
          { label: 'Tự quay video bản thân thử nhấc vật nặng để quan sát: hạ thấp hông trụ vững hai chân rộng, lấy đà gồng vai trước (Anticipation), nâng chậm rung nhẹ ở nửa đầu rồi đẩy hông vào đỡ trọng tâm', reasoning: 'Trọng lượng trong hoạt hình đến từ sự thay đổi trọng tâm hông (COG), độ trễ của tay so với thân và tư thế trụ chân.', outcome: 'Đạo diễn xem bản Blocking xong khen ngay: "Cảm giác chiếc rương nặng cả trăm ký đã hiện ra rồi!"', tone: 'positive', score: 3 },
          { label: 'Cho nhân vật đứng thẳng đơ hai chân khép sát, chỉ cử động mỗi cánh tay nhấc vọt lên trong 5 khung hình', reasoning: 'Chuyển động thiếu trụ lực hông và quá nhanh làm vật nặng biến thành đồ giả nhẹ tênh.', outcome: 'Cảnh phim vẫn giả tạo như cũ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Làm mượt đường cong chuyển động (Graph Editor)',
        description: 'Sau khi có keyframe chính, làm sao để chuyển động không bị cứng nhắc kiểu máy móc giữa các tư thế?',
        options: [
          { label: 'Chỉnh đường cong Ease-In/Ease-Out hợp lý trên Graph Editor, tạo chuyển động hình cung (Arcs) và độ trễ nối tiếp (Follow-through) ở đầu, áo choàng', reasoning: '12 nguyên lý hoạt hình (Arcs, Slow In/Out, Overlapping Action) tạo nên sức sống tự nhiên.', outcome: 'Nhân vật chuyển động mềm mại đầy uy lực ở từng khung hình!', tone: 'positive', score: 3 },
          { label: 'Để chế độ nội suy đường thẳng (Linear) cho tất cả các khớp xoay cùng lúc', reasoning: 'Khớp bắt đầu và dừng cùng một khung hình là lỗi "Twinning/Robot" kinh điển.', outcome: 'Nhân vật trông như ma-nơ-canh máy.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Nhận góp ý trong buổi duyệt Dailies',
        description: 'Trong buổi duyệt nhóm, đạo diễn góp ý cần sửa lại nhịp nghỉ 6 khung hình ở giây thứ 4 để tăng kịch tính. Em phản hồi thế nào?',
        options: [
          { label: 'Ghi chú cẩn thận mốc frame, thử tách lớp chỉnh timing giữ nguyên dáng đẹp đã duyệt và xuất bản kiểm tra mới trong ngày', reasoning: 'Lắng nghe phản hồi Dailies không tự ái là kỹ năng sống còn trong xưởng phim hoạt hình.', outcome: 'Cảnh phim được duyệt chính thức vào bản dựng chiếu rạp!', tone: 'positive', score: 3 },
          { label: 'Cãi lại rằng mắt khán giả thường không nhận ra 6 khung hình đâu nên khỏi sửa', reasoning: '6 khung hình (0.25 giây) quyết định hoàn toàn nhịp cảm xúc của cảnh diễn.', outcome: 'Mất điểm chuyên nghiệp trước trưởng nhóm Animation.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thể hiện Trọng lượng & Lấy đà', description: 'Biết dùng Video Reference và dồn lực qua hông.' },
      { criterion: 'Làm chủ 12 nguyên lý hoạt hình', description: 'Hiểu Timing, Arcs và Overlapping Action.' },
      { criterion: 'Thái độ hợp tác buổi duyệt Dailies', description: 'Tiếp nhận góp ý chi tiết từng frame.' },
    ],
  },
  {
    id: 'task-rp-068',
    careerId: 'nha-thiet-ke-thoi-trang-ben-vung',
    careerTitle: 'Nhà thiết kế thời trang bền vững (Sustainable Fashion Designer)',
    title: 'Thử vai Thời trang Bền vững: Thiết kế bộ sưu tập đồng phục học sinh từ vải tái chế',
    scenario: 'Một hệ thống trường học muốn đặt thiết kế bộ đồng phục mới vừa thoáng mát dễ vận động cho khí hậu nóng ẩm, vừa sử dụng vật liệu thân thiện môi trường không thải vi nhựa quá mức.',
    instructions: [
      'Giai đoạn 1: Nghiên cứu chất liệu sợi sinh học/tái chế phù hợp khí hậu Việt Nam.',
      'Giai đoạn 2: Thiết kế rập thông minh giảm vải thừa và tăng độ bền mặc nhiều năm.',
      'Giai đoạn 3: Kiểm soát chi phí để giá bán phù hợp số đông phụ huynh.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chọn chất liệu vừa xanh vừa thoáng mát',
        description: 'Nếu dùng 100% polyester tái chế rPET dày bí, học sinh chạy nhảy giờ ra chơi sẽ rất nóng. Em chọn phối sợi nào?',
        options: [
          { label: 'Phối sợi tre/cotton hữu cơ thoáng khí thấm mồ hôi ở phần thân áo, kết hợp sợi tái chế bền màu ở phần chân váy/quần ít ma sát da', reasoning: 'Thời trang bền vững phải đặt sự thoải mái và độ bền sử dụng thực tế lên hàng đầu.', outcome: 'Học sinh mặc thử đánh giá áo rất mát nhẹ và ít nhăn sau khi giặt!', tone: 'positive', score: 3 },
          { label: 'Dùng vải nilon không thấm mồ hôi giá siêu rẻ vì trông bóng bẩy', reasoning: 'Gây bí nóng, hăm da và nhanh hỏng phải mua mới hàng năm (phản tác dụng bền vững).', outcome: 'Phụ huynh phản ánh đồng phục nóng bức không thể mặc mùa hè.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Thiết kế rập giảm rác thải và mặc được lâu',
        description: 'Học sinh cấp 2–3 lớn rất nhanh chỉ sau 1 năm học. Em thiết kế chi tiết gì để kéo dài vòng đời chiếc áo/quần?',
        options: [
          { label: 'Thiết kế lai quần/váy có nếp nới dài thêm 4cm ẩn bên trong, đường may gia cố chắc chắn và xếp sơ đồ cắt rập đạt hiệu suất vải > 88%', reasoning: 'Nới kích cỡ giúp một bộ đồng phục mặc được 2–3 năm, giảm một nửa lượng tiêu thụ dệt may.', outcome: 'Lượng vải vụn thừa giảm từ 25% xuống chỉ còn 9%, tận dụng may thành túi đựng giày!', tone: 'positive', score: 3 },
          { label: 'May bó sát chuẩn từng centimet và dùng chỉ mỏng dễ bục cho phụ huynh mua mới mỗi học kỳ', reasoning: 'Đi ngược hoàn toàn triết lý thời trang bền vững.', outcome: 'Gây lãng phí tiền bạc cho gia đình và tăng rác thải dệt may.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tính minh bạch chuỗi cung ứng',
        description: 'Phụ huynh thắc mắc "Làm sao biết vải này thật sự an toàn cho da và thân thiện môi trường?". Em cung cấp chứng cứ gì?',
        options: [
          { label: 'Đính mã QR trên mác áo dẫn tới thông tin chứng nhận nhuộm an toàn không hóa chất độc hại (OEKO-TEX) và nguồn sợi rõ ràng', reasoning: 'Truy xuất nguồn gốc minh bạch giúp người tiêu dùng hiểu giá trị thật của sản phẩm bền vững.', outcome: 'Nhà trường ký hợp đồng sản xuất 5.000 bộ với sự ủng hộ cao từ hội phụ huynh!', tone: 'positive', score: 3 },
          { label: 'In đại dòng chữ "Vải Siêu Xanh" mà không có bất kỳ chứng nhận kiểm định nào', reasoning: 'Dễ bị nghi ngờ quảng cáo thổi phồng không căn cứ.', outcome: 'Phụ huynh không tin tưởng chất lượng sản phẩm.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Chọn vật liệu phù hợp khí hậu & người mặc', description: 'Cân bằng thoáng mát và tính bền vững.' },
      { criterion: 'Thiết kế vòng đời dài & ít hao vải', description: 'Tối ưu rập cắt và khả năng nới kích cỡ.' },
      { criterion: 'Minh bạch nguồn gốc chất liệu', description: 'Có chứng nhận an toàn OEKO-TEX/GOTS rõ ràng.' },
    ],
  },
  {
    id: 'task-rp-069',
    careerId: 'chuyen-vien-seo-website',
    careerTitle: 'Chuyên viên Tối ưu hóa công cụ tìm kiếm (Search Engine Optimization - SEO Specialist)',
    title: 'Thử vai SEO Specialist: Cứu website giáo dục rớt 60% lượt truy cập sau bản cập nhật',
    scenario: 'Website chia sẻ tài liệu ôn thi THPT của công ty bị tụt 60% lượt tìm kiếm tự nhiên từ Google trong tháng này dù bài viết vẫn đăng đều hàng ngày.',
    instructions: [
      'Giai đoạn 1: Kiểm tra Google Search Console để tìm lỗi kỹ thuật hay tụt chất lượng nội dung.',
      'Giai đoạn 2: Nâng cấp nội dung hữu ích (E-E-A-T) thay vì nhồi nhét từ khóa.',
      'Giai đoạn 3: Tối ưu tốc độ tải trang (Core Web Vitals) trên thiết bị di động.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tìm nguyên nhân tụt hạng',
        description: 'Kiểm tra cho thấy gần đây đội ngũ dùng AI viết hàng loạt 500 bài trùng lặp ý nhau nhồi từ khóa "ôn thi đại học", đồng thời file `robots.txt` vô tình chặn Google lập chỉ mục chuyên mục mới.',
        options: [
          { label: 'Mở lại quyền lập chỉ mục trong robots.txt ngay và rà soát gộp/xóa các bài viết mỏng trùng lặp nội dung (Thin/Duplicate Content)', reasoning: 'Google phạt nặng nội dung hàng loạt thiếu giá trị thực và lỗi kỹ thuật chặn bot thu thập dữ liệu.', outcome: 'Google bot lập chỉ mục lại chuyên mục chính chỉ sau 48 giờ!', tone: 'positive', score: 3 },
          { label: 'Mua thêm 5.000 liên kết rác (Spam Backlinks) trỏ về website ngay lập tức', reasoning: 'Backlink spam vi phạm chính sách Google khiến tên miền có nguy cơ bị xóa hẳn khỏi kết quả tìm kiếm.', outcome: 'Website bị Google đánh dấu tác vụ thủ công và biến mất khỏi trang 1.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Xây dựng nội dung chuẩn E-E-A-T',
        description: 'Học sinh tìm kiếm "cách tính điểm xét tuyển tổ hợp" cần câu trả lời chính xác tin cậy. Em tổ chức nội dung thế nào?',
        options: [
          { label: 'Mời thầy cô/chuyên gia biên tập bài hướng dẫn chuyên sâu kèm ví dụ tính điểm từng bước, trích dẫn nguồn văn bản Bộ GD&ĐT và ghi rõ ngày cập nhật', reasoning: 'Kinh nghiệm, Chuyên môn, Thẩm quyền, Tin cậy (E-E-A-T) là tiêu chuẩn cốt lõi cho nội dung giáo dục.', outcome: 'Các bài viết chất lượng leo thẳng lên Top 1–3 và tăng thời gian đọc lên 4 phút!', tone: 'positive', score: 3 },
          { label: 'Nhồi lặp đi lặp lại từ khóa "tuyển sinh đại học" 80 lần trong một đoạn văn vô nghĩa', reasoning: 'Nhồi từ khóa (Keyword Stuffing) làm người đọc thoát ngay lập tức.', outcome: 'Tỷ lệ thoát trang (Bounce Rate) lên tới 90%.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tối ưu trải nghiệm di động (Mobile & CWV)',
        description: '85% học sinh tìm kiếm bài trên điện thoại nhưng trang mất 6 giây mới hiện xong vì ảnh nặng và quảng cáo nhảy bố cục.',
        options: [
          { label: 'Nén ảnh sang WebP, đặt kích thước ảnh cố định chống nhảy khung (CLS) và giảm JavaScript chặn hiển thị để đạt chuẩn Core Web Vitals', reasoning: 'Tốc độ tải trang nhanh giữ chân người đọc và là điểm cộng xếp hạng chính thức.', outcome: 'Lượt truy cập tự nhiên phục hồi và vượt đỉnh cũ +25% sau 2 tháng!', tone: 'positive', score: 3 },
          { label: 'Thêm nhiều popup quảng cáo che kín màn hình điện thoại ngay khi vừa mở trang', reasoning: 'Popup che nội dung trên di động bị thuật toán Google hạ thứ hạng nặng.', outcome: 'Người dùng bấm nút Quay lại ngay lập tức.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Chẩn đoán Technical SEO chuẩn xác', description: 'Biết kiểm tra robots.txt và nội dung trùng lặp.' },
      { criterion: 'Tư duy nội dung giá trị E-E-A-T', description: 'Viết cho con người, có dẫn nguồn và chuyên môn.' },
      { criterion: 'Tối ưu tốc độ Core Web Vitals', description: 'Chú trọng trải nghiệm di động không nhảy bố cục.' },
    ],
  },
  {
    id: 'task-rp-070',
    careerId: 'chuyen-vien-quan-he-bao-chi-pr',
    careerTitle: 'Chuyên viên Quan hệ báo chí và Truyền thông (Media Relations / PR Officer)',
    title: 'Thử vai PR: Ứng phó khủng hoảng truyền thông khi sản phẩm bị hiểu nhầm trên mạng',
    scenario: 'Một clip ngắn 15 giây cắt ghép sai ngữ cảnh về quy trình sản xuất của công ty đồ uống đang lan truyền nhanh trên mạng xã hội với 500.000 lượt xem và nhiều bình luận tẩy chay oan uổng.',
    instructions: [
      'Giai đoạn 1: Xác minh sự thật nội bộ trước khi lên tiếng chính thức.',
      'Giai đoạn 2: Phát thông cáo minh bạch kèm bằng chứng trực quan trong "giờ vàng" 24h.',
      'Giai đoạn 3: Mời bên thứ ba độc lập kiểm chứng khôi phục niềm tin công chúng.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phản ứng trong 2 giờ đầu',
        description: 'Clip quay cảnh công nhân đổ một thùng dung dịch màu đục vào bồn (thực chất là bước vệ sinh bồn bằng dung dịch an toàn cuối ngày, không phải pha chế nước uống). Em làm gì trước?',
        options: [
          { label: 'Kiểm tra ngay camera xưởng, nhật ký vận hành ca tối hôm đó để xác thực 100% sự thật rồi mới soạn thông điệp phản hồi thống nhất', reasoning: 'Lên tiếng vội khi chưa nắm đủ bằng chứng dễ nói hớ làm khủng hoảng bùng phát dữ dội hơn.', outcome: 'Thu thập đủ video camera gốc cho thấy bồn đã xả sạch hoàn toàn không sản xuất lúc đó!', tone: 'positive', score: 3 },
          { label: 'Thuê tài khoản ảo đi chửi nhau tay đôi trong phần bình luận và dọa kiện người đăng', reasoning: 'Đổ thêm dầu vào lửa (Hiệu ứng Streisand) khiến cộng đồng mạng càng phản cảm.', outcome: 'Làn sóng tẩy chay lan sang cả các sản phẩm khác của công ty.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Thông điệp phản hồi chính thức',
        description: 'Thông cáo báo chí và video giải thích của công ty nên truyền tải theo giọng điệu nào?',
        options: [
          { label: 'Bình tĩnh, cầu thị, công khai toàn bộ video gốc quy trình vệ sinh CIP minh bạch và cảm ơn cộng đồng đã quan tâm giám sát an toàn thực phẩm', reasoning: 'Thái độ tôn trọng công chúng kèm bằng chứng trực quan thuyết phục mạnh hơn ngàn lời bào chữa.', outcome: 'Các trang báo chính thống dẫn lại thông tin đầy đủ giúp dư luận xoay chiều tích cực!', tone: 'positive', score: 3 },
          { label: 'Viết thông cáo toàn thuật ngữ pháp lý lạnh lùng đổ lỗi tại người xem "thiếu hiểu biết"', reasoning: 'Giọng điệu trịch thượng khiến khách hàng cảm thấy không được tôn trọng.', outcome: 'Khán giả tiếp tục chia sẻ bài viết chỉ trích thái độ công ty.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Hành động hậu khủng hoảng',
        description: 'Sau khi dư luận lắng xuống, em đề xuất hoạt động PR dài hạn nào để biến nguy thành cơ?',
        options: [
          { label: 'Tổ chức ngày hội "Mở cửa Nhà máy" mời báo chí, đại diện người tiêu dùng và chuyên gia kiểm định tới tham quan thực tế quy trình sạch', reasoning: 'Trải nghiệm "mắt thấy tai nghe" xây dựng niềm tin bền vững nhất.', outcome: 'Niềm tin thương hiệu không chỉ hồi phục mà còn tăng độ yêu mến lên mức cao mới!', tone: 'positive', score: 3 },
          { label: 'Im lặng hy vọng mọi người tự quên rồi khóa hết bình luận trang chủ suốt 1 năm', reasoning: 'Khóa bình luận tạo cảm giác doanh nghiệp đang che giấu sự thật.', outcome: 'Khách hàng tiếp tục nghi ngại mỗi khi thấy sản phẩm trên kệ.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Xác minh sự thật trước khi phát ngôn', description: 'Lấy camera và nhật ký làm bằng chứng gốc.' },
      { criterion: 'Giao tiếp khủng hoảng cầu thị', description: 'Tôn trọng công chúng, không đổ lỗi hay đôi co.' },
      { criterion: 'Minh bạch hóa hậu khủng hoảng', description: 'Chủ động mở cửa kiểm chứng thực tế.' },
    ],
  },
  {
    id: 'task-rp-071',
    careerId: 'quan-ly-thuong-hieu-brand-manager',
    careerTitle: 'Quản lý Thương hiệu (Brand Manager)',
    title: 'Thử vai Brand Manager: Tái định vị thương hiệu giày Việt 30 năm tuổi thu hút Gen Z',
    scenario: 'Một hãng giày da Việt Nam lâu đời rất bền nhưng bị giới trẻ gắn mác "giày của bố mẹ, cứng và lỗi thời". Em cần lập kế hoạch tái định vị giữ khách cũ mà vẫn chinh phục khách trẻ.',
    instructions: [
      'Giai đoạn 1: Nghiên cứu nhận thức thương hiệu (Brand Audit) để giữ giá trị cốt lõi.',
      'Giai đoạn 2: Làm mới dòng sản phẩm và câu chuyện thương hiệu phù hợp văn hóa mới.',
      'Giai đoạn 3: Triển khai chiến dịch trải nghiệm kết hợp nghệ sĩ trẻ bản địa.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Xác định điều cần giữ và điều cần đổi',
        description: 'Khi khảo sát 500 bạn trẻ 18–25 tuổi, họ công nhận thương hiệu rất bền và đáng tin, chỉ ngại kiểu dáng cũ nặng nề. Em định hướng thế nào?',
        options: [
          { label: 'Giữ nguyên DNA "chất lượng bền bỉ Việt Nam" làm nền móng, làm mới phom dáng nhẹ êm (sneaker/loafer hiện đại) dưới một dòng sản phẩm mới', reasoning: 'Tái định vị khôn ngoan không xóa bỏ di sản mà làm mới cách thể hiện phù hợp thế hệ mới.', outcome: 'Khách hàng trung thành không bị sốc, còn giới trẻ bắt đầu tò mò chú ý!', tone: 'positive', score: 3 },
          { label: 'Xóa bỏ hoàn toàn tên thương hiệu cũ 30 năm và đổi sang tên tiếng Anh khó đọc để giả vờ làm hãng ngoại', reasoning: 'Đánh mất tài sản tin cậy tích lũy suốt 30 năm và thiếu bản sắc riêng.', outcome: 'Mất nhóm khách hàng cũ trong khi người trẻ không nhận ra câu chuyện gì đặc biệt.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chọn chiến dịch ra mắt gây tiếng vang',
        description: 'Với ngân sách truyền thông vừa phải, hoạt động nào tạo kết nối cảm xúc mạnh nhất với Gen Z?',
        options: [
          { label: 'Hợp tác cùng họa sĩ trẻ Việt Nam vẽ bộ sưu tập giới hạn kể chuyện phố phường Việt Nam, tổ chức pop-up thử giày và đổi giày cũ lấy ưu đãi tái chế', reasoning: 'Kết hợp bản sắc văn hóa đương đại với trải nghiệm thực tế và giá trị bền vững.', outcome: 'Bộ sưu tập giới hạn bán hết trong 4 ngày và tạo hàng nghìn bài chia sẻ tự nhiên!', tone: 'positive', score: 3 },
          { label: 'Chỉ chạy mỗi tờ rơi giảm giá 50% phát ở ngã tư', reasoning: 'Giảm giá sâu liên tục làm xói mòn định vị giá trị thương hiệu.', outcome: 'Thương hiệu tiếp tục bị nhìn nhận là hàng giảm giá cũ kỹ.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đo lường sức khỏe thương hiệu',
        description: 'Sau 6 tháng tái định vị, ngoài doanh số tuần đầu, em theo dõi chỉ số dài hạn nào?',
        options: [
          { label: 'Đo tỷ lệ khách hàng mới độ tuổi 18–28, mức độ nhận biết tự nhiên (Brand Awareness) và tỷ lệ quay lại mua đôi thứ hai', reasoning: 'Sức khỏe thương hiệu thể hiện ở sự gắn bó lặp lại của nhóm khách hàng mục tiêu mới.', outcome: 'Tỷ trọng khách hàng Gen Z tăng từ 8% lên 36% doanh số toàn hãng!', tone: 'positive', score: 3 },
          { label: 'Chỉ đếm số lượt like bài đăng ngày ra mắt rồi kết thúc dự án', reasoning: 'Lượt like không phản ánh tăng trưởng thị phần bền vững.', outcome: 'Không đánh giá được hiệu quả chuyển đổi dài hạn.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Cân bằng Di sản & Đổi mới', description: 'Biết giữ giá trị bền vững cốt lõi khi làm mới hình ảnh.' },
      { criterion: 'Sáng tạo câu chuyện văn hóa bản địa', description: 'Chạm đúng gu thẩm mỹ và giá trị của Gen Z.' },
      { criterion: 'Đo lường sức khỏe thương hiệu', description: 'Theo dõi độ tuổi khách mới và tỷ lệ mua lại.' },
    ],
  },
  {
    id: 'task-rp-072',
    careerId: 'copywriter-sang-tao-thong-diep',
    careerTitle: 'Người sáng tạo thông điệp quảng cáo (Creative Copywriter)',
    title: 'Thử vai Copywriter: Viết thông điệp cho chiến dịch nâng cao ý thức đội mũ bảo hiểm chuẩn',
    scenario: 'Một tổ chức an toàn giao thông đặt hàng em viết thông điệp truyền thông hướng tới học sinh THPT về việc đội mũ bảo hiểm đạt chuẩn và cài quai đúng cách thay vì đội mũ thời trang mỏng.',
    instructions: [
      'Giai đoạn 1: Tìm Insight tâm lý thực sự khiến học sinh ngại đội mũ chuẩn.',
      'Giai đoạn 2: Sáng tạo thông điệp chạm cảm xúc nhưng không rao giảng sáo rỗng.',
      'Giai đoạn 3: Thử nghiệm thông điệp trên nhiều định dạng ngắn gọn.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Đào sâu tâm lý học sinh',
        description: 'Vì sao nhiều bạn biết mũ lưỡi trai nhựa mỏng không an toàn nhưng vẫn thích đội khi đi xe máy điện?',
        options: [
          { label: 'Nhận ra các bạn ngại mũ nặng cồng kềnh làm hỏng kiểu tóc, nóng bí và muốn thể hiện cá tính với bạn bè', reasoning: 'Hiểu đúng rào cản tâm lý thật (sợ xấu, sợ nóng, sợ khác biệt) mới viết được thông điệp đồng cảm.', outcome: 'Tìm ra góc tiếp cận gần gũi: "An toàn vẫn cực chất, bảo vệ ước mơ phía trước"!', tone: 'positive', score: 3 },
          { label: 'Cho rằng học sinh chỉ lười và viết khẩu hiệu dọa nạt rùng rợn', reasoning: 'Thông điệp hù dọa hoặc lên lớp giáo điều thường bị giới trẻ bật cơ chế phòng vệ lướt qua.', outcome: 'Các bạn học sinh tỏ ra khó chịu và không chia sẻ chiến dịch.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chọn câu thông điệp (Headline) đắt giá',
        description: 'Trong 3 phương án tiêu đề cho poster đặt ở cổng trường THPT, em chọn câu nào?',
        options: [
          { label: '"Đội chuẩn để đi tiếp – Đừng để 1 giây bất cẩn đánh đổi cả thanh xuân phía trước"', reasoning: 'Ngắn gọn, tích cực, gắn sự an toàn với tương lai và hoài bão của tuổi trẻ.', outcome: 'Câu khẩu hiệu được các bạn học sinh chụp ảnh check-in và chia sẻ rầm rộ!', tone: 'positive', score: 3 },
          { label: '"Chấp hành nghiêm chỉnh nghị định an toàn giao thông về mũ bảo hiểm có tem CR"', reasoning: 'Văn phong công văn hành chính quá khô cứng, không đọng lại cảm xúc.', outcome: 'Không ai dừng lại đọc bảng poster ở sân trường.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Biến tấu đa nền tảng',
        description: 'Làm sao để thông điệp không chỉ nằm trên tờ poster tĩnh mà đi vào đời sống học sinh?',
        options: [
          { label: 'Chuyển thể thành thử thách dán sticker cá tính lên mũ chuẩn, video ngắn 15 giây kiểm tra tiếng "tách" khi cài quai mũ và micro-copy hài hước ở nhà xe', reasoning: 'Micro-copy đúng điểm chạm (ngay lúc lấy xe ra về) nhắc hành động tức thì.', outcome: 'Tỷ lệ học sinh đội mũ đạt chuẩn cài quai ở 10 trường thí điểm tăng từ 52% lên 89%!', tone: 'positive', score: 3 },
          { label: 'In một bài luận dài 2.000 chữ dán kín bảng tin', reasoning: 'Quá dài cho nhịp đọc nhanh ở trường học.', outcome: 'Học sinh lướt qua không đọc hết 2 dòng đầu.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thấu hiểu Insight đối tượng trẻ', description: 'Biết tránh giọng điệu rao giảng hay hành chính.' },
      { criterion: 'Sức nặng ngôn từ cô đọng', description: 'Viết tiêu đề gợi cảm xúc và hướng tới tương lai.' },
      { criterion: 'Ứng dụng Micro-copy đúng điểm chạm', description: 'Đưa thông điệp vào đúng khoảnh khắc hành động.' },
    ],
  },
  {
    id: 'task-rp-073',
    careerId: 'bien-dich-vien-ky-thuat',
    careerTitle: 'Biên dịch viên kỹ thuật & pháp lý (Technical & Legal Translator)',
    title: 'Thử vai Biên dịch Kỹ thuật: Chuẩn hóa thuật ngữ tài liệu vận hành dây chuyền nhà máy',
    scenario: 'Một nhà máy sản xuất linh kiện nhập dây chuyền máy CNC từ Đức và cần dịch gấp 120 trang tài liệu an toàn vận hành sang tiếng Việt cho công nhân đọc hiểu chính xác.',
    instructions: [
      'Giai đoạn 1: Xây dựng bảng thuật ngữ chuẩn (Glossary) trước khi dịch đồng loạt.',
      'Giai đoạn 2: Diễn đạt cảnh báo an toàn rõ nghĩa, không dịch máy móc từng chữ (Word-by-word).',
      'Giai đoạn 3: Hiệu đính chéo và kiểm tra trên thực tế máy móc.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Thống nhất thuật ngữ chuyên ngành',
        description: 'Cùng một cụm từ tiếng Anh "Emergency Stop Interlock", nếu 3 dịch giả dịch 3 kiểu khác nhau thì công nhân sẽ rối. Em làm gì trước tiên?',
        options: [
          { label: 'Lập Bảng thuật ngữ (Glossary) chuẩn hóa dùng chung trong CAT Tool (như Trados/memoQ) và tham khảo kỹ sư nhà máy các từ quen dùng thực tế', reasoning: 'Tính nhất quán thuật ngữ là tiêu chuẩn sống còn của dịch thuật kỹ thuật ISO 17100.', outcome: 'Toàn bộ 120 trang dùng thống nhất 100% tên nút bấm và linh kiện!', tone: 'positive', score: 3 },
          { label: 'Mạnh ai nấy dịch tự do theo từ điển phổ thông trên mạng', reasoning: 'Từ điển phổ thông thường dịch sai thuật ngữ cơ khí – điện công nghiệp.', outcome: 'Cùng một công tắc mà trang 5 gọi khác trang 50 gây hiểu nhầm nghiêm trọng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Dịch cảnh báo nguy hiểm rõ ràng',
        description: 'Gặp câu cảnh báo: "Ensure zero energy state via LOTO before opening live enclosure", em dịch thế nào để công nhân đọc phát hiểu ngay?',
        options: [
          { label: 'Dịch rõ hành động: "Đảm bảo đã ngắt hoàn toàn nguồn điện và khóa/gắn thẻ an toàn (LOTO) trước khi mở cửa tủ điện"', reasoning: 'Dịch kỹ thuật phải ưu tiên độ chính xác hành động và an toàn tính mạng người đọc.', outcome: 'Kỹ sư an toàn nhà máy khen bản dịch mạch lạc và sát thực tế xưởng!', tone: 'positive', score: 3 },
          { label: 'Dùng AI dịch tự động nguyên văn rồi nộp thẳng không đọc lại', reasoning: 'Dịch máy thường nhầm ngữ cảnh kỹ thuật và bỏ sót sắc thái mệnh lệnh cấm đoán.', outcome: 'Câu dịch lủng củng gây hiểu ngược quy trình khóa an toàn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kiểm tra chất lượng (LQA / Proofreading)',
        description: 'Trước khi bàn giao tài liệu in đóng quyển phát cho phân xưởng, bước kiểm tra cuối cùng nào cần thực hiện?',
        options: [
          { label: 'Đối chiếu số hiệu bảng vẽ, đơn vị đo (bar, °C, mm), nhãn nút bấm trên thân máy thật và đọc rà lỗi chính tả 2 lượt', reasoning: 'Sai một dấu phẩy thập phân hay đơn vị đo trong tài liệu máy móc có thể làm hỏng thiết bị.', outcome: 'Phát hiện và sửa kịp 2 chỗ sai đơn vị inch/mm từ tài liệu gốc, bảo vệ máy móc an toàn!', tone: 'positive', score: 3 },
          { label: 'Chỉ kiểm tra xem đủ 120 trang là xong', reasoning: 'Bỏ qua đối chiếu số liệu và đơn vị đo cực kỳ nguy hiểm.', outcome: 'Công nhân cài đặt sai áp suất máy do nhầm đơn vị.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Quản lý thuật ngữ nhất quán', description: 'Biết lập Glossary và dùng CAT Tools chuẩn ISO.' },
      { criterion: 'Chính xác ngữ cảnh kỹ thuật & an toàn', description: 'Dịch rõ hành động, không lệ thuộc dịch máy.' },
      { criterion: 'Kiểm định con số và đơn vị đo', description: 'Rà soát kỹ số hiệu và đơn vị trước bàn giao.' },
    ],
  },
  {
    id: 'task-rp-074',
    careerId: 'chuyen-vien-ban-dia-hoa',
    careerTitle: 'Chuyên viên bản địa hóa phần mềm & trò chơi (Localization Specialist)',
    title: 'Thử vai Bản địa hóa Game: Chuyển ngữ câu đố chơi chữ & Sửa lỗi tràn khung UI',
    scenario: 'Studio phát hành tựa game phiêu lưu Việt hóa lên toàn cầu. Em phụ trách chuyển ngữ các câu thoại hài hước của nhân vật chính và đảm bảo chữ tiếng Việt hiển thị vừa đẹp trong giao diện.',
    instructions: [
      'Giai đoạn 1: Chuyển hóa lối chơi chữ văn hóa gốc sang ngữ cảnh tự nhiên tiếng Việt.',
      'Giai đoạn 2: Kiểm soát độ dài chuỗi văn bản (String Length) không bị tràn nút.',
      'Giai đoạn 3: Giữ nguyên biến lập trình và thẻ định dạng trong tệp ngôn ngữ.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chuyển ngữ câu đùa chơi chữ',
        description: 'Nhân vật thợ rèn trong game tiếng Anh nói một câu chơi chữ dựa trên đồng âm tiếng Anh mà dịch sát nghĩa sang tiếng Việt nghe hoàn toàn vô nghĩa.',
        options: [
          { label: 'Tìm cách chơi chữ hoặc thành ngữ tương đương tự nhiên trong tiếng Việt giữ đúng tính cách dí dỏm của ông thợ rèn (Transcreation)', reasoning: 'Bản địa hóa (L10n) không phải dịch từng từ mà là tái tạo trải nghiệm cảm xúc tương đương cho người chơi bản địa.', outcome: 'Cộng đồng game thủ Việt bật cười thích thú chia sẻ lại câu thoại cực duyên!', tone: 'positive', score: 3 },
          { label: 'Dịch từng chữ nguyên xi rồi thêm chú thích dài nửa trang giải thích nghĩa tiếng Anh', reasoning: 'Chú thích dài giữa game phá vỡ mạch nhập vai của người chơi.', outcome: 'Game thủ chê bản dịch cứng nhắc như Google Dịch.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Xử lý lỗi tràn khung nút bấm (UI Truncation)',
        description: 'Nút tiếng Anh "Equip" (5 ký tự) khi dịch sang tiếng Việt "Trang bị ngay vào người" (23 ký tự) bị cắt mất chữ trên màn hình điện thoại.',
        options: [
          { label: 'Rút gọn súc tích thành "Trang bị" (8 ký tự) phù hợp giới hạn độ dài giao diện mà vẫn rõ nghĩa', reasoning: 'Chuyên viên bản địa hóa phải làm việc sát với giới hạn pixel của UI.', outcome: 'Toàn bộ menu vật phẩm hiển thị gọn đẹp, không mất dấu chữ nào!', tone: 'positive', score: 3 },
          { label: 'Mặc kệ chữ bị cắt cụt nửa câu trên nút bấm', reasoning: 'Giao diện lỗi chữ làm game trông thiếu hoàn thiện.', outcome: 'Báo lỗi hàng loạt trong giai đoạn kiểm thử ngôn ngữ LQA.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Bảo toàn biến lập trình (Placeholders)',
        description: 'Trong tệp JSON có chuỗi: `"Collected {count} gold coins"`. Em dịch thế nào để code không bị crash?',
        options: [
          { label: 'Giữ nguyên chính xác biến `{count}` trong ngoặc nhọn: `"Đã thu thập {count} đồng vàng"`', reasoning: 'Dịch nhầm tên biến `{count}` thành `{so_luong}` sẽ làm app sập hoặc hiện lỗi thô ra màn hình.', outcome: 'Đẩy tệp ngôn ngữ lên hệ thống chạy mượt mà không một lỗi cú pháp!', tone: 'positive', score: 3 },
          { label: 'Dịch luôn cả chữ bên trong ngoặc nhọn thành `{dem}` cho thuần Việt', reasoning: 'Phá hỏng mã thay thế biến động của lập trình viên.', outcome: 'Game hiện nguyên dòng chữ `{dem}` trên màn hình người chơi.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy Transcreation sáng tạo', description: 'Chuyển hóa chơi chữ tự nhiên hợp văn hóa.' },
      { criterion: 'Ý thức giới hạn giao diện LQA', description: 'Diễn đạt súc tích vừa khung nút bấm.' },
      { criterion: 'Kỷ luật kỹ thuật tệp ngôn ngữ', description: 'Giữ nguyên vẹn biến placeholder và tag.' },
    ],
  },
  {
    id: 'task-rp-075',
    careerId: 'chuyen-vien-truyen-thong-quoc-te',
    careerTitle: 'Chuyên viên quan hệ công chúng quốc tế (Global PR Specialist)',
    title: 'Thử vai Global PR: Điều chỉnh chiến dịch ra mắt sản phẩm Việt sang thị trường Nhật Bản',
    scenario: 'Thương hiệu cà phê Việt Nam chuẩn bị ra mắt cửa hàng đầu tiên tại Tokyo. Em cần điều chỉnh thông điệp và sự kiện khai trương sao cho phù hợp văn hóa truyền thông bản địa Nhật Bản.',
    instructions: [
      'Giai đoạn 1: Nghiên cứu nhạy cảm văn hóa (Cultural Nuance) trước khi dịch thông điệp.',
      'Giai đoạn 2: Tổ chức họp báo và tặng quà truyền thông chuẩn nghi thức Nhật.',
      'Giai đoạn 3: Kết nối bản sắc Việt Nam tinh tế tạo thiện cảm quốc tế.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Điều chỉnh thông điệp quảng cáo',
        description: 'Bản quảng cáo ở Việt Nam dùng phong cách ồn ào náo nhiệt và tuyên bố "Số 1 thế giới". Khi đưa sang thị trường Nhật, em sửa thế nào?',
        options: [
          { label: 'Chuyển sang phong cách khiêm nhường, tôn vinh sự tỉ mỉ thủ công (Craftsmanship) của nông dân Tây Nguyên và quy trình rang xay chuẩn mực', reasoning: 'Văn hóa Nhật đề cao sự tinh tế, chân thành, bằng chứng chất lượng và thường dè dặt với các tuyên bố tự phong "Số 1".', outcome: 'Các biên tập viên tạp chí ẩm thực Tokyo đánh giá cao câu chuyện chân thật và sâu sắc!', tone: 'positive', score: 3 },
          { label: 'Giữ nguyên khẩu hiệu phô trương "Đánh bại mọi quán cà phê tại Tokyo"', reasoning: 'Thông điệp công kích đối thủ gây phản cảm mạnh trong văn hóa kinh doanh Nhật Bản.', outcome: 'Báo chí địa phương từ chối đưa tin sự kiện khai trương.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Nghi thức làm việc với báo chí nước ngoài',
        description: 'Trong buổi gặp mặt phóng viên Nhật Bản tại Tokyo, chi tiết nào thể hiện sự chuyên nghiệp quốc tế của chuyên viên PR?',
        options: [
          { label: 'Gửi Press Kit song ngữ Anh–Nhật chính xác 2 tuần trước, đúng giờ tuyệt đối, trao danh thiếp bằng hai tay và chuẩn bị mẫu thử cà phê chỉn chu', reasoning: 'Tuân thủ nghi thức giao tiếp bản địa thể hiện sự tôn trọng đối tác quốc tế.', outcome: '18 tờ báo và blogger uy tín tham dự đầy đủ và viết bài đánh giá tích cực!', tone: 'positive', score: 3 },
          { label: 'Đến trễ 20 phút rồi đưa tài liệu tiếng Việt bảo tự dịch lấy', reasoning: 'Thiếu tôn trọng thời gian và chuẩn bị hời hợt trong giao tiếp quốc tế.', outcome: 'Nhiều phóng viên bỏ về trước khi sự kiện bắt đầu.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Xử lý phản hồi khác biệt khẩu vị',
        description: 'Một số khách hàng Nhật nhận xét cà phê phin truyền thống hơi đậm so với thói quen uống cà phê nhẹ buổi sáng của họ. Em tham mưu phản hồi truyền thông thế nào?',
        options: [
          { label: 'Lắng nghe trân trọng, giới thiệu thêm lựa chọn cà phê Arabica Cầu Đất pha nhẹ bên cạnh phin truyền thống và hướng dẫn cách thưởng thức đa dạng', reasoning: 'Giao lưu văn hóa ẩm thực hài hòa giữa giữ bản sắc và tôn trọng khẩu vị địa phương.', outcome: 'Cửa hàng thu hút đều đặn cả khách Nhật bản địa lẫn cộng đồng quốc tế!', tone: 'positive', score: 3 },
          { label: 'Khẳng định khách Nhật không biết thưởng thức cà phê', reasoning: 'Thái độ bảo thủ khiến thương hiệu thất bại khi mở rộng ra nước ngoài.', outcome: 'Lượng khách quay lại sụt giảm nhanh chóng sau tuần khai trương.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nhạy bén văn hóa đa quốc gia', description: 'Biết tiết chế và chọn góc kể chuyện hợp thị trường.' },
      { criterion: 'Nghi thức PR quốc tế chuyên nghiệp', description: 'Đúng giờ, tài liệu bản địa chuẩn xác.' },
      { criterion: 'Hòa nhập mà không hòa tan bản sắc', description: 'Tôn vinh nông sản Việt bằng thái độ cầu thị.' },
    ],
  },
  {
    id: 'task-rp-076',
    careerId: 'ky-su-ket-cau-cong-trinh',
    careerTitle: 'Kỹ sư Kết cấu công trình (Civil & Structural Engineer)',
    title: 'Thử vai Kỹ sư Kết cấu: Gia cố nhà xưởng cũ để lắp thêm dây chuyền máy nặng',
    scenario: 'Chủ nhà máy muốn đặt thêm một máy ép thủy lực nặng 18 tấn lên sàn tầng 2 của nhà xưởng xây cách đây 15 năm, nhưng bản vẽ thiết kế gốc cũ đã bị thất lạc mất một phần.',
    instructions: [
      'Giai đoạn 1: Kiểm định thực tế kết cấu hiện hữu thay vì đoán mò.',
      'Giai đoạn 2: Thiết kế phương án phân bổ tải trọng và gia cố an toàn.',
      'Giai đoạn 3: Phối hợp giám sát thi công gia cố đúng trình tự.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khảo sát trước khi tính toán',
        description: 'Chủ đầu tư hỏi "Sàn bê tông dày 15 cm chắc chịu được máy 18 tấn chứ?". Em yêu cầu làm gì trước khi trả lời?',
        options: [
          { label: 'Thuê đơn vị kiểm định khoan lấy mẫu bê tông, siêu âm dò cốt thép hiện hữu và đánh giá độ lún móng trước khi lập mô hình tính toán', reasoning: 'Không bao giờ phỏng đoán khả năng chịu lực công trình cũ khi thiếu dữ liệu vật liệu thật.', outcome: 'Kết quả siêu âm phát hiện sàn tầng 2 chỉ thiết kế cho hoạt tải nhẹ 400 kg/m² — đặt thẳng máy 18 tấn sẽ sập!', tone: 'positive', score: 3 },
          { label: 'Gật đầu đại bảo "Bê tông nhìn chắc lắm, cứ cẩu máy lên đặt đi"', reasoning: 'Cẩu thả với kết cấu chịu lực dẫn tới tai nạn sập sàn công nghiệp thảm khốc.', outcome: 'Gây nứt gãy dầm chính ngay khi hạ máy xuống sàn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Đề xuất giải pháp kỹ thuật tối ưu',
        description: 'Không thể đặt máy lên sàn cũ trực tiếp. Em đưa ra 2 phương án khả thi nào cho chủ nhà máy chọn?',
        options: [
          { label: 'Hoặc bố trí máy nặng xuống tầng trệt trên nền móng độc lập chống rung, hoặc lắp hệ khung cột dầm thép phụ truyền tải thẳng xuống móng gia cố', reasoning: 'Đưa tải trọng lớn xuống đất nền hoặc hệ cột độc lập bảo vệ toàn bộ kết cấu cũ.', outcome: 'Chủ nhà máy chọn đặt xuống tầng trệt với móng riêng, vừa an toàn tuyệt đối vừa tiết kiệm 60% chi phí gia cố!', tone: 'positive', score: 3 },
          { label: 'Cắt bớt một nửa chân đế máy cho nhẹ bớt', reasoning: 'Thay đổi kết cấu máy làm mất ổn định và nguy hiểm khi vận hành thủy lực.', outcome: 'Máy rung lắc dữ dội không sử dụng được.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Thử tải và theo dõi lún',
        description: 'Sau khi hoàn thành bệ móng độc lập cho máy 18 tấn ở tầng trệt, bước kiểm chứng cuối cùng trước khi bàn giao là gì?',
        options: [
          { label: 'Đợi bê tông móng đủ cường độ 28 ngày, lắp máy, đo quan trắc độ lún và độ rung động khi chạy thử không tải/có tải', reasoning: 'Đo kiểm chứng thực tế khép kín vòng an toàn từ thiết kế đến vận hành.', outcome: 'Độ lún và rung động nằm sâu trong giới hạn cho phép, dây chuyền chạy ổn định!', tone: 'positive', score: 3 },
          { label: 'Đổ bê tông xong hôm trước, hôm sau cẩu máy 18 tấn đặt lên chạy ngay', reasoning: 'Bê tông non ngày chưa đạt cường độ thiết kế sẽ vỡ nứt bệ móng.', outcome: 'Bệ móng bị nứt vỡ bu-lông neo ngay lần chạy thử đầu.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nguyên tắc kiểm định thực tế kết cấu', description: 'Không suy đoán khi chưa siêu âm thép và khoan mẫu.' },
      { criterion: 'Tư duy truyền tải trọng an toàn', description: 'Biết đưa tải nặng xuống móng độc lập.' },
      { criterion: 'Tuân thủ tuổi bê tông & quan trắc thử tải', description: 'Đảm bảo đủ cường độ trước khi vận hành.' },
    ],
  },
  {
    id: 'task-rp-077',
    careerId: 'ky-su-ha-tang-giao-thong-cau-duong',
    careerTitle: 'Kỹ sư Cầu đường và Hạ tầng giao thông (Highway & Bridge Engineer)',
    title: 'Thử vai Kỹ sư Cầu đường: Xử lý nút giao thông ùn tắc & Ngập nước cửa ngõ',
    scenario: 'Ngã tư cửa ngõ thành phố thường xuyên kẹt xe kéo dài 2 km giờ tan tầm và ngập sâu 40 cm mỗi khi mưa lớn kết hợp triều cường.',
    instructions: [
      'Giai đoạn 1: Đếm lưu lượng xe từng hướng để tìm gốc rễ ùn tắc.',
      'Giai đoạn 2: Thiết kế tổ chức giao thông kết hợp hệ thống thoát nước bền vững.',
      'Giai đoạn 3: Phân làn thi công hạn chế tối đa kẹt xe cho người dân.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khảo sát lưu lượng & Cao độ thoát nước',
        description: 'Số liệu cho thấy 65% xe rẽ trái bị xung đột trực tiếp với dòng đi thẳng đối diện, còn miệng hố ga thoát nước bị nâng cao hơn mặt đường do nhiều lần trải nhựa đè lên.',
        options: [
          { label: 'Tách riêng pha đèn rẽ trái kết hợp mở rộng làn chờ rẽ, đồng thời hạ cao độ hố ga và tăng tiết diện cống thoát nước về trạm bơm', reasoning: 'Giải quyết đồng bộ cả xung đột pha giao thông lẫn điểm nghẽn thoát nước mặt đường.', outcome: 'Mô phỏng giao thông cho thấy thời gian chờ qua ngã tư giảm tới 48%!', tone: 'positive', score: 3 },
          { label: 'Trải thêm một lớp nhựa dày 15 cm đè lên mặt đường cũ cho cao lên mà không sửa cống', reasoning: 'Đường cao lên khiến nước mưa tràn hết vào nhà dân hai bên mặt tiền.', outcome: 'Khu dân cư xung quanh ngập nặng hơn sau mỗi trận mưa.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Bảo đảm an toàn cho người đi bộ và xe máy',
        description: 'Ngã tư rất rộng, xe container chạy nhiều gây nguy hiểm cho học sinh và người đi bộ qua đường.',
        options: [
          { label: 'Bố trí đảo trú chân an toàn (Refuge Island) ở giữa dải phân cách, vạch sơn phản quang và phân tách làn xe thô sơ/xe máy khỏi xe tải nặng ở đoạn dẫn', reasoning: 'Thiết kế hạ tầng vị nhân sinh giảm điểm mù xe tải nặng ở góc cua.', outcome: 'Lưu thông qua nút giao an toàn, trật tự rõ rệt!', tone: 'positive', score: 3 },
          { label: 'Bỏ luôn vạch sang đường của người đi bộ cho xe chạy nhanh', reasoning: 'Đẩy người dân qua đường tự phát cực kỳ nguy hiểm.', outcome: 'Nguy cơ tai nạn giao thông nghiêm trọng tăng cao.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tổ chức thi công ít gây xáo trộn',
        description: 'Làm sao để đào lắp cống mới và sửa nút giao mà không làm tê liệt tuyến cửa ngõ ban ngày?',
        options: [
          { label: 'Thi công cuốn chiếu từng nửa mặt đường vào khung giờ đêm 22h–05h, rào chắn đèn cảnh báo ban đêm rõ ràng và hoàn trả mặt bằng phẳng mỗi sáng', reasoning: 'Phân kỳ thi công ban đêm giữ dòng giao thông ban ngày thông suốt.', outcome: 'Dự án hoàn thành đúng tiến độ 45 ngày với sự đồng thuận cao của người dân!', tone: 'positive', score: 3 },
          { label: 'Rào kín toàn bộ ngã tư cả ngày lẫn đêm suốt 1 tháng', reasoning: 'Gây ùn tắc dây chuyền khắp các tuyến đường lân cận.', outcome: 'Người dân phản ứng gay gắt vì tắc đường hàng giờ.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Phân tích xung đột giao thông & thủy văn', description: 'Kết hợp pha đèn, làn rẽ và thoát nước.' },
      { criterion: 'An toàn cho nhóm yếu thế giao thông', description: 'Bố trí đảo trú chân và giảm điểm mù góc cua.' },
      { criterion: 'Tổ chức thi công thông minh', description: 'Làm cuốn chiếu ban đêm giữ lưu thông.' },
    ],
  },
  {
    id: 'task-rp-078',
    careerId: 'ky-su-cong-trinh-ngam-metro',
    careerTitle: 'Kỹ sư Công trình ngầm và Metro (Underground & Tunneling Engineer)',
    title: 'Thử vai Kỹ sư Metro: Giám sát quan trắc lún khi đào hầm qua dưới móng nhà cổ',
    scenario: 'Tuyến hầm Metro chuẩn bị đi ngang cách móng một khu tập thể cũ 6m bên dưới lòng đất có tầng cát pha nước ngầm. Nhiệm vụ của em là đảm bảo khu nhà bên trên tuyệt đối không bị nứt lún.',
    instructions: [
      'Giai đoạn 1: Gia cố nền đất yếu trước khi máy đào TBM tiến qua.',
      'Giai đoạn 2: Theo dõi hệ thống quan trắc lún tự động theo thời gian thực.',
      'Giai đoạn 3: Kích hoạt quy trình ứng phó khi chỉ số dịch chuyển chạm ngưỡng cảnh báo.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phòng ngừa mất ổn định tầng đất cát',
        description: 'Trước khi đầu khiên TBM đào tới khu vực nền đất cát yếu dưới khu nhà, em triển khai biện pháp địa kỹ thuật gì?',
        options: [
          { label: 'Khoan phụt vữa gia cố nền (Ground Improvement) và lắp đặt đủ các mốc đo lún trên tường nhà, đo mực nước ngầm trước khi đào qua', reasoning: 'Gia cố trước vùng đất yếu và có số liệu nền (Baseline) là bước bảo vệ chủ động bắt buộc.', outcome: 'Nền đất xung quanh móng khu tập thể tăng độ kết dính ổn định rõ rệt!', tone: 'positive', score: 3 },
          { label: 'Cứ đào thẳng qua thật nhanh hy vọng đất không kịp sụt', reasoning: 'Tầng cát bão hòa nước dễ bị cuốn trôi gây hố sụt (Sinkhole) cực kỳ nguy hiểm.', outcome: 'Mặt đường phía trên xuất hiện vết sụt lún bất ngờ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Xử lý khi cảm biến báo lún chạm ngưỡng vàng (5 mm)',
        description: 'Khi TBM đi tới giữa khu nhà, cảm biến nghiêng gắn trên tường nhà báo độ lún vừa chạm 5 mm (ngưỡng cảnh báo sớm, ngưỡng giới hạn là 10 mm). Em làm gì?',
        options: [
          { label: 'Điều chỉnh tăng nhẹ áp lực giữ gương đào trong buồng TBM và bơm vữa lấp đầy khe hở sau vỏ hầm (Backfill Grouting) ngay lập tức', reasoning: 'Bù áp lực gương và bơm vữa kịp thời ngăn khối đất phía trên tiếp tục dịch chuyển.', outcome: 'Độ lún dừng hẳn ở 5.8 mm và không tăng thêm trong suốt quá trình đào qua!', tone: 'positive', score: 3 },
          { label: 'Tắt thông báo của cảm biến để khỏi bị ban quản lý hỏi thăm', reasoning: 'Che giấu dấu hiệu sớm có thể dẫn đến nứt gãy nhà dân và sụp đổ uy tín dự án.', outcome: 'Vết nứt tường khu tập thể lan rộng vượt ngưỡng cho phép.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Minh bạch thông tin với cư dân',
        description: 'Người dân trong khu tập thể thấy máy móc đo đạc ngoài sân nên lo lắng hỏi thăm. Em trao đổi thế nào?',
        options: [
          { label: 'Giải thích rõ đây là hệ thống cảm biến giám sát bảo vệ an toàn ngôi nhà từng milimet 24/7 và công khai báo cáo kết quả hàng tuần cho tổ dân phố', reasoning: 'Sự hiện diện minh bạch và giải thích khoa học xóa tan tin đồn thất thiệt.', outcome: 'Người dân yên tâm sinh hoạt bình thường trong khi tàu Metro đào qua an toàn!', tone: 'positive', score: 3 },
          { label: 'Lẩn tránh không tiếp xúc với cư dân để đỡ phiền', reasoning: 'Sự mập mờ thông tin dễ khiến người dân hoang mang khiếu kiện.', outcome: 'Cư dân kéo ra phản đối làm gián đoạn công trường.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Biện pháp địa kỹ thuật phòng ngừa', description: 'Gia cố nền yếu và lập mốc đo lún chuẩn.' },
      { criterion: 'Phản ứng kịp thời với quan trắc', description: 'Điều chỉnh áp lực gương TBM và bơm vữa lấp khe.' },
      { criterion: 'Truyền thông an toàn cộng đồng', description: 'Minh bạch số liệu giúp người dân an tâm.' },
    ],
  },
  {
    id: 'task-rp-079',
    careerId: 'nguoi-sang-tao-noi-dung-da-nen-tang',
    careerTitle: 'Người sáng tạo nội dung đa nền tảng (Multi-platform Content Creator)',
    title: 'Thử vai Content Creator: Biến chủ đề Khoa học khô khan thành chuỗi video triệu view có tâm',
    scenario: 'Em điều hành kênh chia sẻ kiến thức STEM và hướng nghiệp cho học sinh cấp 3. Gần đây lượt xem tụt giảm vì video giảng dài dòng như đọc sách, trong khi bạn bè khuyên làm clip giật tít gây tranh cãi để câu view nhanh.',
    instructions: [
      'Giai đoạn 1: Giữ 3 giây đầu (Hook) cuốn hút bằng câu hỏi đời thực.',
      'Giai đoạn 2: Tái cấu trúc nội dung một lần sản xuất – đa nền tảng thông minh.',
      'Giai đoạn 3: Kiểm chứng thông tin khoa học chuẩn xác không câu view sai sự thật.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Sửa 5 giây mở đầu video',
        description: 'Video trước em mở đầu bằng: "Xin chào các bạn, hôm nay mình sẽ đọc khái niệm định luật nhiệt động lực học...". Hơn 70% người xem lướt qua ngay. Em đổi Hook thế nào?',
        options: [
          { label: 'Mở bằng tình huống tò mò gần gũi: "Vì sao chiếc tủ lạnh làm mát bên trong nhưng phía sau lại tỏa nhiệt nóng rực căn bếp?" kèm thí nghiệm trực quan', reasoning: 'Kích thích sự tò mò ngay bằng hiện tượng quen thuộc giúp giữ chân khán giả tự nhiên.', outcome: 'Tỷ lệ giữ chân qua 3 giây đầu nhảy vọt từ 28% lên 68%!', tone: 'positive', score: 3 },
          { label: 'Đặt tiêu đề giật gân bịa chuyện "Tủ lạnh phát nổ nếu mở cửa quá 3 giây"', reasoning: 'Câu view bằng thông tin sai sự thật làm mất hoàn toàn uy tín kênh giáo dục.', outcome: 'Bị cộng đồng chuyên môn phản ứng dữ dội và gắn cờ sai lệch thông tin.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chiến lược đa nền tảng hiệu quả',
        description: 'Sau khi quay một chủ đề phân tích sâu 10 phút cho YouTube, em điều chỉnh sang TikTok/Shorts và bài viết Facebook thế nào?',
        options: [
          { label: 'Tách 2–3 ý đắt giá nhất thành video dọc 60 giây có phụ đề rõ nét và chuyển bản tóm tắt trực quan thành bộ ảnh Carousel lưu lại học', reasoning: 'Mỗi nền tảng có thói quen xem khác nhau, cần biên tập lại nhịp điệu chứ không cắt ngang vô hồn.', outcome: 'Chuỗi nội dung đạt tổng 450.000 lượt xem tự nhiên và hàng nghìn lượt lưu lại ôn tập!', tone: 'positive', score: 3 },
          { label: 'Đăng nguyên xi video ngang 10 phút lên mọi nền tảng không phụ đề', reasoning: 'Video ngang chữ nhỏ trên màn hình dọc rất khó xem khi không bật loa.', outcome: 'Lượt xem trên nền tảng video ngắn lẹt đẹt vài trăm lượt.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kiểm chứng kiến thức trước khi đăng',
        description: 'Khi đang dựng video về điểm chuẩn đại học, em phát hiện một con số mình nhớ mang máng chưa chắc đúng 100%. Em làm gì?',
        options: [
          { label: 'Dừng lại tra cứu trực tiếp công bố chính thức của trường và gắn rõ nguồn tham khảo trên màn hình video', reasoning: 'Nội dung giáo dục chạm tới quyết định tương lai của hàng nghìn học sinh phải đặt độ chính xác lên hàng đầu.', outcome: 'Kênh được thầy cô và phụ huynh tin tưởng giới thiệu rộng rãi cho học sinh!', tone: 'positive', score: 3 },
          { label: 'Cứ đăng đại đi, sai thì xóa bình luận góp ý là xong', reasoning: 'Lan truyền sai thông tin tuyển sinh gây ảnh hưởng nặng tới kế hoạch của các bạn trẻ.', outcome: 'Khán giả mất niềm tin và hủy theo dõi kênh.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Kỹ thuật Hook mở đầu tự nhiên', description: 'Cuốn hút bằng câu hỏi thực tế, không giật tít bẩn.' },
      { criterion: 'Tư duy tái chế nội dung đa nền tảng', description: 'Tùy biến tỷ lệ khung hình, phụ đề và nhịp dựng.' },
      { criterion: 'Kiểm chứng sự thật nội dung', description: 'Trích dẫn nguồn chính thống rõ ràng.' },
    ],
  },
  {
    id: 'task-rp-080',
    careerId: 'dao-dien-nghe-thuat-art-director',
    careerTitle: 'Đạo diễn nghệ thuật (Art Director)',
    title: 'Thử vai Art Director: Định hướng mỹ thuật cho chiến dịch Tết ấm áp không sáo mòn',
    scenario: 'Một thương hiệu trà gia đình muốn làm chiến dịch phim ngắn và bộ ảnh Tết 2027. Khách hàng sợ lặp lại màu đỏ vàng rực rỡ sáo mòn giống hàng trăm quảng cáo khác ngoài thị trường.',
    instructions: [
      'Giai đoạn 1: Xây dựng Moodboard ý tưởng thị giác khác biệt mà vẫn đậm hồn Việt.',
      'Giai đoạn 2: Điều phối đồng bộ giữa bối cảnh, phục trang, ánh sáng và chữ viết.',
      'Giai đoạn 3: Bảo vệ ý tưởng nghệ thuật gắn với mục tiêu thương hiệu trước khách hàng.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tìm bảng màu và ngôn ngữ hình ảnh riêng',
        description: 'Làm sao để nhìn một khung hình biết ngay không khí sum vầy Tết Việt mà không lạm dụng đèn nháy đỏ chói?',
        options: [
          { label: 'Xây dựng bảng màu ấm lấy cảm hứng từ gốm men ngọc, gỗ cũ, nắng sớm ban mai qua hiên nhà và điểm xuyết sắc hoa đào/mai tự nhiên dịu mắt', reasoning: 'Sự tinh tế đến từ ánh sáng chân thực và chất liệu văn hóa Việt gần gũi thay vì nhồi nhét biểu tượng công nghiệp.', outcome: 'Moodboard tạo cảm giác bình yên sâu lắng khiến cả đội ngũ sáng tạo lẫn khách hàng đều xúc động!', tone: 'positive', score: 3 },
          { label: 'Chép nguyên bố cục một quảng cáo nước ngoài rồi dán thêm chữ Chúc Mừng Năm Mới', reasoning: 'Thiếu chiều sâu văn hóa bản địa và mất chất riêng của thương hiệu trà gia đình.', outcome: 'Khách hàng từ chối ngay bản phác thảo đầu tiên.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chỉ đạo bối cảnh quay tại phim trường',
        description: 'Khi kiểm tra trước giờ bấm máy, em phát hiện bộ phận bối cảnh đặt một chai nước nhựa hiện đại và đèn LED xanh lạnh ngay góc bàn trà cổ. Em điều chỉnh thế nào?',
        options: [
          { label: 'Yêu cầu dọn bỏ chi tiết lạc tông, thay bằng ấm đất nung thủ công và điều chỉnh đèn Key Light ấm 3200K chiếu xiên tạo chiều sâu khối', reasoning: 'Art Director chịu trách nhiệm từng chi tiết lọt vào khung hình phục vụ đúng cảm xúc câu chuyện.', outcome: 'Khung hình quay thô đã đẹp như tranh điện ảnh không cần chỉnh sửa hậu kỳ quá nhiều!', tone: 'positive', score: 3 },
          { label: 'Kệ luôn vì nghĩ khán giả bận xem diễn viên không để ý bàn trà', reasoning: 'Lỗi bối cảnh (Continuity & Props) phá vỡ sự chân thực của tác phẩm.', outcome: 'Khán giả bình luận chê sự cẩu thả trong chi tiết hình ảnh.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Phối hợp đa bộ phận hoàn thiện chiến dịch',
        description: 'Để bộ ảnh ngoài trời, video TVC và bao bì hộp quà Tết nói cùng một ngôn ngữ thị giác, em làm gì?',
        options: [
          { label: 'Chốt tài liệu Key Visual Master quy định rõ font chữ, tỷ lệ khoảng trắng, sắc độ màu và tổ chức họp tiền kỳ với Quay phim – Stylist – Thiết kế đồ họa', reasoning: 'Tính nhất quán thị giác (Visual Consistency) trên mọi điểm chạm tạo nên đẳng cấp chiến dịch.', outcome: 'Chiến dịch đạt giải thưởng Sáng tạo trẻ và giúp nhãn hàng bán hết hộp quà Tết sớm 2 tuần!', tone: 'positive', score: 3 },
          { label: 'Để mỗi nhóm tự chọn màu và kiểu chữ riêng theo sở thích', reasoning: 'Chiến dịch rời rạc khiến người xem không nhận ra các ấn phẩm thuộc cùng một thương hiệu.', outcome: 'Hiệu quả nhận diện thương hiệu bị phân tán.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy Moodboard & Bản sắc thị giác', description: 'Khai thác chất liệu văn hóa tinh tế, tránh sáo mòn.' },
      { criterion: 'Kỷ luật chi tiết khung hình', description: 'Kiểm soát đồng bộ ánh sáng, đạo cụ và phục trang.' },
      { criterion: 'Điều phối đồng nhất đa kênh', description: 'Giữ ngôn ngữ Key Visual xuyên suốt chiến dịch.' },
    ],
  },
];

export const DESIGN_MEDIA_LANGUAGE_ROLEPLAY_TASKS: CareerTask[] = SEEDS.map(buildRoleplayTask);
