import type { CareerTask } from '../../types/index.ts';
import { buildRoleplayTask, type RoleplayScenarioSeed } from './roleplayBuilder.ts';

const SEEDS: RoleplayScenarioSeed[] = [
  {
    id: 'task-rp-021',
    careerId: 'bac-si-da-khoa-noi-khoa',
    careerTitle: 'Bác sĩ Nội khoa (Internal Medicine Physician)',
    title: 'Thử vai Bác sĩ Nội khoa: Khai thác bệnh sử & Chẩn đoán phân biệt cơn đau ngực',
    scenario: 'Một bệnh nhân nam 54 tuổi đến phòng khám nội tổng quát than đau tức vùng thượng vị và ngực trái âm ỉ từ sáng sau bữa ăn sáng nhiều dầu mỡ.',
    instructions: [
      'Giai đoạn 1: Hỏi bệnh sử có trọng tâm để không bỏ sót cấp cứu tim mạch.',
      'Giai đoạn 2: Chỉ định cận lâm sàng ưu tiên hợp lý.',
      'Giai đoạn 3: Tư vấn kết quả minh bạch và phối hợp liên chuyên khoa.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khai thác dấu hiệu cảnh báo đỏ (Red Flags)',
        description: 'Bệnh nhân nghĩ mình chỉ bị đau dạ dày nên xin uống thuốc dạ dày rồi về. Em hỏi và kiểm tra gì ngay lập tức?',
        options: [
          { label: 'Hỏi kỹ hướng lan đau lên vai/hàm, khó thở, vã mồ hôi lạnh và đo ngay huyết áp, SpO₂, điện tâm đồ (ECG)', reasoning: 'Đau thượng vị ở người trung niên có thể là biểu hiện của nhồi máu cơ tim thành dưới.', outcome: 'Phát hiện bệnh nhân hơi vã mồ hôi và tiền sử tăng huyết áp bỏ thuốc 2 tháng!', tone: 'positive', score: 3 },
          { label: 'Kê ngay thuốc giảm đau dạ dày theo lời tự đoán của bệnh nhân cho nhanh', reasoning: 'Bỏ qua sàng lọc tim mạch trên bệnh nhân có yếu tố nguy cơ cực kỳ nguy hiểm.', outcome: 'Bệnh nhân có nguy cơ bỏ lỡ giờ vàng cấp cứu tim mạch nếu thật sự là thiếu máu cơ tim.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Xử trí theo kết quả cận lâm sàng',
        description: 'Kết quả ECG và xét nghiệm men tim Troponin đều bình thường sau 2 lần kiểm tra; bác sĩ xác định viêm dạ dày trào ngược cấp.',
        options: [
          { label: 'Giải thích rõ đã loại trừ nguy cơ tim mạch cấp, kê phác đồ dạ dày kèm hẹn tái khám huyết áp', reasoning: 'An toàn kép: loại trừ bệnh nguy hiểm trước, điều trị đúng bệnh và quản lý yếu tố nền lâu dài.', outcome: 'Bệnh nhân yên tâm hoàn toàn và cam kết uống thuốc huyết áp đều đặn.', tone: 'positive', score: 3 },
          { label: 'Cho bệnh nhân chụp CT toàn thân tốn kém dù không có chỉ định lâm sàng', reasoning: 'Lạm dụng chẩn đoán hình ảnh gây tốn kém và phơi nhiễm tia không cần thiết.', outcome: 'Bệnh nhân lo lắng quá mức và tốn kém chi phí.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Giáo dục dự phòng cho người bệnh',
        description: 'Trước khi bệnh nhân ra về, lời dặn nào thể hiện đúng vai trò bác sĩ nội khoa toàn diện?',
        options: [
          { label: 'Hướng dẫn dấu hiệu cần quay lại cấp cứu ngay, chế độ ăn giảm muối/mỡ và lịch theo dõi huyết áp tại nhà', reasoning: 'Y học nội khoa chú trọng đồng hành phòng ngừa biến chứng dài hạn.', outcome: 'Sau 1 tháng tái khám, huyết áp và triệu chứng tiêu hóa của bệnh nhân ổn định tốt.', tone: 'positive', score: 3 },
          { label: 'Chỉ đưa toa thuốc không giải thích thêm vì phòng khám đông', reasoning: 'Thiếu hướng dẫn dấu hiệu cảnh báo khiến người bệnh chủ quan nếu triệu chứng đổi khác.', outcome: 'Người bệnh quên tái khám định kỳ.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy loại trừ ca nguy hiểm (Red Flags)', description: 'Luôn ưu tiên kiểm tra tim mạch trước khi chẩn đoán lành tính.' },
      { criterion: 'Chỉ định cận lâm sàng hợp lý', description: 'Đúng bệnh, không lạm dụng xét nghiệm.' },
      { criterion: 'Giao tiếp thấu cảm & Giáo dục sức khỏe', description: 'Giải thích dễ hiểu giúp người bệnh tuân thủ điều trị.' },
    ],
  },
  {
    id: 'task-rp-022',
    careerId: 'bac-si-ngoai-khoa-phau-thuat',
    careerTitle: 'Bác sĩ Ngoại khoa phẫu thuật (General Surgeon)',
    title: 'Thử vai Bác sĩ Ngoại khoa: Kiểm tra bảng kiểm an toàn phẫu thuật WHO trước ca mổ',
    scenario: 'Bệnh nhân chuẩn bị vào phòng mổ cắt ruột thừa nội soi cấp cứu. Khi thực hiện bước "Sign In" trước gây mê, em phát hiện hồ sơ ghi nhóm máu khác với nhãn túi máu dự phòng.',
    instructions: [
      'Giai đoạn 1: Thực hiện nghiêm túc Bảng kiểm an toàn phẫu thuật (Surgical Safety Checklist).',
      'Giai đoạn 2: Phối hợp kíp gây mê, điều dưỡng dụng cụ xử lý sai lệch hồ sơ.',
      'Giai đoạn 3: Giải thích rõ ràng cho người nhà bệnh nhân sau ca mổ.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Dừng lại khi thấy bất thường',
        description: 'Kíp mổ đang vội vì phía sau còn 2 ca khác. Em phát hiện phiếu xét nghiệm máu ghi nhóm O nhưng giấy dự trù ghi nhóm A.',
        options: [
          { label: 'Yêu cầu tạm dừng ngay quy trình chuẩn bị (Stop the Line) để kiểm tra chéo lại xét nghiệm định nhóm máu gốc', reasoning: 'An toàn người bệnh là tuyệt đối; sai lệch hành chính trong phòng mổ không bao giờ được bỏ qua.', outcome: 'Phát hiện nhân viên nhập nhầm tên bệnh nhân trùng họ trên giấy dự trù và sửa kịp thời!', tone: 'positive', score: 3 },
          { label: 'Bỏ qua vì nghĩ ca nội soi ruột thừa ít khi phải truyền máu', reasoning: 'Thái độ chủ quan phá vỡ văn hóa an toàn phòng mổ.', outcome: 'Vi phạm nghiêm trọng quy trình an toàn phẫu thuật bệnh viện.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Bước Time-Out trước rạch da',
        description: 'Trước khi cầm dao rạch da, toàn bộ phẫu thuật viên, bác sĩ gây mê và điều dưỡng thực hiện bước Time-Out để xác nhận điều gì?',
        options: [
          { label: 'Đọc to xác nhận đúng người bệnh, đúng vị trí phẫu thuật, kháng sinh dự phòng và đủ dụng cụ gạc đếm', reasoning: 'Đếm gạc và xác nhận vị trí mổ ngăn ngừa hoàn toàn lỗi nhầm bên hoặc sót vật tư.', outcome: 'Ca mổ nội soi diễn ra chính xác, ít mất máu trong 35 phút.', tone: 'positive', score: 3 },
          { label: 'Bắt đầu mổ luôn cho tiết kiệm 1 phút', reasoning: 'Tiết kiệm 1 phút nhưng đánh mất lá chắn an toàn tập thể.', outcome: 'Dễ xảy ra thiếu sót phối hợp giữa bác sĩ gây mê và phẫu thuật viên.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Trao đổi hậu phẫu',
        description: 'Sau ca mổ thành công, em trao đổi gì với gia đình người bệnh đang lo lắng ngoài hành lang?',
        options: [
          { label: 'Thông báo rõ tình trạng ca mổ, hướng dẫn theo dõi nhu động ruột, vận động sớm và dấu hiệu vết mổ cần báo', reasoning: 'Minh bạch thông tin giúp gia đình an tâm và hỗ trợ hồi phục nhanh.', outcome: 'Gia đình xúc động cảm ơn kíp mổ tận tâm, bệnh nhân xuất viện khỏe mạnh sau 3 ngày.', tone: 'positive', score: 3 },
          { label: 'Nói vắn tắt "Xong rồi" rồi đi thẳng không dặn dò', reasoning: 'Thiếu giao tiếp nhân văn làm người nhà hoang mang về cách chăm sóc sau mổ.', outcome: 'Người nhà phải đi hỏi lại nhiều nhân viên khác.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Văn hóa an toàn phẫu thuật WHO', description: 'Kiên quyết tạm dừng khi có bất kỳ sai lệch nào.' },
      { criterion: 'Làm việc nhóm phòng mổ', description: 'Tôn trọng tiếng nói của cả gây mê và điều dưỡng.' },
      { criterion: 'Giao tiếp hậu phẫu chuẩn mực', description: 'Rõ ràng, trấn an và hướng dẫn chăm sóc cụ thể.' },
    ],
  },
  {
    id: 'task-rp-023',
    careerId: 'bac-si-nhi-khoa',
    careerTitle: 'Bác sĩ Nhi khoa (Pediatrician)',
    title: 'Thử vai Bác sĩ Nhi khoa: Khám bé 3 tuổi sốt cao co giật & Trấn an phụ huynh',
    scenario: 'Mẹ bé 3 tuổi hoảng loạn bế con vào phòng khám nhi vì bé vừa sốt 39.5°C kèm ho nhiều, khóc thét sợ áo blouse trắng không chịu cho bác sĩ đặt ống nghe.',
    instructions: [
      'Giai đoạn 1: Tạo tâm lý an toàn để bé hợp tác thăm khám.',
      'Giai đoạn 2: Tính liều thuốc hạ sốt chuẩn theo cân nặng thay vì theo tuổi.',
      'Giai đoạn 3: Hướng dẫn cha mẹ xử trí đúng khi trẻ sốt cao tại nhà.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tiếp cận bệnh nhi sợ bác sĩ',
        description: 'Bé khóc nức nở ôm chặt mẹ không cho đụng vào người. Em xử lý thế nào để nghe được phổi bé chính xác?',
        options: [
          { label: 'Ngồi ngang tầm mắt bé, cho bé chạm thử ống nghe ấm, nhờ mẹ bế bé trên đùi và khen bé dũng cảm', reasoning: 'Nghe phổi khi trẻ khóc thét rất khó chính xác; tạo sự thân thiện giúp khám nhanh và chuẩn.', outcome: 'Bé nín khóc tò mò nhìn ống nghe hình thú, giúp em nghe rõ rì rào phế nang hai phổi!', tone: 'positive', score: 3 },
          { label: 'Yêu cầu hai người giữ chặt tay chân bé để khám cho nhanh', reasoning: 'Gây sang chấn tâm lý sợ bệnh viện lâu dài cho trẻ nhỏ.', outcome: 'Bé khóc dữ dội hơn, khó phân biệt tiếng thở và tiếng khóc.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 2: Kê liều thuốc nhi khoa',
        description: 'Bé 3 tuổi nhưng chỉ nặng 12 kg (nhỏ cân hơn trung bình). Em kê liều hạ sốt Paracetamol theo tiêu chí nào?',
        options: [
          { label: 'Cân lại chính xác trọng lượng (12 kg) và tính liều chuẩn 10–15 mg/kg/lần, ghi rõ ml trên ống đong', reasoning: 'Liều nhi khoa tuyệt đối phải tính theo cân nặng (mg/kg), không ước lượng theo tuổi.', outcome: 'Đưa ra đúng liều 180 mg an toàn, tránh quá liều gan cho bé nhỏ cân!', tone: 'positive', score: 3 },
          { label: 'Cứ lấy liều cố định cho trẻ 3–5 tuổi ghi trên vỏ hộp', reasoning: 'Trẻ nhẹ cân dùng liều trung bình theo tuổi có nguy cơ quá liều.', outcome: 'Liều thuốc cao hơn mức tối ưu theo cân nặng thực tế của bé.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Hướng dẫn mẹ chăm sóc tại nhà',
        description: 'Người mẹ lo lắng hỏi có nên ủ kín chăn và lau cồn cho bé mau hạ sốt không. Em giải thích thế nào?',
        options: [
          { label: 'Giải thích mặc đồ thoáng mát, bù đủ nước/Oresol, tuyệt đối không lau cồn và dặn các dấu hiệu nặng cần đưa đi viện ngay', reasoning: 'Sửa các mẹo dân gian sai lệch bằng kiến thức khoa học dễ hiểu cho phụ huynh.', outcome: 'Người mẹ bình tĩnh ghi chép lại và chăm sóc bé hạ sốt an toàn tại nhà.', tone: 'positive', score: 3 },
          { label: 'Gật đầu bảo làm theo kinh nghiệm dân gian cũng được', reasoning: 'Lau cồn dễ gây ngộ độc qua da và lạnh run cho trẻ nhỏ.', outcome: 'Phụ huynh áp dụng sai cách làm bé mệt hơn.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tâm lý tiếp xúc trẻ nhỏ', description: 'Kiên nhẫn, thân thiện để trẻ hợp tác.' },
      { criterion: 'Độ chính xác liều nhi khoa', description: 'Luôn tính theo cân nặng kg thực tế.' },
      { criterion: 'Truyền thông với phụ huynh', description: 'Trấn an và chỉnh sửa hiểu lầm chăm sóc trẻ.' },
    ],
  },
  {
    id: 'task-rp-024',
    careerId: 'ky-thuat-vien-phuc-hoi-chuc-nang',
    careerTitle: 'Kỹ thuật viên Phục hồi chức năng (Physiotherapist)',
    title: 'Thử vai Vật lý trị liệu: Lên lộ trình tập đi lại cho vận động viên sau mổ dây chằng',
    scenario: 'Một bạn trẻ 19 tuổi vừa mổ tái tạo dây chằng chéo trước (ACL) khớp gối được 2 tuần. Bạn nóng lòng muốn chạy bộ lại ngay tuần tới nhưng khớp gối vẫn còn sưng nhẹ.',
    instructions: [
      'Giai đoạn 1: Đánh giá tầm vận động khớp và giải thích sinh lý lành mô.',
      'Giai đoạn 2: Chọn bài tập phục hồi đúng giai đoạn bảo vệ mảnh ghép.',
      'Giai đoạn 3: Động viên tâm lý kiên trì vượt qua giai đoạn phục hồi dài hạn.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Giải thích vì sao chưa thể chạy sớm',
        description: 'Bệnh nhân nói "Em hết đau nhiều rồi, cho em chạy nhẹ ngay để kịp giải đấu tháng sau". Em phản hồi thế nào?',
        options: [
          { label: 'Đo góc duỗi/gập gối bằng thước Goniometer và giải thích mảnh ghép dây chằng cần thời gian tái tạo mạch máu nên chạy sớm sẽ đứt lại', reasoning: 'Cảm giác hết đau không đồng nghĩa mô sinh học đã chịu lực được; giải thích bằng cơ sở khoa học giúp bệnh nhân hợp tác.', outcome: 'Bạn trẻ hiểu rõ nguy cơ tái đứt và đồng ý tuân theo lộ trình từng tuần.', tone: 'positive', score: 3 },
          { label: 'Chiều ý cho bệnh nhân chạy thử trên máy chạy bộ tốc độ cao', reasoning: 'Đặt áp lực cắt lên mảnh ghép mới mổ 2 tuần dễ làm hỏng toàn bộ ca phẫu thuật.', outcome: 'Khớp gối sưng to trở lại và có dấu hiệu lỏng khớp.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Thiết kế bài tập tuần thứ 2–4',
        description: 'Mục tiêu quan trọng nhất trong tháng đầu sau mổ dây chằng gối là gì?',
        options: [
          { label: 'Giảm sưng chườm lạnh, lấy lại hoàn toàn độ duỗi thẳng gối 0° và kích hoạt cơ tứ đầu đùi đẳng trường nhẹ nhàng', reasoning: 'Mất duỗi thẳng gối sớm là biến chứng rất khó sửa về sau; kích hoạt cơ giữ sức mà không xoắn gối.', outcome: 'Sau 3 tuần gối hết sưng và duỗi thẳng hoàn toàn đạt 0°!', tone: 'positive', score: 3 },
          { label: 'Cho bệnh nhân tập gánh tạ nặng ngồi xổm sâu ngay lập tức', reasoning: 'Quá tải khớp khi sưng viêm gây đau và tổn thương sụn khớp.', outcome: 'Bệnh nhân đau nhói khớp và bỏ tập.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Giữ lửa động lực phục hồi 6–9 tháng',
        description: 'Tháng thứ 3 bệnh nhân chán nản vì tập đi tập lại các bài đơn điệu. Em giúp bạn duy trì nghị lực thế nào?',
        options: [
          { label: 'Chia nhỏ cột mốc đo sức cơ cụ thể mỗi 2 tuần và kết hợp bài tập thăng bằng mô phỏng động tác thể thao an toàn', reasoning: 'Thấy sự tiến bộ đo lường được giúp người bệnh kiên trì suốt hành trình dài.', outcome: 'Bạn trẻ hoàn thành kiểm tra sức cơ đạt 95% chân lành và trở lại sân đấu an toàn!', tone: 'positive', score: 3 },
          { label: 'Bảo bệnh nhân tự về nhà tập đại cho qua ngày', reasoning: 'Thiếu giám sát kỹ thuật dễ tập sai tư thế lệch trục chi.', outcome: 'Dáng đi khập khiễng kéo dài.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nắm vững sinh lý phục hồi mô', description: 'Không đốt cháy giai đoạn theo cảm tính.' },
      { criterion: 'Chọn bài tập đúng mốc thời gian', description: 'Ưu tiên giảm sưng và duỗi gối chuẩn.' },
      { criterion: 'Đồng hành tâm lý người tập', description: 'Đặt mục tiêu nhỏ giúp duy trì kiên trì.' },
    ],
  },
  {
    id: 'task-rp-025',
    careerId: 'chuyen-vien-dinh-duong-lam-sang',
    careerTitle: 'Chuyên viên Dinh dưỡng lâm sàng (Clinical Dietitian / Nutritionist)',
    title: 'Thử vai Dinh dưỡng lâm sàng: Thiết kế thực đơn cho bệnh nhân tiểu đường kèm bệnh thận',
    scenario: 'Một bác 62 tuổi mới phát hiện đái tháo đường type 2 kèm suy thận giai đoạn nhẹ rất hoang mang vì đọc trên mạng thấy người bảo phải ăn nhiều đạm, người lại bảo kiêng tuyệt đối tinh bột.',
    instructions: [
      'Giai đoạn 1: Đánh giá tình trạng dinh dưỡng và bác bỏ thông tin sai lệch.',
      'Giai đoạn 2: Cân đối khẩu phần tinh bột chậm, đạm vừa đủ và kiểm soát muối/kali.',
      'Giai đoạn 3: Hướng dẫn cách lựa chọn thực phẩm Việt Nam dễ áp dụng hàng ngày.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Giải tỏa hiểu lầm thực đơn',
        description: 'Bác bệnh nhân định bỏ hẳn cơm để uống nước ép trái cây mỗi ngày. Em tư vấn ngay thế nào?',
        options: [
          { label: 'Giải thích nước ép mất chất xơ làm đường huyết tăng vọt nhanh hơn cơm và nhịn tinh bột gây tụt đường huyết nguy hiểm', reasoning: 'Nhiều người nhầm trái cây ép là lành tính cho người tiểu đường dù chỉ số đường huyết rất cao.', outcome: 'Bác bệnh nhân giật mình nhận ra sai lầm và dừng uống nước ép đóng chai.', tone: 'positive', score: 3 },
          { label: 'Đồng ý cho bác chỉ uống nước ép hoa quả cả tuần để giảm cân nhanh', reasoning: 'Gây rối loạn đường huyết nặng và thiếu đạm nuôi cơ.', outcome: 'Đường huyết của bác tăng vọt sau 3 ngày.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Cân đối dinh dưỡng bệnh lý kép',
        description: 'Bác vừa bị tiểu đường vừa có thận yếu, em điều chỉnh tỷ lệ đạm và muối thế nào?',
        options: [
          { label: 'Kiểm soát lượng đạm vừa đủ theo cân nặng (0.8 g/kg/ngày) ưu tiên đạm dễ tiêu, giảm muối nêm và dùng cơm gạo lứt/rau xanh trước bữa', reasoning: 'Ăn quá nhiều đạm làm tăng áp lực lọc cho thận yếu; ăn rau trước giúp làm chậm hấp thu đường.', outcome: 'Thực đơn cân bằng giúp cả đường huyết lẫn chỉ số thận ổn định!', tone: 'positive', score: 3 },
          { label: 'Khuyên ăn thật nhiều thịt bò mỗi bữa để bù tinh bột', reasoning: 'Chế độ ăn quá giàu đạm động vật làm thận suy nhanh hơn.', outcome: 'Chỉ số xét nghiệm thận xấu đi ở kỳ kiểm tra sau.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Công cụ thực hành đơn giản tại bếp',
        description: 'Làm sao để bác ở nhà tự chia suất ăn mà không cần cân tiểu ly phức tạp từng gram mỗi bữa?',
        options: [
          { label: 'Dạy quy tắc "Đĩa ăn cân bằng": 1/2 đĩa rau luộc, 1/4 đạm vừa lòng bàn tay, 1/4 tinh bột phức hợp + 1 nắm tay trái cây ít ngọt', reasoning: 'Phương pháp trực quan theo bàn tay/đĩa ăn giúp người lớn tuổi dễ duy trì lâu dài.', outcome: 'Cả gia đình áp dụng vui vẻ và chỉ số HbA1c của bác giảm đẹp sau 3 tháng.', tone: 'positive', score: 3 },
          { label: 'Phát bảng tính calo 10 trang bằng tiếng Anh chuyên ngành', reasoning: 'Quá phức tạp khiến người bệnh bỏ cuộc ngay tuần đầu.', outcome: 'Bệnh nhân vứt tờ hướng dẫn vào ngăn kéo.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Cân bằng đa bệnh lý chính xác', description: 'Hiểu tương tác giữa tiểu đường và chức năng thận.' },
      { criterion: 'Truyền thông chỉnh sửa tin đồn', description: 'Giải thích rõ bẫy nước ép và nhịn ăn cực đoan.' },
      { criterion: 'Tính ứng dụng đời thực', description: 'Biến khẩu phần y khoa thành đĩa ăn quen thuộc.' },
    ],
  },
  {
    id: 'task-rp-026',
    careerId: 'duoc-si-nghien-cuu-phat-trien-rd',
    careerTitle: 'Dược sĩ R&D bào chế thuốc (Pharmaceutical Formulation R&D Scientist)',
    title: 'Thử vai Dược sĩ R&D: Giải quyết lỗi viên nén rã chậm trong thử nghiệm ổn định',
    scenario: 'Lô viên nén vitamin C giải phóng chuẩn ở phòng thí nghiệm sau 3 tháng lưu tủ lão hóa gia tốc 40°C bị biến màu vàng nhẹ và thời gian rã kéo dài vượt chuẩn 15 phút.',
    instructions: [
      'Giai đoạn 1: Phân tích nguyên nhân hóa lý giữa tá dược, độ ẩm và lực dập viên.',
      'Giai đoạn 2: Điều chỉnh công thức tá dược rã và bao bì chống ẩm.',
      'Giai đoạn 3: Thiết lập thử nghiệm độ ổn định lại đúng quy chuẩn.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Truy tìm nguyên nhân biến đổi viên thuốc',
        description: 'Vitamin C rất nhạy cảm với ẩm và oxy hóa. Kiểm tra mẫu cho thấy viên hút ẩm từ vỉ PVC thường và bị đóng cứng bề mặt.',
        options: [
          { label: 'Xác định nguyên nhân do bao bì thấm ẩm kết hợp hàm lượng tá dược siêu rã chưa đủ bù lực dập cao', reasoning: 'Độ ẩm lọt vào gây oxy hóa hoạt chất và tạo cầu kết tinh làm viên cứng khó rã.', outcome: 'Phân tích độ ẩm Karl Fischer xác nhận viên tăng 4% ẩm so với ngày đầu!', tone: 'positive', score: 3 },
          { label: 'Thêm phẩm màu vàng đậm hơn để che dấu vết oxy hóa trên viên', reasoning: 'Che khuyết điểm không khắc phục được mất hàm lượng hoạt chất và độ rã.', outcome: 'Lô mẫu trượt hoàn toàn kiểm nghiệm hàm lượng sau tháng thứ 6.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Tối ưu công thức và bao bì',
        description: 'Em đề xuất thay đổi nào cho mẻ thử nghiệm bào chế tiếp theo?',
        options: [
          { label: 'Điều chỉnh tỷ lệ tá dược siêu rã Croscarmellose, giảm nhẹ lực dập trong giới hạn độ cứng và chuyển sang vỉ nhôm–nhôm chống ẩm', reasoning: 'Giải quyết đồng bộ cả cấu trúc rã bên trong lẫn hàng rào chống ẩm bên ngoài.', outcome: 'Viên mẫu mới trắng sáng, rã hoàn toàn chỉ trong 6 phút!', tone: 'positive', score: 3 },
          { label: 'Nén viên lỏng tay đến mức chạm vào là vỡ vụn', reasoning: 'Viên quá bở sẽ vỡ nát khi vận chuyển và đóng vỉ công nghiệp.', outcome: 'Tỷ lệ viên sứt mẻ ở thử nghiệm độ mài mòn lên tới 18%.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kiểm chứng lại độ ổn định',
        description: 'Sau khi có công thức tối ưu, bước bắt buộc trước khi chuyển giao sang nhà máy sản xuất lớn là gì?',
        options: [
          { label: 'Chạy 3 lô thử nghiệm (Pilot Scale) qua theo dõi độ ổn định ICH ở điều kiện thực và gia tốc', reasoning: 'Phóng đại quy mô từ phòng lab lên máy dập công nghiệp cần kiểm chứng lặp lại trên 3 lô.', outcome: 'Cả 3 lô đều đạt độ rã, độ cứng và hàm lượng sau 6 tháng gia tốc.', tone: 'positive', score: 3 },
          { label: 'Đưa ngay ra thị trường không cần thử nghiệm lại độ ổn định', reasoning: 'Vi phạm quy định đăng ký thuốc và rủi ro thu hồi sản phẩm.', outcome: 'Hồ sơ đăng ký thuốc bị cơ quan quản lý từ chối.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy khoa học bào chế', description: 'Liên kết lực dập, tá dược, độ ẩm và bao bì.' },
      { criterion: 'Trung thực nghiên cứu', description: 'Không che giấu dấu hiệu oxy hóa sản phẩm.' },
      { criterion: 'Tuân thủ chuẩn chuyển giao R&D', description: 'Kiểm chứng 3 lô Pilot và độ ổn định ICH.' },
    ],
  },
  {
    id: 'task-rp-027',
    careerId: 'chuyen-vien-kiem-nghiem-duoc-pham',
    careerTitle: 'Chuyên viên Kiểm nghiệm thuốc và mỹ phẩm (Quality Control - QC Chemist)',
    title: 'Thử vai QC Chemist: Xử lý kết quả HPLC ngoài tiêu chuẩn (OOS) trung thực',
    scenario: 'Khi chạy máy sắc ký lỏng hiệu năng cao (HPLC) kiểm nghiệm hàm lượng lô kem dưỡng da mới, một mẫu cho kết quả thấp hơn chuẩn 4% (Out of Specification). Sếp sản xuất hối thúc em sửa hoặc chạy lại cho tới khi đạt.',
    instructions: [
      'Giai đoạn 1: Tuân thủ quy trình điều tra kết quả ngoài tiêu chuẩn (OOS Investigation).',
      'Giai đoạn 2: Kiểm tra lỗi thao tác phòng thí nghiệm trước khi kết luận lô hàng.',
      'Giai đoạn 3: Giữ vững tính liêm chính dữ liệu (Data Integrity ALCOA+).',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Phản ứng khi có kết quả OOS',
        description: 'Máy HPLC vừa trả ra đỉnh sắc ký thấp hơn ngưỡng cho phép. Em làm gì đầu tiên trước khi vứt bỏ dung dịch mẫu?',
        options: [
          { label: 'Giữ nguyên toàn bộ bình mẫu gốc, báo cáo quản lý QC mở phiếu điều tra OOS Giai đoạn 1 để kiểm tra lỗi pha mẫu hay bọt khí máy', reasoning: 'Không bao giờ được hủy mẫu gốc hoặc chạy lại lén cho đến khi điều tra xong nguyên nhân phòng lab.', outcome: 'Kiểm tra lại bình định mức và lọ tiêm phát hiện kim tiêm HPLC bị bọt khí ở mũi hút!', tone: 'positive', score: 3 },
          { label: 'Xóa file kết quả trên máy tính và tiêm lại mẫu khác cho đẹp báo cáo', reasoning: 'Xóa dữ liệu gốc vi phạm nghiêm trọng nguyên tắc toàn vẹn dữ liệu ALCOA+.', outcome: 'Bị thanh tra chất lượng phát hiện audit trail mất dấu và đình chỉ dây chuyền!', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chạy lặp lại có kiểm soát',
        description: 'Sau khi xác định rõ lỗi do bọt khí kim tiêm và ghi biên bản sự cố thiết bị, em thực hiện tiếp thế nào?',
        options: [
          { label: 'Bảo trì kim tiêm, chạy kiểm tra độ phù hợp hệ thống (System Suitability) đạt rồi mới phân tích lại đúng mẫu gốc theo quy trình phê duyệt', reasoning: 'Mọi lần chạy lại đều phải được phê duyệt trước và lưu giữ đủ cả dữ liệu lỗi cũ lẫn dữ liệu mới.', outcome: 'Kết quả lặp lại đồng nhất, đạt 100.4% chuẩn với độ lệch chuẩn RSD < 0.8%!', tone: 'positive', score: 3 },
          { label: 'Chạy 10 lần rồi nhặt lấy 1 số cao nhất làm kết quả chính thức', reasoning: 'Hành vi "chọn số đẹp" (Testing into compliance) bị cấm tuyệt đối trong QC.', outcome: 'Kết quả không đáng tin cậy, có nguy cơ lô sản phẩm thật bị lỗi vẫn lọt ra ngoài.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Lưu trữ hồ sơ kiểm nghiệm',
        description: 'Bộ hồ sơ hoàn chỉnh để xuất xưởng lô sản phẩm này cần lưu những gì?',
        options: [
          { label: 'Lưu cả sắc ký đồ lần lỗi ban đầu, biên bản điều tra bọt khí, và sắc ký đồ hợp lệ kèm chữ ký kiểm tra chéo', reasoning: 'Tính minh bạch toàn phần giúp vượt qua mọi đợt thanh tra GMP/CGMP.', outcome: 'Lô hàng được phê duyệt xuất xưởng minh bạch và thanh tra đánh giá cao hồ sơ.', tone: 'positive', score: 3 },
          { label: 'Chỉ in tờ kết quả cuối cùng, vứt tờ lỗi vào sọt rác', reasoning: 'Thiếu dấu vết kiểm toán (Audit Trail) là lỗi nặng nhất trong kiểm nghiệm.', outcome: 'Không giải trình được khi kiểm toán chất lượng cuối năm.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Liêm chính dữ liệu (ALCOA+)', description: 'Tuyệt đối không xóa hoặc sửa số liệu gốc.' },
      { criterion: 'Quy trình điều tra OOS chuẩn', description: 'Giữ mẫu gốc và phân biệt lỗi thiết bị với lỗi lô hàng.' },
      { criterion: 'Bản lĩnh nghề nghiệp QC', description: 'Không khuất phục trước áp lực chạy đua tiến độ.' },
    ],
  },
  {
    id: 'task-rp-028',
    careerId: 'chuyen-vien-dang-ky-thuoc-regulatory',
    careerTitle: 'Chuyên viên Đăng ký lưu hành Dược phẩm (Regulatory Affairs Specialist - RA)',
    title: 'Thử vai Regulatory Affairs: Thẩm định hồ sơ công bố thuốc mới đúng luật',
    scenario: 'Công ty chuẩn bị nộp hồ sơ gia hạn và cập nhật tờ hướng dẫn sử dụng cho một thuốc điều trị dị ứng theo chuẩn ACTD. Em phát hiện bộ phận Marketing đòi in thêm công dụng "trị dứt điểm hoàn toàn" lên vỏ hộp.',
    instructions: [
      'Giai đoạn 1: Kiểm soát nội dung nhãn thuốc đúng hồ sơ pháp lý được duyệt.',
      'Giai đoạn 2: Sắp xếp đầy đủ các phần hồ sơ kỹ thuật ACTD (Hành chính, Chất lượng, Tiền lâm sàng, Lâm sàng).',
      'Giai đoạn 3: Theo dõi công văn bổ sung từ Cục Quản lý Dược đúng hạn.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chặn nội dung quảng cáo quá mức trên nhãn',
        description: 'Đội Marketing gửi mẫu vỏ hộp mới có dòng chữ "Chữa khỏi vĩnh viễn chỉ sau 1 hộp" để em ký duyệt trước khi in.',
        options: [
          { label: 'Từ chối ký duyệt, giải thích nhãn thuốc chỉ được ghi đúng chỉ định đã được chứng minh lâm sàng và phê duyệt', reasoning: 'Ghi sai sự thật trên nhãn thuốc vi phạm Luật Dược và gây nguy hiểm cho người dùng.', outcome: 'Đội Marketing chỉnh sửa lại đúng chỉ định giảm triệu chứng theo hướng dẫn pháp lý.', tone: 'positive', score: 3 },
          { label: 'Ký đại cho kịp lịch in bao bì tuần tới', reasoning: 'Chịu trách nhiệm pháp lý trực tiếp và bị phạt thu hồi toàn bộ lô thuốc.', outcome: 'Hồ sơ bị trả về và công ty bị xử phạt vi phạm ghi nhãn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Hoàn thiện hồ sơ cập nhật an toàn',
        description: 'Cơ quan quản lý quốc tế vừa cập nhật thêm một cảnh báo thận trọng khi dùng cho phụ nữ mang thai. Em xử lý hồ sơ thế nào?',
        options: [
          { label: 'Nộp ngay hồ sơ thay đổi nhỏ/lớn cập nhật mục Thận trọng trong tờ hướng dẫn sử dụng cho Cục Quản lý Dược', reasoning: 'Cập nhật cảnh báo an toàn kịp thời là nghĩa vụ đạo đức và pháp lý hàng đầu của chuyên viên RA.', outcome: 'Hồ sơ được tiếp nhận nhanh chóng nhờ đầy đủ tài liệu tham chiếu quốc tế.', tone: 'positive', score: 3 },
          { label: 'Ẩn cảnh báo mới đi để khỏi ảnh hưởng doanh số bán hàng', reasoning: 'Che giấu cảnh báo an toàn đe dọa trực tiếp sức khỏe bà mẹ và thai nhi.', outcome: 'Vi phạm nghiêm trọng quy định cảnh giác dược.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Trả lời công văn yêu cầu bổ sung',
        description: 'Cục Quản lý Dược gửi công văn yêu cầu làm rõ phương pháp kiểm nghiệm tạp chất với thời hạn 60 ngày. Em điều phối thế nào?',
        options: [
          { label: 'Lập bảng phân công rõ ràng cho phòng R&D, QC và nhà máy theo từng mốc tuần để nộp trả lời đầy đủ trước hạn 15 ngày', reasoning: 'Chủ động quản lý tiến độ liên phòng ban tránh hồ sơ bị quá hạn hủy bỏ.', outcome: 'Thuốc được cấp số đăng ký gia hạn kịp thời không bị đứt nguồn cung bệnh viện!', tone: 'positive', score: 3 },
          { label: 'Đợi đến ngày thứ 58 mới gửi email cho phòng QC làm giúp', reasoning: 'Phòng QC cần thời gian chạy thực nghiệm kiểm chứng dữ liệu.', outcome: 'Nộp trễ hạn khiến hồ sơ bị đóng phải nộp lại từ đầu.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tuân thủ pháp lý ngành dược', description: 'Kiên quyết giữ chuẩn nội dung nhãn và chỉ định.' },
      { criterion: 'Ưu tiên an toàn người bệnh', description: 'Chủ động cập nhật cảnh báo cảnh giác dược.' },
      { criterion: 'Điều phối hồ sơ đúng hạn', description: 'Quản lý mốc thời gian liên phòng ban chặt chẽ.' },
    ],
  },
  {
    id: 'task-rp-029',
    careerId: 'ky-su-nong-nghiep-nha-kinh',
    careerTitle: 'Kỹ sư Nông nghiệp công nghệ cao (Smart Greenhouse Agriculture Engineer)',
    title: 'Thử vai Nông nghiệp Nhà kính: Cân bằng VPD và bệnh nấm phấn trắng ở dưa lưới',
    scenario: 'Nhà kính trồng dưa lưới chuẩn bị vào giai đoạn tạo lưới ngọt, nhưng tuần này mưa bão liên tục khiến độ ẩm trong nhà màng tăng vọt lên 92% và lá bắt đầu xuất hiện đốm phấn trắng.',
    instructions: [
      'Giai đoạn 1: Đọc chỉ số Thâm hụt áp suất hơi (VPD) để điều chỉnh khí hậu nhà kính.',
      'Giai đoạn 2: Kết hợp giải pháp thông gió, cắt tỉa và sinh học thay vì lạm dụng hóa chất.',
      'Giai đoạn 3: Điều chỉnh độ dẫn dinh dưỡng EC để giữ độ ngọt trái dưa.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Kiểm soát độ ẩm VPD',
        description: 'Nhiệt độ 24°C, độ ẩm 92% làm cây không thoát hơi nước được và nấm phấn trắng bùng phát. Em điều khiển thiết bị nào?',
        options: [
          { label: 'Bật quạt đối lưu kết hợp mở hé cửa nóc theo cảm biến và chạy hệ thống sưởi/hút ẩm nhẹ để đưa độ ẩm về 70–75%', reasoning: 'Lưu thông khí đều phá vỡ lớp màng ẩm bám trên lá, đưa VPD về ngưỡng cây hút dinh dưỡng khỏe.', outcome: 'Độ ẩm nhà kính ổn định ở 73%, lá khô ráo không còn giọt đọng sương!', tone: 'positive', score: 3 },
          { label: 'Đóng kín toàn bộ cửa và tăng tưới phun sương thêm cho mát', reasoning: 'Phun sương thêm khi ẩm đã 92% khiến nấm bệnh lan khắp vườn chỉ sau 24 giờ.', outcome: 'Bệnh phấn trắng bùng phát 60% diện tích nhà kính.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Xử lý đốm bệnh trên lá',
        description: 'Vài cây góc cuối luống đã có đốm phấn trắng. Dưa chuẩn bị thu hoạch sau 18 ngày nữa, em xử lý thế nào?',
        options: [
          { label: 'Tỉa bỏ cẩn thận lá bệnh cho vào túi kín, cải thiện ánh sáng tán và dùng chế phẩm sinh học vi sinh đối kháng an toàn', reasoning: 'Tuân thủ thời gian cách ly thu hoạch và tránh tồn dư hóa chất bảo vệ thực vật.', outcome: 'Ổ nấm được khoanh vùng dập tắt hoàn toàn mà vẫn đạt chuẩn sạch an toàn!', tone: 'positive', score: 3 },
          { label: 'Phun thuốc hóa học liều gấp đôi ngay sát ngày thu hoạch', reasoning: 'Gây tồn dư thuốc vượt ngưỡng cho phép, mất uy tín nông sản sạch.', outcome: 'Siêu thị kiểm tra test nhanh phát hiện dư lượng và từ chối nhập toàn bộ lô dưa.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Chỉnh dinh dưỡng giai đoạn làm ngọt',
        description: 'Trong 10 ngày cuối trước khi thu hoạch, hệ thống tưới nhỏ giọt cần điều chỉnh thế nào?',
        options: [
          { label: 'Giảm nhẹ lượng nước tưới theo chu kỳ có kiểm soát và tăng nhẹ tỷ lệ Kali để trái tích đường Brix cao', reasoning: 'Xiết nước nhẹ đúng kỹ thuật giúp trái cô đặc vị ngọt tự nhiên mà không nứt vỏ.', outcome: 'Trái dưa đạt độ ngọt 14.5° Brix đồng đều, đạt chuẩn xuất khẩu!', tone: 'positive', score: 3 },
          { label: 'Tưới ngập nước liên tục sát ngày hái cho trái nặng ký', reasoning: 'Hút quá nhiều nước cuối vụ làm trái nứt vỏ và nhạt vị.', outcome: '30% trái bị nứt tách vỏ ngay trên giàn.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Điều khiển vi khí hậu nhà màng', description: 'Hiểu mối quan hệ nhiệt, ẩm VPD và nấm bệnh.' },
      { criterion: 'Canh tác an toàn không dư lượng', description: 'Ưu tiên cắt tỉa và sinh học gần ngày thu hoạch.' },
      { criterion: 'Kỹ thuật dinh dưỡng theo giai đoạn cây', description: 'Biết điều chỉnh nước và Kali để tăng độ ngọt.' },
    ],
  },
  {
    id: 'task-rp-030',
    careerId: 'bac-si-thu-y-trang-trai',
    careerTitle: 'Bác sĩ thú y trang trại hiện đại (Livestock Veterinarian)',
    title: 'Thử vai Bác sĩ Thú y: Kiểm soát an toàn sinh học khi có đàn gia súc sốt bỏ ăn',
    scenario: 'Trang trại bò sữa công nghệ cao phát hiện 4 con ở chuồng C có biểu hiện sốt, chảy nước mũi và giảm sản lượng sữa đột ngột. Chủ trại sợ bị phạt nên muốn giấu và tự mua kháng sinh tiêm đại.',
    instructions: [
      'Giai đoạn 1: Cách ly ổ nghi nhiễm và thiết lập hàng rào an toàn sinh học.',
      'Giai đoạn 2: Chẩn đoán nguyên nhân trước khi dùng thuốc, tuyệt đối chống lạm dụng kháng sinh.',
      'Giai đoạn 3: Bảo đảm sữa từ bò đang điều trị không lẫn vào bồn sữa chung.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Ngăn lây lan toàn trang trại',
        description: '4 con bò chuồng C đang đứng sát máng ăn chung. Hành động đầu tiên của em là gì?',
        options: [
          { label: 'Chuyển ngay 4 con sang khu cách ly riêng, khử trùng máng ăn – lối đi và phân riêng nhân viên chăm sóc khu này', reasoning: 'An toàn sinh học và tách luồng là biện pháp hiệu quả nhất chặn dịch bùng phát cả trại.', outcome: 'Các chuồng A, B còn lại không ghi nhận thêm ca sốt nào trong 14 ngày!', tone: 'positive', score: 3 },
          { label: 'Để nguyên tại chuồng cũ rồi tối lén tiêm kháng sinh chung cả đàn', reasoning: 'Vừa không chặn được lây nhiễm qua đường tiếp xúc, vừa gây tồn dư kháng sinh toàn đàn.', outcome: 'Số ca bệnh tăng lên 25 con chỉ sau 3 ngày.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chẩn đoán và dùng thuốc hợp lý',
        description: 'Kết quả xét nghiệm cho thấy đây là nhiễm virus đường hô hấp kết hợp bội nhiễm nhẹ. Em xử lý phác đồ thế nào?',
        options: [
          { label: 'Lấy mẫu xác định tác nhân, hỗ trợ hạ sốt điện giải cho đàn và chỉ dùng kháng sinh đúng chỉ định kèm ghi rõ thời gian ngưng thuốc', reasoning: 'Chống kháng kháng sinh là sứ mệnh quan trọng của bác sĩ thú y hiện đại.', outcome: '4 con bò hồi phục sau 5 ngày, không phát sinh vi khuẩn kháng thuốc.', tone: 'positive', score: 3 },
          { label: 'Tiêm phối hợp 4 loại kháng sinh mạnh nhất cho nhanh khỏi', reasoning: 'Lạm dụng kháng sinh thế hệ mới gây kháng thuốc và tồn dư độc hại trong thực phẩm.', outcome: 'Gây rối loạn tiêu hóa dạ cỏ nặng cho đàn bò.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Kiểm soát an toàn thực phẩm (Sữa)',
        description: 'Những con bò đang tiêm thuốc vẫn tiết sữa. Em yêu cầu xử lý sữa của chúng ra sao?',
        options: [
          { label: 'Gắn vòng cổ đánh dấu, vắt tách riêng và hủy bỏ sữa theo đúng thời gian ngưng thuốc (Withdrawal Period), chỉ nhập bồn khi test âm tính kháng sinh', reasoning: 'Bảo vệ người tiêu dùng khỏi tồn dư kháng sinh trong sữa tươi.', outcome: 'Bồn sữa trang trại đạt chuẩn 100% khi nhà máy sữa kiểm tra đầu vào!', tone: 'positive', score: 3 },
          { label: 'Đổ chung vào bồn lớn cho loãng ra chắc máy không đo thấy', reasoning: 'Máy test nhanh tại nhà máy cực nhạy và phát hiện chỉ cần vài phần tỷ.', outcome: 'Cả xe bồn sữa 10 tấn bị từ chối hủy bỏ gây thiệt hại nặng.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Kỷ luật An toàn sinh học trang trại', description: 'Cách ly nhanh và tách luồng chăm sóc.' },
      { criterion: 'Trách nhiệm chống kháng kháng sinh', description: 'Chẩn đoán đúng, không tiêm bừa bãi.' },
      { criterion: 'An toàn chuỗi thực phẩm', description: 'Tuân thủ nghiêm thời gian ngưng thuốc.' },
    ],
  },
  {
    id: 'task-rp-031',
    careerId: 'ky-su-cong-nghe-sau-thu-hoach',
    careerTitle: 'Kỹ sư Công nghệ sau thu hoạch & Bảo quản (Post-harvest Engineer)',
    title: 'Thử vai Sau thu hoạch: Giữ xoài xuất khẩu tươi 28 ngày đi đường biển',
    scenario: 'Hợp tác xã cần xuất một container xoài cát Chu đi châu Âu bằng đường biển mất 26 ngày, nhưng các lô trước thường bị chín nẫu hoặc thâm vỏ đen (tổn thương lạnh) khi cập cảng.',
    instructions: [
      'Giai đoạn 1: Làm lạnh nhanh (Pre-cooling) ngay tại vườn để rút nhiệt đồng ruộng.',
      'Giai đoạn 2: Chọn nhiệt độ bảo quản và xử lý kiểm soát nấm bệnh sau hái.',
      'Giai đoạn 3: Xếp pallet thông gió đúng chuẩn trong container lạnh.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Xử lý ngay sau khi hái xoài',
        description: 'Xoài hái dưới trời nắng 34°C vừa đưa về nhà đóng gói. Nếu đóng thùng kín ngay đưa vào container thì sao?',
        options: [
          { label: 'Rửa sạch mủ, xử lý nước nóng/sinh học ngừa bệnh thán thư rồi làm lạnh nhanh (Pre-cooling) về 13°C trước khi đóng container', reasoning: 'Container lạnh chỉ duy trì nhiệt độ chứ không đủ công suất rút nhiệt nóng ban đầu nhanh chóng.', outcome: 'Nhiệt độ tâm quả hạ xuống 13°C chỉ sau 3 giờ, giữ cuống xoài tươi xanh!', tone: 'positive', score: 3 },
          { label: 'Đóng thùng giấy kín mít rồi chất thẳng lên container luôn cho kịp giờ', reasoning: 'Nhiệt độ cao bên trong đống hàng làm xoài tự sinh khí Ethylene chín ép hàng loạt.', outcome: 'Sau 10 ngày lênh đênh trên biển, cả container xoài chín nẫu.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Chọn nhiệt độ container phù hợp loại quả nhiệt đới',
        description: 'Một nhân viên đề xuất chỉnh container lạnh xuống 2°C cho xoài "ngủ sâu lâu hơn". Em phản hồi thế nào?',
        options: [
          { label: 'Giữ ở 12–13°C kèm kiểm soát khí quyển (CA) hoặc túi thấm Ethylene, vì nhiệt độ < 10°C làm xoài bị bỏng lạnh thâm đen vỏ', reasoning: 'Trái cây nhiệt đới (xoài, chuối) bị tổn thương lạnh (Chilling Injury) nếu bảo quản ở nhiệt độ của táo/lê.', outcome: 'Xoài không hề bị thâm vỏ và chín chậm đúng nhịp 28 ngày!', tone: 'positive', score: 3 },
          { label: 'Đồng ý hạ xuống 2°C như bảo quản táo nhập khẩu', reasoning: 'Sai kiến thức sinh lý thực vật sau thu hoạch.', outcome: 'Toàn bộ vỏ xoài bị xám đen, mất giá trị thương mại khi cập cảng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Xếp hàng trong container lạnh',
        description: 'Thùng carton đựng xoài cần lỗ thoáng và xếp thế nào trong container?',
        options: [
          { label: 'Xếp thẳng hàng lỗ thông gió theo chiều dọc sàn chữ T (T-floor) và chừa khe hở trần cho gió lạnh tuần hoàn', reasoning: 'Gió lạnh thổi từ dưới sàn đi lên xuyên qua từng thùng carton.', outcome: 'Container xoài cập cảng Rotterdam đạt tỷ lệ tươi ngon 98.5%!', tone: 'positive', score: 3 },
          { label: 'Chất kín sát trần và bịt kín khe sàn để nhét thêm vài chục thùng', reasoning: 'Chặn đường tuần hoàn khí lạnh khiến giữa container nóng hầm hập.', outcome: 'Các thùng giữa container bị hỏng hoàn toàn.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Nắm vững sinh lý trái cây nhiệt đới', description: 'Phân biệt nhiệt độ 13°C của xoài và tránh bỏng lạnh.' },
      { criterion: 'Quy trình làm lạnh nhanh Pre-cooling', description: 'Rút nhiệt đồng ruộng trước khi đóng container.' },
      { criterion: 'Kỹ thuật đóng gói lưu thông khí lạnh', description: 'Bảo đảm luồng khí tuần hoàn qua mọi thùng.' },
    ],
  },
  {
    id: 'task-rp-032',
    careerId: 'ky-su-chon-tao-giong-cay-trong',
    careerTitle: 'Kỹ sư Chọn tạo giống cây trồng (Plant Breeder / Seed Geneticist)',
    title: 'Thử vai Chọn tạo giống: Lai tạo giống lúa chịu mặn cho vùng ven biển ĐBSCL',
    scenario: 'Viện nghiên cứu cần rút ngắn thời gian chọn tạo giống lúa thơm vừa chịu mặn 4‰ vừa cho năng suất tốt để nông dân kịp xuống giống mùa khô.',
    instructions: [
      'Giai đoạn 1: Chọn cặp bố mẹ mang gen quý kết hợp công cụ chọn giống phân tử (MAS).',
      'Giai đoạn 2: Sàng lọc thế hệ con trong môi trường mặn kiểm soát.',
      'Giai đoạn 3: Khảo nghiệm đa điểm tại đồng ruộng thực tế.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Tăng tốc chọn lọc bằng Marker phân tử',
        description: 'Nếu lai giống cổ điển rồi đợi cây lớn mới thử mặn, phải mất 8–10 năm. Em dùng kỹ thuật nào để rút ngắn xuống 4–5 năm?',
        options: [
          { label: 'Dùng chọn giống nhờ chỉ thị phân tử (MAS) để sàng lọc sớm cây con có mang gen chịu mặn Saltol ngay ở phòng lab', reasoning: 'Kiểm tra ADN ở giai đoạn mạ giúp loại bỏ hàng nghìn cây không mang gen quý trước khi đem ra ruộng.', outcome: 'Giảm 75% diện tích ruộng thử nghiệm mà giữ lại chính xác các dòng ưu tú!', tone: 'positive', score: 3 },
          { label: 'Bỏ qua kiểm tra tính trạng chất lượng gạo, chỉ cần cây sống sót là chọn', reasoning: 'Giống chịu mặn nhưng cơm cứng hoặc năng suất quá thấp sẽ không nông dân nào trồng.', outcome: 'Giống tạo ra không bán được thương phẩm.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 2: Đánh giá trung thực dưới áp lực mặn',
        description: 'Khi thử nghiệm trong nhà lưới dung dịch mặn 4‰, 3 dòng cho thấy lá xanh tốt nhưng bông lép nhiều.',
        options: [
          { label: 'Đánh giá toàn diện từ giai đoạn mạ đến giai đoạn trổ bông (nhạy cảm nhất với mặn) trước khi giữ dòng', reasoning: 'Cây chịu mặn tốt ở lá nhưng bất thụ khi trổ bông vẫn thất bại về năng suất.', outcome: 'Chọn lọc được 2 dòng giữ tỷ lệ hạt chắc trên 85% dù tưới nước lợ!', tone: 'positive', score: 3 },
          { label: 'Chỉ thử mặn trong 3 ngày lúc mới nảy mầm rồi công bố thành công', reasoning: 'Giai đoạn làm đòng – trổ bông mới quyết định năng suất hạt thực tế.', outcome: 'Giống thất bát nặng khi nông dân trồng ở vụ hạn mặn thật.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Khảo nghiệm thực địa cùng nông dân',
        description: 'Trước khi trình Bộ Nông nghiệp công nhận giống mới, bước bắt buộc là gì?',
        options: [
          { label: 'Trồng khảo nghiệm lặp lại ở nhiều tỉnh ven biển qua ít nhất 2 vụ và lấy ý kiến nông dân về độ cứng cây, chống sâu bệnh', reasoning: 'Tính ổn định đa vùng (G×E interaction) quyết định sự sống còn của giống mới.', outcome: 'Giống lúa mới được công nhận và giúp nông dân tăng thu nhập 25% vùng ven biển!', tone: 'positive', score: 3 },
          { label: 'Nhân giống bán ngay chỉ sau 1 chậu thí nghiệm trong phòng kính', reasoning: 'Chậu thí nghiệm không phản ánh được sâu bệnh, gió bão và đất phèn thực tế.', outcome: 'Cây bị đổ ngã hàng loạt khi gặp gió mùa.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Ứng dụng công nghệ sinh học chọn giống', description: 'Hiểu giá trị của sàng lọc chỉ thị phân tử MAS.' },
      { criterion: 'Đánh giá tính trạng qua đủ chu kỳ sống', description: 'Kiểm tra từ cây mạ tới trổ bông kết hạt.' },
      { criterion: 'Khảo nghiệm đa vùng thực chất', description: 'Gắn phòng thí nghiệm với đồng ruộng nông dân.' },
    ],
  },
  {
    id: 'task-rp-033',
    careerId: 'chuyen-vien-chuoi-cung-ung-nong-san',
    careerTitle: 'Chuyên viên Quản lý chuỗi cung ứng nông sản sạch (Agri-Supply Chain Specialist)',
    title: 'Thử vai Chuỗi cung ứng Nông sản: Cứu 40 tấn rau quả Đà Lạt khi đèo sạt lở',
    scenario: 'Tuyến đèo chính vận chuyển 40 tấn rau sạch từ Đà Lạt về siêu thị TP.HCM bị sạt lở cấm xe 24 giờ, trong khi hợp đồng yêu cầu giao hàng trước 05:00 sáng mai.',
    instructions: [
      'Giai đoạn 1: Kích hoạt tuyến đường vòng và điều chỉnh phương tiện phù hợp tải trọng.',
      'Giai đoạn 2: Duy trì chuỗi lạnh cho rau dễ héo trong thời gian chờ.',
      'Giai đoạn 3: Giao tiếp minh bạch với hệ thống siêu thị đối tác.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Điều phối phương án vận tải thay thế',
        description: 'Xe tải lớn 15 tấn không đi được đường đèo phụ nhỏ hẹp. Em xử lý luồng hàng thế nào?',
        options: [
          { label: 'Chuyển tải sang đội xe tải nhỏ 3.5–5 tấn đi tuyến quốc lộ vòng và ưu tiên nhóm rau lá ngắn ngày đi trước', reasoning: 'Phân tầng ưu tiên hàng dễ hư hỏng (Perishability Priority) và khớp tải trọng đường tránh.', outcome: 'Chuyến xe đầu tiên chở xà lách, cải ngọt vượt tuyến tránh an toàn!', tone: 'positive', score: 3 },
          { label: 'Cho xe 15 tấn ngồi chờ tại chân đèo sạt lở cầu may thông đường', reasoning: 'Không có thời gian thông xe chắc chắn sẽ làm hỏng toàn bộ hàng tươi.', outcome: 'Sau 20 giờ nằm chờ, rau bắt đầu úa vàng không còn đạt chuẩn siêu thị.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Bảo toàn chất lượng lô còn lại tại kho',
        description: '20 tấn củ quả (cà rốt, khoai tây, su su) phải chờ chuyển chuyến sau trễ hơn 6 tiếng. Em bảo quản thế nào?',
        options: [
          { label: 'Đưa ngay vào kho mát tại vùng trồng, phân loại theo dải nhiệt độ tương thích (không xếp chung quả sinh nhiều Ethylene với rau lá)', reasoning: 'Kiểm soát nhiệt độ và tách khí Ethylene giữ độ giòn tươi thêm nhiều ngày.', outcome: 'Tỷ lệ hao hụt sau vận chuyển chỉ 1.5%, giữ trọn hợp đồng!', tone: 'positive', score: 3 },
          { label: 'Chất đống ngoài sân phơi nắng chờ xe tới bốc', reasoning: 'Nắng nóng kích thích hô hấp làm rau củ héo rũ rất nhanh.', outcome: 'Hao hụt mất 25% khối lượng hàng.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đàm phán lịch nhận hàng với siêu thị',
        description: 'Lô củ quả chuyến 2 sẽ tới kho trung tâm siêu thị trễ hơn giờ chốt 3 tiếng. Em trao đổi thế nào?',
        options: [
          { label: 'Báo sớm cho bộ phận thu mua siêu thị kèm định vị GPS hành trình và chứng từ bất khả kháng để xin mở khung giờ nhận phụ', reasoning: 'Báo sớm trước khi trễ giúp siêu thị chủ động sắp xếp quầy kệ thay vì bị động thiếu hàng.', outcome: 'Siêu thị cảm kích sự chuyên nghiệp và hỗ trợ mở cửa kho phụ nhận đủ 100% lô hàng.', tone: 'positive', score: 3 },
          { label: 'Tắt máy không báo trước, tới trễ rồi tự cãi với bảo vệ cổng kho', reasoning: 'Làm mất uy tín nhà cung cấp và bị phạt hợp đồng tự động.', outcome: 'Xe hàng bị từ chối nhập kho vì quá khung giờ quy định.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Ưu tiên hàng tươi ngắn ngày', description: 'Biết phân loại thứ tự vận chuyển theo độ bền sản phẩm.' },
      { criterion: 'Ứng biến tuyến đường & tải trọng', description: 'Linh hoạt chuyển đổi đội xe khi hạ tầng gặp sự cố.' },
      { criterion: 'Truyền thông B2B chủ động', description: 'Báo trước minh bạch để đối tác cùng gỡ khó.' },
    ],
  },
  {
    id: 'task-rp-034',
    careerId: 'ky-su-dien-mat-troi-va-nang-luong-gio',
    careerTitle: 'Kỹ sư Năng lượng tái tạo (Solar & Wind Energy Engineer)',
    title: 'Thử vai Năng lượng tái tạo: Khảo sát mái xưởng bị che bóng & Cân bằng BESS',
    scenario: 'Một nhà máy may muốn lắp 400 kWp điện mặt trời áp mái để giảm tiền điện ban ngày, nhưng mái có 2 tháp giải nhiệt cao 4m và bồn nước lớn ở hướng Tây Nam.',
    instructions: [
      'Giai đoạn 1: Xác định vùng bóng đổ theo giờ nắng để tránh giảm sản lượng cả chuỗi pin (String).',
      'Giai đoạn 2: Chọn kiến trúc Inverter/Optimizer phù hợp điều kiện mái thực tế.',
      'Giai đoạn 3: Kết hợp pin lưu trữ BESS cắt đỉnh công suất giờ cao điểm.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Bố trí tấm pin tránh bóng che',
        description: 'Khi chỉ 1 góc tấm pin bị bồn nước che bóng lúc 14h, cả chuỗi 18 tấm mắc nối tiếp bị sụt công suất theo tới 40%. Em xử lý bố trí thế nào?',
        options: [
          { label: 'Chừa vùng đệm không đặt pin trong vùng quét bóng 9h–15h và tách riêng chuỗi MPPT cho khu vực gần vật cản', reasoning: 'Tránh hiệu ứng "nút thắt cổ chai" làm tấm bị bóng kéo tụt dòng cả chuỗi pin nắng đẹp.', outcome: 'Sản lượng mô phỏng cả năm tăng thêm 14% dù lắp ít hơn 6 tấm ở chỗ khuất!', tone: 'positive', score: 3 },
          { label: 'Cứ phủ kín pin sát chân bồn nước cho đẹp hình chữ nhật trên bản vẽ', reasoning: 'Tấm pin nằm trong bóng râm vừa không sinh điện vừa dễ phát sinh điểm nóng (Hotspot).', outcome: 'Chuỗi pin nóng cục bộ và sản lượng thực tế thấp hơn dự toán 22%.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Kiểm tra kết cấu mái & An toàn DC',
        description: 'Nhà xưởng cũ lợp tôn cách đây 12 năm. Trước khi ký duyệt bản vẽ thi công, em yêu cầu kiểm tra gì?',
        options: [
          { label: 'Đo độ dày xà gồ, kiểm định khả năng chịu tải gió bão của mái và đặt hộp ngắt khẩn cấp DC chuẩn an toàn PCCC', reasoning: 'An toàn kết cấu mái và phòng cháy điện một chiều DC luôn quan trọng hơn chạy theo công suất tối đa.', outcome: 'Phát hiện 1 nhịp kèo thép gỉ cần gia cố trước khi lắp pin — tránh sự cố sập mái mùa bão!', tone: 'positive', score: 3 },
          { label: 'Khoan thẳng vít lên tôn cũ không cần kiểm tra chịu lực hay đường đi cáp chống cháy', reasoning: 'Rủi ro dột nước, tốc mái khi bão và chạm chập DC.', outcome: 'Hệ thống bị đơn vị thẩm định PCCC yêu cầu tháo dỡ khắc phục.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tối ưu tài chính cùng Pin lưu trữ BESS',
        description: 'Nhà máy chạy tăng ca tới 20h (khung giờ điện cao điểm 17h–20h giá đắt). Em đề xuất giải pháp gì?',
        options: [
          { label: 'Dùng BESS lưu phần điện mặt trời dư buổi trưa để xả phụ tải vào khung cao điểm chiều tối và cấu hình Zero-Export hợp chuẩn', reasoning: 'Dịch chuyển năng lượng (Peak Shaving) tối ưu chi phí tiền điện và tuân thủ quy định lưới.', outcome: 'Thời gian hoàn vốn dự án rút ngắn còn 4.2 năm với dữ liệu minh bạch!', tone: 'positive', score: 3 },
          { label: 'Khuyên nhà máy tắt hết điều hòa xưởng buổi chiều cho tiết kiệm', reasoning: 'Gây ảnh hưởng năng suất và sức khỏe công nhân may.', outcome: 'Ban giám đốc bác bỏ đề xuất vì thiếu thực tế.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Tư duy thiết kế chống che bóng', description: 'Hiểu ảnh hưởng bóng đổ lên chuỗi nối tiếp và MPPT.' },
      { criterion: 'An toàn kết cấu & PCCC điện mặt trời', description: 'Kiểm định mái cũ và bảo vệ DC trước thi công.' },
      { criterion: 'Tối ưu phụ tải bằng BESS', description: 'Biết kết hợp giờ nắng với biểu giá giờ cao điểm.' },
    ],
  },
  {
    id: 'task-rp-035',
    careerId: 'ky-su-danh-gia-tac-dong-moi-truong-dtm',
    careerTitle: 'Kỹ sư Đánh giá tác động môi trường (Environmental Impact Assessment - EIA)',
    title: 'Thử vai Kỹ sư ĐTM: Tham vấn cộng đồng & Giảm thiểu tiếng ồn dự án khu chế biến',
    scenario: 'Một nhà máy chế biến gỗ muốn mở rộng phân xưởng cách khu dân cư 180m. Người dân lo ngại bụi gỗ, tiếng ồn máy cưa ban đêm và nước rửa gỗ chảy ra kênh mương chung.',
    instructions: [
      'Giai đoạn 1: Đo đạc thông số nền (Baseline) khách quan trước khi lập báo cáo ĐTM.',
      'Giai đoạn 2: Thiết kế biện pháp giảm thiểu tác động thực chất tại nguồn.',
      'Giai đoạn 3: Tổ chức tham vấn cộng đồng lắng nghe và cam kết giám sát minh bạch.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Khảo sát nền & Mô hình phát tán',
        description: 'Chủ đầu tư muốn em tự điền đại số liệu không khí "rất sạch" vào báo cáo ĐTM cho nhanh qua cửa thẩm định. Em quyết định thế nào?',
        options: [
          { label: 'Phối hợp phòng thí nghiệm đạt chuẩn VIMCERTS lấy mẫu không khí, tiếng ồn ngày/đêm và nước mặt thực tế làm nền đối chứng', reasoning: 'Số liệu nền trung thực là cơ sở pháp lý bảo vệ cả người dân lẫn chủ đầu tư.', outcome: 'Báo cáo chỉ rõ hướng gió mùa khô thổi thẳng về phía trường học nên cần giải pháp che chắn đặc biệt!', tone: 'positive', score: 3 },
          { label: 'Chép số liệu mẫu từ một dự án ở tỉnh khác dán vào cho kịp nộp', reasoning: 'Làm giả báo cáo ĐTM là vi phạm pháp luật môi trường nghiêm trọng.', outcome: 'Hội đồng thẩm định phát hiện sai tọa độ và bác bỏ hồ sơ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Đề xuất giải pháp kỹ thuật khả thi',
        description: 'Để tiếng ồn về đêm đạt QCVN và không phát tán bụi gỗ ra khu dân cư, em đưa yêu cầu bắt buộc nào vào ĐTM?',
        options: [
          { label: 'Lắp hệ thống hút bụi Cyclone + lọc túi vải khép kín, tường cách âm, dải cây xanh đệm và cấm máy cưa công suất lớn chạy sau 22h', reasoning: 'Kết hợp kiểm soát kỹ thuật (Engineering Control) và quản lý vận hành theo khung giờ.', outcome: 'Mô phỏng tiếng ồn tại ranh giới khu dân cư giảm xuống dưới 52 dBA, đạt chuẩn ban đêm!', tone: 'positive', score: 3 },
          { label: 'Chỉ cam kết chung chung "nhà máy sẽ nhắc công nhân làm nhẹ tay"', reasoning: 'Cam kết thiếu giải pháp kỹ thuật đo đếm được sẽ không được hội đồng ĐTM thông qua.', outcome: 'Báo cáo bị trả lại yêu cầu chỉnh sửa.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tham vấn cộng đồng dân cư',
        description: 'Trong buổi họp với bà con địa phương, một bác lớn tuổi chất vấn gay gắt về đường nước thải. Em trả lời thế nào?',
        options: [
          { label: 'Lắng nghe ghi nhận đủ ý kiến, trình bày sơ đồ tách riêng nước mưa – nước sản xuất tuần hoàn và đặt bảng công khai chỉ số quan trắc trước cổng', reasoning: 'Minh bạch và tôn trọng cộng đồng giúp dự án bền vững, tránh xung đột khi vận hành.', outcome: 'Người dân đồng thuận cao với phương án giám sát công khai!', tone: 'positive', score: 3 },
          { label: 'Ngắt lời người dân và nói dự án có tiền đầu tư thì cứ làm', reasoning: 'Thái độ trịch thượng tạo làn sóng phản đối kéo dài.', outcome: 'Biên bản tham vấn cộng đồng không đạt sự đồng thuận.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Trung thực số liệu quan trắc ĐTM', description: 'Đo mẫu nền chuẩn VIMCERTS, không sao chép.' },
      { criterion: 'Giải pháp giảm thiểu định lượng', description: 'Gắn rõ thiết bị xử lý bụi, ồn, nước thải.' },
      { criterion: 'Kỹ năng tham vấn cộng đồng', description: 'Lắng nghe tôn trọng và cam kết minh bạch.' },
    ],
  },
  {
    id: 'task-rp-036',
    careerId: 'chuyen-vien-tin-chi-carbon-net-zero',
    careerTitle: 'Chuyên viên Kiểm kê khí nhà kính và Tín chỉ Carbon (Carbon Credit / Net Zero Specialist)',
    title: 'Thử vai Net Zero: Kiểm kê khí nhà kính Scope 1-2-3 & Tránh "tẩy xanh"',
    scenario: 'Một công ty xuất khẩu dệt may bị nhãn hàng châu Âu yêu cầu nộp báo cáo kiểm kê phát thải khí nhà kính (ISO 14064) để không bị áp thuế biên giới carbon. Giám đốc muốn gắn nhãn "Sản phẩm 100% Net Zero" ngay tuần này.',
    instructions: [
      'Giai đoạn 1: Phân loại chính xác nguồn phát thải Phạm vi 1, 2 và 3.',
      'Giai đoạn 2: Ưu tiên cắt giảm phát thải thực chất trước khi mua bù trừ Carbon.',
      'Giai đoạn 3: Ngăn ngừa rủi ro truyền thông "tẩy xanh" (Greenwashing).',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Kiểm kê đúng 3 phạm vi (Scopes)',
        description: 'Nhà máy có lò hơi đốt than (Scope 1), dùng điện lưới (Scope 2), và nhập sợi từ đối tác nước ngoài (Scope 3). Đội kế toán tính thiếu hết Scope 3 vì thấy khó thu thập. Em xử lý sao?',
        options: [
          { label: 'Giải thích với ngành dệt may, Scope 3 từ nguyên liệu chiếm tới 60–75% phát thải; bắt đầu thu thập dữ liệu trọng yếu từ nhà cung cấp chính', reasoning: 'Kiểm kê trung thực giúp xác định đúng nơi phát thải lớn nhất để cắt giảm hiệu quả.', outcome: 'Xác định được lò hơi than và khâu nhuộm sợi là hai điểm nóng phát thải cần chuyển đổi!', tone: 'positive', score: 3 },
          { label: 'Bỏ hẳn Scope 1 và Scope 3, chỉ báo cáo phần điện văn phòng cho con số thật nhỏ', reasoning: 'Kiểm toán quốc tế phát hiện ngay việc cắt xén ranh giới kiểm kê (Scope Cherry-picking).', outcome: 'Báo cáo bị nhãn hàng châu Âu loại bỏ và phạt chậm tiến độ.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Lộ trình giảm phát thải thực chất',
        description: 'Công ty có 2 tỷ đồng ngân sách bền vững. Em khuyên đầu tư thế nào trước khi mua tín chỉ bù trừ?',
        options: [
          { label: 'Ưu tiên thay thế lò hơi than sang sinh khối sạch/điện mặt trời và thu hồi nhiệt thải (giảm tại nguồn), phần dư khó tránh mới mua tín chỉ chất lượng cao', reasoning: 'Nguyên tắc SBTi: Giảm phát thải thực tế tối thiểu 80–90% trước khi dùng tín chỉ bù trừ (Offset).', outcome: 'Lượng phát thải trên mỗi chiếc áo giảm 42% ngay trong năm đầu tiên!', tone: 'positive', score: 3 },
          { label: 'Giữ nguyên lò hơi than xả khói đen và mua tín chỉ giá rẻ nhất thị trường để gắn mác Xanh', reasoning: 'Mua tín chỉ rẻ kém chất lượng mà không giảm phát thải gốc là hành vi Greenwashing điển hình.', outcome: 'Bị tổ chức giám sát môi trường quốc tế bêu tên gây mất đơn hàng lớn.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Duyệt thông điệp nhãn hàng',
        description: 'Giám đốc vẫn muốn in dòng chữ "Áo không tạo ra khí thải Carbon" lên bao bì. Em tham mưu lại thế nào?',
        options: [
          { label: 'Đề xuất ghi trung thực mức giảm đo đạc được: "Giảm 42% phát thải so với năm cơ sở 2024 – Đã kiểm chứng ISO 14064"', reasoning: 'Truyền thông bền vững dựa trên số liệu kiểm chứng giúp tạo niềm tin lâu dài và đúng luật châu Âu.', outcome: 'Nhãn hàng đối tác đánh giá cao sự minh bạch và ký thêm hợp đồng 3 năm.', tone: 'positive', score: 3 },
          { label: 'In đại "100% Không phát thải" vì đằng nào người mua cũng không kiểm tra được', reasoning: 'Luật chống Greenwashing tại EU phạt rất nặng các tuyên bố không có bằng chứng vòng đời.', outcome: 'Lô hàng bị hải quan đối tác giữ lại kiểm tra nhãn mác.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Chuẩn kiểm kê ISO 14064 / GHG', description: 'Hiểu rõ ranh giới Scope 1, 2, 3.' },
      { criterion: 'Ưu tiên giảm tại nguồn (Mitigation)', description: 'Không lạm dụng tín chỉ thay cho cải tiến sản xuất.' },
      { criterion: 'Chống Greenwashing minh bạch', description: 'Chỉ tuyên bố đúng số liệu đã kiểm chứng.' },
    ],
  },
  {
    id: 'task-rp-037',
    careerId: 'chuyen-vien-tu-van-cong-trinh-xanh-leed',
    careerTitle: 'Chuyên viên Tư vấn công trình xanh (Green Building Consultant - LEED / LOTUS)',
    title: 'Thử vai Tư vấn Công trình xanh: Tối ưu điểm LOTUS/LEED cho trường học mới',
    scenario: 'Một trường THPT muốn xây khu học tập mới đạt chứng chỉ công trình xanh LOTUS với ngân sách chỉ được phép tăng tối đa 3% so với thiết kế thông thường.',
    instructions: [
      'Giai đoạn 1: Ưu tiên thiết kế thụ động (Passive Design) ít tốn kém mà hiệu quả cao.',
      'Giai đoạn 2: Tối ưu vật liệu địa phương, tiết kiệm nước và chất lượng không khí lớp học.',
      'Giai đoạn 3: Chứng minh hiệu quả kinh tế vòng đời (Life-Cycle Cost) cho chủ đầu tư.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Chọn hướng nắng và thông gió tự nhiên',
        description: 'Kiến trúc sư ban đầu định làm toàn bộ mặt tiền kính lớn quay về hướng Tây cho hiện đại. Em góp ý thế nào?',
        options: [
          { label: 'Đề xuất xoay khối lớp học theo trục Bắc–Nam, thêm lam che nắng hướng Tây và cửa sổ đối lưu chéo lấy gió mát', reasoning: 'Thiết kế thụ động tận dụng nắng gió tự nhiên giảm tải điều hòa tới 30% mà gần như không tăng chi phí thiết bị.', outcome: 'Lớp học sáng tự nhiên dịu mắt, nhiệt độ trong phòng giảm 3.5°C ngay cả khi chưa bật quạt!', tone: 'positive', score: 3 },
          { label: 'Giữ nguyên vách kính hướng Tây rồi mua thêm máy lạnh công suất gấp đôi', reasoning: 'Hiệu ứng nhà kính làm phòng nóng rực buổi chiều và tốn tiền điện suốt 30 năm.', outcome: 'Công trình mất điểm năng lượng nghiêm trọng, trượt chứng chỉ xanh.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Lựa chọn vật liệu & Sức khỏe học sinh',
        description: 'Trong danh mục sơn tường, bàn ghế và thiết bị vệ sinh, tiêu chí xanh nào mang lại giá trị sức khỏe rõ nhất cho học sinh?',
        options: [
          { label: 'Chọn sơn ít hợp chất bay hơi độc hại (Low-VOC), vòi nước lưu lượng thấp và cảm biến CO₂ nhắc mở gió tươi', reasoning: 'Chất lượng không khí trong lớp (IEQ) giúp học sinh tỉnh táo tiếp thu bài tốt hơn và tiết kiệm 40% nước.', outcome: 'Khu lớp học đạt điểm tối đa hạng mục Sức khỏe & Tài nguyên nước!', tone: 'positive', score: 3 },
          { label: 'Mua sơn công nghiệp rẻ tiền nồng mùi dung môi rồi đóng kín cửa bật máy lạnh', reasoning: 'Nồng độ VOC và CO₂ cao khiến học sinh dễ buồn ngủ, đau đầu.', outcome: 'Không đạt chuẩn chất lượng không khí trong nhà của LOTUS/LEED.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Thuyết phục hội đồng đầu tư về ngân sách',
        description: 'Hội đồng lo ngại chi phí ban đầu tăng thêm 2.5%. Em trình bày bài toán tài chính thế nào?',
        options: [
          { label: 'Trình bảng tính dòng tiền cho thấy tiền điện và nước tiết kiệm mỗi tháng sẽ hoàn lại phần chi phí tăng thêm chỉ sau 2.8 năm', reasoning: 'Chứng minh giá trị kinh tế suốt vòng đời tòa nhà thay vì chỉ nhìn giá xây dựng ban đầu.', outcome: 'Hội đồng trường phê duyệt ngay phương án công trình xanh đạt chuẩn Vàng!', tone: 'positive', score: 3 },
          { label: 'Chỉ nói suông rằng làm công trình xanh cho sang và hợp xu hướng', reasoning: 'Thiếu con số tài chính thuyết phục khiến chủ đầu tư dễ cắt bỏ các hạng mục xanh.', outcome: 'Các giải pháp tiết kiệm năng lượng bị cắt giảm nửa chừng.', tone: 'warning', score: 1 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Ưu tiên thiết kế thụ động', description: 'Tận dụng hướng gió, lam che nắng trước khi mua thiết bị.' },
      { criterion: 'Quan tâm sức khỏe người sử dụng', description: 'Kiểm soát Low-VOC, ánh sáng và CO₂ lớp học.' },
      { criterion: 'Chứng minh hoàn vốn vòng đời', description: 'Thuyết phục chủ đầu tư bằng số liệu tiết kiệm vận hành.' },
    ],
  },
  {
    id: 'task-rp-038',
    careerId: 'can-bo-bao-ton-da-dang-sinh-hoc-va-rung',
    careerTitle: 'Cán bộ Bảo tồn đa dạng sinh học và Rừng (Wildlife & Forest Conservationist)',
    title: 'Thử vai Bảo tồn Rừng: Giải bài toán xung đột rừng đặc dụng & sinh kế người dân',
    scenario: 'Khu bảo tồn phát hiện tình trạng người dân thôn ven rừng vào đặt bẫy thú nhỏ và lấy măng trái phép trong vùng lõi do mùa màng năm nay mất mùa.',
    instructions: [
      'Giai đoạn 1: Tuần tra tháo gỡ bẫy kết hợp điều tra nguyên nhân kinh tế xã hội.',
      'Giai đoạn 2: Xây dựng giải pháp đồng quản lý và sinh kế bền vững cho vùng đệm.',
      'Giai đoạn 3: Ứng dụng công nghệ bẫy ảnh (Camera Trap) giám sát đa dạng sinh học.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Cách tiếp cận khi gặp người dân vi phạm lần đầu',
        description: 'Tổ tuần tra bắt gặp hai thanh niên trong thôn đang mang một số bẫy dây vào vùng đệm sát lõi rừng. Em xử lý thế nào?',
        options: [
          { label: 'Thu giữ công cụ theo đúng quy định pháp luật, lập biên bản giáo dục kết hợp tìm hiểu hoàn cảnh khó khăn tại thôn', reasoning: 'Thực thi luật rừng nghiêm minh nhưng cần hiểu gốc rễ sinh kế để ngăn tái phạm lâu dài.', outcome: 'Thôn trưởng và người dân hợp tác chỉ thêm 18 vị trí bẫy cũ còn sót trong rừng để gỡ sạch!', tone: 'positive', score: 3 },
          { label: 'Đánh đập hoặc tịch thu tư trang cá nhân trái phép rồi bỏ đi', reasoning: 'Vi phạm pháp luật và kích động sự thù địch giữa cộng đồng địa phương với kiểm lâm.', outcome: 'Người dân bất hợp tác và chuyển sang hoạt động lén lút ban đêm.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Xây dựng sinh kế bền vững thay thế săn bắt',
        description: 'Làm sao để biến người dân từ "người đi đặt bẫy" thành "người giữ rừng" bảo vệ loài linh trưởng quý?',
        options: [
          { label: 'Thành lập tổ bảo vệ rừng cộng đồng có chi trả dịch vụ môi trường rừng, kết hợp du lịch sinh thái xem thú và trồng dược liệu vùng đệm', reasoning: 'Khi người dân có thu nhập ổn định từ rừng nguyên vẹn, họ sẽ tự giác bảo vệ rừng.', outcome: 'Hơn 30 hộ dân tham gia tổ tuần tra cộng đồng; số bẫy thú giảm 90% sau 6 tháng!', tone: 'positive', score: 3 },
          { label: 'Chỉ phát tờ rơi cấm đoán mỗi năm 1 lần mà không có phương án hỗ trợ nào', reasoning: 'Tuyên truyền suông khó hiệu quả khi người dân đối mặt cái đói trước mắt.', outcome: 'Tình trạng xâm lấn rừng tái diễn ngay mùa giáp hạt.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 3: Giám sát khoa học bằng Camera Trap',
        description: 'Khi đặt hệ thống bẫy ảnh tự động nghiên cứu quần thể voọc và cầy quý hiếm, nguyên tắc nào cần tuân thủ?',
        options: [
          { label: 'Không gắn vị trí GPS chính xác của loài cực kỳ nguy cấp lên mạng công khai để tránh kẻ săn trộm lần theo', reasoning: 'Bảo mật tọa độ sinh cảnh nhạy cảm là chuẩn đạo đức bảo tồn quốc tế.', outcome: 'Dữ liệu bẫy ảnh ghi nhận thêm 2 đàn non mới sinh, an toàn tuyệt đối!', tone: 'positive', score: 3 },
          { label: 'Đăng ảnh kèm tọa độ chi tiết lên mạng xã hội khoe thành tích ngay lập tức', reasoning: 'Vô tình chỉ đường cho đường dây săn bắt động vật hoang dã.', outcome: 'Khu vực sinh cảnh bị xâm nhập ngay tuần sau.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thượng tôn pháp luật & Nhân văn', description: 'Xử lý đúng luật nhưng giải quyết từ gốc sinh kế.' },
      { criterion: 'Mô hình bảo tồn dựa vào cộng đồng', description: 'Gắn quyền lợi người dân với giữ rừng.' },
      { criterion: 'Bảo mật dữ liệu đa dạng sinh học', description: 'Không để lộ tọa độ loài nguy cấp.' },
    ],
  },
  {
    id: 'task-rp-039',
    careerId: 'ky-su-xu-ly-nuoc-thai-tai-tuan-hoan',
    careerTitle: 'Kỹ sư Xử lý nước thải và Tái tuần hoàn nước (Water Treatment & Recycling Engineer)',
    title: 'Thử vai Kỹ sư Nước thải: Cứu hệ vi sinh bể hiếu khí bị sốc tải hóa chất',
    scenario: 'Nhà máy thực phẩm vô tình xả một mẻ nước rửa chứa chất tẩy kiềm pH 11.2 xuống trạm xử lý nước thải khiến bọt trắng tràn bể và vi sinh hiếu khí có nguy cơ chết hàng loạt.',
    instructions: [
      'Giai đoạn 1: Cách ly dòng nước thải sốc tải vào bể sự cố/điều hòa.',
      'Giai đoạn 2: Trung hòa pH và phục hồi mật độ bùn hoạt tính.',
      'Giai đoạn 3: Tuần hoàn nước đạt chuẩn loại A tưới cây và rửa sàn.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Ngăn dòng pH 11.2 giết chết bể sinh học',
        description: 'Cảm biến đầu vào bể điều hòa báo pH tăng vọt từ 7.2 lên 11.2. Nếu để chảy thẳng sang bể hiếu khí thì sao?',
        options: [
          { label: 'Đóng van chuyển hướng dòng bất thường sang bể chứa sự cố, giữ nguyên pH 6.8–7.5 tại bể sinh học', reasoning: 'Nuôi lại hệ vi sinh hiếu khí mất cả tháng; cô lập dòng sốc tải giúp bảo toàn toàn bộ bùn hoạt tính.', outcome: 'Hệ vi sinh trong bể hiếu khí được bảo vệ nguyên vẹn!', tone: 'positive', score: 3 },
          { label: 'Cứ để chảy qua bể sinh học cho nhanh kẻo tràn bể điều hòa', reasoning: 'Kiềm pH > 10 sẽ phá hủy màng tế bào vi sinh vật chỉ trong vài giờ.', outcome: 'Toàn bộ vi sinh chết sạch, nước đầu ra đen ngòm vượt chuẩn xả thải.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 2: Xử lý trung hòa an toàn',
        description: 'Để xử lý lượng nước kiềm pH 11.2 đang nằm trong bể sự cố trước khi bơm từ từ sang bể sinh học, em làm gì?',
        options: [
          { label: 'Châm axit trung hòa có kiểm soát về pH 7.0–7.5 và khuấy trộn đều trước khi hòa loãng từ từ về bể xử lý', reasoning: 'Trung hòa chậm kết hợp kiểm soát lưu lượng giúp hệ thống tiêu hóa êm ái.', outcome: 'Quá trình xử lý ổn định lại hoàn toàn chỉ sau 12 giờ!', tone: 'positive', score: 3 },
          { label: 'Đổ ào cả can axit đậm đặc vào bể không đo đạc', reasoning: 'Dễ làm pH tụt xuống quá axit (< 4) gây ăn mòn bê tông và nguy hiểm hóa chất.', outcome: 'Nước chuyển sang quá axit làm hỏng đường ống bơm.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Tái tuần hoàn nước tiết kiệm tài nguyên',
        description: 'Sau khi qua lọc màng UF và khử trùng UV đạt chuẩn, nhà máy có thể tái sử dụng nguồn nước này vào việc gì an toàn?',
        options: [
          { label: 'Tái tuần hoàn cho tháp giải nhiệt, dội rửa sàn nhà xưởng và tưới cảnh quan (tách biệt hoàn toàn đường nước ăn uống)', reasoning: 'Giảm 35% lượng nước sạch phải mua từ đô thị mà vẫn đảm bảo an toàn vệ sinh.', outcome: 'Trạm xử lý nhận bằng khen mô hình tuần hoàn nước tiêu biểu của khu công nghiệp!', tone: 'positive', score: 3 },
          { label: 'Đấu thẳng vào đường nước pha chế thực phẩm và nước uống công nhân', reasoning: 'Nước tái chế công nghiệp không dùng trực tiếp cho ăn uống trừ khi đạt quy chuẩn nước uống nghiêm ngặt.', outcome: 'Vi phạm nghiêm trọng an toàn vệ sinh thực phẩm.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Phản ứng bảo vệ hệ vi sinh', description: 'Biết cô lập sốc tải pH vào bể sự cố.' },
      { criterion: 'Kiểm soát hóa lý trung hòa', description: 'Điều chỉnh pH từng bước có đo lường.' },
      { criterion: 'Tư duy tái sử dụng nước an toàn', description: 'Phân luồng rõ mục đích tái tuần hoàn.' },
    ],
  },
  {
    id: 'task-rp-040',
    careerId: 'ky-su-kinh-te-tuan-hoan-tai-che-rac',
    careerTitle: 'Kỹ sư Quản lý chất thải và Kinh tế tuần hoàn (Waste-to-Energy & Circular Engineer)',
    title: 'Thử vai Kinh tế tuần hoàn: Thiết kế mô hình thu hồi rác hữu cơ cho khu đô thị',
    scenario: 'Một khu đô thị 5.000 căn hộ mỗi ngày thải ra 12 tấn rác sinh hoạt trộn lẫn, gây mùi hôi ở khu tập kết và tốn chi phí chôn lấp cao.',
    instructions: [
      'Giai đoạn 1: Giải quyết khâu phân loại tại nguồn dễ hiểu cho cư dân.',
      'Giai đoạn 2: Chọn công nghệ xử lý phù hợp cho dòng rác hữu cơ và dòng tái chế.',
      'Giai đoạn 3: Tạo vòng lặp giá trị quay lại phục vụ chính khu đô thị.',
    ],
    stages: [
      {
        title: 'Giai đoạn 1: Thiết kế phân loại tại nguồn khả thi',
        description: 'Nếu bắt cư dân chia thành 8 thùng màu khác nhau ngay lập tức, tỷ lệ bỏ nhầm rất cao. Em bắt đầu thế nào?',
        options: [
          { label: 'Chia gọn thành 3 dòng rõ ràng (Hữu cơ ướt – Tái chế sạch – Còn lại) kèm hình minh họa trực quan và điểm thưởng đổi quà', reasoning: 'Đơn giản hóa hành vi kết hợp động lực tích cực giúp tỷ lệ phân loại đúng tăng vọt.', outcome: 'Sau 1 tháng, 78% căn hộ phân loại chuẩn 3 dòng rác ngay tại bếp!', tone: 'positive', score: 3 },
          { label: 'Gắn camera phạt tiền thật nặng ngay ngày đầu không hướng dẫn', reasoning: 'Chế tài thiếu hướng dẫn dễ gây phản ứng chống đối từ cư dân.', outcome: 'Nhiều người đem rác bỏ lén sang khu vực lân cận.', tone: 'warning', score: 1 },
        ],
      },
      {
        title: 'Giai đoạn 2: Xử lý 7 tấn rác hữu cơ mỗi ngày',
        description: 'Với 7 tấn rác thức ăn và lá cây thu gom mỗi ngày, giải pháp tuần hoàn nào hiệu quả nhất?',
        options: [
          { label: 'Đưa vào hệ thống ủ phân vi sinh khép kín (Composting) hoặc ủ kỵ khí thu khí sinh học Biogas kết hợp ấu trùng ruồi lính đen', reasoning: 'Chuyển hóa rác ướt thành phân bón hữu cơ và năng lượng sạch, cắt triệt để mùi hôi và nước rỉ rác.', outcome: 'Giảm 65% lượng rác phải chở đi bãi chôn lấp và hết sạch mùi hôi khu tập kết!', tone: 'positive', score: 3 },
          { label: 'Đem trộn chung rác ướt vào lò đốt thẳng không tách nước', reasoning: 'Rác thực phẩm nhiều nước làm giảm nhiệt trị lò đốt và sinh khói độc.', outcome: 'Tiêu tốn thêm nhiều dầu đốt mồi và khói mùi khó chịu.', tone: 'warning', score: 0 },
        ],
      },
      {
        title: 'Giai đoạn 3: Đóng kín vòng lặp tại khu đô thị',
        description: 'Sản phẩm phân hữu cơ và tiền bán nhựa PET sạch sau phân loại nên dùng vào đâu?',
        options: [
          { label: 'Dùng phân hữu cơ chăm sóc công viên nội khu và tái đầu tư quỹ thu gom cho đội vệ sinh – CLB Xanh thiếu nhi', reasoning: 'Cư dân nhìn thấy trực tiếp kết quả công sức phân loại của mình ngay dưới sân nhà.', outcome: 'Khu đô thị trở thành hình mẫu kinh tế tuần hoàn được nhiều trường học tới tham quan.', tone: 'positive', score: 3 },
          { label: 'Đem phân bón thành phẩm đổ ngược lại ra bãi rác cho gọn', reasoning: 'Phá vỡ hoàn toàn ý nghĩa tạo tài nguyên mới của kinh tế tuần hoàn.', outcome: 'Lãng phí toàn bộ công sức phân loại của cả khu dân cư.', tone: 'warning', score: 0 },
        ],
      },
    ],
    rubric: [
      { criterion: 'Thiết kế hành vi phân loại tại nguồn', description: 'Đơn giản, trực quan và tạo động lực cộng đồng.' },
      { criterion: 'Chọn công nghệ đúng tính chất rác', description: 'Tách riêng dòng ướt hữu cơ khỏi đốt/tái chế.' },
      { criterion: 'Khép kín vòng giá trị địa phương', description: 'Trả tài nguyên tái chế lại phục vụ cộng đồng.' },
    ],
  },
];

export const HEALTH_BIO_AGRI_ROLEPLAY_TASKS: CareerTask[] = SEEDS.map(buildRoleplayTask);
