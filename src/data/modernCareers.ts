import type { Career, DataProvenance } from '../types/index.ts';

const CHECKED_DATE = '2026-12-06';

const INDUSTRIAL_TECH_PROVENANCE: DataProvenance = {
  source: 'Biên tập hướng nghiệp CHẠM VIỆC — Nhóm ưu tiên biên tập (Ngành kỹ thuật hiện đại)',
  checkedAt: CHECKED_DATE,
  verificationStatus: 'editorial_curated',
  scope:
    'Hồ sơ mô tả công việc phục vụ định hướng học sinh THPT tại Việt Nam. Các môn học liệt kê là môn nền tảng hữu ích, không thay thế tổ hợp xét tuyển chính thức của từng trường.',
  notes:
    'Không chứa số liệu mức lương hoặc cam kết cơ hội việc làm chưa được kiểm chứng theo địa bàn cụ thể.',
};

const ENERGY_TRANSITION_PROVENANCE: DataProvenance = {
  source:
    'Biên tập hướng nghiệp CHẠM VIỆC — Nhóm ưu tiên biên tập (Ngành năng lượng hiện đại); tham khảo bối cảnh việc làm năng lượng quốc tế IEA World Energy Employment 2025',
  sourceUrl: 'https://www.iea.org/reports/world-energy-employment-2025',
  checkedAt: CHECKED_DATE,
  verificationStatus: 'editorial_curated',
  scope:
    'Hồ sơ hướng nghiệp học sinh THPT tại Việt Nam. Báo cáo IEA World Energy Employment 2025 chỉ phản ánh bối cảnh xu hướng kỹ năng ngành năng lượng ở quy mô quốc tế, KHÔNG dùng để chứng minh mức lương hay mức thiếu hụt nhân lực cụ thể tại từng địa phương Việt Nam.',
  notes:
    'Các môn học THPT nêu trong hồ sơ là môn nền tảng hỗ trợ quá trình học nghề, không phải tổ hợp xét tuyển cố định.',
};

/**
 * 8+ genuinely new modern technical career profiles added after auditing all 203 existing records.
 * Zero overlap with existing IDs or roles; each profile has unique job-specific dailyRoutine,
 * concrete deliverables, tools, realistic trade-offs, multiple learning pathways, and honest provenance.
 */
export const MODERN_CAREERS: Career[] = [
  {
    id: 'ky-su-dien-cong-nghiep-tu-dieu-khien',
    title: 'Kỹ sư Điện công nghiệp & Tủ điều khiển (Industrial Electrical & Control Panel Engineer)',
    englishTitle: 'Industrial Electrical & Control Panel Engineer',
    synonyms: [
      'Kỹ sư điện công nghiệp',
      'Kỹ sư thiết kế tủ điện',
      'Kỹ sư hệ thống điện nhà máy',
      'Kỹ sư điện động lực',
      'Control Panel Engineer',
      'Industrial Electrician Engineer',
    ],
    group: 'dien-nhiet-hvac',
    category: 'DienNhiet',
    categoryLabel: 'Điện công nghiệp, Nhiệt lạnh & Hệ thống công trình',
    riasecCodes: ['R', 'I', 'C'],
    shortSummary:
      'Thiết kế, lắp ráp, kiểm định và bảo trì hệ thống phân phối điện 3 pha, tủ điện điều khiển động cơ (MCCB, khởi động từ, biến tần, rơ-le nhiệt) giúp dây chuyền nhà máy vận hành an toàn và liên tục.',
    typicalTasks: [
      'Đọc và lập bản vẽ sơ đồ đơn tuyến, sơ đồ mạch lực 3 pha và mạch điều khiển khởi động động cơ',
      'Tính chọn dây dẫn, thanh cái đồng, thiết bị đóng cắt (MCCB, MCB, contactor) và ngưỡng bảo vệ rơ-le nhiệt theo dòng định mức tải',
      'Đấu nối, kiểm tra thông mạch nguội, đo điện trở cách điện và chạy thử tủ điện điều khiển trước khi bàn giao (FAT/SAT)',
      'Đo dòng tải các nhánh bằng ampe kìm, khoanh vùng sự cố quá tải, mất pha hoặc chạm đất để khôi phục vận hành dây chuyền',
    ],
    deliverables: [
      'Bộ bản vẽ sơ đồ nguyên lý và bố trí thiết bị tủ điện (EPLAN / AutoCAD Electrical)',
      'Tủ điện phân phối và tủ điều khiển động cơ đã qua kiểm định an toàn cách điện',
      'Bảng tính chọn thiết bị đóng cắt, dây dẫn và biên bản nghiệm thu chạy thử tải (SAT)',
      'Sổ nhật ký bảo trì phòng ngừa và báo cáo phân tích nguyên nhân sự cố điện',
    ],
    toolsUsed: [
      'EPLAN Electric P8 / AutoCAD Electrical',
      'Ampe kìm True-RMS & đồng hồ vạn năng số',
      'Máy đo điện trở cách điện (Megohmmeter) & camera nhiệt phát hiện điểm nóng tiếp điểm',
      'Thiết bị đóng cắt công nghiệp (MCCB, Contactor, Rơ-le nhiệt, Biến tần VFD)',
      'Bộ dụng cụ cách điện chuẩn VDE 1000V & thiết bị khóa gắn thẻ an toàn (LOTO)',
    ],
    workEnvironment:
      'Xưởng chế tạo tủ bảng điện, phòng kỹ thuật điện tại nhà máy sản xuất (thực phẩm, dệt may, cơ khí, điện tử) và công trường lắp đặt cơ điện (MEP).',
    difficultiesAndTradeoffs: [
      'Yêu cầu kỷ luật an toàn điện tuyệt đối (quy trình cắt nguồn, thử hết điện, khóa LOTO); một thao tác chủ quan ở lưới 380V/400V có thể gây tai nạn nghiêm trọng',
      'Khi dây chuyền gặp sự cố mất điện hoặc nhảy bảo vệ, phải chịu áp lực thời gian để chẩn đoán đúng nguyên nhân thay vì đóng lại cầu dao theo cảm tính',
      'Thường xuyên làm việc trong phòng máy nóng, ồn hoặc trực ca bảo trì vào cuối tuần/ban đêm khi nhà máy dừng sản xuất',
    ],
    coreSkills: [
      'Đọc hiểu và triển khai bản vẽ mạch động lực – mạch điều khiển 3 pha',
      'Tư duy khoanh vùng lỗi có hệ thống bằng thiết bị đo kiểm điện',
      'Nắm vững quy chuẩn an toàn điện, nối đất và phối hợp bảo vệ quá dòng',
      'Phối hợp nhịp nhàng với kỹ sư tự động hóa PLC và bộ phận vận hành sản xuất',
    ],
    highSchoolSubjects: ['Vật lý', 'Toán học', 'Công nghệ', 'Tin học'],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Điện (7520201) hoặc Kỹ thuật Điều khiển và Tự động hóa (7520216); phù hợp hướng thiết kế hệ thống điện nhà máy và quản lý kỹ thuật',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Điện công nghiệp hoặc Hệ thống điện (2,5–3 năm), tập trung mạnh thực hành đấu nối tủ điện, biến tần và bảo trì thiết bị nhà máy',
      },
      {
        level: 'Trung cấp',
        description:
          'Trung cấp Điện công nghiệp kết hợp học nghề tại xưởng lắp ráp tủ bảng điện, sau đó có thể liên thông Cao đẳng/Đại học',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Huấn luyện an toàn điện theo nhóm nghề nghiệp, khóa thiết kế tủ điện EPLAN và vận hành biến tần từ các hãng thiết bị công nghiệp',
      },
    ],
    entryPathway:
      'Đại học (Kỹ thuật Điện / Điều khiển & Tự động hóa) | Cao đẳng / Trung cấp Điện công nghiệp | Đào tạo an toàn điện & chứng chỉ vận hành thiết bị công nghiệp (môn THPT nêu trên là môn nền tảng hữu ích, cần tra cứu tổ hợp tuyển sinh riêng của từng trường)',
    trialActivity:
      'Mở phòng 3D Điện công nghiệp & Tủ điều khiển trên CHẠM VIỆC để đo dòng 3 pha bằng ampe kìm, chỉnh ngưỡng rơ-le nhiệt và xử lý sự cố kẹt tải băng tải.',
    dailyRoutine: [
      '07:30 — Nhận bàn giao ca bảo trì, rà soát cảnh báo quá dòng/điện áp từ tủ phân phối chính (MSB) và lịch bảo dưỡng động cơ trong ngày.',
      '09:00 — Kiểm tra nhiệt độ thanh cái, đầu cốt và đo dòng 3 pha các nhánh băng tải đang vận hành bằng ampe kìm và camera nhiệt.',
      '13:30 — Đấu nối hoặc hiệu chỉnh tủ điều khiển dự án mới trên bản vẽ EPLAN, kiểm tra tiếp điểm phụ, mạch dừng khẩn cấp (E-Stop) trước khi cấp nguồn thử.',
      '16:00 — Cập nhật sơ đồ hoàn công (as-built), ghi biên bản thông số dòng/cách điện vào hồ sơ thiết bị và chuẩn bị vật tư dự phòng cho ca kế tiếp.',
    ],
    linkedMajorIds: ['kt-dien', 'kt-dk-tdh', 'kt-co-dien-tu'],
    primaryLabId: 'industrial_electrical',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    status: 'HOAN_THANH',
    imageUrl: '/assets/labs/electrical.webp',
    imageAlt: 'Tủ điện công nghiệp 3 pha với thiết bị đóng cắt, khởi động từ và động cơ băng tải',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  {
    id: 'ky-su-nhiet-lanh-hvac',
    title: 'Kỹ sư Nhiệt lạnh & Hệ thống HVAC (HVAC & Refrigeration Systems Engineer)',
    englishTitle: 'HVAC & Refrigeration Systems Engineer',
    synonyms: [
      'Kỹ sư HVAC',
      'Kỹ sư nhiệt lạnh',
      'Kỹ sư điều hòa thông gió',
      'Kỹ sư cơ điện lạnh',
      'HVAC Engineer',
      'Thermal & Air Conditioning Engineer',
    ],
    group: 'dien-nhiet-hvac',
    category: 'DienNhiet',
    categoryLabel: 'Điện công nghiệp, Nhiệt lạnh & Hệ thống công trình',
    riasecCodes: ['R', 'I', 'C'],
    shortSummary:
      'Tính toán phụ tải nhiệt ẩm, thiết kế, giám sát thi công và tối ưu vận hành hệ thống điều hòa không khí, thông gió và làm lạnh (Chiller, VRV/VRF, AHU) cho tòa nhà, bệnh viện và nhà máy.',
    typicalTasks: [
      'Tính toán phụ tải lạnh, lưu lượng gió cấp/hồi và tổn thất áp suất đường ống gió, ống nước lạnh cho từng không gian chức năng',
      'Thiết kế mặt bằng bố trí dàn lạnh, cụm Chiller, tháp giải nhiệt, quạt thông gió và triển khai mô hình phối hợp ống kỹ thuật trên Revit MEP',
      'Giám sát lắp đặt, thử áp đường ống, cân chỉnh lưu lượng gió (TAB — Testing, Adjusting & Balancing) và nghiệm thu vận hành hệ thống HVAC',
      'Phân tích nguyên nhân phòng kém mát, đọng sương miệng gió hoặc tăng tiêu thụ điện kW để lập phương án bảo trì dàn trao đổi nhiệt và lọc gió',
    ],
    deliverables: [
      'Thuyết minh tính tải lạnh và bảng chọn công suất máy nén, Chiller, AHU/FCU',
      'Hồ sơ bản vẽ thi công và mô hình 3D phối hợp hệ thống ống gió – ống nước lạnh (Revit MEP)',
      'Biên bản đo kiểm cân chỉnh lưu lượng gió, nhiệt độ cấp/hồi và độ ồn sau lắp đặt (TAB)',
      'Quy trình vận hành – bảo trì định kỳ hệ thống HVAC tiết kiệm điện năng',
    ],
    toolsUsed: [
      'Carrier HAP / Trane TRACE (tính tải nhiệt ẩm công trình)',
      'Revit MEP & AutoCAD MEP',
      'Máy đo tốc độ & lưu lượng gió (Anemometer / Balometer)',
      'Nhiệt ẩm kế điện tử, camera nhiệt & bộ đồng hồ đo áp suất chu trình lạnh (Manifold)',
      'Bảng tính đồ thị không khí ẩm (Psychrometric Chart)',
    ],
    workEnvironment:
      'Văn phòng tư vấn thiết kế cơ điện (MEP), phòng máy Chiller tầng hầm/tầng mái của cao ốc, bệnh viện, trung tâm thương mại và nhà máy phòng sạch.',
    difficultiesAndTradeoffs: [
      'Khảo sát và nghiệm thu thực địa trên trần kỹ thuật chật hẹp, tầng mái nắng nóng hoặc phòng máy ồn trước khi công trình đưa vào sử dụng',
      'Cân bằng bài toán khó giữa độ mát, chất lượng không khí tươi (CO₂/độ ẩm), độ ồn và hóa đơn tiền điện vận hành của chủ đầu tư',
      'Phối hợp bản vẽ với kiến trúc, kết cấu và điện/nước rất dễ phát sinh va chạm không gian trần nếu không kiểm tra kỹ trên mô hình BIM',
    ],
    coreSkills: [
      'Nền tảng nhiệt động lực học, truyền nhiệt và cơ học chất lỏng ứng dụng',
      'Đọc hiểu và phối hợp bản vẽ MEP 2D/3D (AutoCAD, Revit)',
      'Kỹ năng đo kiểm thực địa nhiệt độ, độ ẩm, chênh áp và lưu lượng gió',
      'Hiểu quy chuẩn thông gió, lọc bụi và an toàn môi chất lạnh',
    ],
    highSchoolSubjects: ['Vật lý', 'Toán học', 'Công nghệ', 'Tiếng Anh'],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Nhiệt (7520115) hoặc Kỹ thuật Cơ khí / Kỹ thuật Môi trường định hướng Nhiệt – Điện lạnh tại các trường kỹ thuật',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Kỹ thuật Máy lạnh và Điều hòa không khí, thiên về lắp đặt, vận hành, bảo trì hệ thống VRV/Chiller thực tế',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Khóa thực hành triển khai bản vẽ Revit MEP HVAC, kỹ thuật cân chỉnh TAB và quy chuẩn an toàn môi chất lạnh theo quy định hiện hành',
      },
    ],
    entryPathway:
      'Đại học (Kỹ thuật Nhiệt / Cơ khí) | Cao đẳng Kỹ thuật Máy lạnh & Điều hòa không khí | Khóa thực hành Revit MEP & cân chỉnh vận hành HVAC (môn THPT là môn nền tảng hỗ trợ, cần kiểm tra tổ hợp xét tuyển cụ thể theo từng trường)',
    trialActivity:
      'Mở phòng 3D Nhiệt lạnh & HVAC trên CHẠM VIỆC để truy vết 4 bước chu trình lạnh, xử lý lọc gió bám bụi và chỉnh setpoint/quạt cân bằng giữa tiện nghi 24–26°C và công suất điện kW.',
    dailyRoutine: [
      '08:00 — Kiểm tra nhật ký vận hành cụm Chiller/AHU: đối chiếu nhiệt độ nước lạnh đi/về, độ chênh áp qua lọc gió và công suất điện tiêu thụ.',
      '09:30 — Dùng máy đo lưu lượng gió và nhiệt ẩm kế khảo sát khu vực bị phản ánh nóng cục bộ, phát hiện nguyên nhân nghẹt lọc hoặc đóng van gió.',
      '13:30 — Cập nhật mô hình Revit MEP / bảng tính tải nhiệt cho hạng mục cải tạo văn phòng, xử lý xung đột tuyến ống gió với máng cáp điện.',
      '16:00 — Họp ngắn với đội bảo trì để chốt lịch vệ sinh dàn ngưng, kiểm tra thông số đặt nhiệt độ theo mùa và viết báo cáo hiệu suất.',
    ],
    linkedMajorIds: ['kt-nhiet', 'kt-co-khi', 'kt-dien'],
    primaryLabId: 'hvac_thermal',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    status: 'HOAN_THANH',
    imageUrl: '/assets/labs/hvac.webp',
    imageAlt: 'Mô hình hệ thống nhiệt lạnh HVAC gồm máy nén, dàn ngưng, dàn lạnh và luồng gió',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  {
    id: 'ky-su-nhiet-cong-nghiep-lo-hoi',
    title: 'Kỹ sư Kỹ thuật Nhiệt công nghiệp & Lò hơi (Industrial Thermal & Waste-Heat Engineer)',
    englishTitle: 'Industrial Thermal & Boiler / Waste-Heat Recovery Engineer',
    synonyms: [
      'Kỹ sư nhiệt công nghiệp',
      'Kỹ sư lò hơi',
      'Kỹ sư tận dụng nhiệt thải',
      'Kỹ sư thiết bị nhiệt',
      'Industrial Thermal Engineer',
      'Boiler & Steam Systems Engineer',
    ],
    group: 'dien-nhiet-hvac',
    category: 'DienNhiet',
    categoryLabel: 'Điện công nghiệp, Nhiệt lạnh & Hệ thống công trình',
    riasecCodes: ['I', 'R', 'C'],
    shortSummary:
      'Thiết kế, vận hành và tối ưu hiệu suất các hệ thống cấp nhiệt quá trình, lò hơi sinh hơi bão hòa, thiết bị trao đổi nhiệt và thu hồi nhiệt thải trong nhà máy thực phẩm, dệt nhuộm, giấy và vật liệu.',
    typicalTasks: [
      'Tính cân bằng nhiệt – vật chất cho lò hơi, mạng đường ống hơi, bẫy hơi (steam trap) và bộ trao đổi nhiệt trong dây chuyền sản xuất',
      'Theo dõi tỷ lệ nhiên liệu/hơi sinh ra, chất lượng nước cấp lò hơi (độ cứng, pH) và nhiệt độ khói thải để giảm tổn thất nhiệt',
      'Thiết kế phương án thu hồi nhiệt thải từ khói lò, nước ngưng hoặc khí nén nóng nhằm sấy sơ bộ không khí/nước cấp cho nhà máy',
      'Phối hợp kiểm định định kỳ thiết bị áp lực, van an toàn và lập phương án chuyển đổi nhiên liệu sạch hơn (ví dụ sinh khối chuẩn hóa) theo điều kiện nhà máy',
    ],
    deliverables: [
      'Sơ đồ cân bằng nhiệt (Sankey) và báo cáo đánh giá hiệu suất lò hơi/thiết bị trao đổi nhiệt',
      'Hồ sơ tính toán, chọn công suất lò hơi, bộ hâm nước, bộ sấy không khí và đường ống bảo ôn',
      'Báo cáo đề xuất giải pháp thu hồi nhiệt thải kèm phân tích tiêu thụ nhiên liệu giả định theo dữ liệu đo đạc',
      'Quy trình vận hành an toàn thiết bị chịu áp lực và kiểm soát chất lượng nước cấp lò',
    ],
    toolsUsed: [
      'Máy phân tích khí thải buồng đốt (O₂, CO, nhiệt độ khói thải)',
      'Camera ảnh nhiệt kiểm tra tổn thất cách nhiệt đường ống hơi & siêu âm kiểm tra bẫy hơi',
      'Bộ test chất lượng nước cấp lò hơi (TDS, độ cứng, pH)',
      'AutoCAD / SolidWorks (bản vẽ P&ID và thiết bị trao đổi nhiệt) & Excel/MATLAB tính cân bằng nhiệt',
    ],
    workEnvironment:
      'Khu vực nhà lò hơi và hệ thống phụ trợ (Utilities) của nhà máy chế biến thực phẩm – đồ uống, dệt nhuộm, giấy, cao su, xi măng hoặc công ty cung cấp giải pháp nhiệt công nghiệp.',
    difficultiesAndTradeoffs: [
      'Thiết bị làm việc ở nhiệt độ và áp suất cao đòi hỏi tuân thủ nghiêm ngặt quy trình an toàn thiết bị áp lực và kiểm định pháp lý định kỳ',
      'Khu vực lò hơi thường có nhiệt độ môi trường cao, tiếng ồn lớn và bụi nhiên liệu (khi vận hành lò sinh khối)',
      'Đòi hỏi kiên trì ghi nhận dữ liệu đo đạc dài ngày để chứng minh hiệu quả tiết kiệm nhiên liệu của dự án thu hồi nhiệt thải',
    ],
    coreSkills: [
      'Nhiệt động học kỹ thuật, quá trình cháy, truyền nhiệt và cơ lưu chất',
      'Đọc và triển khai sơ đồ công nghệ đường ống & thiết bị đo (P&ID)',
      'Kỹ năng đo kiểm hiệu suất nhiệt và chẩn đoán thất thoát hơi/nhiệt',
      'Ý thức tuân thủ tiêu chuẩn an toàn thiết bị chịu áp lực và bảo vệ môi trường khí thải',
    ],
    highSchoolSubjects: ['Vật lý', 'Hóa học', 'Toán học', 'Công nghệ'],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Nhiệt (7520115), Kỹ thuật Cơ khí (7520103) hoặc Kỹ thuật Hóa học định hướng quá trình và thiết bị nhiệt',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Công nghệ Kỹ thuật Nhiệt hoặc Vận hành thiết bị nhiệt – lò hơi công nghiệp',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Chứng chỉ vận hành nồi hơi và an toàn thiết bị chịu áp lực theo quy định an toàn lao động, kết hợp thực tập tại phòng Utilities nhà máy',
      },
    ],
    entryPathway:
      'Đại học (Kỹ thuật Nhiệt / Cơ khí) | Cao đẳng Kỹ thuật Nhiệt | Chứng chỉ vận hành an toàn thiết bị áp lực & lò hơi công nghiệp (môn THPT là môn nền tảng tham khảo, không phải tổ hợp xét tuyển cố định)',
    trialActivity:
      'Khám phá nguyên lý trao đổi nhiệt và tổn thất năng lượng khi bề mặt trao đổi bị bám bẩn trong phòng 3D Nhiệt lạnh & HVAC trên CHẠM VIỆC, sau đó tìm hiểu cách bẫy hơi giữ nhiệt trong nhà máy thực phẩm.',
    dailyRoutine: [
      '07:30 — Rà soát thông số ca trước tại phòng lò hơi: áp suất hơi bão hòa, mức nước bao hơi, chỉ số pH/TDS nước cấp và lượng nhiên liệu tiêu thụ.',
      '09:30 — Dùng máy phân tích khí thải đo nồng độ O₂ dư và nhiệt độ khói thải để tinh chỉnh quạt gió cấp, tránh cháy thiếu khí hoặc thất thoát nhiệt qua ống khói.',
      '13:30 — Đi tuyến ống hơi phân xưởng với camera nhiệt và thiết bị siêu âm để phát hiện bẫy hơi kẹt mở hoặc đoạn bảo ôn hư hỏng.',
      '16:00 — Tổng hợp số liệu tỷ suất tiêu hao nhiên liệu trên mỗi tấn hơi, đề xuất lịch vệ sinh cáu cặn ống trao đổi nhiệt trong đợt dừng máy tới.',
    ],
    linkedMajorIds: ['kt-nhiet', 'kt-co-khi', 'kt-moi-truong'],
    primaryLabId: 'hvac_thermal',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    status: 'HOAN_THANH',
    imageUrl: '/assets/labs/hvac.webp',
    imageAlt: 'Hệ thống trao đổi nhiệt công nghiệp, đo áp suất và kiểm soát truyền nhiệt',
    dataSource: ENERGY_TRANSITION_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: ENERGY_TRANSITION_PROVENANCE,
  },
  {
    id: 'ky-thuat-vien-kho-lanh-chuoi-lanh',
    title: 'Kỹ thuật viên Hệ thống Kho lạnh & Chuỗi cung ứng lạnh (Cold-Chain Refrigeration Technician)',
    englishTitle: 'Cold Storage & Cold-Chain Refrigeration Technician',
    synonyms: [
      'Kỹ thuật viên kho lạnh',
      'Kỹ thuật viên chuỗi lạnh',
      'Kỹ thuật lạnh công nghiệp',
      'Cold Chain Technician',
      'Industrial Refrigeration Technician',
    ],
    group: 'dien-nhiet-hvac',
    category: 'DienNhiet',
    categoryLabel: 'Điện công nghiệp, Nhiệt lạnh & Hệ thống công trình',
    riasecCodes: ['R', 'C'],
    shortSummary:
      'Vận hành, giám sát nhiệt độ liên tục và bảo trì hệ thống máy lạnh công nghiệp cho kho lạnh thủy sản, nông sản xuất khẩu, kho dược phẩm – vắc xin và xe container lạnh.',
    typicalTasks: [
      'Theo dõi biểu đồ nhiệt độ, độ ẩm và chu kỳ xả đá (defrost) của từng buồng kho mát (2–8°C) và kho cấp đông sâu (-18°C đến -25°C)',
      'Kiểm tra áp suất hút/đẩy máy nén lạnh, mức dầu bôi trơn, tình trạng đóng tuyết dàn bay hơi và độ kín gioăng cửa kho',
      'Hiệu chuẩn cảm biến ghi nhiệt độ tự động (data logger) đáp ứng yêu cầu truy xuất nhiệt độ chuỗi lạnh thực phẩm hoặc chuẩn GSP dược phẩm',
      'Xử lý nhanh cảnh báo tăng nhiệt buồng kho, vệ sinh dàn ngưng và phối hợp đội kho xuất nhập hàng giảm thất thoát hơi lạnh',
    ],
    deliverables: [
      'Nhật ký nhiệt độ và báo cáo tuân thủ ngưỡng bảo quản chuỗi lạnh theo lô hàng',
      'Biên bản kiểm tra máy nén, dàn ngưng, quạt dàn lạnh và chu kỳ xả đá định kỳ',
      'Phiếu kiểm định và thay thế cảm biến nhiệt độ, gioăng cách nhiệt cửa kho',
    ],
    toolsUsed: [
      'Bộ điều khiển nhiệt độ & xả đá công nghiệp (Dixell / Carel / Danfoss)',
      'Hệ thống giám sát nhiệt độ IoT & thiết bị ghi dữ liệu Data Logger',
      'Đồng hồ áp suất lạnh, nhiệt kế đầu dò tiếp xúc và máy dò rò rỉ môi chất',
      'Ampe kìm kiểm tra dòng máy nén và quạt dàn bay hơi',
      'Trang bị bảo hộ chống rét chuyên dụng khi làm việc trong kho âm sâu',
    ],
    workEnvironment:
      'Trung tâm logistics chuỗi lạnh, nhà máy chế biến thủy sản – nông sản xuất khẩu, kho bảo quản dược phẩm/vắc xin và cảng bãi container lạnh.',
    difficultiesAndTradeoffs: [
      'Thường xuyên ra vào môi trường nhiệt độ rất thấp (-18°C đến -25°C) kết hợp khu vực phòng máy nóng nên cần trang bị bảo hộ chuẩn và sức khỏe tốt',
      'Trách nhiệm lớn với chất lượng hàng hóa dễ hỏng: sự cố mất lạnh kéo dài có thể gây hư hỏng cả lô nông sản hoặc dược phẩm giá trị cao',
      'Cần trực ca luân phiên theo khung giờ hoạt động 24/7 của kho logistics và tuân thủ nghiêm an toàn môi chất lạnh công nghiệp',
    ],
    coreSkills: [
      'Nắm chắc cấu tạo và nguyên lý chu trình máy lạnh công nghiệp',
      'Đọc hiểu bảng điều khiển điện – lạnh, lịch xả đá và cảm biến nhiệt độ',
      'Tác phong cẩn thận, tuân thủ nghiêm quy trình an toàn môi chất và ghi chép truy xuất',
      'Phản ứng bình tĩnh khi có cảnh báo lệch nhiệt độ buồng kho',
    ],
    highSchoolSubjects: ['Vật lý', 'Công nghệ', 'Toán học'],
    entryPathways: [
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Kỹ thuật Máy lạnh và Điều hòa không khí hoặc Kỹ thuật Lạnh công nghiệp — lộ trình thực hành trực tiếp rất phù hợp cho vị trí này',
      },
      {
        level: 'Trung cấp',
        description:
          'Trung cấp Kỹ thuật Điện lạnh công nghiệp kết hợp thực tập tại xưởng/kho lạnh doanh nghiệp',
      },
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Nhiệt (7520115) nếu muốn tiến sâu sang thiết kế kho lạnh quy mô lớn và quản lý vận hành hệ thống chuỗi lạnh toàn chuỗi',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Khóa vận hành an toàn hệ thống lạnh công nghiệp, tiêu chuẩn bảo quản lạnh thực phẩm/dược phẩm (GSP/HACCP) và bảo trì tủ điều khiển kho lạnh',
      },
    ],
    entryPathway:
      'Cao đẳng / Trung cấp Kỹ thuật Máy lạnh & Điều hòa không khí | Đại học (Kỹ thuật Nhiệt) | Đào tạo nghề vận hành an toàn kho lạnh & chuỗi cung ứng lạnh (môn THPT là môn nền tảng gợi ý, không phải tổ hợp xét tuyển cố định)',
    trialActivity:
      'Thực hành chẩn đoán sự cố cản trở trao đổi nhiệt ở dàn lạnh/dàn ngưng trong phòng 3D Nhiệt lạnh & HVAC trên CHẠM VIỆC để thấy tác động trực tiếp lên nhiệt độ buồng bảo quản và công suất điện.',
    dailyRoutine: [
      '07:00 — Kiểm tra biểu đồ nhiệt độ 24 giờ qua trên phần mềm giám sát kho lạnh, xác nhận không có kho nào vượt ngưỡng cảnh báo trong ca đêm.',
      '08:30 — Tuần tra phòng máy nén: ghi nhận áp suất hút/đẩy, nhiệt độ dầu, dòng làm việc của máy nén và tình trạng đóng tuyết dàn bay hơi sau chu kỳ xả đá.',
      '13:30 — Mặc đồ bảo hộ lạnh vào kiểm tra gioăng cao su cửa xuất hàng, màn nhựa chắn nhiệt và đối chiếu cảm biến dự phòng ở khu vực cửa ra vào.',
      '16:00 — Xuất báo cáo nhiệt độ bàn giao cho bộ phận QA/Logistics, vệ sinh lưới lọc dàn ngưng tụ và cập nhật kế hoạch bảo trì tuần.',
    ],
    linkedMajorIds: ['kt-nhiet', 'logistics', 'kt-dien'],
    primaryLabId: 'hvac_thermal',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    status: 'HOAN_THANH',
    imageUrl: '/assets/labs/hvac.webp',
    imageAlt: 'Hệ thống lạnh công nghiệp và cảm biến giám sát nhiệt độ kho lạnh',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  {
    id: 'ky-su-van-hanh-bms-toa-nha',
    title: 'Kỹ sư Vận hành Hệ thống Quản lý Tòa nhà (Building Management System - BMS Engineer)',
    englishTitle: 'Building Management System (BMS) Engineer',
    synonyms: [
      'Kỹ sư BMS tòa nhà',
      'Kỹ sư hệ thống quản lý tòa nhà',
      'Kỹ sư tự động hóa tòa nhà',
      'Building Automation Engineer',
      'BMS Operations Engineer',
    ],
    group: 'dien-nhiet-hvac',
    category: 'DienNhiet',
    categoryLabel: 'Điện công nghiệp, Nhiệt lạnh & Hệ thống công trình',
    riasecCodes: ['R', 'I', 'C'],
    shortSummary:
      'Lập trình, tích hợp và vận hành hệ thống quản lý tòa nhà thông minh (BMS) kết nối điều hòa HVAC, chiếu sáng, bơm cấp thoát nước, máy phát điện và báo cháy qua một trung tâm giám sát thống nhất.',
    typicalTasks: [
      'Thiết kế danh mục điểm đo – điều khiển (IO Point List) và cấu hình bộ điều khiển số trực tiếp (DDC) kết nối cảm biến nhiệt độ, áp suất, công tơ điện',
      'Tích hợp thiết bị cơ điện nhiều hãng về giao diện giám sát trung tâm thông qua giao thức truyền thông tòa nhà (BACnet, Modbus, KNX)',
      'Cài đặt lịch chạy tự động (scheduling) cho Chiller, AHU, quạt thông gió hầm xe và hệ thống chiếu sáng để giảm lãng phí điện ngoài giờ làm việc',
      'Theo dõi cảnh báo sự cố thời gian thực tại phòng điều khiển trung tâm (FCC/BMS Room) và phối hợp kỹ thuật viên hiện trường xử lý kịp thời',
    ],
    deliverables: [
      'Sơ đồ kiến trúc mạng điều khiển tòa nhà và bảng danh mục điểm IO (BMS Point Schedule)',
      'Giao diện đồ họa giám sát – điều khiển trực quan cho toàn bộ hệ thống cơ điện tòa nhà',
      'Kịch bản liên động vận hành bình thường, tiết kiệm năng lượng và kịch bản an toàn khi có báo cháy',
      'Báo cáo cảnh báo thiết bị và chỉ số vận hành cơ điện hàng tháng',
    ],
    toolsUsed: [
      'Nền tảng BMS (Schneider EcoStruxure, Siemens Desigo, Honeywell Niagara / Tridium)',
      'Bộ điều khiển DDC & công cụ kiểm tra truyền thông BACnet / Modbus',
      'Đồng hồ vạn năng kiểm tra tín hiệu cảm biến analog 0–10V / 4–20mA',
      'AutoCAD đọc sơ đồ nguyên lý điện – HVAC – cấp thoát nước',
    ],
    workEnvironment:
      'Phòng điều khiển trung tâm BMS trong cao ốc văn phòng, bệnh viện, sân bay, trung tâm thương mại, khu nghỉ dưỡng hoặc đội tích hợp hệ thống của nhà thầu cơ điện.',
    difficultiesAndTradeoffs: [
      'Phải am hiểu liên ngành cả điện công nghiệp, điều hòa HVAC lẫn mạng truyền thông điều khiển; không chỉ ngồi máy tính mà vẫn cần xuống phòng máy kiểm tra cảm biến thật',
      'Giai đoạn chạy thử nghiệm thu tòa nhà mới (commissioning) thường kéo dài và cần phối hợp đồng thời nhiều nhà thầu phụ khác nhau',
      'Lỗi cấu hình lịch chạy hoặc tín hiệu cảm biến sai lệch có thể gây khó chịu cho hàng trăm người làm việc trong tòa nhà',
    ],
    coreSkills: [
      'Hiểu nguyên lý hệ thống điện, HVAC, bơm và liên động an toàn tòa nhà',
      'Lập trình logic điều khiển DDC và cấu hình giao thức BACnet / Modbus',
      'Đọc sơ đồ đấu nối tín hiệu cảm biến (DI/DO/AI/AO) và gỡ lỗi truyền thông',
      'Kỹ năng giao tiếp và phối hợp vận hành với ban quản lý tòa nhà',
    ],
    highSchoolSubjects: ['Vật lý', 'Tin học', 'Toán học', 'Tiếng Anh'],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Điều khiển và Tự động hóa (7520216), Kỹ thuật Điện (7520201), Kỹ thuật Nhiệt (7520115) hoặc Kỹ thuật Cơ điện tử (7520114)',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Tự động hóa công nghiệp hoặc Điện – Điện lạnh công trình, bắt đầu từ vị trí kỹ thuật viên vận hành phòng trung tâm BMS',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Khóa đào tạo lập trình DDC/BMS (Niagara, BACnet, Modbus) và thực tập tại nhà thầu tích hợp hệ thống tòa nhà (SI)',
      },
    ],
    entryPathway:
      'Đại học (Điều khiển & Tự động hóa / Kỹ thuật Điện / Kỹ thuật Nhiệt) | Cao đẳng Tự động hóa & Cơ điện công trình | Khóa chuyên sâu tích hợp BMS (BACnet/Modbus/DDC) (môn THPT là môn nền tảng gợi ý)',
    trialActivity:
      'Trải nghiệm cả hai mảng cốt lõi của kỹ sư BMS trên CHẠM VIỆC: mở phòng 3D Điện công nghiệp & Tủ điều khiển và phòng 3D Nhiệt lạnh & HVAC để thấy cách tín hiệu tải điện và cảm biến nhiệt liên kết nhau.',
    dailyRoutine: [
      '08:00 — Kiểm tra bảng cảnh báo (Alarm Summary) trên màn hình BMS trung tâm, rà soát trạng thái máy bơm, quạt thông gió và cụm Chiller trước giờ cao điểm.',
      '10:00 — Xuống phòng kỹ thuật tầng mái cùng kỹ thuật viên hiện trường kiểm tra cảm biến nhiệt độ gió hồi gửi tín hiệu 4–20mA chập chờn về bộ DDC.',
      '13:30 — Tinh chỉnh lịch bật/tắt hệ thống AHU và chiếu sáng hành lang theo giờ thuê mới của khách văn phòng để giảm công suất chạy không tải.',
      '16:00 — Sao lưu cấu hình chương trình BMS, kiểm tra log tiêu thụ điện nước theo khu vực và báo cáo đề xuất bảo trì cho Ban Quản lý tòa nhà.',
    ],
    linkedMajorIds: ['kt-dk-tdh', 'kt-dien', 'kt-nhiet', 'kt-co-dien-tu'],
    primaryLabId: 'industrial_electrical',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    status: 'HOAN_THANH',
    imageUrl: '/assets/labs/electrical.webp',
    imageAlt: 'Hệ thống tủ điều khiển và bảng giám sát vận hành cơ điện tòa nhà BMS',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  {
    id: 'ky-su-ha-tang-lam-mat-trung-tam-du-lieu',
    title: 'Kỹ sư Hạ tầng & Làm mát Trung tâm Dữ liệu (Data Center Infrastructure & Cooling Engineer)',
    englishTitle: 'Data Center Infrastructure & Cooling Engineer',
    synonyms: [
      'Kỹ sư trung tâm dữ liệu',
      'Kỹ sư làm mát Data Center',
      'Data Center Facilities Engineer',
      'Data Center Cooling Engineer',
      'Critical Facilities Engineer',
    ],
    group: 'dien-nhiet-hvac',
    category: 'DienNhiet',
    categoryLabel: 'Điện công nghiệp, Nhiệt lạnh & Hệ thống công trình',
    riasecCodes: ['I', 'R', 'C'],
    shortSummary:
      'Thiết kế, vận hành và bảo đảm độ sẵn sàng 24/7 cho hệ thống làm mát chính xác (CRAC/CRAH, hành lang nóng – lạnh, làm mát chất lỏng) và nguồn điện dự phòng (UPS, máy phát) tại các trung tâm dữ liệu đám mây và AI.',
    typicalTasks: [
      'Giám sát nhiệt độ, độ ẩm tủ rack máy chủ, cân bằng luồng khí hành lang lạnh/nóng (Hot/Cold Aisle Containment) để ngăn điểm nóng gây sập máy chủ',
      'Theo dõi và tối ưu chỉ số hiệu quả sử dụng năng lượng PUE (Power Usage Effectiveness) giữa điện cấp cho máy chủ IT và điện cho làm mát/nguồn',
      'Vận hành và diễn tập chuyển mạch dự phòng nguồn điện quan trọng (UPS, tủ chuyển mạch tự động ATS, máy phát điện dự phòng)',
      'Lập kế hoạch bảo trì song song (concurrent maintainability) không làm gián đoạn dịch vụ máy chủ của khách hàng',
    ],
    deliverables: [
      'Bản đồ phân bố nhiệt phòng máy chủ và báo cáo tối ưu chỉ số PUE hàng tháng',
      'Quy trình thao tác chuẩn (SOP) và quy trình ứng phó sự cố khẩn cấp (EOP) cho hệ thống nguồn – làm mát',
      'Hồ sơ nghiệm thu thử tải tích hợp (IST — Integrated Systems Testing) cho phòng máy mới',
      'Báo cáo sức chứa công suất điện (kW/rack) và công suất giải nhiệt còn lại của trung tâm dữ liệu',
    ],
    toolsUsed: [
      'Hệ thống giám sát hạ tầng DCIM & BMS chuyên dụng',
      'Phần mềm mô phỏng luồng khí – nhiệt phòng máy (CFD)',
      'Camera ảnh nhiệt, cảm biến nhiệt độ – độ ẩm tủ rack và thiết bị đo chất lượng điện năng',
      'Hệ thống điều hòa chính xác CRAC/CRAH, Chiller dự phòng, bộ lưu điện UPS và tủ ATS',
    ],
    workEnvironment:
      'Phòng máy chủ (White Space) và khu vực hạ tầng nguồn – làm mát (Grey Space) tại các trung tâm dữ liệu của doanh nghiệp viễn thông, ngân hàng, nhà cung cấp điện toán đám mây.',
    difficultiesAndTradeoffs: [
      'Áp lực độ tin cậy cực cao (vận hành 24/7): chỉ vài phút mất làm mát hoặc sụt nguồn có thể ảnh hưởng trực tiếp tới hàng nghìn máy chủ',
      'Môi trường phòng máy có độ ồn quạt gió cao, chênh lệch nhiệt độ rõ giữa hành lang lạnh và hành lang nóng, đòi hỏi trực ca luân phiên cả ngày lễ',
      'Mật độ nhiệt của máy chủ AI ngày càng cao khiến kỹ sư phải liên tục cập nhật công nghệ làm mát mới (như làm mát chất lỏng trực tiếp tới chip)',
    ],
    coreSkills: [
      'Kỹ thuật nhiệt lạnh chính xác, phân bố luồng khí và kiểm soát độ ẩm',
      'Hiểu kiến trúc nguồn điện dự phòng (N+1, 2N), UPS, ATS và máy phát điện',
      'Kỷ luật quy trình SOP/MOP/EOP nghiêm ngặt và khả năng đánh giá rủi ro thay đổi',
      'Đọc hiểu tài liệu kỹ thuật tiếng Anh về tiêu chuẩn trung tâm dữ liệu (ASHRAE, TIA-942, Uptime)',
    ],
    highSchoolSubjects: ['Vật lý', 'Toán học', 'Tin học', 'Tiếng Anh'],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Nhiệt (7520115), Kỹ thuật Điện (7520201) hoặc Kỹ thuật Điều khiển và Tự động hóa (7520216)',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Kỹ thuật Điện lạnh hoặc Điện công nghiệp, khởi đầu ở vị trí kỹ thuật viên vận hành ca hạ tầng (Facilities Technician)',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Các chứng chỉ chuyên ngành vận hành trung tâm dữ liệu như CDCP/CDCS (EPI) hoặc khóa đào tạo an toàn điện – vận hành UPS/Chiller',
      },
    ],
    entryPathway:
      'Đại học (Kỹ thuật Nhiệt / Kỹ thuật Điện / Tự động hóa) | Cao đẳng Điện – Nhiệt lạnh (vị trí kỹ thuật viên vận hành ca) | Chứng chỉ vận hành Data Center (CDCP) (môn THPT mang tính gợi ý nền tảng)',
    trialActivity:
      'Mở phòng 3D Nhiệt lạnh & HVAC trên CHẠM VIỆC để kiểm soát lưu lượng gió lạnh và công suất kW khi tải nhiệt tăng, sau đó thử thêm phòng 3D Điện công nghiệp để hiểu bảo vệ nhánh tải.',
    dailyRoutine: [
      '07:30 — Nhận ca vận hành, kiểm tra dashboard DCIM/BMS xem trạng thái dự phòng N+1 của cụm Chiller, UPS và cảnh báo nhiệt độ tại các dãy rack mật độ cao.',
      '09:00 — Tuần tra thực địa khu vực phòng máy (White Space) và phòng nguồn (Grey Space), quét camera nhiệt tại các điểm nóng hành lang xả gió nóng.',
      '13:30 — Rà soát quy trình MOP (Method of Procedure) cho đợt bảo trì định kỳ một máy lạnh chính xác CRAC mà vẫn giữ nhiệt độ gió cấp trong ngưỡng ASHRAE.',
      '16:00 — Tính toán chỉ số PUE theo ngày, cập nhật bảng phân bổ công suất kW cho đội IT chuẩn bị lắp thêm tủ rack mới và bàn giao ca.',
    ],
    linkedMajorIds: ['kt-nhiet', 'kt-dien', 'kt-dk-tdh', 'cntt'],
    primaryLabId: 'hvac_thermal',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    status: 'HOAN_THANH',
    imageUrl: '/assets/labs/hvac.webp',
    imageAlt: 'Hệ thống làm mát chính xác và luồng khí giải nhiệt cho hạ tầng kỹ thuật',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  {
    id: 'chuyen-vien-kiem-toan-nang-luong',
    title: 'Chuyên viên Kiểm toán Năng lượng (Energy Auditor / Energy Efficiency Specialist)',
    englishTitle: 'Energy Auditor & Energy Efficiency Specialist',
    synonyms: [
      'Kiểm toán viên năng lượng',
      'Chuyên viên tiết kiệm năng lượng',
      'Energy Auditor',
      'Energy Efficiency Engineer',
      'ISO 50001 Specialist',
    ],
    group: 'nang-luong-moi-truong',
    category: 'MoiTruong',
    categoryLabel: 'Năng lượng, Kiểm toán Năng lượng & Môi trường',
    riasecCodes: ['I', 'C', 'R'],
    shortSummary:
      'Đo đạc thực địa dòng năng lượng (điện, nhiệt, khí nén, nước) tại nhà máy và tòa nhà để phát hiện điểm thất thoát, tính toán suất tiêu hao năng lượng và đề xuất lộ trình tiết kiệm khả thi theo tiêu chuẩn kỹ thuật.',
    typicalTasks: [
      'Thu thập hóa đơn điện/nhiên liệu, sản lượng sản xuất và xây dựng đường cơ sở năng lượng (Energy Baseline) của cơ sở sử dụng năng lượng trọng điểm',
      'Triển khai chiến dịch đo đạc hiện trường: lắp máy ghi công suất điện 3 pha, đo rò rỉ khí nén, đo hiệu suất HVAC, chiếu sáng và lò hơi',
      'Phân tích tổn thất năng lượng theo từng phân xưởng và xây dựng danh mục giải pháp tiết kiệm năng lượng (không tốn chi phí, chi phí thấp và đầu tư thiết bị)',
      'Tính toán lượng kWh/tấn nhiên liệu tiết kiệm ước tính, thời gian hoàn vốn giản đơn và trình bày báo cáo kiểm toán năng lượng cho lãnh đạo doanh nghiệp',
    ],
    deliverables: [
      'Báo cáo kiểm toán năng lượng định kỳ theo quy định hiện hành và chuẩn ISO 50002',
      'Biểu đồ cơ cấu tiêu thụ điện – nhiệt và danh mục cơ hội tiết kiệm năng lượng (ECOs) xếp hạng ưu tiên',
      'Bảng tính ước lượng mức giảm tiêu thụ kWh, giảm phát thải CO₂ tương đương và thời gian hoàn vốn đầu tư',
      'Tài liệu hướng dẫn xây dựng hệ thống quản lý năng lượng theo tiêu chuẩn ISO 50001',
    ],
    toolsUsed: [
      'Máy phân tích chất lượng điện năng & ghi công suất 3 pha (Fluke / Hioki Power Logger)',
      'Camera ảnh nhiệt, máy đo độ rọi (Luxmeter), máy đo lưu lượng khí/nước siêu âm cầm tay',
      'Máy phân tích khí thải buồng đốt & thiết bị dò rò rỉ khí nén siêu âm',
      'Excel phân tích hồi quy đường cơ sở năng lượng, RETScreen / PVSyst đánh giá phương án điện mặt trời',
    ],
    workEnvironment:
      'Kết hợp đi khảo sát, lắp đặt thiết bị đo tại các nhà máy sản xuất, khách sạn, bệnh viện, tòa nhà thương mại và làm việc văn phòng để phân tích dữ liệu, viết báo cáo tư vấn.',
    difficultiesAndTradeoffs: [
      'Thường xuyên đi công tác khảo sát ở nhiều tỉnh/khu công nghiệp; khi lắp kẹp dòng đo đạc trong tủ điện nhà máy phải tuân thủ an toàn điện tuyệt đối cùng kỹ sư tại chỗ',
      'Dữ liệu hóa đơn hoặc nhật ký sản xuất của nhiều cơ sở chưa đồng bộ, đòi hỏi kỹ năng kiểm chứng chéo số liệu cẩn thận',
      'Giải pháp kỹ thuật hay vẫn có thể bị trì hoãn nếu không trình bày rõ ràng tính khả thi vận hành và hiệu quả kinh tế cho chủ doanh nghiệp',
    ],
    coreSkills: [
      'Kiến thức liên ngành về hệ thống điện, nhiệt, HVAC, khí nén và chiếu sáng công nghiệp',
      'Kỹ năng đo đạc thực địa, phân tích số liệu tiêu thụ và lập mô hình hoàn vốn',
      'Nắm quy định sử dụng năng lượng tiết kiệm, hiệu quả và khung ISO 50001/50002',
      'Kỹ năng viết báo cáo rõ ràng và thuyết trình giải pháp dựa trên bằng chứng đo đạc',
    ],
    highSchoolSubjects: ['Vật lý', 'Toán học', 'Tin học', 'Tiếng Anh'],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Điện (7520201), Kỹ thuật Nhiệt (7520115), Kỹ thuật Môi trường (7520320) hoặc Kỹ thuật Hệ thống công nghiệp / Quản lý năng lượng',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Khóa đào tạo và sát hạch cấp Chứng chỉ Kiểm toán viên Năng lượng theo chương trình của Bộ Công Thương, hoặc chứng chỉ quốc tế CEM / ISO 50001 Lead Auditor',
      },
      {
        level: 'Thực hành tự do',
        description:
          'Tập phân tích hóa đơn điện sinh hoạt theo bậc thang/giờ cao điểm và thử mô phỏng cân bằng phát – tải trong phòng 3D Điện mặt trời trên CHẠM VIỆC',
      },
    ],
    entryPathway:
      'Đại học (Kỹ thuật Điện / Kỹ thuật Nhiệt / Kỹ thuật Môi trường) → Đào tạo & sát hạch Chứng chỉ Kiểm toán viên Năng lượng (Bộ Công Thương) / ISO 50001 (môn THPT là môn nền tảng gợi ý)',
    trialActivity:
      'Mở phòng 3D Điện mặt trời & Quản lý Năng lượng trên CHẠM VIỆC để đánh giá tương quan giữa diện tích lắp đặt, biểu đồ phụ tải công trình và hiệu quả tiết kiệm điện năng.',
    dailyRoutine: [
      '08:00 — Họp khởi động khảo sát tại một nhà máy dệt/thực phẩm, đối chiếu sơ đồ cấp điện – hơi và hóa đơn năng lượng 12 tháng gần nhất.',
      '09:30 — Phối hợp kỹ sư nhà máy lắp thiết bị ghi công suất 3 pha tại tủ phân phối máy nén khí và quét camera nhiệt các điểm nối điện, đường ống hơi.',
      '13:30 — Trích xuất dữ liệu đo 24–72 giờ vào bảng tính, phân tách tải nền ngoài giờ sản xuất và xác định các hạng mục tiêu hao bất thường.',
      '16:00 — Soạn mục giải pháp kiểm toán (ví dụ lắp biến tần cho quạt/bơm tải biến thiên hoặc bố trí điện mặt trời tự dùng) kèm giả định tính toán minh bạch.',
    ],
    linkedMajorIds: ['quan-ly-nang-luong', 'kt-dien', 'kt-nhiet', 'kt-moi-truong'],
    primaryLabId: 'solar_energy',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    status: 'HOAN_THANH',
    imageUrl: '/assets/labs/solar.webp',
    imageAlt: 'Phân tích biểu đồ phụ tải và hiệu quả năng lượng công trình với điện mặt trời áp mái',
    dataSource: ENERGY_TRANSITION_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: ENERGY_TRANSITION_PROVENANCE,
  },
  {
    id: 'ky-su-quan-ly-nang-luong-cong-trinh-vi-luoi',
    title: 'Kỹ sư Quản lý Năng lượng Công trình & Vi lưới (Building Energy & Microgrid Engineer)',
    englishTitle: 'Building Energy Management & Microgrid Engineer',
    synonyms: [
      'Kỹ sư quản lý năng lượng',
      'Kỹ sư vi lưới',
      'Kỹ sư EMS & BESS',
      'Microgrid Engineer',
      'Building Energy Management Engineer',
    ],
    group: 'nang-luong-moi-truong',
    category: 'MoiTruong',
    categoryLabel: 'Năng lượng, Kiểm toán Năng lượng & Môi trường',
    riasecCodes: ['I', 'R', 'E'],
    shortSummary:
      'Thiết kế và vận hành hệ thống quản lý năng lượng (EMS) tích hợp điện mặt trời áp mái, pin lưu trữ năng lượng (BESS), công tơ thông minh và điều phối phụ tải cho nhà máy, khu công nghiệp và tòa nhà.',
    typicalTasks: [
      'Khảo sát mặt bằng mái, bóng đổ, biểu đồ phụ tải theo giờ (load profile) để thiết kế hệ điện mặt trời tự dùng kết hợp lưu trữ BESS phù hợp',
      'Cấu hình bộ điều khiển quản lý năng lượng (EMS) và biến tần hòa lưới/hybrid nhằm điều phối sạc – xả pin, cắt đỉnh công suất (peak shaving) và chống phát ngược lưới khi cần',
      'Theo dõi hiệu suất phát điện thực tế (Performance Ratio — PR), phát hiện chuỗi tấm pin suy giảm sản lượng do bụi bẩn hoặc che bóng cục bộ',
      'Phối hợp với đội vận hành điện – HVAC của công trình để điều chỉnh lịch chạy tải lớn vào khung giờ có bức xạ mặt trời cao hoặc giá điện thấp điểm',
    ],
    deliverables: [
      'Hồ sơ mô phỏng sản lượng PV + lưu trữ BESS và tỷ lệ tự dùng năng lượng theo biểu đồ tải thực tế',
      'Kiến trúc hệ thống đo đếm thông minh (Smart Metering) và thuật toán điều phối vi lưới (EMS)',
      'Báo cáo giám sát hiệu suất hệ thống (PR), tỷ lệ đáp ứng phụ tải và phân tích đánh đổi chi phí – diện tích mái',
      'Quy trình vận hành an toàn tích hợp nguồn phân tán và hệ pin lưu trữ công trình',
    ],
    toolsUsed: [
      'PVSyst & HOMER Pro (mô phỏng điện mặt trời và vi lưới kết hợp lưu trữ BESS)',
      'Hệ thống giám sát SCADA / EMS & công tơ điện tử đa chức năng (Modbus/IEC)',
      'Biến tần hòa lưới / Hybrid Inverter & bộ điều khiển chống phát ngược (Zero-Export)',
      'AutoCAD / SketchUp mô phỏng bóng đổ công trình theo giờ trong ngày',
    ],
    workEnvironment:
      'Công ty dịch vụ năng lượng (ESCO), doanh nghiệp phát triển điện mặt trời áp mái công nghiệp, ban quản lý khu công nghiệp sinh thái và bộ phận năng lượng của tập đoàn sản xuất.',
    difficultiesAndTradeoffs: [
      'Cân bằng nhiều ràng buộc cùng lúc: diện tích mái khả dụng, vùng che bóng từ bồn nước/tường chắn, khả năng chịu tải kết cấu mái và ngân sách đầu tư',
      'Nguồn năng lượng mặt trời biến thiên theo thời tiết đòi hỏi tính toán kỹ dung lượng lưu trữ và kịch bản dự phòng nguồn lưới',
      'Cơ chế mua bán điện trực tiếp, quy định đấu nối nguồn phân tán và tiêu chuẩn phòng cháy chữa cháy cho pin lưu trữ có thể cập nhật theo từng giai đoạn',
    ],
    coreSkills: [
      'Hiểu kỹ thuật điện mặt trời quang điện, điện tử công suất (inverter) và hệ pin lưu trữ BESS',
      'Phân tích dữ liệu chuỗi thời gian công suất (kW) và điện năng (kWh) theo khung giờ',
      'Sử dụng thành thạo phần mềm mô phỏng bóng đổ, sản lượng PV và cấu hình truyền thông giám sát',
      'Tư duy tối ưu đa mục tiêu giữa kỹ thuật, an toàn và bài toán kinh tế đầu tư',
    ],
    highSchoolSubjects: ['Vật lý', 'Toán học', 'Tin học', 'Tiếng Anh'],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Điện (7520201), Kỹ thuật Điều khiển và Tự động hóa (7520216) hoặc Kỹ thuật Nhiệt (7520115) định hướng hệ thống năng lượng và lưới điện thông minh',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Điện công nghiệp hoặc Công nghệ Kỹ thuật Điện – Điện tử kết hợp thực hành thi công, vận hành bảo trì (O&M) hệ điện mặt trời áp mái',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Khóa đào tạo thiết kế PVSyst, vận hành biến tần hybrid/BESS và tập huấn an toàn điện DC – phòng cháy chữa cháy cho hệ điện mặt trời mái nhà',
      },
    ],
    entryPathway:
      'Đại học (Kỹ thuật Điện / Điều khiển & Tự động hóa / Kỹ thuật Nhiệt) | Cao đẳng Điện công nghiệp (hướng O&M điện mặt trời) | Đào tạo mô phỏng PVSyst & vận hành EMS/BESS (môn THPT chỉ là gợi ý nền tảng)',
    trialActivity:
      'Mở phòng 3D Điện mặt trời & Quản lý Năng lượng trên CHẠM VIỆC để đặt tấm pin tránh vùng bóng đổ, xoay góc nghiêng/hướng mái, kéo thanh thời gian 06:00–18:00 và kết hợp pin lưu trữ BESS đáp ứng tải.',
    dailyRoutine: [
      '08:00 — Mở nền tảng giám sát SCADA/EMS kiểm tra đường cong phát điện mặt trời, mức sạc pin lưu trữ (SoC) và cảnh báo inverter từ các mái xưởng.',
      '10:00 — Phân tích nguyên nhân một nhánh string tụt công suất so với các nhánh bên cạnh (kiểm tra ảnh bóng đổ theo mùa, độ bám bụi hoặc lỗi đầu nối DC).',
      '13:30 — Chạy mô phỏng HOMER/PVSyst cho phương án mở rộng thêm pin lưu trữ BESS giúp cắt đỉnh công suất giờ cao điểm chiều cho nhà máy.',
      '16:00 — Phối hợp bộ phận điện nhà máy rà soát quy trình chuyển nguồn lưới – vi lưới và tổng hợp báo cáo tỷ lệ năng lượng tự dùng trong tuần.',
    ],
    linkedMajorIds: ['quan-ly-nang-luong', 'kt-dien', 'kt-dk-tdh', 'kt-nhiet'],
    primaryLabId: 'solar_energy',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    status: 'HOAN_THANH',
    imageUrl: '/assets/labs/solar.webp',
    imageAlt: 'Hệ thống điện mặt trời áp mái, biến tần và điều phối vi lưới năng lượng công trình',
    dataSource: ENERGY_TRANSITION_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: ENERGY_TRANSITION_PROVENANCE,
  },
];

/**
 * Structured deepening patches for 10 existing career IDs (preserving every existing ID verbatim).
 * Upgrades renewable energy, EV battery/charging, industrial robotics, factory automation,
 * hardware/embedded electronics, offshore wind, and green building profiles with unique daily routines,
 * richer deliverables/pathways, verified canonical major IDs, 3D lab mapping, and honest provenance.
 */
export const CAREER_DEEPENING_PATCHES: Record<string, Partial<Career>> = {
  'ky-su-dien-mat-troi-va-nang-luong-gio': {
    synonyms: [
      'Kỹ sư điện mặt trời',
      'Kỹ sư điện gió',
      'Kỹ sư năng lượng tái tạo',
      'Solar PV Engineer',
      'Wind Energy Engineer',
    ],
    shortSummary:
      'Khảo sát tài nguyên bức xạ mặt trời và chế độ gió, thiết kế trang trại điện mặt trời, điện gió, trạm biến áp nâng áp và tối ưu vận hành (O&M) phát điện ổn định vào lưới điện.',
    typicalTasks: [
      'Phân tích chuỗi dữ liệu bức xạ mặt trời hoặc tốc độ gió từ cột đo gió để tính toán sản lượng điện dự kiến theo độ tin cậy (P50/P90)',
      'Thiết kế mặt bằng bố trí tấm pin quang điện (PV) hoặc vị trí tuabin gió, tối ưu góc nghiêng, khoảng cách tránh che bóng và giảm tổn thất dây dẫn',
      'Tính toán chọn biến tần (inverter), máy biến áp nâng áp, thiết bị đóng cắt bảo vệ và phương án đấu nối hòa lưới',
      'Theo dõi hiệu suất phát điện thực tế (Performance Ratio), chẩn đoán lỗi inverter/string và lập kế hoạch bảo trì phòng ngừa nhà máy',
    ],
    deliverables: [
      'Báo cáo đánh giá tài nguyên bức xạ/gió và dự báo sản lượng điện hàng năm (PVSyst / WAsP)',
      'Hồ sơ thiết kế kỹ thuật mặt bằng bố trí, sơ đồ đơn tuyến DC/AC và đấu nối trạm biến áp',
      'Biên bản chạy thử nghiệm thu (commissioning) và báo cáo hiệu suất vận hành (O&M)',
    ],
    toolsUsed: [
      'PVSyst & AutoCAD Electrical',
      'WAsP / WindPRO (đánh giá tài nguyên gió)',
      'MATLAB Simulink / ETAP / DIgSILENT PowerFactory (mô phỏng lưới điện)',
      'Camera ảnh nhiệt & máy đo đường cong I-V kiểm tra chuỗi tấm pin thực địa',
    ],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Điện (7520201), Kỹ thuật Nhiệt (7520115) hoặc Kỹ thuật Điều khiển và Tự động hóa (7520216) theo định hướng năng lượng tái tạo và hệ thống điện',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Điện công nghiệp hoặc Công nghệ Kỹ thuật Điện – Điện tử, tham gia đội lắp đặt và vận hành bảo trì (O&M) trang trại điện mặt trời/điện gió',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Khóa thực hành thiết kế PVSyst, an toàn điện cao áp và chứng chỉ vận hành trạm biến áp theo quy định ngành điện',
      },
    ],
    entryPathway:
      'Đại học (Kỹ thuật Điện / Kỹ thuật Nhiệt / Điều khiển & Tự động hóa) | Cao đẳng Điện công nghiệp (vận hành O&M) | Đào tạo PVSyst & an toàn lưới điện (môn THPT mang tính gợi ý nền tảng)',
    trialActivity:
      'Mở phòng 3D Điện mặt trời & Quản lý Năng lượng trên CHẠM VIỆC để trực tiếp đặt tấm pin tránh bóng đổ, điều chỉnh góc nghiêng/hướng mái và quan sát sản lượng phát kW theo từng giờ nắng.',
    dailyRoutine: [
      '07:30 — Xem báo cáo sản lượng phát ngày hôm trước trên SCADA, đối chiếu bức xạ thực tế từ cảm biến pyranometer để phát hiện dàn pin suy giảm hiệu suất.',
      '09:30 — Chạy mô phỏng PVSyst cập nhật phương án chia string inverter và khoảng cách hàng pin cho dự án mới, đánh giá tổn thất che bóng theo mùa.',
      '13:30 — Khảo sát hoặc hỗ trợ hiện trường kiểm tra ảnh nhiệt hộp đấu dây, tủ inverter và rà soát thông số hòa lưới tại trạm biến áp.',
      '16:00 — Hoàn thiện bảng bóc tách khối lượng vật tư điện DC/AC và gửi báo cáo tiến độ thiết kế/vận hành cho chủ đầu tư.',
    ],
    linkedMajorIds: ['kt-dien', 'quan-ly-nang-luong', 'kt-nhiet', 'kt-dk-tdh'],
    primaryLabId: 'solar_energy',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    imageUrl: '/assets/labs/solar.webp',
    dataSource: ENERGY_TRANSITION_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: ENERGY_TRANSITION_PROVENANCE,
  },
  'ky-su-pin-va-tram-sac-xe-dien': {
    synonyms: [
      'Kỹ sư BMS pin xe điện',
      'Kỹ sư hệ thống pin xe điện',
      'Kỹ sư trạm sạc EV',
      'EV Battery Engineer',
      'Battery Management System Engineer',
    ],
    shortSummary:
      'Phát triển và kiểm thử bộ pin lithium-ion, thuật toán quản lý pin (BMS), hệ làm mát chất lỏng cho cell pin và hạ tầng trạm sạc AC/DC công suất lớn đáp ứng yêu cầu an toàn điện cao áp.',
    typicalTasks: [
      'Thiết kế và hiệu chuẩn thuật toán BMS ước tính trạng thái sạc (SoC), độ bền pin (SoH) và cân bằng điện áp giữa các cụm cell',
      'Mô phỏng và kiểm thử hệ thống làm mát chất lỏng giúp duy trì nhiệt độ bộ pin trong vùng an toàn khi sạc nhanh DC',
      'Thử nghiệm giao tiếp giữa xe điện và trụ sạc nhanh DC (CCS2 / OCPP), kiểm tra cơ chế hạ công suất (derating) và ngắt bảo vệ quá nhiệt',
      'Lập quy trình đánh giá an toàn pin cao áp (400V–800V), kiểm tra cách điện và phân tích nguyên nhân lỗi cụm pin từ dữ liệu vận hành thực tế',
    ],
    deliverables: [
      'Tài liệu thiết kế cụm pin, thông số ngưỡng bảo vệ BMS và kịch bản cân bằng cell',
      'Báo cáo thử nghiệm chu kỳ nạp – xả nhiệt độ cao/thấp và kiểm định an toàn trạm sạc',
      'Hồ sơ tích hợp trạm sạc AC/DC với lưới điện và phần mềm giám sát vận hành OCPP',
    ],
    toolsUsed: [
      'Thiết bị nạp – xả và kiểm thử cell/pack pin công nghiệp (Battery Cycler)',
      'Vector CANoe / CANalyzer (giám sát truyền thông CAN bus của BMS)',
      'MATLAB / Simulink & phần mềm mô phỏng nhiệt chất lỏng (CFD)',
      'Thiết bị đo cách điện cao áp, camera ảnh nhiệt và bộ giả lập chuẩn sạc CCS2',
    ],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Điện (7520201), Kỹ thuật Ô tô (7520130), Kỹ thuật Điều khiển và Tự động hóa (7520216) hoặc Kỹ thuật Cơ điện tử (7520114)',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Công nghệ Kỹ thuật Ô tô hoặc Điện – Điện tử, phụ trách lắp đặt, bảo trì và kiểm tra vận hành trạm sạc xe điện',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Chứng chỉ an toàn điện cao áp cho xe điện (HV Safety Level 1–3) và đào tạo vận hành hạ tầng trạm sạc từ hãng xe/nhà cung cấp thiết bị',
      },
    ],
    entryPathway:
      'Đại học (Kỹ thuật Điện / Kỹ thuật Ô tô / Điều khiển & Tự động hóa / Cơ điện tử) | Cao đẳng Ô tô – Điện (kỹ thuật viên trạm sạc) | Chứng chỉ an toàn điện cao áp EV (môn THPT mang tính gợi ý nền tảng)',
    trialActivity:
      'Mở phòng 3D Pin & Trạm sạc xe điện trên CHẠM VIỆC để kiểm tra điện áp – nhiệt độ từng cụm cell, bật cân bằng BMS và điều khiển bơm làm mát chất lỏng xử lý quá nhiệt khi sạc nhanh DC.',
    dailyRoutine: [
      '08:00 — Phân tích dữ liệu log từ thử nghiệm nạp – xả qua đêm trong phòng lab pin, kiểm tra độ lệch điện áp giữa các cell và đường cong nhiệt độ tấm làm mát.',
      '10:00 — Kết nối CANoe theo dõi phản ứng của mạch BMS khi mô phỏng tình huống một cụm cell quá nhiệt hoặc dòng sạc nhanh DC vượt ngưỡng.',
      '13:30 — Phối hợp nhóm cơ khí nhiệt tinh chỉnh lưu lượng bơm chất lỏng làm mát và rà soát tiêu chuẩn an toàn cách điện cho trạm sạc nhanh.',
      '16:00 — Cập nhật báo cáo kiểm định an toàn pin, ghi nhận chỉ số SoC/SoH và đề xuất tinh chỉnh thông số bảo vệ cho bản firmware BMS tiếp theo.',
    ],
    linkedMajorIds: ['kt-dien', 'kt-o-to', 'kt-dk-tdh', 'kt-co-dien-tu'],
    primaryLabId: 'ev_battery_charging',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    imageUrl: '/assets/labs/ev-battery.webp',
    dataSource: ENERGY_TRANSITION_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: ENERGY_TRANSITION_PROVENANCE,
  },
  'ky-su-thiet-ke-o-to-dien': {
    synonyms: [
      'Kỹ sư xe điện',
      'Kỹ sư hệ thống truyền động xe điện',
      'EV Powertrain Engineer',
      'EV Systems Engineer',
    ],
    shortSummary:
      'Thiết kế và tích hợp hệ thống truyền động điện (động cơ điện, bộ biến tần inverter, hộp giảm tốc), phanh tái sinh năng lượng và quản lý nhiệt tổng thể trên xe điện.',
    typicalTasks: [
      'Mô phỏng động lực học xe điện, tổn thất năng lượng và hiệu quả phanh tái sinh theo các chu trình lái tiêu chuẩn',
      'Thiết kế bố trí không gian (packaging) cho bộ pin cao áp, động cơ điện, bộ sạc trên xe (OBC) và tuyến dây cam cao áp',
      'Phối hợp với đội pin BMS và đội nhiệt để tối ưu trao đổi nhiệt giữa khoang hành khách, động cơ và bộ pin',
      'Thử nghiệm trên băng thử động cơ (dyno) và phân tích dữ liệu chạy thử thực tế để nâng cao độ êm và độ tin cậy',
    ],
    deliverables: [
      'Mô hình CAD 3D bố trí hệ truyền động điện và tuyến dây cao áp đạt khoảng hở an toàn',
      'Báo cáo mô phỏng quãng đường di chuyển và hiệu suất năng lượng theo chu trình thử nghiệm',
      'Tài liệu đặc tả tích hợp hệ thống (System Requirements) cho động cơ, inverter và bộ sạc OBC',
    ],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Ô tô (7520130), Kỹ thuật Điện (7520201), Kỹ thuật Cơ điện tử (7520114) hoặc Kỹ thuật Cơ khí (7520103)',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Công nghệ Kỹ thuật Ô tô (định hướng xe điện/hybrid) làm nền tảng kỹ thuật viên thử nghiệm và xưởng dịch vụ',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Khóa mô phỏng MATLAB/Simulink cho hệ truyền động điện và huấn luyện an toàn điện cao áp trên xe điện',
      },
    ],
    entryPathway:
      'Đại học (Kỹ thuật Ô tô / Kỹ thuật Điện / Cơ điện tử / Cơ khí) | Cao đẳng Công nghệ Ô tô | Đào tạo mô phỏng truyền động điện & an toàn cao áp (môn THPT chỉ là gợi ý nền tảng)',
    trialActivity:
      'Mở phòng 3D Pin & Trạm sạc xe điện trên CHẠM VIỆC để tìm hiểu cách bộ pin, BMS và hệ làm mát phối hợp bảo vệ nguồn năng lượng chính của một chiếc xe điện.',
    dailyRoutine: [
      '08:00 — Xem kết quả mô phỏng hiệu suất động cơ điện – inverter trên MATLAB/Simulink cho dải tốc độ đô thị và cao tốc.',
      '10:00 — Họp phối hợp CAD 3D với nhóm khung gầm và nhóm pin để kiểm tra khoảng hở lắp đặt tuyến dây cao áp và ống nước làm mát.',
      '13:30 — Xuống phòng thử nghiệm dyno theo dõi biểu đồ nhiệt độ inverter và mô-men xoắn khi thử chế độ phanh tái sinh liên tục.',
      '16:00 — Tổng hợp danh sách hạng mục cần cải tiến thiết kế và cập nhật tài liệu đặc tả kỹ thuật cho phiên bản xe thử nghiệm tiếp theo.',
    ],
    linkedMajorIds: ['kt-o-to', 'kt-dien', 'kt-co-dien-tu', 'kt-co-khi'],
    primaryLabId: 'ev_battery_charging',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    imageUrl: '/assets/labs/ev-battery.webp',
    dataSource: ENERGY_TRANSITION_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: ENERGY_TRANSITION_PROVENANCE,
  },
  'ky-thuat-vien-bao-duong-xe-may-dien': {
    synonyms: [
      'Kỹ thuật viên xe máy điện',
      'Kỹ thuật viên bảo dưỡng xe điện 2 bánh',
      'Electric Two-Wheeler Technician',
    ],
    typicalTasks: [
      'Tiếp nhận xe, đọc mã lỗi từ bộ điều khiển trung tâm (ECU/Controller) và kiểm tra tình trạng sức khỏe bộ pin lithium-ion',
      'Đo điện áp từng cụm cell, kiểm tra tiếp xúc giắc sạc, mạch bảo vệ BMS và thực hiện cân bằng pin theo quy trình hãng',
      'Kiểm tra động cơ điện gắn trục (hub motor), cảm biến Hall tay ga, công tắc phanh ngắt điện và chống nước giắc nối',
      'Chạy thử an toàn sau bảo dưỡng, cập nhật phần mềm điều khiển và hướng dẫn khách hàng thói quen sạc pin bền bỉ',
    ],
    deliverables: [
      'Phiếu chẩn đoán mã lỗi điện – pin và biên bản bảo dưỡng định kỳ xe máy điện',
      'Xe máy điện đã khắc phục lỗi nguồn/điều khiển và kiểm tra an toàn điện áp vận hành',
      'Báo cáo tình trạng pin và hướng dẫn sử dụng, sạc an toàn cho khách hàng',
    ],
    trialActivity:
      'Mở phòng 3D Pin & Trạm sạc xe điện trên CHẠM VIỆC để quan sát cơ chế cân bằng điện áp cell và kiểm soát nhiệt độ pin khi sạc.',
    dailyRoutine: [
      '08:00 — Chuẩn bị thiết bị chẩn đoán, đồng hồ vạn năng, kiểm tra khu vực bảo dưỡng khô ráo và nhận danh sách xe đặt lịch trong buổi sáng.',
      '09:00 — Tiếp nhận xe máy điện báo tụt quãng đường nhanh, kết nối phần mềm chẩn đoán đọc log BMS và kiểm tra độ lệch điện áp khối pin.',
      '13:30 — Xử lý lỗi chập chờn cảm biến tay ga và kiểm tra gioăng chống ẩm các đầu giắc điện cho xe đi qua đoạn đường ngập nước.',
      '16:30 — Chạy thử nghiệm phanh ngắt điện, hoàn tất phiếu bàn giao và tư vấn khách hàng tránh sạc ngay khi pin vừa vận hành quá nóng.',
    ],
    linkedMajorIds: ['kt-o-to', 'kt-dien', 'kt-co-dien-tu'],
    primaryLabId: 'ev_battery_charging',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    imageUrl: '/assets/labs/ev-battery.webp',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  'ky-su-robot-va-canh-tay-may': {
    synonyms: [
      'Kỹ sư robot công nghiệp',
      'Kỹ sư tích hợp robot',
      'Robotics Engineer',
      'Industrial Automation Robotics Engineer',
    ],
    shortSummary:
      'Lập trình quỹ đạo chuyển động, tích hợp cảm biến thị giác máy, tủ điện điều khiển an toàn và đưa các cánh tay robot công nghiệp vào vận hành ổn định trên dây chuyền sản xuất.',
    typicalTasks: [
      'Mô phỏng vùng làm việc, lập trình quỹ đạo và tối ưu chu kỳ (cycle time) cho cánh tay robot 6 bậc tự do (hàn, gắp, lắp ráp, đóng gói)',
      'Tích hợp tín hiệu giao tiếp giữa bộ điều khiển robot, tủ điện PLC, cảm biến quang, camera thị giác máy và rèm quang an toàn',
      'Hiệu chuẩn hệ tọa độ dụng cụ (TCP) và kiểm tra độ chính xác lặp lại trên băng chuyền thực tế',
      'Chẩn đoán lỗi servo, lỗi cảm biến dừng khẩn cấp và lập tài liệu hướng dẫn vận hành – bảo trì an toàn cho công nhân đứng máy',
    ],
    deliverables: [
      'Chương trình điều khiển robot đã tối ưu quỹ đạo và mô phỏng tránh va chạm',
      'Sơ đồ tích hợp tín hiệu I/O và mạch an toàn lồng bảo vệ robot theo chuẩn công nghiệp',
      'Biên bản nghiệm thu năng suất chu kỳ (cycle time) và tài liệu xử lý lỗi thường gặp',
    ],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Cơ điện tử (7520114), Kỹ thuật Điều khiển và Tự động hóa (7520216), Kỹ thuật Cơ khí (7520103) hoặc Kỹ thuật Máy tính (7480106)',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Cơ điện tử hoặc Tự động hóa công nghiệp, tập trung vận hành, hiệu chuẩn và bảo trì cụm robot tại nhà máy',
      },
      {
        level: 'Thực hành tự do',
        description:
          'Luyện tập mô phỏng robot trên ROS2 / Gazebo hoặc phần mềm mô phỏng hãng (ABB RobotStudio bản học tập) và tham gia câu lạc bộ Robocon THPT/Đại học',
      },
    ],
    entryPathway:
      'Đại học (Cơ điện tử / Điều khiển & Tự động hóa / Cơ khí / Kỹ thuật Máy tính) | Cao đẳng Cơ điện tử | Thực hành mô phỏng ROS2 & cuộc thi Robotics (môn THPT mang tính gợi ý nền tảng)',
    trialActivity:
      'Mở phòng 3D Cánh tay Robot 6 trục & Băng tải Tự động trên CHẠM VIỆC để hiệu chỉnh cảm biến quang, dạy điểm quỹ đạo Pick → Place và chạy chu kỳ phân loại sản phẩm.',
    dailyRoutine: [
      '08:00 — Kiểm tra lịch sử dừng lỗi (fault log) của cụm robot hàn/gắp trên băng chuyền và rà soát tình trạng rèm quang, nút dừng khẩn cấp.',
      '09:30 — Hiệu chuẩn lại tọa độ camera nhận diện phôi và tinh chỉnh tốc độ tiếp cận trên RobotStudio/teach pendant để giảm thời gian mỗi chu kỳ.',
      '13:30 — Phối hợp kỹ sư điện kiểm tra tín hiệu liên động giữa PLC băng tải và bộ điều khiển robot khi đổi mã sản phẩm mới.',
      '16:00 — Sao lưu chương trình robot, ghi chú các điểm mòn đầu kẹp (gripper) và bàn giao quy trình vận hành cho tổ trưởng sản xuất.',
    ],
    linkedMajorIds: ['kt-co-dien-tu', 'kt-dk-tdh', 'kt-co-khi', 'kt-may-tinh'],
    primaryLabId: 'robotics_automation',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  'ky-su-co-dien-tu-tu-dong-hoa': {
    synonyms: [
      'Kỹ sư tự động hóa',
      'Kỹ sư PLC',
      'Kỹ sư cơ điện tử',
      'Factory Automation Engineer',
      'PLC / SCADA Engineer',
    ],
    shortSummary:
      'Kết hợp cơ khí, tủ điện điều khiển, cảm biến công nghiệp và lập trình PLC/SCADA để tự động hóa dây chuyền sản xuất, kiểm soát chất lượng và giảm lỗi thao tác thủ công.',
    typicalTasks: [
      'Lập trình bộ điều khiển PLC (Siemens, Mitsubishi, Rockwell) và thiết kế màn hình vận hành HMI / giám sát SCADA cho dây chuyền',
      'Đọc và phối hợp đấu nối tủ điện điều khiển động cơ, biến tần (VFD), cảm biến quang/tiệm cận và hệ thống van khí nén',
      'Chạy thử không tải và có tải (commissioning), tinh chỉnh thông số PID và kiểm thử toàn bộ kịch bản dừng khẩn cấp',
      'Gỡ lỗi khi dây chuyền báo lỗi cảm biến, kẹt băng tải hoặc mất kết nối truyền thông công nghiệp (Profinet, Modbus, Ethernet/IP)',
    ],
    deliverables: [
      'Chương trình PLC, giao diện vận hành HMI và tài liệu mô tả thuật toán điều khiển',
      'Tủ điện điều khiển tự động đã kiểm tra đấu nối và chạy thử nghiệm thu tại nhà máy',
      'Hướng dẫn vận hành, sơ đồ đấu nối hoàn công và danh mục thiết bị dự phòng',
    ],
    entryPathways: [
      {
        level: 'Đại học',
        description:
          'Kỹ sư Kỹ thuật Điều khiển và Tự động hóa (7520216), Kỹ thuật Cơ điện tử (7520114) hoặc Kỹ thuật Điện (7520201)',
      },
      {
        level: 'Cao đẳng',
        description:
          'Cao đẳng Điện công nghiệp hoặc Tự động hóa công nghiệp, thực hành trực tiếp trên mô hình PLC, biến tần và tủ điện',
      },
      {
        level: 'Đào tạo nghề',
        description:
          'Khóa thực hành lập trình PLC Siemens TIA Portal / Mitsubishi GX Works, thiết kế HMI và đấu nối khí nén – cảm biến công nghiệp',
      },
    ],
    entryPathway:
      'Đại học (Điều khiển & Tự động hóa / Cơ điện tử / Kỹ thuật Điện) | Cao đẳng Tự động hóa & Điện công nghiệp | Khóa thực hành PLC/HMI/Biến tần (môn THPT mang tính gợi ý nền tảng)',
    trialActivity:
      'Mở phòng 3D Cánh tay Robot 6 trục & Băng tải Tự động (hoặc phòng 3D Điện công nghiệp & Tủ điều khiển) trên CHẠM VIỆC để hiệu chỉnh cảm biến quang, phân loại tự động và xử lý sự cố quá tải động cơ.',
    dailyRoutine: [
      '08:00 — Kiểm tra trạng thái dây chuyền đóng gói qua màn hình SCADA, rà soát tần suất lỗi cảm biến hoặc nhảy rơ-le nhiệt trong ca đêm.',
      '09:30 — Kết nối máy tính vào bộ PLC để theo dõi tín hiệu cảm biến thời gian thực và tinh chỉnh thời gian trễ xylanh khí nén gạt sản phẩm lỗi.',
      '13:30 — Kiểm tra tủ điện điều khiển cho trạm máy mới: đối chiếu dây tín hiệu biến tần, nút dừng khẩn cấp và chạy thử từng chế độ tay/tự động.',
      '16:00 — Sao lưu mã nguồn PLC/HMI theo phiên bản, cập nhật nhật ký thay đổi và hướng dẫn kỹ thuật viên ca tối cách xử lý cảnh báo mới.',
    ],
    linkedMajorIds: ['kt-co-dien-tu', 'kt-dk-tdh', 'kt-dien', 'kt-co-khi'],
    primaryLabId: 'robotics_automation',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  'ky-su-thiet-ke-mach-in-pcb': {
    synonyms: [
      'Kỹ sư phần cứng',
      'Kỹ sư vẽ bo mạch PCB',
      'Kỹ sư điện tử phần cứng',
      'Hardware Design Engineer',
      'PCB Layout Engineer',
    ],
    typicalTasks: [
      'Lựa chọn linh kiện, tính toán nguồn cấp và vẽ sơ đồ nguyên lý (schematic) cho bo mạch điều khiển hoặc thiết bị IoT',
      'Thiết kế bố trí linh kiện và đi dây bo mạch in nhiều lớp (PCB 2–8 lớp) đảm bảo toàn vẹn tín hiệu, tản nhiệt và giảm nhiễu EMI',
      'Kiểm tra tệp xuất sản xuất (Gerber, BOM, Pick-and-Place) và phối hợp xưởng gia công bo mạch mẫu (PCBA)',
      'Đo kiểm bo mạch mẫu bằng nguồn cấp phòng lab, đồng hồ vạn năng và máy hiện sóng để xác minh mạch chạy đúng trước khi sản xuất loạt',
    ],
    trialActivity:
      'Mở phòng 3D Mạch điện & Điện tử cơ bản trên CHẠM VIỆC để theo dấu dòng điện và điện áp trên bàn thực hành, sau đó thử vẽ sơ đồ mạch LED đơn giản bằng KiCad miễn phí.',
    dailyRoutine: [
      '08:30 — Rà soát danh mục linh kiện (BOM) và kiểm tra datasheet điện áp/dòng tối đa cho khối nguồn hạ áp trên bo mạch mới.',
      '10:00 — Đi dây các tuyến tín hiệu nhạy nhiễu và mặt phẳng nối đất (GND plane) trên Altium Designer / KiCad, chạy kiểm tra quy tắc thiết kế (DRC).',
      '13:30 — Xuống bàn thực hành đo kiểm bo mạch mẫu mới về xưởng: kiểm tra chạm nguồn trước khi cấp điện, đo dạng sóng xung clock bằng máy hiện sóng.',
      '16:00 — Ghi nhận lỗi phần cứng cần chỉnh sửa cho phiên bản Rev B và trao đổi sơ đồ chân kết nối (pinout) với kỹ sư phần mềm nhúng.',
    ],
    linkedMajorIds: ['kt-dien-tu-vt', 'kt-may-tinh', 'kt-dien', 'kt-dk-tdh'],
    primaryLabId: 'circuit',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  'ky-su-phan-mem-nhung': {
    synonyms: [
      'Lập trình viên vi điều khiển',
      'Kỹ sư nhúng',
      'Firmware Developer',
      'Embedded Systems Engineer',
    ],
    typicalTasks: [
      'Viết và tối ưu mã C/C++ cấp thấp điều khiển ngoại vi (UART, SPI, I2C, CAN, Modbus, ADC/PWM) trên vi điều khiển ARM/ESP/STM32',
      'Thiết kế kiến trúc tác vụ thời gian thực (RTOS), quản lý bộ nhớ RAM/Flash hạn chế và chế độ tiết kiệm pin cho thiết bị IoT/công nghiệp',
      'Kết hợp mạch nạp gỡ lỗi (JTAG/SWD) và máy phân tích logic để truy tìm lỗi phần mềm gắn chặt với tín hiệu phần cứng',
      'Xây dựng bài kiểm thử tự động và quy trình cập nhật firmware an toàn (OTA / Bootloader)',
    ],
    trialActivity:
      'Mở phòng 3D Mạch điện & Điện tử cơ bản trên CHẠM VIỆC để củng cố trực giác về mạch điện – nguồn – tải trước khi lập trình vi điều khiển Arduino hoặc mô phỏng trên Wokwi.',
    dailyRoutine: [
      '08:30 — Họp ngắn với đội phần cứng và QA, rà soát các lỗi firmware ưu tiên và kế hoạch phát hành bản cập nhật mới.',
      '09:30 — Viết driver đọc cảm biến nhiệt độ – dòng điện qua giao tiếp SPI/I2C và kiểm tra độ ổn định dữ liệu trên bo mạch phát triển.',
      '13:30 — Gắn máy phân tích logic (Logic Analyzer) và bộ gỡ lỗi ST-Link để bắt nguyên nhân khung truyền CAN/Modbus bị trễ khi tải hệ thống cao.',
      '16:00 — Đẩy mã nguồn qua bước rà soát (code review), chạy kiểm thử hồi quy trên bộ thiết bị thử nghiệm (HIL) và cập nhật tài liệu giao thức.',
    ],
    linkedMajorIds: ['kt-may-tinh', 'kt-dien-tu-vt', 'ktpm', 'cntt'],
    primaryLabId: 'circuit',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    dataSource: INDUSTRIAL_TECH_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: INDUSTRIAL_TECH_PROVENANCE,
  },
  'ky-thuat-vien-tuabin-gio-ngoai-khoi': {
    dailyRoutine: [
      '06:30 — Kiểm tra dự báo thời tiết biển, độ cao sóng, họp an toàn đầu ngày (Toolbox Talk) và kiểm tra đầy đủ đai an toàn, phao cứu sinh trước khi xuống tàu dịch vụ.',
      '08:30 — Tiếp cận trụ tuabin, thực hiện quy trình khóa an toàn cơ – điện (LOTO) và kiểm tra hộp số, phanh hãm, máy phát trong buồng máy (Nacelle).',
      '13:00 — Thực hiện bảo dưỡng định kỳ bu-lông lực siết, thay lọc dầu thủy lực hoặc kiểm tra bề mặt cánh quạt bằng thiết bị siêu âm.',
      '16:00 — Khôi phục vận hành tuabin theo quy trình, hoàn tất biên bản kiểm tra an toàn và trở về bờ khi điều kiện gió sóng cho phép.',
    ],
    linkedMajorIds: ['kt-dien', 'kt-co-dien-tu', 'kt-co-khi'],
    editorialTag: 'modern_priority',
    dataSource: ENERGY_TRANSITION_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: ENERGY_TRANSITION_PROVENANCE,
  },
  'chuyen-vien-tu-van-cong-trinh-xanh-leed': {
    shortSummary:
      'Mô phỏng hiệu năng năng lượng – nước và tiện nghi vi khí hậu cho công trình, đề xuất vật liệu thân thiện môi trường và lập hồ sơ đánh giá theo hệ tiêu chuẩn công trình xanh (LEED, LOTUS, EDGE).',
    typicalTasks: [
      'Xây dựng mô hình năng lượng tòa nhà (vỏ bao che, kính cản nhiệt, chiếu sáng tự nhiên, HVAC, điện mặt trời áp mái) để so sánh mức tiết kiệm dự kiến so với công trình cơ sở',
      'Rà soát hồ sơ vật liệu hoàn thiện, thiết bị tiết kiệm nước và giải pháp thông gió đảm bảo chất lượng không khí trong nhà',
      'Phối hợp kiến trúc sư, kỹ sư HVAC – điện và nhà thầu thi công để thu thập bằng chứng thực tế cho từng tiêu chí chứng nhận xanh',
      'Hoàn thiện và nộp hồ sơ thẩm định công trình xanh theo khung LEED (USGBC), LOTUS (VGBC) hoặc EDGE',
    ],
    trialActivity:
      'Mở phòng 3D Điện mặt trời & Quản lý Năng lượng và phòng 3D Nhiệt lạnh & HVAC trên CHẠM VIỆC để trực tiếp thấy hai yếu tố tác động lớn nhất tới tiêu thụ năng lượng của một tòa nhà xanh.',
    dailyRoutine: [
      '08:30 — Rà soát mô hình năng lượng tòa nhà trên DesignBuilder/eQUEST, so sánh tác động của hệ số cản nhiệt kính và hiệu suất cụm Chiller tới tổng điện năng năm.',
      '10:30 — Họp trực tuyến với nhóm thiết kế kiến trúc và kỹ sư MEP để thống nhất giải pháp che nắng mặt đứng và bố trí điện mặt trời mái nhà.',
      '13:30 — Kiểm tra chứng chỉ vật liệu Low-VOC, định mức lưu lượng vòi nước và biên bản quản lý chất thải thi công từ nhà thầu gửi lên.',
      '16:00 — Cập nhật bảng điểm theo dõi tiến độ chứng nhận LEED/LOTUS và gửi danh sách hạng mục cần bổ sung hồ sơ cho chủ đầu tư.',
    ],
    linkedMajorIds: ['kien-truc', 'ktxd', 'kt-nhiet', 'quan-ly-nang-luong'],
    primaryLabId: 'solar_energy',
    has3D: true,
    editorialTag: 'modern_priority',
    experienceType: '3D_INTERACTIVE',
    dataSource: ENERGY_TRANSITION_PROVENANCE.source,
    lastUpdated: CHECKED_DATE,
    provenance: ENERGY_TRANSITION_PROVENANCE,
  },
};

export const DEEPENED_CAREER_IDS = Object.keys(CAREER_DEEPENING_PATCHES);

/**
 * Default group-level mapping from editorial career navigation groups to verified canonical major IDs.
 * Used as a clean baseline in `careers.ts` alongside explicit per-career `linkedMajorIds` overrides so
 * every career has verified, non-orphan career<->major relationships.
 */
export const GROUP_DEFAULT_LINKED_MAJOR_IDS: Record<string, string[]> = {
  'dien-nhiet-hvac': ['kt-dien', 'kt-nhiet', 'kt-dk-tdh'],
  'nang-luong-moi-truong': ['kt-moi-truong', 'kt-dien', 'kt-nhiet'],
  'o-to-robot': ['kt-o-to', 'kt-co-dien-tu', 'kt-dk-tdh', 'kt-co-khi'],
  'phan-mem-ai': ['cntt', 'khmt', 'ktpm', 'ai-ds'],
  'ban-dan': ['kt-dien-tu-vt', 'kt-may-tinh', 'kt-dien'],
  'an-toan-thong-tin': ['attt', 'cntt', 'khmt'],
  'xay-dung': ['ktxd'],
  'kien-truc-noi-that': ['kien-truc', 'ktxd'],
  'nong-nghiep': ['nong-nghiep-cnc', 'cong-nghe-sinh-hoc'],
  'y-te': ['y-khoa', 'dieu-duong'],
  'duoc-sinh-hoc': ['duoc-hoc', 'cong-nghe-sinh-hoc'],
  'tai-chinh-ngan-hang': ['tckt', 'ke-toan', 'qtkd'],
  'thuong-mai-dien-tu': ['tmdt', 'qtkd', 'marketing'],
  logistics: ['logistics', 'kdqt'],
  'truyen-thong-marketing': ['marketing', 'ttdpt', 'bao-chi'],
  'thiet-ke-my-thuat': ['thiet-ke-do-hoa', 'ttdpt'],
  'ngon-ngu': ['nna', 'nnt'],
  'giao-duc': ['sp-toan', 'sp-van', 'sp-anh'],
  'luat-chinh-sach': ['luat'],
  'tam-ly-xa-hoi': ['tam-ly'],
  'du-lich-am-thuc': ['quan-tri-du-lich', 'qtkd'],
};

/**
 * Targeted per-career major link refinements where specific roles map more precisely than group defaults.
 */
export const CAREER_LINKED_MAJOR_OVERRIDES: Record<string, string[]> = {
  'lap-trinh-vien-fullstack': ['ktpm', 'cntt', 'khmt'],
  'ky-su-ai-machine-learning': ['tri-tue-nhan-tao', 'khmt', 'ai-ds'],
  'chuyen-vien-phan-tich-du-lieu': ['khoa-hoc-du-lieu', 'cntt', 'ai-ds'],
  'ky-su-du-lieu-lon': ['khoa-hoc-du-lieu', 'khmt', 'cntt', 'ai-ds'],
  'chuyen-vien-khoa-hoc-du-lieu': ['khoa-hoc-du-lieu', 'tri-tue-nhan-tao', 'khmt', 'ai-ds'],
  'ky-su-dien-toan-luong-tu': ['cong-nghe-luong-tu', 'khmt', 'cntt', 'ai-ds'],
  'ky-su-phan-cung-luong-tu': ['cong-nghe-luong-tu', 'kt-dien-tu-vt', 'kt-may-tinh'],
  'chuyen-gia-mat-ma-hau-luong-tu': ['cong-nghe-luong-tu', 'attt', 'cntt'],
  'ky-su-thiet-ke-vi-mach-front-end': ['kt-may-tinh', 'kt-dien-tu-vt', 'kt-dien'],
  'ky-su-kiem-thu-vi-mach': ['kt-may-tinh', 'kt-dien-tu-vt'],
  'ky-su-layout-vi-mach': ['kt-dien-tu-vt', 'kt-may-tinh'],
  'ky-su-dong-goi-va-kiem-tra-ban-dan': ['kt-dien-tu-vt', 'kt-co-dien-tu'],
  'ky-thuat-vien-chan-doan-o-to': ['kt-o-to', 'kt-co-khi'],
  'ky-su-xe-tu-hanh-adas': ['kt-o-to', 'kt-dk-tdh', 'ai-ds', 'kt-may-tinh'],
  'kien-truc-su-cong-trinh': ['kien-truc', 'ktxd'],
  'nha-thiet-ke-noi-that': ['kien-truc', 'thiet-ke-do-hoa'],
  'chuyen-vien-bim-modeler': ['ktxd', 'kien-truc'],
  'ky-su-nong-nghiep-nha-kinh': ['nong-nghiep-cnc', 'kt-dk-tdh'],
  'chuyen-vien-dinh-duong-cay-trong-thuy-canh': ['nong-nghiep-cnc', 'cong-nghe-sinh-hoc'],
  'bac-si-da-khoa-noi-khoa': ['y-khoa'],
  'bac-si-ngoai-khoa-phau-thuat': ['y-khoa'],
  'dieu-duong-vien-cap-cuu': ['dieu-duong'],
  'duoc-si-lam-sang-benh-vien': ['duoc-hoc'],
  'duoc-si-nghien-cuu-phat-trien-rd': ['duoc-hoc', 'cong-nghe-sinh-hoc'],
  'ky-su-cong-nghe-sinh-hoc-y-duoc': ['cong-nghe-sinh-hoc', 'duoc-hoc'],
  'kiem-toan-vien-doc-lap-big4': ['ke-toan', 'tckt'],
  'chuyen-vien-phan-tich-tai-chinh-cfa': ['tckt', 'ke-toan'],
  'ky-su-phat-trien-fintech-thanh-toan': ['tckt', 'cntt', 'ktpm'],
  'ky-su-tu-dong-hoa-trung-tam-phan-loai': ['logistics', 'kt-dk-tdh', 'kt-co-dien-tu'],
  'chuyen-vien-marketing-so': ['marketing', 'tmdt', 'ttdpt'],
  'chuyen-vien-quan-he-bao-chi-pr': ['bao-chi', 'ttdpt', 'marketing'],
  'nha-thiet-ke-do-hoa-nhan-dien': ['thiet-ke-do-hoa', 'ttdpt'],
  'nha-thiet-ke-giao-dien-ui-ux': ['thiet-ke-do-hoa', 'ttdpt', 'cntt'],
  'giao-vien-ngoai-ngu': ['sp-anh', 'nna'],
  'chuyen-vien-tu-van-tam-ly-hoc-duong': ['tam-ly', 'sp-van'],
  'chuyen-vien-kinh-doanh-quoc-te': ['kdqt', 'nna', 'nnt'],
  'huong-dan-vien-du-lich-quoc-te': ['quan-tri-du-lich', 'nna'],
};
