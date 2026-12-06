/**
 * Curated Editorial Preset Library for CHẠM AI.
 *
 * Design rules:
 * - Distinct from UI quick-prompt chips (quick prompts are user starters; presets govern tone,
 *   structure, grounding variables, follow-up discipline, and suggested in-app actions).
 * - Deterministic direct reply is reserved ONLY for clear, stable intents (`greeting`,
 *   `app_guidance`, and `expert_consultation` empty-state status).
 * - Personalized intents use presets as tone/structure exemplars combined with live retrieved data.
 * - ZERO hardcoded cutoff scores, tuition figures, salaries, or changing legal/policy numbers.
 */

export type ChamAiLanguage = 'vi' | 'en';
export type ChamAiPersona = 'cham_ai' | 'co_phuong';

export const CHAM_AI_INTENTS = [
  'greeting',
  'undecided_career',
  'career_inquiry',
  'electrical_thermal_interest',
  'compare_majors',
  'academic_worry',
  'financial_constraint',
  'family_pressure',
  'suggest_simulation',
  'cutoff_inquiry',
  'expert_consultation',
  'unhelpful_feedback',
  'app_guidance',
] as const;

export type ChamAiIntent = (typeof CHAM_AI_INTENTS)[number];

export type PresetDeliveryMode = 'deterministic_direct' | 'style_exemplar';

export interface PresetSuggestedAction {
  type: 'tab' | 'lab';
  target: string;
  label: string;
}

export interface PresetConditions {
  hasProfile?: boolean;
  hasHistory?: boolean;
  hasRetrievedData?: boolean;
  missingData?: boolean;
  topicTags?: string[];
  persona?: ChamAiPersona;
}

export interface ChamAiPreset {
  id: string;
  intent: ChamAiIntent;
  language: ChamAiLanguage;
  deliveryMode: PresetDeliveryMode;
  conditions: PresetConditions;
  requiredFields: string[];
  styleExamples: string[];
  template: string;
  followUpQuestion: string | null;
  suggestedAction?: PresetSuggestedAction;
  dataSources: string[];
}

export interface SelectPresetOptions {
  intent: ChamAiIntent;
  language: ChamAiLanguage;
  hasProfile?: boolean;
  hasHistory?: boolean;
  hasRetrievedData?: boolean;
  missingData?: boolean;
  topicTags?: string[];
  persona?: ChamAiPersona;
}

export interface RenderedPresetResult {
  text: string;
  missingFields: string[];
  complete: boolean;
}

export const CHAM_AI_PRESETS: readonly ChamAiPreset[] = [
  // ===========================================================================
  // 1. GREETING (chào hỏi) — Deterministic direct when pure greeting
  // ===========================================================================
  {
    id: 'vi-greeting-first',
    intent: 'greeting',
    language: 'vi',
    deliveryMode: 'deterministic_direct',
    conditions: { hasHistory: false },
    requiredFields: [],
    styleExamples: [
      'Chào em! Mình là Đom đóm LUMI (CHẠM AI) trên CHẠM VIỆC. Hôm nay em muốn tìm hiểu nghề nào, xem điểm chuẩn hay thử một phòng mô phỏng 3D?',
    ],
    template:
      'Chào em! Mình là Đom đóm LUMI (CHẠM AI) trên CHẠM VIỆC. Hôm nay em đang băn khoăn về nghề nghiệp, ngành học, điểm chuẩn hay muốn thử một phòng mô phỏng 3D?',
    followUpQuestion: 'Em đang quan tâm nhất đến môn học hay công việc nào?',
    dataSources: ['CHẠM VIỆC – Trợ lý hướng nghiệp Đom đóm LUMI (CHẠM AI)'],
  },
  {
    id: 'vi-greeting-returning',
    intent: 'greeting',
    language: 'vi',
    deliveryMode: 'deterministic_direct',
    conditions: { hasHistory: true },
    requiredFields: [],
    styleExamples: [
      'Chào em, mình vẫn đang nghe đây. Em muốn đào sâu thêm hướng lúc nãy hay hỏi sang chủ đề khác?',
    ],
    template:
      'Chào em, mình vẫn đang theo mạch trao đổi của mình đây. Em muốn đi tiếp vào chủ đề vừa rồi hay chuyển sang một ngành, trường hoặc phòng 3D khác?',
    followUpQuestion: null,
    dataSources: ['CHẠM VIỆC – Trợ lý hướng nghiệp Đom đóm LUMI (CHẠM AI)'],
  },
  {
    id: 'en-greeting-first',
    intent: 'greeting',
    language: 'en',
    deliveryMode: 'deterministic_direct',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Hi! I am Firefly LUMI (CHẠM AI) on CHẠM VIỆC. Would you like to explore a career, check admissions data, or try a 3D lab today?',
    ],
    template:
      'Hi! I am Firefly LUMI (CHẠM AI) on CHẠM VIỆC. What would you like to explore today—a specific career, college majors and admissions data, or a hands-on 3D lab?',
    followUpQuestion: 'Which subject or career curiosity is top of mind right now?',
    dataSources: ['CHẠM VIỆC – Firefly LUMI (CHẠM AI) Career Companion'],
  },

  // ===========================================================================
  // 2. UNDECIDED CAREER (chưa biết chọn nghề)
  // ===========================================================================
  {
    id: 'vi-undecided-no-profile',
    intent: 'undecided_career',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { hasProfile: false },
    requiredFields: [],
    styleExamples: [
      'Chưa biết chọn nghề ở bậc THPT là chuyện rất bình thường, mình không cần chốt ngay một cái tên duy nhất. Thay vì đoán mò, em có thể bắt đầu từ việc mình thích làm gì hằng ngày: mày mò thiết bị, phân tích số liệu, viết lách hay giao tiếp hỗ trợ người khác. Nếu em muốn, mình khoanh thử 2–3 hướng để em vào thử nghề trước khi quyết định.',
    ],
    template:
      'Chưa biết chọn nghề ngay lúc này là điều rất bình thường, em chưa cần chốt vội một lựa chọn duy nhất. Mình có thể bắt đầu nhẹ nhàng từ kiểu việc khiến em đỡ chán nhất (thao tác kỹ thuật, phân tích dữ liệu, sáng tạo nội dung hay làm việc cùng con người), hoặc làm nhanh khảo sát RIASEC khi em sẵn sàng.',
    followUpQuestion:
      'Trong tuần vừa rồi, hoạt động học tập hay việc ngoài lớp nào làm em thấy tập trung nhất?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'Mở Kho nghề nghiệp',
    },
    dataSources: ['CHẠM VIỆC – Khung khám phá nghề nghiệp'],
  },
  {
    id: 'vi-undecided-with-profile',
    intent: 'undecided_career',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { hasProfile: true },
    requiredFields: ['profileAnchor'],
    styleExamples: [
      'Dựa trên những gì em đã chia sẻ về {profileAnchor}, mình có thể chọn thử 2 hướng khác nhau để so sánh trải nghiệm thay vì nhìn mỗi tên ngành. Sở thích chỉ là điểm khởi đầu, nên thử việc thực tế sẽ giúp em thấy rõ mình hợp nhịp công việc nào hơn.',
    ],
    template:
      'Từ điểm tựa {profileAnchor} em đã có, mình không cần chọn ngay một nghề cố định mà nên thử 2 hướng gần nhất để xem cảm giác làm việc thực tế ra sao. Sở thích gợi mở hướng đi, còn việc thử thao tác mới giúp em kiểm chứng năng lực và mức độ kiên nhẫn.',
    followUpQuestion: 'Giữa hai hướng trên, em muốn nghe rõ hơn một ngày làm việc của nghề nào trước?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'Xem gợi ý theo hồ sơ',
    },
    dataSources: ['CHẠM VIỆC – Kho nghề nghiệp & Hồ sơ học sinh'],
  },
  {
    id: 'en-undecided-general',
    intent: 'undecided_career',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Not knowing your exact career yet in high school is completely normal. Instead of picking a job title right away, let us narrow down the type of daily work you enjoy—building or fixing systems, analyzing problems, creating, or helping people—and test one small experience first.',
    ],
    template:
      'Not knowing your exact career yet is completely normal—you do not need to lock in a single title today. Starting from the kind of daily tasks you tolerate or enjoy most (hands-on systems, analysis, creative work, or working with people) gives us a practical shortlist to test.',
    followUpQuestion: 'Which class activity or hands-on task kept your attention longest lately?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'Open Career Directory',
    },
    dataSources: ['CHẠM VIỆC – Career Exploration Guide'],
  },

  // ===========================================================================
  // 3. CAREER INQUIRY (hỏi về nghề)
  // ===========================================================================
  {
    id: 'vi-career-inquiry-grounded',
    intent: 'career_inquiry',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { hasRetrievedData: true },
    requiredFields: ['careerTitle', 'careerSummary'],
    styleExamples: [
      'Với nghề {careerTitle}, công việc cốt lõi xoay quanh: {careerSummary}. Điểm hay của nghề này đi kèm áp lực riêng, nên em có thể xem thêm các kỹ năng cần rèn và lộ trình đào tạo phù hợp trước khi chốt.',
    ],
    template:
      'Với nghề **{careerTitle}**, công việc thực tế tập trung vào: {careerSummary} {careerDetails}',
    followUpQuestion: 'Em muốn tìm hiểu kỹ hơn về áp lực thực tế của nghề này hay các ngành đào tạo liên quan?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'Xem hồ sơ nghề chi tiết',
    },
    dataSources: ['CHẠM VIỆC – Kho hồ sơ nghề nghiệp'],
  },
  {
    id: 'vi-career-inquiry-missing',
    intent: 'career_inquiry',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { missingData: true },
    requiredFields: ['requestedTopic'],
    styleExamples: [
      'Hiện kho nghề của CHẠM VIỆC chưa có hồ sơ chi tiết riêng cho "{requestedTopic}", nên mình sẽ không tự bịa chi tiết công việc hay mức lương. Mình có thể gợi ý vài nghề gần nhất đang có trong kho để em đối chiếu thử nhé.',
    ],
    template:
      'Hiện kho dữ liệu CHẠM VIỆC chưa có hồ sơ chi tiết riêng cho "{requestedTopic}", nên mình tránh suy đoán thông số không có căn cứ. Em có thể nêu rõ hơn mảng công việc em hình dung để mình tìm các nghề gần nhất trong kho dữ liệu nhé.',
    followUpQuestion: 'Em hình dung công việc đó gắn nhiều hơn với kỹ thuật, kinh doanh, sáng tạo hay hỗ trợ con người?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'Tìm trong Kho nghề nghiệp',
    },
    dataSources: ['CHẠM VIỆC – Kho hồ sơ nghề nghiệp (trạng thái thiếu hồ sơ khớp)'],
  },
  {
    id: 'en-career-inquiry-grounded',
    intent: 'career_inquiry',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: { hasRetrievedData: true },
    requiredFields: ['careerTitle', 'careerSummary'],
    styleExamples: [
      'In **{careerTitle}**, day-to-day work centers on: {careerSummary}. Understanding both the core tasks and real trade-offs helps you tell whether the routine fits you beyond the job title.',
    ],
    template: '**{careerTitle}** focuses on: {careerSummary} {careerDetails}',
    followUpQuestion: 'Would you like to look at the daily trade-offs or the related university majors next?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'View Career Profile',
    },
    dataSources: ['CHẠM VIỆC – Career Directory'],
  },

  // ===========================================================================
  // 4. ELECTRICAL / THERMAL / ENERGY INTEREST (thích điện / nhiệt / năng lượng)
  // ===========================================================================
  {
    id: 'vi-electrical-thermal-hands-on',
    intent: 'electrical_thermal_interest',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { topicTags: ['electrical', 'hands_on'] },
    requiredFields: [],
    styleExamples: [
      'Điện có nhiều hướng, nên mình chưa cần kết luận chỉ từ môn Toán. Nếu em thích thao tác thiết bị và tìm lỗi, mình có thể bắt đầu bằng điện công nghiệp và vận hành tủ điều khiển; còn thiết kế hệ thống sẽ dùng Toán và Lý sâu hơn. Em thấy hứng thú hơn với việc tìm nguyên nhân máy ngừng chạy hay tính toán một hệ thống mới?',
    ],
    template:
      'Mảng điện – năng lượng chia khá rõ giữa hướng **vận hành, bảo trì, tìm lỗi thiết bị** và hướng **tính toán, thiết kế hệ thống**. Nếu em thích chạm tay vào tủ điện, đo đạc và xử lý sự cố, em có thể bắt đầu khám phá nhóm điện công nghiệp – bảo trì và thử phòng mô phỏng 3D Tủ điện công nghiệp trên CHẠM VIỆC.',
    followUpQuestion:
      'Em thấy hứng thú hơn với việc kiểm tra, tìm nguyên nhân thiết bị trục trặc hay tính toán thiết kế mạch và hệ thống mới?',
    suggestedAction: {
      type: 'lab',
      target: 'industrial_electrical',
      label: 'Thử phòng 3D Điện công nghiệp',
    },
    dataSources: ['CHẠM VIỆC – Nhóm nghề Điện, Nhiệt & Năng lượng', 'CHẠM VIỆC – Lab Registry'],
  },
  {
    id: 'vi-electrical-thermal-energy-hvac',
    intent: 'electrical_thermal_interest',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { topicTags: ['thermal', 'hvac', 'solar', 'ev'] },
    requiredFields: [],
    styleExamples: [
      'Thích mảng nhiệt, điều hòa hay năng lượng sạch mở ra vài hướng rất cụ thể như kỹ thuật nhiệt lạnh – HVAC, vận hành hệ thống tòa nhà BMS, điện mặt trời hoặc pin và trạm sạc xe điện. Điểm khác nhau nằm ở môi trường làm việc: công trình tòa nhà, nhà máy kho lạnh hay trạm năng lượng. Em có thể vào thử phòng 3D HVAC, Điện mặt trời hoặc Pin xe điện để tự cảm nhận nhịp thao tác.',
    ],
    template:
      'Nếu em quan tâm tới nhiệt, làm lạnh hoặc năng lượng sạch, có các hướng sát thực tế như **kỹ thuật nhiệt lạnh – HVAC**, **vận hành BMS**, **điện mặt trời & quản lý năng lượng**, hoặc **pin và trạm sạc xe điện**. Mỗi hướng có bối cảnh làm việc và cường độ hiện trường khác nhau; em có thể thử trước trong các phòng 3D chuyên biệt trên CHẠM VIỆC để xem mình hợp kiểu thao tác nào.',
    followUpQuestion:
      'Giữa hệ thống làm lạnh/điều hòa (HVAC), điện mặt trời và pin xe điện, em muốn thử chạm vào mảng nào trước?',
    suggestedAction: {
      type: 'lab',
      target: 'hvac_thermal',
      label: 'Thử phòng 3D Nhiệt lạnh & HVAC',
    },
    dataSources: ['CHẠM VIỆC – Nhóm nghề Điện, Nhiệt & Năng lượng', 'CHẠM VIỆC – Lab Registry'],
  },
  {
    id: 'en-electrical-thermal-explore',
    intent: 'electrical_thermal_interest',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Electrical, thermal, and energy careers span both hands-on troubleshooting (industrial electrical maintenance, HVAC commissioning, EV charging diagnostics) and calculation-heavy system design. Trying one interactive 3D lab is a quick way to feel which side clicks with you.',
    ],
    template:
      'Electrical, thermal, and clean-energy fields include both hands-on diagnostics (industrial control panels, HVAC/cooling systems, EV battery and charging stations) and deeper analytical system design. You can test the workflow directly inside CHẠM VIỆC 3D labs before deciding which angle fits best.',
    followUpQuestion:
      'Do you lean more toward troubleshooting live hardware/systems or designing energy layouts on paper and software?',
    suggestedAction: {
      type: 'lab',
      target: 'industrial_electrical',
      label: 'Try Industrial Electrical 3D Lab',
    },
    dataSources: ['CHẠM VIỆC – Energy & Engineering Careers', 'CHẠM VIỆC – Lab Registry'],
  },

  // ===========================================================================
  // 5. COMPARE MAJORS / CAREERS (so sánh hai ngành)
  // ===========================================================================
  {
    id: 'vi-compare-majors-grounded',
    intent: 'compare_majors',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { hasRetrievedData: true },
    requiredFields: ['entityA', 'entityB', 'comparisonSummary'],
    styleExamples: [
      'Để so sánh {entityA} và {entityB} cho gọn, em cứ nhìn vào 3 điểm chính: trọng tâm học/làm, môi trường hằng ngày và môn nền THPT. Không có ngành nào hơn hẳn, quan trọng là nhịp công việc nào gần với cách em thích giải quyết vấn đề.',
    ],
    template:
      'Mình đối chiếu nhanh **{entityA}** và **{entityB}** từ dữ liệu hiện có của CHẠM VIỆC:\n\n{comparisonSummary}',
    followUpQuestion: 'Nhìn hai hướng trên, em thấy mình nghiêng về kiểu công việc và môi trường của bên nào hơn?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Tra cứu ngành & trường đào tạo',
    },
    dataSources: ['CHẠM VIỆC – Danh mục ngành chuẩn & Kho nghề'],
  },
  {
    id: 'vi-compare-majors-clarify',
    intent: 'compare_majors',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { missingData: true },
    requiredFields: [],
    styleExamples: [
      'Mình có thể đặt hai ngành cạnh nhau để em dễ thấy khác biệt về môn học, môi trường làm việc và lối ra nghề nghiệp. Em cho mình tên 2 ngành hoặc 2 nghề cụ thể em đang phân vân nhé.',
    ],
    template:
      'Mình rất sẵn lòng đối chiếu hai ngành hoặc hai nghề theo trọng tâm học tập, công việc hằng ngày và lộ trình đào tạo. Hiện mình chưa xác định đủ cả hai tên ngành/nghề khớp trong kho dữ liệu để so sánh chính xác.',
    followUpQuestion: 'Em đang phân vân chính xác giữa 2 ngành hoặc 2 nghề nào?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'So sánh trong Kho nghề',
    },
    dataSources: ['CHẠM VIỆC – Danh mục ngành & Kho nghề'],
  },
  {
    id: 'en-compare-majors-grounded',
    intent: 'compare_majors',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: { hasRetrievedData: true },
    requiredFields: ['entityA', 'entityB', 'comparisonSummary'],
    styleExamples: [
      'Comparing {entityA} and {entityB} comes down to what you focus on daily, the work environment, and the foundation subjects you build on.',
    ],
    template:
      'Here is a grounded comparison between **{entityA}** and **{entityB}** from CHẠM VIỆC data:\n\n{comparisonSummary}',
    followUpQuestion: 'Which of those two daily work styles feels closer to how you like solving problems?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Explore Majors & Universities',
    },
    dataSources: ['CHẠM VIỆC – Canonical Majors & Careers'],
  },

  // ===========================================================================
  // 6. ACADEMIC WORRY (lo học lực / sợ Toán-Lý)
  // ===========================================================================
  {
    id: 'vi-academic-worry-math-physics',
    intent: 'academic_worry',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { topicTags: ['math_physics'] },
    requiredFields: [],
    styleExamples: [
      'Ngại Toán hoặc Lý nặng lý thuyết không có nghĩa là em đóng cửa với mọi nghề kỹ thuật hay hiện đại. Nhiều vị trí thiên về vận hành thực hành, kiểm tra hiện trường, dịch vụ kỹ thuật hoặc các nhóm ngành ngôn ngữ – xã hội – thiết kế không đòi hỏi toán chứng minh quá sâu. Mình cần phân biệt giữa việc sợ bài tập lý thuyết trên lớp với khả năng thực hành thực tế.',
    ],
    template:
      'Lo lắng về Toán hoặc Lý là điều nhiều bạn THPT gặp phải, nhưng điều đó không tự động loại bỏ hết cơ hội nghề nghiệp của em. Trong kỹ thuật có cả lộ trình thực hành – vận hành (cao đẳng, đào tạo nghề, kỹ thuật ứng dụng) lẫn nhiều lĩnh vực mạnh về giao tiếp, ngôn ngữ, quản trị, thiết kế hay dịch vụ.',
    followUpQuestion:
      'Em đang thấy môn nào ở trường dễ tiếp thu nhất hoặc kiểu học thực hành nào khiến em tự tin hơn?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'Lọc nghề theo môn thế mạnh',
    },
    dataSources: ['CHẠM VIỆC – Đa dạng lộ trình đào tạo'],
  },
  {
    id: 'vi-academic-worry-average-grades',
    intent: 'academic_worry',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Học lực ở mức trung bình vẫn có nhiều lối đi bền vững nếu mình chọn đúng mức độ thực hành và lộ trình phù hợp như đại học địa phương, cao đẳng thực hành hoặc học nghề có tay nghề rõ. Điều quan trọng là nhìn trung thực điểm mạnh hiện tại và kỹ năng em chịu khó rèn được trong 1–2 năm tới, thay vì tự áp lực vào một vài trường điểm cao nhất.',
    ],
    template:
      'Học lực hiện tại ở mức trung bình không có nghĩa em thiếu lối đi tốt. Ngoài nhóm trường đại học có mức cạnh tranh cao, em vẫn có các lộ trình đại học phù hợp năng lực, cao đẳng thực hành hoặc đào tạo nghề chú trọng tay nghề thực tế — miễn là mình chọn đúng hướng em sẵn sàng kiên trì rèn luyện.',
    followUpQuestion:
      'Em muốn mình tập trung tìm hướng học đại học vừa sức, cao đẳng thực hành hay tìm nghề phù hợp môn em đang học ổn nhất?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Xem lộ trình & trường đào tạo',
    },
    dataSources: ['CHẠM VIỆC – Lộ trình Đại học, Cao đẳng & Đào tạo nghề'],
  },
  {
    id: 'en-academic-worry-general',
    intent: 'academic_worry',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Worrying about grades or heavy math does not close off meaningful careers. Practical pathways—applied engineering, vocational college, design, communication, or operations—value consistency and hands-on problem solving just as much as abstract theory.',
    ],
    template:
      'Feeling anxious about grades or heavy math/physics is very common, and it does not lock you out of solid careers. Beyond theory-heavy university programs, applied college and vocational pathways let you build practical skills step by step.',
    followUpQuestion: 'Which subject or hands-on task do you currently feel steadiest in?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'Browse Career Pathways',
    },
    dataSources: ['CHẠM VIỆC – Multi-Pathway Guidance'],
  },

  // ===========================================================================
  // 7. FINANCIAL CONSTRAINT (giới hạn tài chính)
  // ===========================================================================
  {
    id: 'vi-financial-constraint-options',
    intent: 'financial_constraint',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Cân nhắc chi phí gia đình ngay từ đầu là rất thực tế. Em có thể ưu tiên rà soát các trường công lập chương trình chuẩn, trường cao đẳng thực hành có thời gian đào tạo ngắn hơn để sớm đi làm, và tìm hiểu học bổng hoặc chính sách hỗ trợ học phí trực tiếp trên cổng thông tin chính thức của từng trường vì mức học phí và điều kiện thay đổi theo từng khóa.',
    ],
    template:
      'Tính trước bài toán tài chính giúp em chủ động hơn nhiều khi chọn lộ trình. Em có thể cân nhắc 3 hướng: chương trình chuẩn tại trường công lập phù hợp, lộ trình cao đẳng/nghề thời gian ngắn để sớm đi làm có thu nhập, và tra cứu trực tiếp thông báo học phí, ký túc xá, học bổng hoặc chế độ miễn giảm trên website chính thức của trường em nhắm tới (vì mức thu và chính sách được cập nhật theo từng năm học).',
    followUpQuestion:
      'Em ưu tiên học gần nhà để giảm sinh hoạt phí hay muốn tìm ngành có lộ trình đào tạo ngắn hơn?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Tra cứu trường công lập & khu vực',
    },
    dataSources: ['CHẠM VIỆC – Hướng dẫn tra cứu tài chính & nguồn trường chính thức'],
  },
  {
    id: 'vi-financial-constraint-regional',
    intent: 'financial_constraint',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { topicTags: ['regional', 'scholarship', 'ethnic_minority'] },
    requiredFields: [],
    styleExamples: [
      'Nếu em ở khu vực miền núi, vùng xa hoặc gia đình cần tối ưu chi phí, em nên kiểm tra trực tiếp 3 kênh chính thức: thông báo chế độ ưu tiên khu vực/đối tượng của Bộ GD&ĐT trong năm thi của em, chính sách hỗ trợ học phí – ký túc xá tại trường dự định nộp hồ sơ, và chương trình cử tuyển hoặc hỗ trợ tại Sở GD&ĐT địa phương. Mình tránh trích con số cố định vì quy định và mức hỗ trợ có thể thay đổi theo từng năm.',
    ],
    template:
      'Với học sinh khu vực miền núi, vùng khó khăn hoặc cần hỗ trợ chi phí, em nên kiểm tra trực tiếp các chính sách hiện hành từ nguồn chính thức (quy chế tuyển sinh năm thi của Bộ GD&ĐT, thông báo học bổng/ký túc xá/miễn giảm học phí của trường và Sở GD&ĐT địa phương) thay vì dựa vào con số truyền miệng cũ. Song song đó, mình vẫn có thể chọn đúng ngành hợp sở thích ở các trường đại học, cao đẳng công lập trong khu vực.',
    followUpQuestion: 'Em đang ở khu vực nào và đã có nhóm ngành nào trong đầu chưa để mình thu hẹp lựa chọn?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Lọc trường theo khu vực',
    },
    dataSources: ['CHẠM VIỆC – Định hướng tra cứu chính sách từ nguồn chính thức'],
  },
  {
    id: 'en-financial-constraint-options',
    intent: 'financial_constraint',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Factoring in family budget early is smart and practical. You can compare standard public university tracks, shorter vocational/college pathways to enter work sooner, and official scholarships or tuition-waiver policies published directly by each school for your intake year.',
    ],
    template:
      'Planning around family budget early is practical and responsible. Consider standard public university programs, shorter applied college tracks that help you enter work sooner, and always check current tuition, dorm, and scholarship notices directly on each institution’s official portal since fees and policies change by year.',
    followUpQuestion: 'Would studying closer to home or a shorter practical program help most with your budget?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Filter Universities by Region',
    },
    dataSources: ['CHẠM VIỆC – Budget & Official Portal Verification Guidance'],
  },

  // ===========================================================================
  // 8. FAMILY PRESSURE (áp lực gia đình)
  // ===========================================================================
  {
    id: 'vi-family-pressure-dialogue',
    intent: 'family_pressure',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Khi ý muốn của em khác kỳ vọng của bố mẹ, tranh luận cảm tính thường làm hai bên càng căng thẳng. Cách dễ nói chuyện hơn là hỏi xem bố mẹ lo điều gì nhất (ổn định, chi phí hay đầu ra), rồi chuẩn bị thông tin cụ thể về ngành em thích — thậm chí mở thử một phòng mô phỏng hoặc hồ sơ nghề để bố mẹ nhìn thấy công việc thật ra sao.',
    ],
    template:
      'Mình hiểu cảm giác áp lực khi hướng em muốn đi khác kỳ vọng của gia đình. Thường bố mẹ lo nhất về độ ổn định, chi phí hoặc chưa hình dung rõ nghề mới làm gì, nên thay vì tranh cãi đúng sai, em có thể mang dữ liệu cụ thể về công việc hằng ngày, lộ trình học và một vài trải nghiệm thử nghề trên CHẠM VIỆC để cùng ngồi trao đổi.',
    followUpQuestion:
      'Gia đình em đang hướng em vào ngành nào, và điều khiến em phân vân nhất ở lựa chọn đó là gì?',
    suggestedAction: {
      type: 'tab',
      target: 'report',
      label: 'Xem Báo cáo hướng nghiệp để trao đổi cùng gia đình',
    },
    dataSources: ['CHẠM VIỆC – Hỗ trợ đối thoại hướng nghiệp cùng gia đình'],
  },
  {
    id: 'vi-family-pressure-compromise',
    intent: 'family_pressure',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { hasHistory: true },
    requiredFields: [],
    styleExamples: [
      'Mình có thể đặt ngành gia đình gợi ý cạnh ngành em thích để tìm điểm giao nhau, hoặc chuẩn bị 2–3 câu hỏi thực tế giúp cuộc nói chuyện với bố mẹ nhẹ nhàng và có cơ sở hơn.',
    ],
    template:
      'Đôi khi giữa lựa chọn của gia đình và điều em thích vẫn có điểm giao nhau (ví dụ cùng một ngành nhưng khác vị trí công việc, hoặc chọn lộ trình có nền tảng an toàn kèm kỹ năng em yêu thích). Mình có thể cùng em so sánh thẳng hai phương án để em có lập luận rõ ràng, bình tĩnh khi trao đổi với bố mẹ.',
    followUpQuestion: 'Em muốn mình giúp so sánh hai lựa chọn hay chuẩn bị ý chính để nói chuyện với bố mẹ?',
    suggestedAction: {
      type: 'tab',
      target: 'recommendations',
      label: 'So sánh 2 nghề cạnh nhau',
    },
    dataSources: ['CHẠM VIỆC – Công cụ đối chiếu nghề nghiệp'],
  },
  {
    id: 'en-family-pressure-dialogue',
    intent: 'family_pressure',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'When your parents expect a different major than the one you are drawn to, it usually helps to ask what they worry about most—stability, cost, or unfamiliarity—and bring concrete job tasks and university data to the conversation.',
    ],
    template:
      'Handling different expectations from family is tough. Parents often worry about stability or simply do not see what a newer career looks like day to day, so bringing concrete role descriptions, training pathways, and a hands-on trial from CHẠM VIỆC makes the conversation much calmer and clearer.',
    followUpQuestion: 'Which major is your family suggesting, and what makes you hesitate about it?',
    suggestedAction: {
      type: 'tab',
      target: 'report',
      label: 'Open Career Dossier',
    },
    dataSources: ['CHẠM VIỆC – Family Career Conversation Guide'],
  },

  // ===========================================================================
  // 9. SUGGEST SIMULATION (đề nghị mô phỏng 3D)
  // ===========================================================================
  {
    id: 'vi-suggest-simulation-matched',
    intent: 'suggest_simulation',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { hasRetrievedData: true },
    requiredFields: ['labTitle', 'labActivity'],
    styleExamples: [
      'Vậy mình thử vào phòng **{labTitle}** trước nhé — em sẽ được {labActivity}. Sau khi thử xong, mình cùng xem em thích nhất phần quan sát thông số, thao tác xử lý hay giải thích nguyên nhân lỗi.',
    ],
    template:
      'Em có thể bắt đầu ngay với phòng **{labTitle}** để trải nghiệm {labActivity}. Lưu ý đây là mô phỏng giáo dục giúp cảm nhận thao tác nghề, không thay thế đánh giá năng lực chính thức; thử xong em nhớ ghi lại cảm nhận thật của mình nhé.',
    followUpQuestion: 'Em muốn mở ngay phòng mô phỏng này hay xem thêm phòng 3D ở mảng khác?',
    suggestedAction: {
      type: 'lab',
      target: '{labId}',
      label: 'Mở phòng 3D {labShortTitle}',
    },
    dataSources: ['CHẠM VIỆC – Danh mục phòng thí nghiệm 3D (Lab Registry)'],
  },
  {
    id: 'vi-suggest-simulation-browse',
    intent: 'suggest_simulation',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Hiện CHẠM VIỆC có các phòng thực hành 3D về điện công nghiệp, nhiệt lạnh HVAC, điện mặt trời, pin & trạm sạc xe điện, bán dẫn, mạch điện, ô tô, kiến trúc, nông nghiệp thông minh và lượng tử. Em chỉ cần chọn một phòng gần nhất với điều em tò mò để chạm thử thao tác thực tế trong vài phút.',
    ],
    template:
      'CHẠM VIỆC hiện có các phòng mô phỏng 3D khả dụng trên nhiều mảng kỹ thuật — từ điện công nghiệp, nhiệt lạnh HVAC, điện mặt trời, pin & trạm sạc xe điện đến bán dẫn, ô tô, kiến trúc, nông nghiệp thông minh, mạch điện và điện toán lượng tử. Em không cần biết trước lý thuyết sâu vẫn có thể vào thử từng bước.',
    followUpQuestion: 'Em tò mò muốn chạm thử nhóm kỹ thuật điện – năng lượng, cơ khí – ô tô, thiết kế không gian hay công nghệ cao?',
    suggestedAction: {
      type: 'tab',
      target: 'tasks',
      label: 'Mở Xưởng thử nghề 3D',
    },
    dataSources: ['CHẠM VIỆC – Danh mục phòng thí nghiệm 3D (Lab Registry)'],
  },
  {
    id: 'en-suggest-simulation-matched',
    intent: 'suggest_simulation',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: { hasRetrievedData: true },
    requiredFields: ['labTitle', 'labActivity'],
    styleExamples: [
      'Try **{labTitle}** next—you will get to {labActivity}. Afterward, notice whether you enjoyed reading indicators, troubleshooting faults, or adjusting parameters.',
    ],
    template:
      'A great hands-on place to start is **{labTitle}**, where you can {labActivity}. Treat it as an educational career preview to observe what feels engaging rather than a formal aptitude exam.',
    followUpQuestion: 'Would you like to open this 3D lab now or compare it with another lab?',
    suggestedAction: {
      type: 'lab',
      target: '{labId}',
      label: 'Open {labShortTitle} 3D Lab',
    },
    dataSources: ['CHẠM VIỆC – 3D Lab Registry'],
  },

  // ===========================================================================
  // 10. CUTOFF INQUIRY (hỏi điểm chuẩn) — NEVER hardcode any scores!
  // ===========================================================================
  {
    id: 'vi-cutoff-inquiry-grounded',
    intent: 'cutoff_inquiry',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { hasRetrievedData: true },
    requiredFields: ['admissionFacts'],
    styleExamples: [
      'Từ dữ liệu tuyển sinh hiện có trong CHẠM VIỆC, mình trích đúng các bản ghi khớp câu hỏi của em (ghi rõ năm, phương thức, thang điểm, loại điểm sàn hay trúng tuyển và mức độ xác minh của nguồn). Điểm các năm trước chỉ dùng để tham khảo xu hướng; em luôn kiểm tra lại cổng tuyển sinh chính thức của trường cho năm dự thi nhé.',
    ],
    template:
      'Dưới đây là bản ghi tuyển sinh khớp trong dữ liệu CHẠM VIỆC:\n\n{admissionFacts}\n\nLưu ý: Số liệu lịch sử chỉ mang tính tham khảo xu hướng, không thay thế thông báo tuyển sinh chính thức của trường trong năm dự thi.',
    followUpQuestion: 'Em muốn lọc thêm theo phương thức xét tuyển hay năm cụ thể nào khác không?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Mở Tra cứu Điểm chuẩn & Trường',
    },
    dataSources: ['CHẠM VIỆC – Dữ liệu tuyển sinh (ghi rõ nguồn chính thức / tham khảo)'],
  },
  {
    id: 'vi-cutoff-inquiry-missing',
    intent: 'cutoff_inquiry',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { missingData: true },
    requiredFields: ['queryTarget'],
    styleExamples: [
      'Hiện CHẠM VIỆC chưa có bản ghi điểm chuẩn hoặc điểm sàn khớp chính xác cho {queryTarget}, nên mình sẽ không tự đoán hay lấy điểm của trường khác để điền thay. Em nên kiểm tra trực tiếp trên website tuyển sinh chính thức của trường hoặc Cổng thông tin tuyển sinh của Bộ GD&ĐT để xem thông báo mới nhất.',
    ],
    template:
      'Hiện CHẠM VIỆC chưa có dữ liệu điểm chuẩn/điểm sàn khớp chính xác cho **{queryTarget}**, nên mình không tự suy đoán hay ghép số liệu từ trường khác. Em hãy tra trực tiếp trên website tuyển sinh chính thức của trường hoặc Cổng thông tin tuyển sinh của Bộ GD&ĐT để có số liệu chính xác theo đúng năm và phương thức xét tuyển nhé.',
    followUpQuestion:
      'Em có muốn mình kiểm tra giúp một trường hoặc ngành khác đang có trong bộ dữ liệu CHẠM VIỆC không?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Mở bộ lọc Tuyển sinh',
    },
    dataSources: ['CHẠM VIỆC – Dữ liệu tuyển sinh (không có bản ghi khớp)'],
  },
  {
    id: 'en-cutoff-inquiry-grounded',
    intent: 'cutoff_inquiry',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: { hasRetrievedData: true },
    requiredFields: ['admissionFacts'],
    styleExamples: [
      'Here are the matching admission records currently in CHẠM VIỆC (noting year, exam method, score scale, cutoff vs. floor status, and source verification). Always verify current intake notices on the university’s official admissions portal.',
    ],
    template:
      'Here are the matching admissions records in CHẠM VIỆC:\n\n{admissionFacts}\n\nNote: Past scores only show historical trends—always verify the official university admissions announcement for your exam year.',
    followUpQuestion: 'Would you like to narrow this down by a specific year or exam method?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Open Admissions Search',
    },
    dataSources: ['CHẠM VIỆC – Admissions Dataset (official/reference source noted per record)'],
  },
  {
    id: 'en-cutoff-inquiry-missing',
    intent: 'cutoff_inquiry',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: { missingData: true },
    requiredFields: ['queryTarget'],
    styleExamples: [
      'CHẠM VIỆC does not currently have a verified cutoff or floor score record matching {queryTarget}, so I will not guess or substitute another university’s numbers. Please check the university’s official admissions website directly.',
    ],
    template:
      'CHẠM VIỆC does not currently have an admissions score record matching **{queryTarget}**, so I will not estimate or substitute numbers from unrelated schools. Please check the university’s official admissions website or the Ministry of Education and Training portal for the exact figures.',
    followUpQuestion: 'Would you like to check another university or major that is available in CHẠM VIỆC?',
    suggestedAction: {
      type: 'tab',
      target: 'admissions',
      label: 'Open Admissions Directory',
    },
    dataSources: ['CHẠM VIỆC – Admissions Dataset (no matching record)'],
  },

  // ===========================================================================
  // 11. EXPERT CONSULTATION (hỏi tư vấn chuyên gia) — Deterministic honest empty state
  // ===========================================================================
  {
    id: 'vi-expert-consultation-preparing',
    intent: 'expert_consultation',
    language: 'vi',
    deliveryMode: 'deterministic_direct',
    conditions: { hasHistory: false },
    requiredFields: [],
    styleExamples: [
      'CHẠM VIỆC đang chuẩn bị và thẩm định danh sách chuyên gia, nên hiện chưa có chuyên gia nào mở lịch để em đặt buổi tư vấn. Mình có thể mở tab Tư vấn chuyên gia để em xem trước thông tin dịch vụ và quy trình dự kiến nhé.',
    ],
    template:
      'CHẠM VIỆC hiện đang chuẩn bị và thẩm định đội ngũ chuyên gia nên chưa có danh sách chuyên gia hay lịch đặt buổi tư vấn lúc này. Em có thể mở tab **Tư vấn chuyên gia** để xem trước giới thiệu dịch vụ và quy trình dự kiến; trong lúc chờ, mình vẫn có thể cùng em tìm hiểu ngành nghề và dữ liệu tuyển sinh ngay tại đây.',
    followUpQuestion: 'Em có muốn mở tab Tư vấn chuyên gia hoặc trao đổi tiếp câu hỏi hướng nghiệp với mình không?',
    suggestedAction: {
      type: 'tab',
      target: 'consultation',
      label: 'Mở tab Tư vấn chuyên gia',
    },
    dataSources: ['CHẠM VIỆC – Trạng thái tab Tư vấn chuyên gia (đang chuẩn bị danh sách)'],
  },
  {
    id: 'vi-expert-consultation-contextual',
    intent: 'expert_consultation',
    language: 'vi',
    deliveryMode: 'deterministic_direct',
    conditions: { hasHistory: true },
    requiredFields: [],
    styleExamples: [
      'CHẠM VIỆC đang chuẩn bị danh sách chuyên gia nên hiện chưa có người để em đặt buổi tư vấn. Mình có thể đưa em đến tab Tư vấn chuyên gia để xem thông tin dịch vụ; trong lúc chờ, mình vẫn hỗ trợ em tìm hiểu tiếp chủ đề em đang quan tâm nhé.',
    ],
    template:
      'CHẠM VIỆC đang chuẩn bị và thẩm định danh sách chuyên gia nên hiện chưa có chuyên gia nào để em đặt lịch tư vấn. Mình có thể mở tab **Tư vấn chuyên gia** để em xem trước thông tin dịch vụ; trong lúc chờ, mình vẫn sẵn sàng đi tiếp cùng em về chủ đề vừa nãy nhé.',
    followUpQuestion: null,
    suggestedAction: {
      type: 'tab',
      target: 'consultation',
      label: 'Mở tab Tư vấn chuyên gia',
    },
    dataSources: ['CHẠM VIỆC – Trạng thái tab Tư vấn chuyên gia (đang chuẩn bị danh sách)'],
  },
  {
    id: 'en-expert-consultation-preparing',
    intent: 'expert_consultation',
    language: 'en',
    deliveryMode: 'deterministic_direct',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'CHẠM VIỆC is still preparing and vetting its expert roster, so there are no experts available to book yet. I can open the Expert Consultation tab for you to see the service overview and expected process.',
    ],
    template:
      'CHẠM VIỆC is currently preparing and vetting its list of career experts, so there are no experts or booking slots available yet. You can open the **Expert Consultation** tab to preview how the service will work; in the meantime, I am happy to keep exploring careers, 3D labs, or admissions data with you here.',
    followUpQuestion: null,
    suggestedAction: {
      type: 'tab',
      target: 'consultation',
      label: 'Open Expert Consultation tab',
    },
    dataSources: ['CHẠM VIỆC – Expert Consultation tab status (roster in preparation)'],
  },

  // ===========================================================================
  // 12. UNHELPFUL FEEDBACK (phản hồi chưa hữu ích)
  // ===========================================================================
  {
    id: 'vi-unhelpful-feedback-reset',
    intent: 'unhelpful_feedback',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Cảm ơn em nói thẳng nhé — câu trả lời vừa rồi chưa trúng ý em cần. Em cho mình biết em muốn đi thẳng vào điểm nào (ví dụ công việc thật hằng ngày, trường có đào tạo, hay lộ trình thực tế) để mình trả lời gọn và đúng trọng tâm hơn.',
    ],
    template:
      'Cảm ơn em đã góp ý thẳng nhé — câu vừa rồi đúng là chưa sát điều em cần. Em có thể bấm nút **Báo cáo** ngay dưới tin nhắn nếu thấy thông tin chưa ổn, và nói ngắn giúp mình em muốn tập trung đúng vào ý nào để mình trả lời lại gọn hơn.',
    followUpQuestion: 'Em đang muốn biết cụ thể về công việc hằng ngày, môn học, trường đào tạo hay cách thử nghề?',
    dataSources: ['CHẠM VIỆC – Quy trình tiếp nhận phản hồi chất lượng AI'],
  },
  {
    id: 'vi-unhelpful-feedback-shorter',
    intent: 'unhelpful_feedback',
    language: 'vi',
    deliveryMode: 'style_exemplar',
    conditions: { topicTags: ['too_long', 'generic'] },
    requiredFields: [],
    styleExamples: [
      'Mình hiểu, trả lời chung chung và dài dòng khó áp dụng thật. Mình rút gọn lại chỉ tập trung đúng 1 việc em đang hỏi nhé — em nhắc ngắn ngành hoặc băn khoăn cụ thể là mình đi thẳng vào ý chính luôn.',
    ],
    template:
      'Mình tiếp nhận góp ý nhé — trả lời quá chung chung sẽ khó giúp em quyết định. Mình sẽ rút gọn và đi thẳng vào đúng một câu hỏi cụ thể của em ngay lượt tới.',
    followUpQuestion: 'Một câu hỏi cụ thể nhất em muốn mình trả lời ngắn trong 3 dòng ngay bây giờ là gì?',
    dataSources: ['CHẠM VIỆC – Quy trình tiếp nhận phản hồi chất lượng AI'],
  },
  {
    id: 'en-unhelpful-feedback-reset',
    intent: 'unhelpful_feedback',
    language: 'en',
    deliveryMode: 'style_exemplar',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Thanks for letting me know—that reply missed what you were looking for. Tell me the exact angle you want (daily tasks, schools, or a hands-on trial) and I will keep it direct and focused.',
    ],
    template:
      'Thanks for telling me directly—that reply missed the mark. You can also use the **Report** button under any message if something looks off, and let me know the single angle you want me to zoom in on next.',
    followUpQuestion: 'Should I focus specifically on daily tasks, required subjects, university options, or a 3D lab?',
    dataSources: ['CHẠM VIỆC – AI Quality Feedback'],
  },

  // ===========================================================================
  // 13. APP GUIDANCE (hướng dẫn sử dụng CHẠM VIỆC) — Deterministic direct
  // ===========================================================================
  {
    id: 'vi-app-guidance-features',
    intent: 'app_guidance',
    language: 'vi',
    deliveryMode: 'deterministic_direct',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'Trên CHẠM VIỆC em có thể dùng 4 phần chính: Khám phá bản thân (trắc nghiệm RIASEC), Kho nghề nghiệp, Xưởng thử nghề 3D và Tra cứu Điểm chuẩn & Trường. Hồ sơ của em vẫn lưu cục bộ trên máy khi không có mạng, còn đồng bộ đám mây và trợ lý AI trực tuyến cần kết nối mạng.',
    ],
    template:
      'Trên CHẠM VIỆC, em có thể bắt đầu từ bất kỳ bước nào thấy tiện: **Kho nghề nghiệp** để xem công việc thực tế, **Chạm thử nghề 3D** để thao tác mô phỏng, **Điểm chuẩn & Trường** để lọc dữ liệu tuyển sinh, hoặc **Khám phá bản thân** nếu muốn làm khảo sát RIASEC. Lưu ý khi mất mạng, hồ sơ cá nhân lưu trên máy và các nội dung đóng gói vẫn dùng được, còn đồng bộ tài khoản đám mây và phản hồi AI trực tuyến sẽ cần kết nối internet.',
    followUpQuestion: 'Em muốn mình mở giúp mục nào trước?',
    suggestedAction: {
      type: 'tab',
      target: 'tasks',
      label: 'Mở Xưởng thử nghề 3D',
    },
    dataSources: ['CHẠM VIỆC – Hướng dẫn tính năng ứng dụng'],
  },
  {
    id: 'en-app-guidance-features',
    intent: 'app_guidance',
    language: 'en',
    deliveryMode: 'deterministic_direct',
    conditions: {},
    requiredFields: [],
    styleExamples: [
      'On CHẠM VIỆC you can jump straight into the Career Directory, 3D Career Labs, College Cutoffs & Majors, or the optional RIASEC Self-Exploration survey. Local profile data stays on your device offline, while cloud account sync and live AI replies require an internet connection.',
    ],
    template:
      'You can start anywhere on CHẠM VIỆC: browse the **Career Directory**, try interactive **3D Career Labs**, filter **College Cutoffs & Majors**, or take the optional **RIASEC Self-Exploration** survey. Offline, your locally saved profile and bundled content remain usable on-device, while cloud account sync and live AI replies require an internet connection.',
    followUpQuestion: 'Which section would you like to open first?',
    suggestedAction: {
      type: 'tab',
      target: 'tasks',
      label: 'Open 3D Career Labs',
    },
    dataSources: ['CHẠM VIỆC – App Guide'],
  },
];

export function getPresetsByIntent(intent: ChamAiIntent, language?: ChamAiLanguage): ChamAiPreset[] {
  return CHAM_AI_PRESETS.filter(
    (preset) => preset.intent === intent && (!language || preset.language === language),
  );
}

/**
 * Selects the best matching editorial preset for a given intent, language, and runtime context.
 * Never returns a preset from a different intent; falls back cleanly to another preset of the
 * same intent and language if specific condition flags do not match.
 */
export function selectPreset(options: SelectPresetOptions): ChamAiPreset | null {
  const candidates = getPresetsByIntent(options.intent, options.language);
  if (candidates.length === 0) {
    return null;
  }

  let bestPreset = candidates[0];
  let bestScore = -Infinity;

  for (const preset of candidates) {
    let score = 0;
    const cond = preset.conditions;

    // Missing data guard: strongly prefer missingData preset when missingData is true,
    // and strongly penalize missingData preset when we actually have retrieved data.
    if (options.missingData !== undefined && cond.missingData !== undefined) {
      score += cond.missingData === options.missingData ? 40 : -40;
    } else if (options.missingData === true && cond.hasRetrievedData === true) {
      score -= 35;
    } else if (options.missingData === false && cond.missingData === true) {
      score -= 35;
    }

    if (options.hasRetrievedData !== undefined && cond.hasRetrievedData !== undefined) {
      score += cond.hasRetrievedData === options.hasRetrievedData ? 25 : -25;
    }

    if (options.hasProfile !== undefined && cond.hasProfile !== undefined) {
      score += cond.hasProfile === options.hasProfile ? 12 : -10;
    }

    if (options.hasHistory !== undefined && cond.hasHistory !== undefined) {
      score += cond.hasHistory === options.hasHistory ? 10 : -8;
    }

    if (options.persona && cond.persona) {
      score += cond.persona === options.persona ? 10 : -10;
    }

    if (options.topicTags && options.topicTags.length > 0 && cond.topicTags && cond.topicTags.length > 0) {
      const overlap = cond.topicTags.filter((tag) => options.topicTags!.includes(tag)).length;
      score += overlap * 18;
      if (overlap === 0) score -= 5;
    }

    if (score > bestScore) {
      bestScore = score;
      bestPreset = preset;
    }
  }

  return bestPreset;
}

/**
 * Safely renders a preset template using verified retrieved variables.
 * If ANY required field is empty/missing, marks `complete: false` and refuses to emit
 * unreplaced `{placeholder}` fragments or vague partial strings.
 */
export function renderPresetTemplate(
  preset: ChamAiPreset,
  variables: Record<string, string | undefined> = {},
): RenderedPresetResult {
  const missingFields = preset.requiredFields.filter((field) => {
    const val = variables[field];
    return typeof val !== 'string' || val.trim().length === 0;
  });

  if (missingFields.length > 0) {
    return {
      text: '',
      missingFields,
      complete: false,
    };
  }

  const rendered = preset.template
    .replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, key: string) => {
      const val = variables[key];
      return typeof val === 'string' ? val.trim() : '';
    })
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return {
    text: rendered,
    missingFields: [],
    complete: true,
  };
}
