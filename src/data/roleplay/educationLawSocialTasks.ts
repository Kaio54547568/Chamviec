import type { CareerTask } from '../../types/index.ts';
import { buildRoleplayTask, type RoleplayScenarioSeed } from './roleplayBuilder.ts';

const SEEDS: RoleplayScenarioSeed[] = [
  {
    id: 'task-rp-081',
    careerId: 'giao-vien-pho-thong-truyen-cam-hung',
    careerTitle: 'Giáo viên Phổ thông đổi mới phương pháp (High School Innovative Teacher)',
    title: 'Thử vai Giáo viên Đổi mới: Dạy bài Lịch sử bằng Dự án đóng vai thay vì học vẹt',
    scenario: 'Học sinh lớp 11 thường ngán môn Lịch sử vì phải nhớ nhiều mốc ngày tháng rời rạc. Em muốn thiết kế tiết học chủ đề Diên Hồng / Đổi mới theo phương pháp học qua dự án (PBL) trong 45 phút.',
    instructions: [
      'Giai đoạn 1: Thiết kế hoạt động khởi động biến học sinh thành người trong cuộc.',
      'Giai đoạn 2: Hỗ trợ các bạn học sinh rụt rè tham gia làm việc nhóm công bằng.',
      'Giai đoạn 3: Đánh giá tư duy phản biện thay vì chỉ chấm chép thuộc lòng.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Biến kiến thức khô khan thành vấn đề cần quyết định',
        description: 'Thay vì chiếu 30 slide đầy chữ về bối cảnh lịch sử, em mở đầu tiết học thế nào để cả lớp hào hứng?',
        options: [
          { label: 'Đưa ra tình huống nhập vai: "Nếu em là đại biểu tại Hội nghị trong bối cảnh đất nước đứng trước thử thách sống còn, em chọn phương án nào và vì sao?" kèm tài liệu nguồn ngắn', reasoning: 'Đặt học sinh vào bài toán ra quyết định giúp các em hiểu nguyên nhân – kết quả lịch sử sâu sắc thay vì học thuộc máy móc.', outcome: 'Cả lớp tranh luận sôi nổi, tự lật sách tìm dẫn chứng để bảo vệ quan điểm nhóm mình!', tone: 'positive', score: 3 },
          { label: 'Gọi 5 bạn lên bảng đọc thuộc lòng từng dòng sách giáo khoa', reasoning: 'Cách kiểm tra truyền thống tạo áp lực sợ hãi và không khơi gợi tư duy phân tích.', outcome: 'Không khí lớp học căng thẳng, học sinh cúi mặt né tránh ánh mắt giáo viên.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Quan sát nhóm làm việc chưa đều',
        description: 'Khi đi quanh lớp, em thấy một nhóm có 2 bạn hoạt ngôn làm hết, còn 2 bạn trầm tính ngồi im bấm bút. Em hỗ trợ thế nào?',
        options: [
          { label: 'Giao vai trò rõ trong mỗi nhóm (Tìm bằng chứng, Phản biện, Tóm tắt sơ đồ, Trình bày) và gợi mở hỏi riêng bạn trầm tính ý kiến của bạn ấy', reasoning: 'Phân vai cấu trúc (Structured Group Roles) đảm bảo mỗi học sinh đều có tiếng nói và đất thể hiện thế mạnh riêng.', outcome: 'Bạn học sinh trầm tính vẽ sơ đồ dòng thời gian cực rõ và tự tin đứng lên giới thiệu phần của mình!', tone: 'positive', score: 3 },
          { label: 'Mắng chung cả nhóm là lười biếng rồi trừ điểm đồng loạt', reasoning: 'Không giải quyết được động lực nhóm và làm bạn hướng nội càng thu mình lại.', outcome: 'Nhóm mất tinh thần và làm cho xong chuyện.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đánh giá công bằng và đọng lại bài học',
        description: '5 phút cuối giờ, em tổng kết và đánh giá bài học thế nào?',
        options: [
          { label: 'Chốt lại các mốc sự kiện cốt lõi từ chính ý kiến các nhóm, khen ngợi điểm sáng tạo và đặt 1 câu hỏi liên hệ bản thân hôm nay', reasoning: 'Hệ thống hóa kiến thức chuẩn xác sau hoạt động trải nghiệm giúp học sinh vừa vui vừa nắm chắc kiến thức thi cử.', outcome: 'Cuối kỳ điểm trung bình môn Lịch sử của lớp tăng rõ rệt và học sinh mong chờ tiết học mỗi tuần!', tone: 'positive', score: 3 },
          { label: 'Hết giờ thì bước ra khỏi lớp không tổng kết lại kiến thức trọng tâm', reasoning: 'Hoạt động sôi nổi nhưng thiếu phần chốt kiến thức chuẩn khiến học sinh không hệ thống được bài.', outcome: 'Học sinh nhớ trò chơi nhưng quên mất bài học lịch sử chính.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thiết kế học tập chủ động (PBL)', description: 'Biến bài học thành tình huống phân tích nguyên nhân.' },
      { criterion: 'Quản trị nhóm bao trùm', description: 'Giúp học sinh hướng nội có vai trò rõ ràng.' },
      { criterion: 'Tổng kết gắn thực tiễn & chuẩn kiến thức', description: 'Chốt chắc nội dung sau hoạt động trải nghiệm.' },
    ],
  },
  {
    id: 'task-rp-082',
    careerId: 'chuyen-vien-tu-van-tam-ly-hoc-duong',
    careerTitle: 'Chuyên viên Tư vấn tâm lý học đường (School Counselor)',
    title: 'Thử vai Tâm lý Học đường: Đồng hành cùng học sinh lớp 12 khủng hoảng áp lực chọn ngành',
    scenario: 'Một học sinh lớp 12 gõ cửa phòng tham vấn tâm lý trong trạng thái mất ngủ nhiều tuần, bật khóc vì ba mẹ ép thi ngành Y trong khi bạn sợ máu và yêu thích thiết kế đồ họa.',
    instructions: [
      'Giai đoạn 1: Tạo không gian an toàn, lắng nghe không phán xét và bảo mật thông tin.',
      'Giai đoạn 2: Sàng lọc dấu hiệu sức khỏe tâm thần cần phối hợp chuyên sâu.',
      'Giai đoạn 3: Làm cầu nối đối thoại lành mạnh giữa học sinh và phụ huynh.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phản ứng đầu tiên khi học sinh bật khóc',
        description: 'Bạn học sinh nghẹn ngào: "Chắc em vô dụng lắm, không dám cãi lời ba mẹ nhưng học sinh học là em buồn nôn và mất ngủ suốt". Em đáp lại thế nào?',
        options: [
          { label: 'Lắng nghe trọn vẹn, công nhận cảm xúc mệt mỏi của bạn là hoàn toàn dễ hiểu, cam kết giữ kín buổi trò chuyện theo nguyên tắc bảo mật tham vấn', reasoning: 'Lắng nghe thấu cảm (Active Listening) giúp học sinh giải tỏa áp lực trước khi bàn đến giải pháp hướng nghiệp.', outcome: 'Bạn học sinh bình tĩnh lại, chia sẻ thật những bức tranh bạn tự vẽ giấu trong cặp!', tone: 'positive', score: 3 },
          { label: 'Ngắt lời ngay: "Ba mẹ nuôi ăn học thì phải nghe lời chứ, ngành Y sau này giàu lắm!"', reasoning: 'Phán xét và áp đặt làm đóng sập cánh cửa lòng tin của học sinh đang tổn thương.', outcome: 'Học sinh im lặng xin về lớp và không bao giờ quay lại phòng tham vấn nữa.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Đánh giá an toàn tâm lý học sinh',
        description: 'Bạn kể thêm rằng gần đây hay thấy bế tắc, chán ăn và từng có lúc nghĩ tiêu cực về bản thân. Em thực hiện nguyên tắc đạo đức tham vấn nào?',
        options: [
          { label: 'Hỏi thăm nhẹ nhàng mức độ an toàn bản thân, đánh giá nguy cơ và trao đổi rõ với bạn về việc kết nối bác sĩ/chuyên gia tâm lý lâm sàng cùng sự đồng hành của gia đình nếu có rủi ro an toàn', reasoning: 'Bảo mật tham vấn luôn đi kèm ngoại lệ bảo vệ tính mạng và an toàn người được tham vấn.', outcome: 'Xác nhận bạn chưa có hành vi tự hại nhưng cần lịch ngủ nghỉ và trị liệu giảm căng thẳng kịp thời!', tone: 'positive', score: 3 },
          { label: 'Kể chuyện riêng của bạn ấy cho các bạn cùng lớp và đăng lên nhóm giáo viên bàn tán', reasoning: 'Làm lộ bí mật cá nhân gây sang chấn tâm lý và vi phạm đạo đức nghề tham vấn nghiêm trọng.', outcome: 'Học sinh bị bạn bè trêu chọc và rơi vào trầm cảm nặng hơn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kết nối cuộc đối thoại với phụ huynh',
        description: 'Với sự đồng ý của học sinh, em tổ chức buổi trao đổi cùng ba mẹ bạn ấy như thế nào?',
        options: [
          { label: 'Giúp ba mẹ nhìn thấy nỗi lo thật sự của con, chia sẻ dữ liệu năng lực thiết kế – cơ hội nghề nghiệp thực tế và gợi ý hướng trung hòa (như Thiết kế truyền thông y khoa hoặc Thiết kế UI/UX bài bản)', reasoning: 'Chuyển hóa xung đột thành tìm hiểu thông tin khách quan giúp phụ huynh an tâm về tương lai con.', outcome: 'Ba mẹ xúc động ôm con xin lỗi vì đã ép quá mức và đồng ý cho con theo đuổi ngành Thiết kế có lộ trình rõ ràng!', tone: 'positive', score: 3 },
          { label: 'Chỉ trích ba mẹ bạn ấy trước mặt con là phụ huynh bảo thủ', reasoning: 'Gây đối đầu khiến phụ huynh phòng thủ và cấm con gặp chuyên viên tâm lý.', outcome: 'Mối quan hệ gia đình càng căng thẳng hơn.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Lắng nghe thấu cảm không phán xét', description: 'Tạo không gian an toàn tâm lý và tôn trọng.' },
      { criterion: 'Đạo đức bảo mật & Sàng lọc an toàn', description: 'Giữ bí mật riêng tư nhưng bảo vệ an toàn khi có nguy cơ.' },
      { criterion: 'Hòa giải cầu nối gia đình – học sinh', description: 'Giúp cha mẹ và con cái lắng nghe nhau bằng dữ liệu.' },
    ],
  },
  {
    id: 'task-rp-083',
    careerId: 'chuyen-gia-cong-nghe-giao-duc-edtech',
    careerTitle: 'Chuyên gia Công nghệ Giáo dục (EdTech Product Specialist)',
    title: 'Thử vai EdTech: Cải tiến lớp học trực tuyến để học sinh vùng xa không bị bỏ lại',
    scenario: 'Ứng dụng luyện tập tương tác của công ty đạt kết quả tốt ở thành phố lớn, nhưng khi triển khai thử nghiệm tại 5 trường miền núi thì học sinh không mở được bài tập video nặng và giáo viên lúng túng.',
    instructions: [
      'Giai đoạn 1: Khảo sát thực tế hạ tầng thiết bị và đường truyền tại trường vùng xa.',
      'Giai đoạn 2: Thiết kế trải nghiệm học tập nhẹ (Low-bandwidth) và đồng bộ offline.',
      'Giai đoạn 3: Hỗ trợ tập huấn giáo viên sử dụng công nghệ phục vụ sư phạm.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khảo sát rào cản thực tế',
        description: 'Đến trường vùng cao khảo sát, em thấy đường truyền Internet trường hay chập chờn và nhiều gia đình chỉ có 1 chiếc điện thoại cũ dùng chung buổi tối.',
        options: [
          { label: 'Bổ sung chế độ học tiết kiệm dữ liệu (văn bản/ảnh SVG nhẹ thay video 4K) và cho phép tải sẵn gói bài tập về máy để làm không cần mạng', reasoning: 'Công nghệ giáo dục tốt phải thích nghi với hạ tầng người học thay vì chỉ phục vụ máy xịn cáp quang.', outcome: 'Dung lượng mỗi bài học giảm từ 120 MB xuống chỉ còn 2.5 MB — mở tức thì trên sóng 3G!', tone: 'positive', score: 3 },
          { label: 'Yêu cầu nhà trường tự mua thêm cáp quang tốc độ cao và phát iPad cho từng em', reasoning: 'Hoàn toàn vượt quá điều kiện ngân sách thực tế của địa phương.', outcome: 'Dự án bị xếp xó ngay sau buổi khảo sát.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Thiết kế tính năng cho giáo viên bận rộn',
        description: 'Thầy cô phản ánh mất 2 tiếng mỗi tối chỉ để nhập từng câu hỏi trắc nghiệm vào hệ thống mới.',
        options: [
          { label: 'Xây dựng công cụ chuyển nhanh từ file Word/PDF đề thi có sẵn thành bài tập tương tác và tự chấm thống kê lỗi sai hay gặp của cả lớp', reasoning: 'EdTech thành công khi giải phóng thời gian hành chính cho giáo viên để thầy cô tập trung dạy học.', outcome: 'Thời gian chuẩn bị bài của thầy cô giảm từ 2 tiếng xuống còn 10 phút!', tone: 'positive', score: 3 },
          { label: 'Bắt thầy cô tự học gõ code Markdown phức tạp để nhập bài', reasoning: 'Tạo thêm gánh nặng công nghệ khiến giáo viên ngại sử dụng.', outcome: '90% giáo viên quay về dùng phấn bảng và giấy in như cũ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đánh giá tác động học tập thực sự',
        description: 'Sau 1 học kỳ, làm sao biết sản phẩm EdTech thực sự giúp học sinh tiến bộ chứ không chỉ gây nghiện bấm màn hình?',
        options: [
          { label: 'Đo tỷ lệ học sinh nắm vững các khái niệm khó trước và sau học kết hợp phỏng vấn giáo viên về sự tự tin của học sinh yếu', reasoning: 'Thước đo tối thượng của EdTech là tiến bộ sư phạm thực chất (Learning Outcomes), không phải chỉ thời gian dán mắt vào màn hình.', outcome: 'Nhóm học sinh trung bình – yếu cải thiện điểm kiểm tra giữa kỳ thêm 22%!', tone: 'positive', score: 3 },
          { label: 'Cài thật nhiều vòng quay may mắn và hiệu ứng cày cấp để ép học sinh mở app 3 tiếng/ngày', reasoning: 'Game hóa quá đà biến việc học thành cày điểm mệt mỏi.', outcome: 'Học sinh bấm bừa đáp án cho nhanh lấy điểm thưởng.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thiết kế bao trùm hạ tầng thấp', description: 'Tối ưu dung lượng nhẹ và hỗ trợ offline.' },
      { criterion: 'Giảm tải cho giáo viên', description: 'Tự động hóa khâu nhập liệu và thống kê lỗi học sinh.' },
      { criterion: 'Đặt hiệu quả học tập lên đầu', description: 'Đo tiến bộ kiến thức thực chất thay vì thời gian online.' },
    ],
  },
  {
    id: 'task-rp-084',
    careerId: 'giao-vien-giao-duc-dac-biet',
    careerTitle: 'Giáo viên Giáo dục đặc biệt (Special Education Teacher)',
    title: 'Thử vai Giáo dục Đặc biệt: Xây dựng kế hoạch IEP cho trẻ rối loạn phổ tự kỷ hòa nhập',
    scenario: 'Bé Minh 7 tuổi có rối loạn phổ tự kỷ nhẹ mới vào học lớp 1 hòa nhập. Bé rất nhạy cảm với tiếng chuông trường ồn ào và thường bịt tai chạy khỏi chỗ ngồi khi giờ ra chơi bắt đầu.',
    instructions: [
      'Giai đoạn 1: Quan sát nguyên nhân giác quan thay vì gắn nhãn "bé hư quậy phá".',
      'Giai đoạn 2: Thiết kế kế hoạch giáo dục cá nhân (IEP) và lịch trình trực quan.',
      'Giai đoạn 3: Phối hợp phụ huynh và bạn cùng lớp tạo môi trường bao dung.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Hiểu hành vi của trẻ qua lăng kính giác quan',
        description: 'Mỗi lần tiếng chuông reng ầm ĩ hoặc cả lớp đồng loạt reo hò, Minh bịt tai khóc thét. Một số người nghĩ bé cố tình làm loạn. Em nhận định thế nào?',
        options: [
          { label: 'Nhận diện bé bị quá tải thính giác (Sensory Overload) và chuẩn bị góc yên tĩnh cùng tai nghe chống ồn nhẹ hoặc thẻ báo trước giờ chuyển tiết', reasoning: 'Hành vi chạy trốn là cách trẻ tự bảo vệ hệ thần kinh trước âm thanh quá ngưỡng chịu đựng.', outcome: 'Khi có thẻ hình báo trước 2 phút và góc nghỉ êm, Minh không còn hoảng loạn chạy ra ngoài!', tone: 'positive', score: 3 },
          { label: 'Phạt đứng góc lớp mỗi lần bé bịt tai khóc', reasoning: 'Trừng phạt hành vi phản ứng giác quan làm trẻ hoảng sợ trường học nặng hơn.', outcome: 'Bé khóc dữ dội mỗi sáng không chịu bước vào cổng trường.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Giao tiếp hỗ trợ bằng hình ảnh (Visual Schedule)',
        description: 'Minh hiểu hình ảnh rất nhanh nhưng hay lúng túng khi cô giáo dặn dò bằng lời nói dài liên tục. Em hỗ trợ bé thế nào trên bàn học?',
        options: [
          { label: 'Dán dải lịch trình bằng thẻ hình ảnh trực quan (Visual Schedule) 3 bước đơn giản trên góc bàn để bé biết việc đang làm và việc tiếp theo', reasoning: 'Tính dự báo rõ ràng qua hình ảnh giúp trẻ giảm lo âu và tự lập từng bước.', outcome: 'Minh tự lấy đúng vở toán và hoàn thành bài tập theo thẻ hình rất tập trung!', tone: 'positive', score: 3 },
          { label: 'Nói nhanh liên tiếp 5 mệnh lệnh một lúc và quát to hơn khi bé chưa làm kịp', reasoning: 'Tăng âm lượng và tốc độ lời nói làm quá tải xử lý ngôn ngữ của trẻ.', outcome: 'Bé đơ người không thực hiện được bước nào.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Xây dựng vòng tay bạn bè hòa nhập',
        description: 'Làm sao để các bạn lớp 1 khác hiểu và chơi hòa đồng với Minh thay vì trêu chọc sự khác biệt?',
        options: [
          { label: 'Kể câu chuyện nhẹ nhàng về "mỗi bạn có siêu năng lực và điểm nhạy cảm riêng", tổ chức trò chơi ghép hình theo sở thích của Minh để các bạn chơi chung', reasoning: 'Giáo dục sự thấu cảm sớm cho cả lớp giúp trẻ đặc biệt thực sự hòa nhập hạnh phúc.', outcome: 'Nhiều bạn xung phong làm "bạn đồng hành" hướng dẫn Minh xếp hàng rất đáng yêu!', tone: 'positive', score: 3 },
          { label: 'Tách riêng Minh ngồi một góc cuối lớp cô lập không cho nói chuyện với ai', reasoning: 'Cách ly hoàn toàn đi ngược mục tiêu giáo dục hòa nhập.', outcome: 'Bé thu mình và mất cơ hội học kỹ năng xã hội.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thấu hiểu nhu cầu giác quan của trẻ', description: 'Phân biệt quá tải thính giác với hành vi chống đối.' },
      { criterion: 'Ứng dụng công cụ hỗ trợ trực quan IEP', description: 'Biết dùng Visual Schedule và chia nhỏ nhiệm vụ.' },
      { criterion: 'Xây dựng lớp học hòa nhập nhân ái', description: 'Kết nối phụ huynh và bạn bè đồng hành.' },
    ],
  },
  {
    id: 'task-rp-085',
    careerId: 'luat-su-tranh-tung-toa-an',
    careerTitle: 'Luật sư tranh tụng tòa án (Trial Lawyer / Litigator)',
    title: 'Thử vai Luật sư Tranh tụng: Bảo vệ doanh nghiệp khởi nghiệp trước vụ kiện hợp đồng phần mềm',
    scenario: 'Một startup phần mềm (thân chủ của em) bị đối tác kiện đòi bồi thường 2 tỷ đồng vì cho rằng startup giao app trễ 3 tuần. Tuy nhiên, trong email trao đổi có bằng chứng bên đối tác đã đổi yêu cầu tính năng tới 4 lần giữa chừng.',
    instructions: [
      'Giai đoạn 1: Tập hợp và lập vi bằng chứng cứ điện tử hợp pháp.',
      'Giai đoạn 2: Xây dựng lập luận phản tố dựa trên điều khoản hợp đồng và sự kiện thực tế.',
      'Giai đoạn 3: Cân nhắc phương án hòa giải có lợi nhất cho thân chủ trước khi ra tòa.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Thu thập chứng cứ điện tử hợp lệ',
        description: 'Startup chỉ có các tin nhắn Zalo và email trao đổi việc đổi tính năng. Để chứng cứ này được Tòa án chấp nhận, em hướng dẫn thân chủ làm gì?',
        options: [
          { label: 'Phối hợp Thừa phát lại lập Vi bằng ghi nhận nguyên vẹn nội dung email, tin nhắn xác nhận thay đổi yêu cầu và nhật ký hệ thống quản lý dự án theo dòng thời gian', reasoning: 'Ảnh chụp màn hình rời rạc dễ bị bác bỏ hoặc tranh cãi chỉnh sửa; Vi bằng kèm dữ liệu gốc bảo đảm giá trị chứng minh trước tòa.', outcome: 'Bộ chứng cứ điện tử được lập chặt chẽ, chứng minh rõ 3 tuần kéo dài là do bổ sung yêu cầu mới!', tone: 'positive', score: 3 },
          { label: 'Tự cắt ghép vài dòng tin nhắn có lợi rồi in ra giấy A4 không ngày tháng', reasoning: 'Làm sai lệch chứng cứ là vi phạm nghiêm trọng đạo đức luật sư và pháp luật tố tụng.', outcome: 'Chứng cứ bị luật sư đối phương bác bỏ ngay tại phiên đối chất.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Trình bày lập luận pháp lý mạch lạc',
        description: 'Hợp đồng gốc quy định: "Mọi thay đổi phạm vi công việc (Change Request) sẽ cộng thêm thời gian tương ứng vào mốc bàn giao". Em lập luận thế nào?',
        options: [
          { label: 'Chứng minh thân chủ đã hoàn thành phần cốt lõi đúng hạn, thời gian tăng thêm phát sinh hợp pháp từ 4 lần yêu cầu bổ sung của nguyên đơn nên không có lỗi chậm tiến độ', reasoning: 'Kết hợp chặt chẽ điều khoản hợp đồng (Cơ sở pháp lý) + chuỗi Vi bằng thời gian (Cơ sở thực tế).', outcome: 'Hội đồng xét xử ghi nhận lập luận sắc bén và bác yêu cầu phạt 2 tỷ vô lý của nguyên đơn!', tone: 'positive', score: 3 },
          { label: 'Lớn tiếng công kích cá nhân giám đốc bên nguyên đơn ngay tại phòng xử', reasoning: 'Công kích cá nhân thiếu căn cứ làm mất hình ảnh chuyên nghiệp và bị chủ tọa nhắc nhở.', outcome: 'Lập luận bị phân tán, không làm rõ được bản chất hợp đồng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tư vấn chiến lược hòa giải thông minh',
        description: 'Sau khi thấy bất lợi, bên nguyên đơn đề nghị thương lượng rút đơn kiện nếu startup hỗ trợ bảo trì thêm 2 tháng để cả hai kịp ra mắt sản phẩm. Em khuyên thân chủ sao?',
        options: [
          { label: 'Phân tích lợi – hại: nếu hòa giải thành (bằng văn bản công nhận của Tòa), startup vừa không mất tiền phạt vừa tiết kiệm hàng năm trời theo đuổi kiện tụng và giữ được doanh thu hợp đồng', reasoning: 'Luật sư giỏi đặt lợi ích kinh doanh lâu dài và sự bình yên phát triển của thân chủ lên trên việc thắng thua cảm tính.', outcome: 'Hai bên ký thỏa thuận hòa giải thành, startup tiếp tục phát triển và gọi vốn thành công!', tone: 'positive', score: 3 },
          { label: 'Xúi thân chủ kéo dài kiện tụng thêm 3 năm cho bõ ghét dù startup sắp cạn tiền vận hành', reasoning: 'Đẩy thân chủ vào cuộc chiến pháp lý tốn kém không cần thiết.', outcome: 'Startup kiệt quệ thời gian và dòng tiền vì vụ kiện kéo dài.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Chuẩn hóa chứng cứ điện tử hợp pháp', description: 'Biết lập Vi bằng bảo toàn chuỗi thời gian.' },
      { criterion: 'Tư duy tranh tụng gắn điều khoản hợp đồng', description: 'Lập luận điềm tĩnh bằng lý lẽ và bằng chứng.' },
      { criterion: 'Tầm nhìn giải quyết tranh chấp thực tiễn', description: 'Biết chọn hòa giải bảo vệ lợi ích thân chủ.' },
    ],
  },
  {
    id: 'task-rp-086',
    careerId: 'chuyen-vien-phap-che-doanh-nghiep',
    careerTitle: 'Chuyên viên Pháp chế doanh nghiệp (In-house Legal Counsel)',
    title: 'Thử vai Pháp chế Doanh nghiệp: Rà soát hợp đồng phần mềm AI & Bảo vệ dữ liệu cá nhân',
    scenario: 'Bộ phận Kinh doanh chuẩn bị ký hợp đồng bán phần mềm chăm sóc khách hàng cho một chuỗi phòng khám tư nhân. Họ giục em ký duyệt nhanh hợp đồng mẫu dài 12 trang trong buổi chiều.',
    instructions: [
      'Giai đoạn 1: Rà soát điều khoản trách nhiệm bồi thường không giới hạn và sở hữu trí tuệ.',
      'Giai đoạn 2: Kiểm tra tuân thủ quy định bảo vệ dữ liệu cá nhân nhạy cảm (hồ sơ y tế).',
      'Giai đoạn 3: Đàm phán điều khoản cân bằng giúp kinh doanh chốt đơn an toàn.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Soi "bẫy pháp lý" trong hợp đồng đối tác gửi',
        description: 'Ở trang 9, đối tác chèn điều khoản: "Nhà cung cấp chịu bồi thường toàn bộ mọi thiệt hại gián tiếp không giới hạn kể cả do lỗi vận hành của nhân viên phòng khám". Em xử lý sao?',
        options: [
          { label: 'Đánh dấu đỏ sửa lại: giới hạn mức bồi thường tối đa bằng giá trị hợp đồng và loại trừ lỗi phát sinh từ phía người dùng của đối tác', reasoning: 'Điều khoản bồi thường vô hạn có thể khiến công ty phá sản chỉ vì một sự cố nhỏ.', outcome: 'Ban giám đốc giật mình cảm ơn pháp chế đã soi ra rủi ro chí mạng trước khi đặt bút ký!', tone: 'positive', score: 3 },
          { label: 'Ký duyệt luôn cho đội Sale đạt KPI tháng này', reasoning: 'Ký hợp đồng bất lợi đặt toàn bộ doanh nghiệp vào rủi ro pháp lý khổng lồ.', outcome: 'Khi phòng khám tự làm lộ mật khẩu, công ty bị kiện đòi bồi thường gấp 10 lần tiền bán phần mềm.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Bảo vệ dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP',
        description: 'Phần mềm sẽ lưu số điện thoại và lịch hẹn khám của bệnh nhân. Pháp chế cần bổ sung phụ lục gì?',
        options: [
          { label: 'Bổ sung Thỏa thuận xử lý dữ liệu (DPA) phân định rõ Bên Kiểm soát – Bên Xử lý dữ liệu, mã hóa dữ liệu nhạy cảm và cấm dùng dữ liệu bệnh nhân để huấn luyện AI trái phép', reasoning: 'Thông tin sức khỏe là dữ liệu cá nhân nhạy cảm được pháp luật bảo vệ rất nghiêm ngặt.', outcome: 'Hợp đồng tuân thủ trọn vẹn quy định bảo vệ dữ liệu cá nhân Việt Nam!', tone: 'positive', score: 3 },
          { label: 'Cho phép công ty tự do lấy số điện thoại bệnh nhân đem bán cho bên quảng cáo khác', reasoning: 'Vi phạm pháp luật hình sự và hành chính về mua bán dữ liệu cá nhân.', outcome: 'Bị xử phạt nặng và mất toàn bộ uy tín công nghệ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Trở thành đối tác giải pháp cho đội Kinh doanh',
        description: 'Đội Sale lo lắng sửa hợp đồng nhiều quá sẽ làm khách hàng bỏ đi. Em hỗ trợ họ thế nào?',
        options: [
          { label: 'Gửi sẵn bản giải thích ngắn gọn 3 gạch đầu dòng thân thiện để đội Sale đàm phán mượt mà theo nguyên tắc công bằng cho cả hai bên', reasoning: 'Pháp chế hiện đại không chỉ nói "Không", mà đưa ra phương án thay thế khả thi giúp thương vụ thành công an toàn.', outcome: 'Đối tác đồng ý ký bản sửa đổi cân bằng chỉ sau 1 ngày đàm phán!', tone: 'positive', score: 3 },
          { label: 'Gửi email quát đội Sale và từ chối nói chuyện với khách hàng', reasoning: 'Gây đứt gãy phối hợp nội bộ công ty.', outcome: 'Hợp đồng bị treo vô thời hạn.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nhận diện rủi ro trách nhiệm hợp đồng', description: 'Kiểm soát trần bồi thường và phạm vi lỗi.' },
      { criterion: 'Tuân thủ bảo vệ dữ liệu cá nhân', description: 'Áp dụng chuẩn DPA cho dữ liệu nhạy cảm.' },
      { criterion: 'Tư duy Pháp chế đồng hành kinh doanh', description: 'Đưa giải pháp đàm phán hài hòa hai bên.' },
    ],
  },
  {
    id: 'task-rp-087',
    careerId: 'chuyen-vien-so-huu-tri-tue-sang-che',
    careerTitle: 'Chuyên viên Sở hữu trí tuệ và Sáng chế (Patent & IP Attorney)',
    title: 'Thử vai Sở hữu trí tuệ: Bảo hộ sáng chế máy thu gom rác sông cho nhóm sinh viên',
    scenario: 'Một nhóm sinh viên chế tạo thành công hệ thống băng tải thu gom rác nổi tự động chạy năng lượng mặt trời và chuẩn bị mang đi dự thi triển lãm công khai tuần tới nhưng chưa nộp đơn bảo hộ sáng chế.',
    instructions: [
      'Giai đoạn 1: Ngăn ngừa mất "tính mới" (Novelty) do công bố công khai trước khi nộp đơn.',
      'Giai đoạn 2: Tra cứu tình trạng kỹ thuật (Prior Art) xem giải pháp có trùng sáng chế cũ không.',
      'Giai đoạn 3: Phân tách bảo hộ nhãn hiệu, kiểu dáng và giải pháp kỹ thuật.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Cảnh báo gấp trước ngày triển lãm',
        description: 'Nhóm định đăng toàn bộ bản vẽ chi tiết kỹ thuật lên báo và trưng bày công khai vào thứ 7 này trước khi làm thủ tục sở hữu trí tuệ. Em khuyên gì?',
        options: [
          { label: 'Khuyên nhóm nộp ngay đơn đăng ký Sáng chế / Giải pháp hữu ích tại Cục SHTT để lấy ngày ưu tiên TRƯỚC khi trưng bày hay đăng báo chi tiết kỹ thuật', reasoning: 'Công bố công khai bản chất kỹ thuật trước ngày nộp đơn làm mất "tính mới" khiến sáng chế không thể được cấp bằng nữa.', outcome: 'Nhóm kịp nộp hồ sơ lấy số đơn ưu tiên trước triển lãm 2 ngày!', tone: 'positive', score: 3 },
          { label: 'Khuyên cứ công bố hết bản vẽ lên mạng trước cho nổi tiếng rồi vài năm sau đăng ký cũng được', reasoning: 'Đánh mất vĩnh viễn quyền độc quyền sáng chế cho chính tác giả.', outcome: 'Một công ty khác sao chép bản vẽ và nhóm không thể bảo vệ được quyền lợi.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Tra cứu sáng chế đã có (Prior Art Search)',
        description: 'Khi tra cứu cơ sở dữ liệu sáng chế quốc tế (WIPO/Espacenet), em phát hiện cơ cấu băng tải thường đã có từ 20 năm trước, điểm khác biệt duy nhất của nhóm là bộ cảm biến và cánh gạt chống kẹt bèo tây.',
        options: [
          { label: 'Tập trung viết yêu cầu bảo hộ (Claims) vào đúng cơ cấu cánh gạt chống kẹt và hệ thống tách rác đặc thù có tính mới – sáng tạo thực sự', reasoning: 'Viết Claims quá rộng đụng bằng cũ sẽ bị bác; viết trúng điểm cải tiến mới giúp tăng khả năng được cấp bằng.', outcome: 'Bản mô tả sáng chế sắc nét, chứng minh rõ giải pháp kỹ thuật vượt trội!', tone: 'positive', score: 3 },
          { label: 'Bỏ qua tra cứu, viết đại là nhóm tự phát minh ra cả con tàu và băng tải từ số 0', reasoning: 'Thẩm định viên Cục SHTT sẽ từ chối ngay vì thiếu tính mới.', outcome: 'Đơn bị từ chối cấp bằng sau 18 tháng chờ đợi.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chiến lược bảo hộ toàn diện',
        description: 'Ngoài cơ cấu máy bên trong, nhóm còn đặt tên thương hiệu rất hay và vỏ máy hình dáng đẹp. Em tư vấn đăng ký thêm gì?',
        options: [
          { label: 'Đăng ký bảo hộ Nhãn hiệu cho tên gọi/logo sản phẩm và Kiểu dáng công nghiệp cho hình dáng bên ngoài song song với Giải pháp hữu ích', reasoning: 'Kết hợp nhiều tầng quyền sở hữu trí tuệ tạo hàng rào bảo vệ thương mại vững chắc.', outcome: 'Nhóm sinh viên gọi vốn thành công từ quỹ xanh nhờ hồ sơ SHTT bài bản!', tone: 'positive', score: 3 },
          { label: 'Bảo nhóm không cần bảo hộ tên thương hiệu, ai thích lấy dùng chung cho vui', reasoning: 'Rủi ro bị đối thủ đăng ký trước tên thương hiệu (Brand Squatting).', outcome: 'Nhóm mất quyền dùng chính tên sản phẩm mình đặt ra.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Bảo vệ tính mới trước khi công bố', description: 'Nắm chắc nguyên tắc ngày nộp đơn ưu tiên.' },
      { criterion: 'Kỹ năng tra cứu Prior Art & viết Claims', description: 'Định vị chính xác điểm cải tiến kỹ thuật mới.' },
      { criterion: 'Tư duy bảo hộ đa tầng SHTT', description: 'Phối hợp Sáng chế, Nhãn hiệu và Kiểu dáng.' },
    ],
  },
  {
    id: 'task-rp-088',
    careerId: 'chuyen-vien-tham-van-tam-ly-ca-nhan',
    careerTitle: 'Chuyên viên Tham vấn tâm lý cá nhân và gia đình (Counseling Psychologist)',
    title: 'Thử vai Tham vấn Tâm lý: Hỗ trợ sinh viên năm nhất vượt qua cú sốc thích nghi và cô đơn',
    scenario: 'Một tân sinh viên từ tỉnh lẻ mới lên thành phố học đại học 2 tháng rơi vào trạng thái thu mình, sợ vào giảng đường, luôn thấy bản thân kém cỏi hơn bạn bè thành phố.',
    instructions: [
      'Giai đoạn 1: Xây dựng liên minh trị liệu tin cậy, bình thường hóa cảm xúc chuyển tiếp.',
      'Giai đoạn 2: Giúp thân chủ nhận diện các bẫy tư duy tiêu cực (Cognitive Distortions).',
      'Giai đoạn 3: Cùng thân chủ thiết kế các bước hành động nhỏ vừa sức.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tiếp nhận cảm xúc sốc môi trường mới',
        description: 'Bạn sinh viên nói: "Em thấy ai ở đây cũng giỏi tiếng Anh và tự tin, chắc em không thuộc về đại học này đâu". Em phản hồi thế nào?',
        options: [
          { label: 'Lắng nghe đồng cảm và giúp bạn thấy cảm giác choáng ngợp trong 2 tháng đầu chuyển môi trường là phản ứng thích nghi bình thường mà rất nhiều bạn trẻ đều trải qua', reasoning: 'Bình thường hóa (Normalizing) giúp thân chủ bớt tự trách mình yếu kém bất thường.', outcome: 'Bạn thở phào nhẹ nhõm vì lần đầu cảm thấy có người hiểu mình mà không chê cười!', tone: 'positive', score: 3 },
          { label: 'Nói vội: "Nghĩ nhiều làm gì cho mệt, có thế thôi mà cũng buồn!"', reasoning: 'Phủ nhận cảm xúc khiến thân chủ cảm thấy bị coi thường và khép lòng hơn.', outcome: 'Bạn sinh viên im lặng nhìn xuống đất và kết thúc buổi hẹn sớm.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Gỡ bỏ tư duy "tất cả hoặc không có gì"',
        description: 'Bạn ấy cho rằng vì một bài thuyết trình tuần trước bị run giọng nên "cả 4 năm đại học coi như hỏng bét". Em đồng hành cùng bạn nhận diện điều gì?',
        options: [
          { label: 'Đặt câu hỏi gợi mở giúp bạn nhìn lại những điểm mạnh có thật (chăm chỉ, tự lập, điểm thi đầu vào cao) và tách một trải nghiệm vấp ngã khỏi giá trị toàn bộ con người bạn', reasoning: 'Kỹ thuật tái cấu trúc nhận thức (CBT) giúp thân chủ tự nhìn ra bằng chứng khách quan thay vì áp đặt lời khuyên.', outcome: 'Bạn ấy mỉm cười nhận ra mình đã tự khắt khe quá mức trong khi bạn bè cùng nhóm thực ra rất quý sự chăm chỉ của mình!', tone: 'positive', score: 3 },
          { label: 'Đồng tình rằng đúng là thuyết trình run thì khó thành công được', reasoning: 'Củng cố thêm niềm tin tiêu cực sai lệch cho thân chủ.', outcome: 'Mức độ lo âu xã hội của bạn tăng nặng hơn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đặt mục tiêu nhỏ tuần tới',
        description: 'Thay vì ép bạn phải đứng trước hội trường 300 người ngay ngày mai, em cùng bạn thống nhất bước nhỏ nào?',
        options: [
          { label: 'Cùng bạn chọn một hành động an toàn vừa sức tuần này, như chủ động hỏi bài một bạn ngồi cạnh hoặc tham gia một CLB sở thích nhỏ dưới 15 người', reasoning: 'Thành công nhỏ liên tiếp (Graded Exposure) xây lại sự tự tin bền vững.', outcome: 'Ba tuần sau bạn vui vẻ khoe đã kết được 3 người bạn thân cùng nhóm học!', tone: 'positive', score: 3 },
          { label: 'Bắt bạn ngày mai phải đăng ký làm MC sự kiện toàn trường ngay', reasoning: 'Nhảy cóc quá ngưỡng chịu đựng dễ gây hoảng loạn và thụt lùi.', outcome: 'Bạn sợ hãi trốn tiết suốt cả tuần sau đó.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thấu cảm và bình thường hóa cảm xúc', description: 'Tạo cảm giác được lắng nghe an toàn.' },
      { criterion: 'Kỹ thuật đặt câu hỏi gợi mở', description: 'Giúp thân chủ tự nhận diện bẫy suy nghĩ tiêu cực.' },
      { criterion: 'Lộ trình bước nhỏ vừa sức', description: 'Không ép thay đổi đột ngột quá ngưỡng.' },
    ],
  },
  {
    id: 'task-rp-089',
    careerId: 'nhan-vien-cong-tac-xa-hoi-tre-em',
    careerTitle: 'Nhân viên Công tác xã hội bảo vệ trẻ em (Child Protection Social Worker)',
    title: 'Thử vai Công tác xã hội: Hỗ trợ trẻ có nguy cơ bỏ học đi làm thuê sớm',
    scenario: 'Giáo viên chủ nhiệm báo tin em Hùng (13 tuổi) nghỉ học liên tục 2 tuần nay vì cha vừa bị tai nạn lao động mất khả năng làm việc, gia đình định cho Hùng nghỉ học đi phụ rửa xe kiếm tiền.',
    instructions: [
      'Giai đoạn 1: Thăm hộ gia đình lắng nghe tôn trọng hoàn cảnh thực tế.',
      'Giai đoạn 2: Kết nối mạng lưới an sinh (bảo hiểm, học bổng, hỗ trợ y tế) cho cả gia đình.',
      'Giai đoạn 3: Bảo đảm quyền được đi học an toàn của trẻ em theo Luật Trẻ em.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tiếp cận gia đình đang khủng hoảng',
        description: 'Khi em tới nhà thăm, mẹ của Hùng rất ngại ngùng và tự ái sợ bị trách móc "không biết lo cho con". Em mở lời thế nào?',
        options: [
          { label: 'Thăm hỏi sức khỏe của ba Hùng trước, lắng nghe khó khăn cơm áo trước mắt của gia đình với thái độ đồng hành tìm giải pháp cùng cô chú', reasoning: 'Công tác xã hội đặt trọng tâm vào phẩm giá thân chủ; hỗ trợ giải quyết khủng hoảng gia đình mới giữ được đứa trẻ ở lại trường.', outcome: 'Mẹ Hùng bật khóc trải lòng về khoản viện phí và sự bất lực không muốn con nghỉ học!', tone: 'positive', score: 3 },
          { label: 'Chỉ trích gay gắt cha mẹ vô trách nhiệm rồi bỏ về làm báo cáo phạt', reasoning: 'Đẩy gia đình vào thế cô lập và khiến trẻ càng mất cơ hội nhận hỗ trợ.', outcome: 'Gia đình đóng cửa không tiếp xúc với bất kỳ cán bộ nào nữa.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Huy động hệ thống an sinh đa nguồn (Case Management)',
        description: 'Gia đình thiếu tiền thuốc cho ba và học phí cho Hùng. Là nhân viên công tác xã hội, em làm gì?',
        options: [
          { label: 'Lập hồ sơ kết nối Quỹ Bảo trợ trẻ em địa phương, xin miễn giảm học phí tại trường, hướng dẫn thủ tục trợ cấp bảo hiểm tai nạn lao động và giới thiệu việc làm phù hợp cho mẹ', reasoning: 'Quản lý ca (Case Management) kết nối nguồn lực bền vững giúp gia đình tự đứng vững thay vì chỉ cho vài gói mì tạm thời.', outcome: 'Gia đình nhận được gói hỗ trợ y tế khẩn cấp và học bổng toàn phần năm học cho Hùng!', tone: 'positive', score: 3 },
          { label: 'Tự móc tiền túi cho 200.000đ rồi không kết nối chính sách an sinh nào cả', reasoning: 'Tấm lòng tốt cá nhân không thể giải quyết bài toán dài hạn cả năm học.', outcome: 'Hết tiền sau 3 ngày, Hùng lại tiếp tục phải nghỉ học đi làm.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Theo dõi tái hòa nhập lớp học',
        description: 'Hùng quay lại trường sau 2 tuần nghỉ và rất mặc cảm sợ bạn bè biết hoàn cảnh nhà mình. Em phối hợp với thầy cô thế nào?',
        options: [
          { label: 'Nhờ giáo viên chủ nhiệm sắp xếp bạn học kèm lại kiến thức 2 tuần bị hổng một cách tế nhị, giữ kín thông tin hoàn cảnh khó khăn tránh gây tổn thương cho em', reasoning: 'Bảo vệ lòng tự trọng của trẻ là yếu tố quyết định trẻ có gắn bó lâu dài với lớp học không.', outcome: 'Hùng bắt kịp bài vở nhanh chóng và đạt học sinh tiến bộ cuối học kỳ!', tone: 'positive', score: 3 },
          { label: 'Kể công trước toàn trường trong giờ chào cờ để trao tiền từ thiện trước ống kính', reasoning: 'Biến hoàn cảnh riêng tư của trẻ thành màn trình diễn gây mặc cảm sâu sắc.', outcome: 'Hùng xấu hổ xin nghỉ học luôn vì bị bạn bè nhìn ngó.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tôn trọng phẩm giá gia đình thân chủ', description: 'Lắng nghe hoàn cảnh trước khi đề xuất giải pháp.' },
      { criterion: 'Kỹ năng kết nối nguồn lực Case Management', description: 'Huy động đồng bộ chính sách trường học, bảo hiểm, quỹ.' },
      { criterion: 'Bảo vệ bí mật & lòng tự trọng trẻ em', description: 'Hỗ trợ tế nhị khi trẻ quay lại lớp.' },
    ],
  },
  {
    id: 'task-rp-090',
    careerId: 'chuyen-gia-phan-tich-chinh-sach-cong',
    careerTitle: 'Chuyên gia Phân tích chính sách công (Public Policy Analyst)',
    title: 'Thử vai Chính sách công: Đánh giá tác động đề án thu phí xe vào nội đô giờ cao điểm',
    scenario: 'Sở Giao thông mời nhóm nghiên cứu chính sách công đánh giá tính khả thi của đề xuất thu phí ô tô cá nhân vào trung tâm giờ cao điểm nhằm giảm ùn tắc giao thông.',
    instructions: [
      'Giai đoạn 1: Đánh giá đa chiều cả hiệu quả giảm kẹt xe lẫn tính công bằng xã hội.',
      'Giai đoạn 2: Tham chiếu điều kiện hạ tầng thay thế (xe buýt, metro) hiện có.',
      'Giai đoạn 3: Đề xuất lộ trình thí điểm và cơ chế giám sát bằng số liệu.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Kiểm tra điều kiện tiên quyết của chính sách',
        description: 'Dữ liệu cho thấy vận tải công cộng (xe buýt, metro) hiện mới đáp ứng 14% nhu cầu đi lại của thành phố. Nếu thu phí ngay toàn bộ vùng lõi từ tháng sau thì sao?',
        options: [
          { label: 'Khuyến nghị CHƯA áp dụng đại trà ngay khi giao thông công cộng còn yếu; cần đầu tư mở rộng tuyến buýt kết nối – bãi gửi xe vùng ven song song lộ trình thí điểm từng bước', reasoning: 'Chính sách "đẩy" (thu phí xe cá nhân) chỉ hiệu quả khi đi kèm chính sách "kéo" (phương tiện công cộng tiện lợi thay thế).', outcome: 'Hội đồng phản biện đánh giá cao phân tích thực tiễn tránh gây sốc cho người lao động!', tone: 'positive', score: 3 },
          { label: 'Khuyên áp dụng phạt thật nặng ngay ngày mai bất kể người dân không có xe buýt để đi', reasoning: 'Thiếu phương án thay thế khiến người dân vẫn phải trả phí đi làm, gây bức xúc xã hội lớn.', outcome: 'Đề án bị dư luận phản đối gay gắt ngay trong tuần đầu lấy ý kiến.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Đánh giá công bằng xã hội và các nhóm đặc thù',
        description: 'Chính sách thu phí đồng loạt cần cân nhắc tác động tới những đối tượng nào?',
        options: [
          { label: 'Phân tích tác động lên xe cấp cứu, xe buýt, người khuyết tật, cư dân sống bên trong vùng thu phí và xe chở hàng thiết yếu ban đêm', reasoning: 'Đánh giá tác động chính sách (RIA) luôn xem xét người chịu ảnh hưởng không mong muốn để thiết kế miễn/giảm hợp lý.', outcome: 'Dự thảo bổ sung đầy đủ nhóm miễn trừ nhân văn và khung giờ hợp lý!', tone: 'positive', score: 3 },
          { label: 'Thu phí cả xe cứu thương và xe buýt cho bình đẳng tuyệt đối', reasoning: 'Đi ngược hoàn toàn mục tiêu khuyến khích giao thông công cộng và an sinh khẩn cấp.', outcome: 'Dự thảo bị bác bỏ ngay vòng thẩm định pháp chế.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Minh bạch dòng tiền thu phí',
        description: 'Làm sao để người dân tin tưởng khoản phí thu được thực sự phục vụ giao thông công cộng thay vì thất thoát?',
        options: [
          { label: 'Đề xuất cơ chế công khai quỹ minh bạch: 100% nguồn thu hoàn lại cho nâng cấp xe buýt sạch, vỉa hè đi bộ và công bố báo cáo tốc độ giao thông định kỳ hàng quý', reasoning: 'Gắn minh bạch nguồn thu với lợi ích trực tiếp người dân nhìn thấy là chìa khóa tạo đồng thuận công.', outcome: 'Báo cáo phân tích chính sách được chọn làm tài liệu tham khảo chính thức cho quy hoạch đô thị!', tone: 'positive', score: 3 },
          { label: 'Không cần công bố báo cáo đánh giá sau khi thực hiện', reasoning: 'Thiếu cơ chế đánh giá hậu kiểm khiến chính sách không biết có thực sự giảm kẹt xe hay không.', outcome: 'Người dân mất niềm tin vào tính minh bạch của đề án.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy hệ thống Đẩy – Kéo trong chính sách', description: 'Gắn kiểm soát xe cá nhân với nâng cấp giao thông công cộng.' },
      { criterion: 'Đánh giá tác động RIA công bằng', description: 'Bảo vệ nhóm yếu thế và cư dân nội vùng.' },
      { criterion: 'Minh bạch và đo lường hậu kiểm', description: 'Theo dõi bằng dữ liệu và công khai tái đầu tư.' },
    ],
  },
  {
    id: 'task-rp-091',
    careerId: 'luat-su-tu-van-mua-ban-sap-nhap-ma',
    careerTitle: 'Luật sư tư vấn sáp nhập doanh nghiệp (Corporate M&A Lawyer)',
    title: 'Thử vai Luật sư M&A: Thẩm định pháp lý (Due Diligence) khi thâu tóm chuỗi nhà hàng',
    scenario: 'Một tập đoàn ẩm thực chuẩn bị bỏ ra 80 tỷ đồng mua lại 70% cổ phần một chuỗi 8 quán ăn nổi tiếng. Em phụ trách thẩm định pháp lý (Legal Due Diligence) trước khi ký hợp đồng mua bán.',
    instructions: [
      'Giai đoạn 1: Kiểm tra quyền sở hữu thương hiệu và hợp đồng thuê mặt bằng cốt lõi.',
      'Giai đoạn 2: Phát hiện nợ thuế/lao động tiềm ẩn của công ty mục tiêu.',
      'Giai đoạn 3: Đề xuất điều kiện bảo vệ người mua (Escrow / Conditions Precedent).',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Kiểm tra tài sản vô hình & mặt bằng',
        description: 'Khi kiểm tra hồ sơ, em phát hiện tên thương hiệu chuỗi quán ăn lại đứng tên cá nhân nhà sáng lập chứ không thuộc công ty đang bán, và 4 mặt bằng vàng sắp hết hạn thuê trong 3 tháng tới.',
        options: [
          { label: 'Yêu cầu chuyển nhượng hợp pháp toàn bộ quyền nhãn hiệu về công ty mục tiêu và gia hạn các hợp đồng thuê mặt bằng trọng yếu làm Điều kiện tiên quyết (CP) trước khi giải ngân', reasoning: 'Mua công ty chuỗi mà không sở hữu thương hiệu và mất mặt bằng chính thì phần lớn giá trị 80 tỷ sẽ bốc hơi.', outcome: 'Phát hiện kịp thời lỗ hổng tài sản lớn nhất của thương vụ!', tone: 'positive', score: 3 },
          { label: 'Bỏ qua vì thấy quán đang đông khách nên chắc chủ cũ không lấy lại thương hiệu đâu', reasoning: 'Tin vào lời hứa miệng trong giao dịch M&A hàng chục tỷ đồng là cực kỳ rủi ro.', outcome: 'Sau khi nhận tiền, chủ cũ mở quán mới cạnh tranh với chính thương hiệu đó.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Soi nghĩa vụ nợ & lao động ẩn',
        description: 'Sổ sách cho thấy công ty mục tiêu đang nợ đóng bảo hiểm xã hội 1.2 tỷ và chưa giải quyết một vụ tranh chấp hợp đồng cung cấp thực phẩm.',
        options: [
          { label: 'Định lượng chính xác khoản nợ tiềm ẩn để khấu trừ trực tiếp vào giá mua hoặc giữ lại một phần tiền trong tài khoản phong tỏa (Escrow) xử lý xong mới trả nốt', reasoning: 'Cơ chế giữ tiền bảo đảm (Escrow) và cam đoan bồi hoàn (Indemnity) bảo vệ người mua khỏi các khoản nợ quá khứ.', outcome: 'Bên bán đồng ý khấu trừ nợ BHXH và trích 10% giá trị thương vụ vào tài khoản Escrow 12 tháng!', tone: 'positive', score: 3 },
          { label: 'Không cần điều chỉnh giá hay giữ bảo đảm vì ngại đàm phán lại', reasoning: 'Người mua mới sẽ phải gánh toàn bộ khoản phạt thuế và nợ cũ.', outcome: 'Tập đoàn mất thêm 3 tỷ đồng giải quyết hậu quả sau mua lại.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Ký kết và bàn giao suôn sẻ',
        description: 'Sau khi hoàn tất các điều kiện tiên quyết, bước cuối bảo đảm thương vụ M&A đúng pháp luật cạnh tranh và doanh nghiệp là gì?',
        options: [
          { label: 'Hoàn tất thủ tục đăng ký thay đổi cổ đông, thông báo tập trung kinh tế (nếu thuộc ngưỡng) và bàn giao toàn bộ con dấu, giấy phép ATTP/PCCC', reasoning: 'Tuân thủ đầy đủ thủ tục hậu ký kết (Closing & Post-closing) giúp doanh nghiệp vận hành liên tục.', outcome: 'Thương vụ 80 tỷ hoàn tất suôn sẻ, chuỗi nhà hàng mở rộng lên 20 chi nhánh sau 1 năm!', tone: 'positive', score: 3 },
          { label: 'Chuyển hết tiền xong mới hỏi xem công ty có giấy phép vệ sinh an toàn thực phẩm không', reasoning: 'Thiếu kiểm tra giấy phép hoạt động ngành nghề có điều kiện gây đình chỉ kinh doanh.', outcome: 'Hai chi nhánh bị tạm đóng cửa vì thiếu giấy phép.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thẩm định Due Diligence sắc bén', description: 'Soi rõ quyền SHTT và thời hạn thuê mặt bằng.' },
      { criterion: 'Cấu trúc bảo vệ người mua M&A', description: 'Biết dùng Điều kiện tiên quyết CP và Escrow.' },
      { criterion: 'Kiểm soát tuân thủ sau ký kết', description: 'Hoàn tất đăng ký doanh nghiệp và giấy phép ngành.' },
    ],
  },
  {
    id: 'task-rp-092',
    careerId: 'hoa-giai-vien-thuong-mai-quoc-te',
    careerTitle: 'Trọng tài viên và Hòa giải viên thương mại (Commercial Arbitrator & Mediator)',
    title: 'Thử vai Hòa giải viên: Hóa giải tranh chấp 5 tỷ giữa xưởng may Việt Nam và nhãn hàng Úc',
    scenario: 'Một nhãn hàng thời trang Úc từ chối nhận lô áo khoác trị giá 5 tỷ đồng từ xưởng may Việt Nam vì lý do màu vải bị lệch tông nhẹ và giao trễ 4 ngày. Hai bên đứng bên bờ kiện tụng kéo dài.',
    instructions: [
      'Giai đoạn 1: Tách cảm xúc giận dữ khỏi lợi ích kinh doanh thực chất của hai bên.',
      'Giai đoạn 2: Tổ chức phiên họp kín (Caucus) tìm vùng thỏa thuận chung (ZOPA).',
      'Giai đoạn 3: Soạn biên bản hòa giải thành có giá trị thi hành pháp lý.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khai mở buổi hòa giải đang căng thẳng',
        description: 'Vừa ngồi vào bàn, đại diện xưởng Việt và giám đốc Úc liên tục ngắt lời đổ lỗi cho nhau. Em điều phối thế nào?',
        options: [
          { label: 'Thiết lập quy tắc tôn trọng lần lượt phát biểu, bảo đảm tính bảo mật buổi hòa giải và tóm tắt trung lập quan điểm của từng bên', reasoning: 'Hòa giải viên không phán xét ai đúng ai sai ngay lập tức mà tạo không gian an toàn để hai bên lắng nghe nhau.', outcome: 'Không khí hạ nhiệt rõ rệt, hai bên bắt đầu chịu nghe phân tích thực tế!', tone: 'positive', score: 3 },
          { label: 'Đứng về phía xưởng Việt Nam mắng thẳng bên Úc vì bênh người nhà', reasoning: 'Mất tính trung lập độc lập khiến bên Úc đứng dậy bỏ về ngay lập tức.', outcome: 'Hòa giải đổ vỡ, hai bên kéo nhau ra tòa tốn kém.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Tìm giải pháp đôi bên cùng thắng (Win-Win)',
        description: 'Qua trao đổi riêng (Caucus), em biết xưởng Việt đang kẹt tiền trả lương công nhân còn hãng Úc thực chất vẫn rất cần hàng kịp bán mùa đông chỉ ngại mất uy tín nếu màu hơi lệch.',
        options: [
          { label: 'Gợi ý hai bên thử giải pháp: hãng Úc nhận toàn bộ lô hàng kịp mùa bán với mức chiết khấu 8% bù rủi ro lệch màu nhẹ, và xưởng Việt ưu tiên kiểm soát mẫu chuẩn miễn phí cho đơn hàng sau', reasoning: 'Nếu kiện ra tòa 1 năm sau mới xong thì lô áo lỗi mốt mất trắng cả 5 tỷ; nhận hàng chiết khấu 8% giúp cả hai giữ được dòng tiền và mối làm ăn.', outcome: 'Cả hai bên bất ngờ thấy phương án quá hợp lý và bắt tay đồng ý!', tone: 'positive', score: 3 },
          { label: 'Khuyên hai bên cứ vứt bỏ toàn bộ 5 tỷ tiền áo đi rồi kiện nhau cho ra lẽ', reasoning: 'Giải pháp hủy diệt giá trị kinh tế làm cả hai bên đều thua nặng.', outcome: 'Xưởng phá sản còn nhãn hàng Úc lỡ mất mùa bán hàng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đảm bảo hiệu lực thi hành của thỏa thuận',
        description: 'Để hai bên thực hiện đúng cam kết giao hàng và chuyển tiền sau hòa giải, bước pháp lý cuối cùng là gì?',
        options: [
          { label: 'Soạn Biên bản hòa giải thành ghi rõ lịch chuyển tiền – giao hàng cụ thể và hướng dẫn thủ tục đề nghị Tòa án công nhận kết quả hòa giải ngoài Tòa án', reasoning: 'Quyết định công nhận hòa giải thành có hiệu lực thi hành bắt buộc tương đương bản án.', outcome: 'Thỏa thuận được thực hiện trọn vẹn trong 10 ngày và hai đối tác tiếp tục hợp tác năm sau!', tone: 'positive', score: 3 },
          { label: 'Chỉ bắt tay nói miệng rồi giải tán không ghi giấy tờ gì', reasoning: 'Thỏa thuận miệng dễ phát sinh hiểu nhầm về thời hạn thanh toán.', outcome: 'Tranh chấp quay trở lại sau 2 tuần.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Trung lập khách quan điều phối', description: 'Giữ công bằng và bảo mật thông tin hai bên.' },
      { criterion: 'Khám phá lợi ích ẩn sau lập trường', description: 'Biết dùng phiên riêng Caucus tìm phương án Win-Win.' },
      { criterion: 'Chốt văn bản có giá trị pháp lý', description: 'Đảm bảo thỏa thuận rõ ràng và thi hành được.' },
    ],
  },
  {
    id: 'task-rp-093',
    careerId: 'giang-vien-dai-hoc-nghien-cuu-vien',
    careerTitle: 'Giảng viên đại học và Nghiên cứu viên (University Lecturer & Researcher)',
    title: 'Thử vai Giảng viên & Nghiên cứu: Hướng dẫn sinh viên phát hiện lỗi đạo văn & Thiết kế thí nghiệm',
    scenario: 'Một nhóm sinh viên làm nghiên cứu khoa học gửi bản thảo đề tài rất hoàn hảo chỉ sau 2 ngày, nhưng khi đọc kỹ em thấy số liệu mẫu quá đều đặn đáng ngờ và thiếu trích dẫn nguồn gốc.',
    instructions: [
      'Giai đoạn 1: Kiểm tra tính trung thực khoa học và hướng dẫn trích dẫn chuẩn mực.',
      'Giai đoạn 2: Thiết kế lại thí nghiệm đối chứng (Control Group) chặt chẽ.',
      'Giai đoạn 3: Khuyến khích tinh thần phản biện học thuật cho sinh viên.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Xử lý nghi vấn số liệu và sao chép',
        description: 'Em phát hiện 2 bảng số liệu trong báo cáo của sinh viên có phương sai bằng 0 (rất phi tự nhiên) và một đoạn văn sao chép nguyên từ luận văn khác chưa ghi nguồn.',
        options: [
          { label: 'Mời nhóm trao đổi thẳng thắn trên tinh thần giáo dục: giải thích quy chuẩn liêm chính học thuật, yêu cầu cung cấp sổ ghi chép dữ liệu thô gốc và hướng dẫn cách trích dẫn chuẩn APA/IEEE', reasoning: 'Đại học là nơi rèn luyện đạo đức nghiên cứu; sửa ngay từ lúc sinh viên giúp bảo vệ tương lai nghề nghiệp cho các em.', outcome: 'Nhóm sinh viên nhận lỗi vì vội vàng dùng số liệu ước lượng và xin phép làm lại thí nghiệm thực tế!', tone: 'positive', score: 3 },
          { label: 'Nhắm mắt ký duyệt nộp đi thi giải thưởng sinh viên nghiên cứu cho trường có thành tích', reasoning: 'Dung túng gian lận khoa học làm hỏng thế hệ nghiên cứu trẻ và bôi nhọ uy tín học thuật.', outcome: 'Đề tài bị hội đồng quốc gia phát hiện sai phạm và tước giải thưởng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Hướng dẫn thiết kế thí nghiệm có đối chứng',
        description: 'Nhóm muốn chứng minh vật liệu lọc mới xử lý nước sạch hơn. Để kết quả đáng tin cậy khoa học, em yêu cầu thiết kế thí nghiệm thế nào?',
        options: [
          { label: 'Bắt buộc có nhóm đối chứng (mẫu nước không qua vật liệu lọc và mẫu dùng vật liệu thương mại chuẩn), lặp lại ít nhất 3 lần (Triplicate) và phân tích thống kê sai số', reasoning: 'Không có nhóm đối chứng và độ lặp lại, mọi kết luận khoa học đều vô giá trị.', outcome: 'Thí nghiệm mới cho thấy vật liệu của nhóm thực sự giảm độ đục tốt hơn 18% với độ tin cậy thống kê p < 0.05!', tone: 'positive', score: 3 },
          { label: 'Chỉ làm thử 1 cốc nước duy nhất không cần so sánh với gì cả', reasoning: 'Không loại trừ được các yếu tố nhiễu ngẫu nhiên.', outcome: 'Kết quả không đủ cơ sở thuyết phục hội đồng khoa học.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Truyền lửa nghiên cứu trung thực',
        description: 'Một lần chạy thử nghiệm bị thất bại (hiệu suất lọc thấp hơn giả thuyết). Sinh viên nản lòng định bỏ cuộc. Em động viên thế nào?',
        options: [
          { label: 'Chia sẻ rằng kết quả âm tính hay thất bại có ghi chép rõ ràng vẫn rất quý giá trong khoa học vì giúp tìm ra giới hạn vật liệu và điều chỉnh giả thuyết mới', reasoning: 'Hiểu bản chất thử và sai giúp sinh viên trưởng thành về tư duy nghiên cứu độc lập.', outcome: 'Nhóm sinh viên hoàn thành công trình xuất sắc và công bố được bài báo khoa học đầu tay!', tone: 'positive', score: 3 },
          { label: 'Bảo sinh viên sửa số kết quả thất bại thành thành công cho đẹp báo cáo', reasoning: 'Ngụy tạo kết quả là tội nặng nhất trong nghiên cứu khoa học.', outcome: 'Phá hỏng toàn bộ giá trị giáo dục đại học.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Giữ chuẩn Liêm chính học thuật', description: 'Kiên quyết không dung túng đạo văn và số liệu bịa.' },
      { criterion: 'Phương pháp nghiên cứu có đối chứng', description: 'Áp dụng mẫu chứng, lặp lại và kiểm định thống kê.' },
      { criterion: 'Dẫn dắt tư duy khoa học cho sinh viên', description: 'Tôn trọng cả kết quả âm tính trung thực.' },
    ],
  },
  {
    id: 'task-rp-094',
    careerId: 'chuyen-vien-dao-tao-noi-bo-ld',
    careerTitle: 'Chuyên viên Đào tạo và Phát triển nhân tài (Learning & Development Specialist - L&D)',
    title: 'Thử vai L&D: Thiết kế lộ trình đào tạo giảm tỷ lệ nghỉ việc nhân viên mới 3 tháng đầu',
    scenario: 'Công ty công nghệ có 35% nhân viên mới xin nghỉ việc ngay trong 90 ngày thử việc vì cảm thấy "bị ném vào biển lớn không ai hướng dẫn, quy trình rườm rà".',
    instructions: [
      'Giai đoạn 1: Khảo sát nguyên nhân rời bỏ thật sự qua phỏng vấn thôi việc (Exit Interview).',
      'Giai đoạn 2: Thiết kế chương trình Onboarding 30-60-90 ngày gắn với thực hành thực tế.',
      'Giai đoạn 3: Đo lường hiệu quả đào tạo theo mô hình Kirkpatrick.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tìm đúng nhu cầu đào tạo (TNA)',
        description: 'Sếp định bắt nhân viên mới ngồi nghe 5 ngày thuyết trình lý thuyết nội quy khô khan. Em khảo sát lại thực tế thấy điều gì?',
        options: [
          { label: 'Phân tích phản hồi nhân viên mới: họ không thiếu lý thuyết mà thiếu người hướng dẫn trực tiếp (Buddy) trong 2 tuần đầu và thiếu tài liệu hướng dẫn công cụ nội bộ từng bước', reasoning: 'Chẩn đoán đúng nhu cầu đào tạo (Training Needs Analysis) tránh mở lớp học tràn lan vô ích.', outcome: 'Xác định 3 điểm gãy chính trong tuần 1, tuần 4 và tuần 8 của nhân sự mới!', tone: 'positive', score: 3 },
          { label: 'Tăng thời lượng đọc nội quy công ty lên 10 ngày liên tục', reasoning: 'Nhồi nhét thông tin thụ động lúc mới vào làm càng gây ngợp và chán nản.', outcome: 'Tỷ lệ nghỉ việc trong tháng đầu tăng lên 42%.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Thiết kế lộ trình Onboarding 30-60-90 ngày',
        description: 'Em xây dựng mô hình đào tạo mới kết hợp 70-20-10 thế nào cho hiệu quả?',
        options: [
          { label: 'Kết hợp 10% học module ngắn micro-learning (15 phút/bài), 20% ghép cặp Mentor/Buddy đồng hành hàng tuần và 70% giao nhiệm vụ thật nhỏ tăng dần độ khó', reasoning: 'Mô hình 70-20-10 giúp người mới học qua làm thực tế và có điểm tựa tâm lý hỏi đáp.', outcome: 'Nhân viên mới làm chủ công việc nhanh gấp đôi và cảm thấy được chào đón!', tone: 'positive', score: 3 },
          { label: 'Gửi một thư mục 200 file PDF bảo tự đọc hết cuối tuần', reasoning: 'Không có cấu trúc dẫn dắt làm người mới lạc lối.', outcome: 'Không ai đọc hết và vẫn hỏi lặp lại những lỗi cơ bản.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đo lường tác động kinh doanh thực tế',
        description: 'Làm sao chứng minh với Ban giám đốc rằng chương trình L&D mới thực sự thành công?',
        options: [
          { label: 'Đo cả 4 cấp độ: mức độ hài lòng lớp học, kết quả bài tập thực hành, thời gian đạt năng suất chuẩn và tỷ lệ giữ chân sau 90 ngày', reasoning: 'Gắn kết quả đào tạo với chỉ số năng suất và giữ chân nhân tài (ROI đào tạo).', outcome: 'Tỷ lệ nghỉ việc thử việc giảm từ 35% xuống còn 11% chỉ sau 2 quý!', tone: 'positive', score: 3 },
          { label: 'Chỉ đếm xem có bao nhiêu người điểm danh đủ để báo cáo hoàn thành', reasoning: 'Điểm danh không chứng minh được người học có làm được việc tốt hơn hay không.', outcome: 'Ban giám đốc cắt giảm ngân sách đào tạo năm sau.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Chẩn đoán đúng nhu cầu đào tạo (TNA)', description: 'Tìm nguyên nhân thực từ phỏng vấn người mới.' },
      { criterion: 'Ứng dụng 70-20-10 & Buddy Program', description: 'Gắn học ngắn gọn với làm thật và người kèm.' },
      { criterion: 'Đo lường hiệu quả tới năng suất', description: 'Theo dõi chỉ số giữ chân 90 ngày.' },
    ],
  },
  {
    id: 'task-rp-095',
    careerId: 'nha-tri-lieu-tam-ly-lam-sang',
    careerTitle: 'Nhà trị liệu tâm lý lâm sàng (Clinical Psychologist)',
    title: 'Thử vai Tâm lý Lâm sàng: Phân định ranh giới chuyên môn & Kế hoạch an toàn',
    scenario: 'Một người trẻ 22 tuổi đến trị liệu tâm lý vì rối loạn giấc ngủ kéo dài, sụt cân nhanh và nghe thấy tiếng nói tiêu cực trong đầu. Họ khẩn thiết xin em "kê cho một loại thuốc ngủ thật mạnh uống luôn tối nay".',
    instructions: [
      'Giai đoạn 1: Nhận diện ranh giới giữa Nhà tâm lý lâm sàng và Bác sĩ tâm thần.',
      'Giai đoạn 2: Thiết lập kế hoạch an toàn và phối hợp đa chuyên khoa kịp thời.',
      'Giai đoạn 3: Thực hành liệu pháp tâm lý hỗ trợ khi tình trạng ổn định.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phản hồi trước yêu cầu kê đơn thuốc',
        description: 'Thân chủ nói: "Em mệt quá rồi, chị cho em tên thuốc an thần mạnh để em ra tiệm mua uống tối nay đi". Em giải thích chuẩn mực nghề nghiệp thế nào?',
        options: [
          { label: 'Giải thích rõ ranh giới chuyên môn: Nhà tâm lý lâm sàng không có thẩm quyền kê đơn thuốc; các triệu chứng nghe tiếng nói và mất ngủ nặng cần được Bác sĩ chuyên khoa Tâm thần thăm khám kết hợp ngay', reasoning: 'Tuân thủ ranh giới hành nghề (Scope of Practice) bảo vệ tính mạng thân chủ trước tác dụng phụ và chẩn đoán y khoa chính xác.', outcome: 'Thân chủ hiểu ra tầm quan trọng của việc khám chuyên khoa y tế kết hợp!', tone: 'positive', score: 3 },
          { label: 'Tự ý tra tên thuốc trên mạng rồi viết giấy bảo thân chủ đi mua uống đại', reasoning: 'Kê đơn trái phép khi không phải bác sĩ là vi phạm pháp luật và cực kỳ nguy hiểm cho bệnh nhân.', outcome: 'Gây nguy cơ ngộ độc hoặc tương tác thuốc nghiêm trọng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chuyển gửi phối hợp đa chuyên khoa (Multidisciplinary Care)',
        description: 'Làm sao để thân chủ không cảm thấy bị "đẩy trách nhiệm bỏ rơi" khi em giới thiệu sang Bác sĩ Tâm thần?',
        options: [
          { label: 'Giải thích mô hình phối hợp song song: Bác sĩ hỗ trợ cân bằng sinh học/giấc ngủ bằng thuốc an toàn, còn em tiếp tục đồng hành trị liệu tâm lý và cùng lập Kế hoạch An toàn (Safety Plan) với người thân tin cậy', reasoning: 'Phối hợp giữa Tâm thần học (Psychiatry) và Tâm lý lâm sàng (Clinical Psychology) là chuẩn vàng thế giới.', outcome: 'Thân chủ đồng ý để mẹ đi cùng tới bệnh viện chuyên khoa ngay chiều hôm đó!', tone: 'positive', score: 3 },
          { label: 'Nói thẳng "Ca này nặng quá tôi không nhận, tự đi bệnh viện đi"', reasoning: 'Thái độ lạnh lùng dễ khiến người đang tổn thương cảm thấy tuyệt vọng bị từ chối.', outcome: 'Thân chủ bỏ về nhà không đi khám chuyên khoa.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chăm sóc sức khỏe tâm thần cho chính người làm nghề',
        description: 'Sau nhiều tuần tiếp nhận các ca tâm lý nặng đầy cảm xúc, em làm gì để giữ bản thân không bị kiệt sức cảm xúc (Compassion Fatigue)?',
        options: [
          { label: 'Tham gia giám sát chuyên môn (Clinical Supervision) định kỳ với chuyên gia giàu kinh nghiệm và giữ ranh giới giờ nghỉ ngơi cá nhân lành mạnh', reasoning: 'Giám sát ca lâm sàng giúp nhà trị liệu giữ sự khách quan, học hỏi và bảo vệ sức khỏe tinh thần bền vững.', outcome: 'Em duy trì được phong độ ổn định và giúp thân chủ hồi phục từng bước vững chắc!', tone: 'positive', score: 3 },
          { label: 'Ôm hết nỗi đau của mọi thân chủ về nhà suy nghĩ thâu đêm suốt sáng không chia sẻ với ai trong nghề', reasoning: 'Dễ dẫn tới kiệt sức nghề nghiệp (Burnout) và mất khách quan trị liệu.', outcome: 'Nhà trị liệu suy sụp tinh thần sau 6 tháng làm việc.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tuân thủ ranh giới hành nghề lâm sàng', description: 'Tuyệt đối không kê đơn thuốc trái thẩm quyền.' },
      { criterion: 'Phối hợp liên chuyên khoa nhân văn', description: 'Kết nối bác sĩ tâm thần mà không làm thân chủ thấy bị bỏ rơi.' },
      { criterion: 'Giám sát chuyên môn & Tự chăm sóc', description: 'Tham gia Clinical Supervision đều đặn.' },
    ],
  },
  {
    id: 'task-rp-096',
    careerId: 'chuyen-gia-phuc-hoi-sau-thien-tai',
    careerTitle: 'Chuyên gia Cứu trợ và Phục hồi sau thiên tai (Disaster Relief & Recovery Specialist)',
    title: 'Thử vai Cứu trợ Thiên tai: Điều phối nước sạch & Nhu yếu phẩm vùng lũ cô lập',
    scenario: 'Trận lũ lớn vừa cô lập 4 xã miền núi với 1.200 hộ dân. Đường bộ sạt lở chưa thông, nước giếng bị ngập đục ngầu và nhiều đoàn thiện nguyện tự phát đang ùn ứ đồ ăn nhanh ở đầu huyện.',
    instructions: [
      'Giai đoạn 1: Đánh giá nhu cầu khẩn cấp (Rapid Needs Assessment) đúng thứ tự sinh tồn.',
      'Giai đoạn 2: Điều phối nguồn lực tránh chồng chéo nơi thừa chỗ thiếu.',
      'Giai đoạn 3: Hỗ trợ phục hồi sinh kế dài hạn sau khi nước rút.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Xác định ưu tiên cứu trợ 48 giờ đầu',
        description: 'Các nhóm từ thiện gửi lên rất nhiều quần áo cũ và bánh kẹo, trong khi báo cáo thực địa cho thấy bà con đang thiếu nước uống sạch, viên khử khuẩn nước và thuốc hạ sốt/tiêu chảy cho trẻ em.',
        options: [
          { label: 'Công bố ngay danh sách nhu cầu ưu tiên thực tế theo chuẩn nhân đạo Sphere: Nước sạch – Viên lọc nước Aquatabs – Bộ y tế cơ bản – Thực phẩm nấu sẵn/lương khô', reasoning: 'Sau lũ, bệnh đường ruột do dùng nước bẩn nguy hiểm hơn thiếu quần áo; chuẩn Sphere giúp cứu trợ trúng nhu cầu sống còn.', outcome: 'Các đoàn hỗ trợ chuyển hướng ngay sang cung cấp máy lọc nước dã chiến và thuốc thiết yếu!', tone: 'positive', score: 3 },
          { label: 'Nhận tất cả quần áo cũ ẩm ướt chất đầy sân ủy ban khiến xe chở nước sạch không có chỗ đỗ', reasoning: 'Vật phẩm không thiết yếu làm tắc nghẽn logistics vùng thảm họa (Second Disaster).', outcome: 'Đoạn đường vào xã bị ùn tắc xe cộ trong khi bà con vẫn khát nước sạch.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Phân phối công bằng tới cả bản xa bị bỏ sót',
        description: 'Hai bản gần đường quốc lộ đã nhận 4 đợt hàng, còn hai bản sâu trong thung lũng chưa nhận được gì vì đường lầy lội khó đi.',
        options: [
          { label: 'Lập bản đồ phân phối chung với chính quyền xã, điều xe bán tải hai cầu hoặc gùi bộ chuyển hàng ưu tiên thẳng vào 2 bản bị cô lập sâu bên trong', reasoning: 'Nguyên tắc nhân đạo công bằng: đến với người dễ tổn thương và khó tiếp cận nhất trước.', outcome: '100% hộ dân ở cả 4 xã đều nhận đủ nước sạch và gói y tế an toàn!', tone: 'positive', score: 3 },
          { label: 'Chỉ phát hàng ngay đầu cầu cho ai chạy ra kịp trước thì lấy nhiều', reasoning: 'Người già neo đơn, người khuyết tật và vùng sâu bị bỏ rơi hoàn toàn.', outcome: 'Gây mất trật tự tranh giành và bỏ sót người thực sự cần.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kế hoạch phục hồi sau khi nước rút',
        description: 'Nước rút sau 1 tuần nhưng ruộng lúa và đàn gà của bà con bị cuốn trôi hết. Hỗ trợ phục hồi (Early Recovery) thiết thực nhất là gì?',
        options: [
          { label: 'Phối hợp cung cấp giống cây trồng ngắn ngày, con giống, sửa chữa hệ thống nước sinh hoạt và hỗ trợ tâm lý cho trẻ em mất đồ dùng học tập', reasoning: 'Trao lại sinh kế giúp cộng đồng tự chủ phục hồi phẩm giá thay vì phụ thuộc cứu trợ mãi mãi.', outcome: 'Sau 3 tháng, bà con đã có lứa rau màu đầu tiên và trẻ em quay lại lớp đầy đủ!', tone: 'positive', score: 3 },
          { label: 'Rút quân về ngay sau ngày chụp ảnh phát quà đầu tiên', reasoning: 'Bỏ lửng cộng đồng trong giai đoạn tái thiết khó khăn nhất sau bão lũ.', outcome: 'Nhiều hộ rơi vào tái nghèo kéo dài.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Đánh giá nhanh nhu cầu sinh tồn (Sphere)', description: 'Ưu tiên nước sạch, y tế trước vật phẩm thừa.' },
      { criterion: 'Điều phối hậu cần công bằng', description: 'Không bỏ sót vùng sâu người yếu thế.' },
      { criterion: 'Tư duy phục hồi sinh kế dài hạn', description: 'Giúp cộng đồng tự chủ đứng dậy sau thiên tai.' },
    ],
  },
  {
    id: 'task-rp-097',
    careerId: 'can-bo-hoa-nhap-cho-nguoi-khuyet-tat',
    careerTitle: 'Cán bộ Hỗ trợ hòa nhập người khuyết tật (Disability Inclusion Coordinator)',
    title: 'Thử vai Hỗ trợ Hòa nhập: Thiết kế nơi làm việc tiếp cận cho nhân sự khiếm thính & xe lăn',
    scenario: 'Một công ty công nghệ chuẩn bị tiếp nhận 3 nhân sự mới gồm 1 bạn đi xe lăn và 2 bạn khiếm thính vào làm lập trình và thiết kế. Em phụ trách rà soát cải tạo môi trường làm việc hòa nhập.',
    instructions: [
      'Giai đoạn 1: Kiểm tra tiếp cận vật lý (Ramp dốc, thang máy, nhà vệ sinh).',
      'Giai đoạn 2: Điều chỉnh quy trình họp và giao tiếp nhóm thân thiện người khiếm thính.',
      'Giai đoạn 3: Tập huấn đồng nghiệp văn hóa tôn trọng bình đẳng không thương hại.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khảo sát lối đi từ cổng vào bàn làm việc',
        description: 'Lối vào sảnh tòa nhà có 4 bậc tam cấp đá và nhà vệ sinh tầng 3 cửa chỉ rộng 60 cm. Em đề xuất sửa gì trước ngày các bạn nhận việc?',
        options: [
          { label: 'Làm đường dốc (Ramp) có tay vịn độ nghiêng chuẩn an toàn <= 1:12 ở sảnh, sắp xếp bàn làm việc gần thang máy và nâng cấp 1 buồng vệ sinh tiếp cận cửa rộng >= 90 cm', reasoning: 'Tiếp cận vật lý độc lập giúp nhân sự khuyết tật vận động tự chủ hoàn toàn mà không phải nhờ bế hay đỡ mỗi ngày.', outcome: 'Bạn nhân sự xe lăn tự di chuyển thoải mái khắp văn phòng ngay ngày đầu đi làm!', tone: 'positive', score: 3 },
          { label: 'Phân công 2 bảo vệ ngày nào cũng khiêng xe lăn lên 4 bậc cầu thang', reasoning: 'Vừa mất an toàn té ngã vừa làm nhân sự mất quyền tự chủ cá nhân.', outcome: 'Rất bất tiện và thiếu tôn trọng nhân phẩm người lao động.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Hỗ trợ giao tiếp trong cuộc họp nhóm',
        description: 'Mỗi sáng đội ngũ có buổi họp nhanh 15 phút (Daily Standup) hoàn toàn bằng lời nói nhanh. Hai bạn khiếm thính không theo kịp. Em cải tiến thế nào?',
        options: [
          { label: 'Bật phụ đề trực tiếp (Live Captions), chia sẻ tóm tắt đầu mục cuộc họp bằng văn bản trên chat trước giờ họp và hỗ trợ phiên dịch ngôn ngữ ký hiệu cho các buổi họp quan trọng', reasoning: 'Điều chỉnh hợp lý (Reasonable Accommodation) giúp giải phóng trọn vẹn năng lực chuyên môn của nhân sự.', outcome: 'Hai bạn khiếm thính đóng góp nhiều ý tưởng thiết kế sắc bén nhất cho sản phẩm mới!', tone: 'positive', score: 3 },
          { label: 'Không mời hai bạn đó vào họp nhóm nữa cho đỡ mất công giải thích', reasoning: 'Loại trừ nhân sự khỏi dòng thông tin chung là phân biệt đối xử tại nơi làm việc.', outcome: 'Hai bạn bị cô lập và không nắm được yêu cầu công việc.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Xây dựng văn hóa đồng nghiệp đúng mực',
        description: 'Một số đồng nghiệp tốt bụng nhưng cứ hay làm hộ phần việc của nhân sự khuyết tật hoặc nói chuyện kiểu thương hại. Em hướng dẫn nội bộ thế nào?',
        options: [
          { label: 'Tổ chức buổi chia sẻ ngắn về giao tiếp tôn trọng (hỏi trước khi giúp, đánh giá bằng hiệu quả công việc thực tế như mọi đồng nghiệp khác)', reasoning: 'Hòa nhập đích thực là bình đẳng cơ hội và đánh giá năng lực công tâm, không phải sự ban ơn.', outcome: 'Môi trường làm việc gắn kết tự nhiên, năng suất cả đội tăng cao!', tone: 'positive', score: 3 },
          { label: 'Giảm một nửa tiêu chuẩn chất lượng sản phẩm cho nhóm đó rồi khen đại', reasoning: 'Hạ thấp kỳ vọng khiến nhân sự khuyết tật không có cơ hội phát triển sự nghiệp.', outcome: 'Các bạn cảm thấy năng lực thật của mình không được công nhận.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Chuẩn tiếp cận vật lý độc lập', description: 'Hiểu quy chuẩn dốc ramp, cửa rộng và lối đi.' },
      { criterion: 'Điều chỉnh hợp lý trong giao tiếp', description: 'Dùng phụ đề, văn bản hóa và ngôn ngữ ký hiệu.' },
      { criterion: 'Văn hóa tôn trọng bình đẳng', description: 'Đánh giá dựa trên năng lực thực tế.' },
    ],
  },
  {
    id: 'task-rp-098',
    careerId: 'giao-vien-ngoai-ngu',
    careerTitle: 'Giáo viên tiếng Anh / Ngôn ngữ quốc tế',
    title: 'Thử vai Giáo viên Ngoại ngữ: Phá bỏ nỗi sợ "sợ sai không dám nói" trong lớp giao tiếp',
    scenario: 'Lớp tiếng Anh của em có nhiều học sinh làm bài tập ngữ pháp rất giỏi nhưng hễ gọi đứng lên nói tiếng Anh là đỏ mặt im lặng vì sợ bị bạn bè cười khi phát âm sai.',
    instructions: [
      'Giai đoạn 1: Tạo quy ước lớp học an toàn với lỗi sai khi nói ngoại ngữ.',
      'Giai đoạn 2: Sửa lỗi phát âm/ngữ pháp tế nhị không ngắt lời làm mất tự tin.',
      'Giai đoạn 3: Thiết kế hoạt động nói theo cặp/nhóm nhỏ gắn tình huống thật.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Thay đổi bầu không khí lớp học',
        description: 'Khi một bạn học sinh phát âm nhầm một từ, vài bạn bàn dưới khúc khích cười làm bạn ấy đứng cứng người. Em xử lý ngay khoảnh khắc đó thế nào?',
        options: [
          { label: 'Chặn nhẹ nhàng việc cười cợt, nhắc lại quy ước "Nói ngoại ngữ không sợ sai – sai mới biết chỗ sửa" và khen sự dũng cảm thử diễn đạt ý của bạn ấy', reasoning: 'Giảm bộ lọc cảm xúc lo âu (Affective Filter) là điều kiện tiên quyết để người học mở miệng nói ngoại ngữ.', outcome: 'Không khí lớp trở nên ấm áp hơn, không còn bạn nào dám trêu chọc khi bạn khác phát âm.', tone: 'positive', score: 3 },
          { label: 'Hùa theo cười nhẹ rồi bảo bạn kia về ngồi đọc lại từ điển 50 lần', reasoning: 'Làm học sinh tổn thương tự trọng và hình thành nỗi sợ nói tiếng Anh suốt nhiều năm.', outcome: 'Cả lớp im phăng phắc không ai dám giơ tay phát biểu nữa.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Kỹ thuật sửa lỗi không làm tụt hứng (Delayed Correction)',
        description: 'Khi học sinh đang hào hứng kể về món ăn yêu thích bằng tiếng Anh nhưng bị sai thì quá khứ 2 lần, em sửa thế nào?',
        options: [
          { label: 'Để bạn nói trọn vẹn ý tưởng trôi chảy trước, ghi nhanh lỗi hay gặp lên bảng chung cuối hoạt động để cả lớp cùng sửa mà không chỉ mặt điểm tên', reasoning: 'Ngắt lời từng giây khi học sinh đang nói làm đứt mạch suy nghĩ và gây nản chí.', outcome: 'Bạn học sinh nói liên tục được gần 2 phút và tự sửa được lỗi ở lượt nói sau!', tone: 'positive', score: 3 },
          { label: 'Ngắt lời ngay mỗi 3 từ để bắt đọc lại đúng ngữ pháp từng chữ', reasoning: 'Chú trọng quá mức vào độ chính xác từng chữ trong hoạt động luyện độ trôi chảy (Fluency).', outcome: 'Học sinh mất hết ý tưởng và xin ngừng nói.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tăng thời gian nói cho cả 35 học sinh',
        description: 'Một tiết 45 phút mà chỉ gọi từng bạn đứng lên nói trước lớp thì mỗi bạn chỉ được nói 1 phút. Em tổ chức hoạt động thế nào?',
        options: [
          { label: 'Tổ chức hoạt động đóng vai theo cặp / vòng tròn đổi bạn (Speed Dialogue) để tất cả 35 học sinh cùng được nói liên tục 15 phút trong tình huống đặt đồ ăn hoặc hỏi đường', reasoning: 'Tối đa hóa thời gian nói của học sinh (STT) và giảm thời gian giáo viên độc thoại (TTT).', outcome: 'Cuối buổi học sinh rôm rả trò chuyện tiếng Anh tự nhiên hơn hẳn!', tone: 'positive', score: 3 },
          { label: 'Giáo viên đứng giảng lý thuyết ngữ pháp cả 45 phút cho nhàn', reasoning: 'Học sinh tiếp tục thụ động, chỉ biết làm bài trắc nghiệm trên giấy.', outcome: 'Kỹ năng nghe nói của cả lớp không tiến bộ.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Xây dựng lớp học an toàn không sợ sai', description: 'Hạ thấp bộ lọc lo âu khi luyện nói.' },
      { criterion: 'Sửa lỗi tinh tế đúng thời điểm', description: 'Phân biệt luyện Fluency và luyện Accuracy.' },
      { criterion: 'Tối đa hóa thời gian nói của học sinh', description: 'Dùng cặp/nhóm nhỏ thay cho độc thoại một chiều.' },
    ],
  },
  {
    id: 'task-rp-099',
    careerId: 'chuyen-vien-khao-thi-va-kiem-dinh-giao-duc',
    careerTitle: 'Chuyên viên Khảo thí và Đảm bảo chất lượng giáo dục (Educational Assessment & QA Specialist)',
    title: 'Thử vai Khảo thí Giáo dục: Sửa đề thi trắc nghiệm có câu hỏi mơ hồ gây tranh cãi',
    scenario: 'Sau kỳ thi thử THPT cấp tỉnh, hệ thống phân tích câu hỏi (Item Analysis) báo động có 2 câu hỏi ở đề thi môn Sinh học có tỷ lệ học sinh giỏi làm sai còn nhiều hơn học sinh yếu (độ phân biệt âm).',
    instructions: [
      'Giai đoạn 1: Đọc chỉ số phân tích câu hỏi (độ khó, độ phân biệt) phát hiện câu lỗi.',
      'Giai đoạn 2: Xử lý chấm điểm công bằng cho thí sinh đã thi đợt này.',
      'Giai đoạn 3: Cải tiến quy trình phản biện chéo ngân hàng câu hỏi.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phân tích dữ liệu thống kê câu hỏi',
        description: 'Xem lại câu số 28, em thấy đề ra dữ kiện thiếu chặt chẽ nên học sinh giỏi đọc kỹ suy luận ra hai đáp án đúng, còn học sinh đoán bừa lại chọn đúng đáp án máy chấm.',
        options: [
          { label: 'Xác nhận câu 28 bị lỗi kỹ thuật câu chữ (mơ hồ, độ phân biệt âm) và họp hội đồng chuyên môn thẩm định lại đáp án gốc', reasoning: 'Trong khảo thí chuẩn hóa, câu hỏi có độ phân biệt âm (học sinh giỏi làm sai nhiều hơn yếu) là câu hỏi hỏng cần loại bỏ hoặc điều chỉnh.', outcome: 'Hội đồng chuyên môn nhất trí 100% câu 28 có hai cách hiểu hợp lệ!', tone: 'positive', score: 3 },
          { label: 'Giữ nguyên đáp án máy chấm để khỏi mang tiếng ra đề sai, kệ thí sinh khiếu nại', reasoning: 'Bảo thủ che giấu lỗi khảo thí làm mất công bằng cho những học sinh học thật hiểu sâu.', outcome: 'Giáo viên và học sinh toàn tỉnh phản ứng gay gắt trên diễn đàn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Phương án chấm điểm công bằng sau thi',
        description: 'Bài thi đã thu xong hết rồi. Hội đồng nên xử lý điểm của câu 28 thế nào để công bằng nhất?',
        options: [
          { label: 'Chấp nhận chấm đúng cho cả hai phương án hợp lý (hoặc cộng đều điểm câu lỗi / quy đổi thang điểm phần còn lại công bằng) kèm thông báo minh bạch lý do học thuật', reasoning: 'Bảo vệ quyền lợi thí sinh khi lỗi xuất phát từ khâu biên soạn đề thi.', outcome: 'Học sinh và thầy cô ghi nhận sự cầu thị công tâm của ban khảo thí!', tone: 'positive', score: 3 },
          { label: 'Hủy toàn bộ kỳ thi bắt hàng chục nghìn em thi lại từ đầu chỉ vì 1 câu', reasoning: 'Gây lãng phí và căng thẳng không cần thiết khi hoàn toàn có thể xử lý thang điểm công bằng.', outcome: 'Gây xáo trộn lịch ôn tập của toàn bộ học sinh lớp 12.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chuẩn hóa quy trình xây dựng Ngân hàng câu hỏi',
        description: 'Làm sao để ngân hàng đề thi chính thức không bao giờ lọt câu hỏi mơ hồ như vậy nữa?',
        options: [
          { label: 'Áp dụng quy trình 3 bước: Ma trận đặc tả chuẩn → Phản biện độc lập từ 2 giáo viên không ra đề → Thử nghiệm tiền kiểm (Pre-testing) đo độ khó/độ phân biệt trước khi dùng thật', reasoning: 'Thử nghiệm tiền kiểm định lượng trước giúp phát hiện câu lỗi trước ngày thi thật.', outcome: 'Các đợt thi tiếp theo đạt độ tin cậy Cronbach Alpha > 0.88!', tone: 'positive', score: 3 },
          { label: 'Chỉ cần một người tự viết đề xong đưa thẳng vào phòng in luôn', reasoning: 'Người tự viết thường bị điểm mù ngôn ngữ không thấy cách hiểu khác của người đọc.', outcome: 'Lỗi mơ hồ câu chữ vẫn lặp lại ở môn khác.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Biết đọc chỉ số Item Analysis', description: 'Nhận diện độ khó và độ phân biệt âm của câu hỏi.' },
      { criterion: 'Xử lý điểm công bằng minh bạch', description: 'Bảo vệ quyền lợi thí sinh khi đề có sai sót.' },
      { criterion: 'Quy trình thẩm định ngân hàng đề chuẩn', description: 'Phản biện chéo và tiền kiểm trước kỳ thi thật.' },
    ],
  },
  {
    id: 'task-rp-100',
    careerId: 'dieu-phoi-vien-du-an-ngo',
    careerTitle: 'Điều phối viên dự án phi chính phủ quốc tế (INGO Project Coordinator)',
    title: 'Thử vai Dự án Cộng đồng: Triển khai nước sạch trường học miền núi đúng cam kết nhà tài trợ',
    scenario: 'Tổ chức phi chính phủ quốc tế tài trợ hệ thống lọc nước uống sạch cho 12 điểm trường vùng cao. Sau 3 tháng lắp đặt, báo cáo thực địa cho thấy có 3 trường đã khóa vòi không dùng nữa vì hỏng lõi lọc không có người thay.',
    instructions: [
      'Giai đoạn 1: Đánh giá nguyên nhân đứt gãy vận hành tại địa phương.',
      'Giai đoạn 2: Chuyển giao quyền làm chủ (Ownership) và kỹ năng bảo trì cho nhà trường.',
      'Giai đoạn 3: Báo cáo minh bạch cả khó khăn lẫn giải pháp cho nhà tài trợ quốc tế.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tìm hiểu vì sao máy lọc nước bị bỏ không',
        description: 'Khi quay lại kiểm tra 3 điểm trường, em thấy nước suối mùa mưa nhiều phù sa làm tắc màng lọc thô chỉ sau 1 tháng, còn nhân viên trường không biết cách sục rửa ngược.',
        options: [
          { label: 'Gặp gỡ hiệu trưởng và bác bảo vệ trường tìm hiểu thực tế nguồn nước mùa mưa, thiết kế thêm bể lắng cát sơ cấp trước máy lọc và hướng dẫn thao tác sục rửa đơn giản', reasoning: 'Dự án cộng đồng bền vững không chỉ "tặng máy rồi đi", mà phải phù hợp điều kiện địa phương quanh năm.', outcome: 'Sau khi lắp bể lắng thô và hướng dẫn tại chỗ, cả 3 máy chạy lại ổn định với nước trong vắt!', tone: 'positive', score: 3 },
          { label: 'Trách mắng nhà trường lười biếng không biết giữ gìn đồ tài trợ', reasoning: 'Đổ lỗi cho người thụ hưởng khi thiết kế kỹ thuật ban đầu chưa tính tới mùa mưa lũ.', outcome: 'Nhà trường ngại hợp tác trong các dự án giáo dục tiếp theo.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Đảm bảo tính bền vững (Sustainability) khi dự án kết thúc',
        description: 'Dự án tài trợ sẽ kết thúc sau 1 năm nữa. Làm sao để 5 năm sau học sinh vẫn có nước sạch uống hàng ngày?',
        options: [
          { label: 'Thành lập Ban Nước sạch gồm giáo viên – phụ huynh – học sinh, tập huấn bảo trì cầm tay chỉ việc và kết nối quỹ vận hành nhỏ từ địa phương để chủ động mua lõi lọc thay thế', reasoning: 'Chuyển giao năng lực và quyền sở hữu cho cộng đồng địa phương là chìa khóa của mọi dự án phát triển.', outcome: 'Các thầy cô và phụ huynh tự tin tự vận hành bảo dưỡng hệ thống sạch sẽ suốt nhiều năm!', tone: 'positive', score: 3 },
          { label: 'Để số điện thoại văn phòng ở thành phố bảo bao giờ hỏng thì gọi', reasoning: 'Khoảng cách địa lý xa và hết ngân sách tài trợ sẽ làm hệ thống đắp chiếu vĩnh viễn.', outcome: 'Máy lọc hư hỏng hàng loạt sau khi dự án đóng sổ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Báo cáo định kỳ cho nhà tài trợ quốc tế',
        description: 'Khi viết báo cáo quý gửi nhà tài trợ nước ngoài, em trình bày sự cố tắc lọc ở 3 điểm trường vừa qua thế nào?',
        options: [
          { label: 'Báo cáo trung thực cả thách thức nguồn nước phù sa mùa mưa lẫn giải pháp kỹ thuật bổ sung đã khắc phục hiệu quả, kèm số liệu kiểm nghiệm nước đạt chuẩn', reasoning: 'Nhà tài trợ quốc tế rất trân trọng sự minh bạch, bài học thực tế (Lessons Learned) và năng lực giải quyết vấn đề trung thực.', outcome: 'Nhà tài trợ ấn tượng với báo cáo sâu sắc và quyết định tài trợ mở rộng thêm 20 điểm trường mới!', tone: 'positive', score: 3 },
          { label: 'Chụp ảnh 3 máy ngày mới lắp để báo cáo rằng 12/12 trường chạy hoàn hảo không có vấn đề gì', reasoning: 'Che giấu rủi ro vận hành vi phạm quy chuẩn minh bạch (Accountability) của dự án cộng đồng.', outcome: 'Khi nhà tài trợ đi kiểm tra độc lập phát hiện máy đang khóa, dự án bị cắt tài trợ ngay.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thích ứng kỹ thuật theo bối cảnh địa phương', description: 'Tính tới mùa mưa phù sa và năng lực bảo trì.' },
      { criterion: 'Chuyển giao bền vững cho cộng đồng', description: 'Tập huấn bảo trì và quỹ duy trì tại chỗ.' },
      { criterion: 'Minh bạch báo cáo nhà tài trợ', description: 'Chia sẻ trung thực bài học và cách khắc phục.' },
    ],
  },
];

export const EDUCATION_LAW_SOCIAL_ROLEPLAY_TASKS: CareerTask[] = SEEDS.map(buildRoleplayTask);
