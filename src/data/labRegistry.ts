import type { LabId, LabMetadata } from '../types/index.ts';

/**
 * Unified, purely serializable metadata registry for all 3D interactive career studios.
 * Keep React components and lazy loaders strictly separate in `src/components/simulations/labLoaders.ts`
 * so this file can be safely imported by Node scripts, server AI grounding, tests, and catalog sync.
 */
export const LAB_REGISTRY: LabMetadata[] = [
  {
    labId: 'industrial_electrical',
    title: 'Tủ điện công nghiệp & Mạch động lực',
    titleEn: 'Industrial Electrical & Control Panel',
    shortTitle: 'Điện công nghiệp',
    shortTitleEn: 'Industrial Electrical',
    subtitle:
      'Đọc sơ đồ mạch lực 3 pha, đo dòng bằng ampe kìm mô phỏng, chọn ngưỡng bảo vệ MCCB/rơ-le nhiệt và xử lý sự cố quá tải băng tải.',
    subtitleEn:
      'Read 3-phase power schematics, measure branch currents with a simulated clamp meter, size MCCB/overload protection, and resolve a conveyor fault.',
    careerIds: [
      'ky-su-dien-cong-nghiep-tu-dieu-khien',
      'ky-su-co-dien-tu-tu-dong-hoa',
      'ky-su-robot-va-canh-tay-may',
      'ky-su-van-hanh-bms-toa-nha',
      'ky-su-ha-tang-lam-mat-trung-tam-du-lieu',
      'ky-su-quan-ly-nang-luong-cong-trinh-vi-luoi',
    ],
    thumbnail: '/assets/labs/electrical.webp',
    thumbnailAlt: 'Tủ điện công nghiệp 3 pha, khởi động từ, rơ-le nhiệt và băng tải động cơ 3D',
    status: 'available',
    category: 'Điện công nghiệp & Tự động hóa',
    categoryEn: 'Industrial Electrical & Automation',
    estimatedMinutes: 12,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô hình giáo dục mô phỏng ở điện áp 400V 3-pha giả lập — KHÔNG phải hướng dẫn sửa chữa điện thực tế và KHÔNG tự tiếp cận tủ điện đang mang điện ngoài đời thực.',
    safetyNoteEn:
      'Simplified educational simulation of a 400V 3-phase system — NOT real electrical repair instructions. Never touch or open live electrical panels.',
    assumptionsNote:
      'Giả định nguồn 3 pha 400V AC / 50Hz, hệ số công suất động cơ cos φ = 0.85, đặc tính nhảy rơ-le nhiệt được đơn giản hóa cho mục đích học tập.',
    assumptionsNoteEn:
      'Assumes simulated 400V 3-phase 50Hz supply, motor power factor cos φ = 0.85, and simplified thermal overload trip curves for learning.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (Industrial Power & Control)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'hvac_thermal',
    title: 'Hệ thống Nhiệt lạnh & Điều hòa HVAC',
    titleEn: 'HVAC & Thermal Refrigeration Lab',
    shortTitle: 'Nhiệt lạnh & HVAC',
    shortTitleEn: 'HVAC & Thermal',
    subtitle:
      'Truy vết 4 bước chu trình lạnh cắt lớp, đọc cảm biến nhiệt/áp suất/lưu lượng gió, xử lý lọc gió bám bụi và cân bằng tiện nghi với điện năng.',
    subtitleEn:
      'Trace the 4-stage cutaway refrigeration cycle, read temperature/pressure/airflow sensors, fix fouled heat-exchange filters, and balance comfort with kW draw.',
    careerIds: [
      'ky-su-nhiet-lanh-hvac',
      'ky-su-nhiet-cong-nghiep-lo-hoi',
      'ky-thuat-vien-kho-lanh-chuoi-lanh',
      'ky-su-ha-tang-lam-mat-trung-tam-du-lieu',
      'ky-su-van-hanh-bms-toa-nha',
      'chuyen-vien-tu-van-cong-trinh-xanh-leed',
    ],
    thumbnail: '/assets/labs/hvac.webp',
    thumbnailAlt: 'Mô hình cắt lớp máy nén, dàn ngưng, van tiết lưu, dàn lạnh và luồng khí HVAC 3D',
    status: 'available',
    category: 'Nhiệt lạnh & Công trình',
    categoryEn: 'Thermal & HVAC Systems',
    estimatedMinutes: 12,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô hình giáo dục minh họa nguyên lý truyền nhiệt và luồng khí — KHÔNG hướng dẫn nạp môi chất lạnh, hàn ống áp lực hay thao tác thiết bị HVAC thực tế.',
    safetyNoteEn:
      'Educational visualization of heat transfer and airflow — NOT instructions for refrigerant charging, pressurized piping work, or real HVAC servicing.',
    assumptionsNote:
      'Các chỉ số °C, kW, m³/h và áp suất bar mô phỏng sử dụng quan hệ định tính nhất quán cho mục đích trải nghiệm nghề, không thay thế phần mềm tính tải nhiệt chuyên ngành.',
    assumptionsNoteEn:
      'Displayed °C, kW, m³/h, and relative bar values follow a consistent educational model and do not substitute for engineering thermal-load calculations.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (HVAC & Thermal Engineering)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'solar_energy',
    title: 'Điện mặt trời áp mái & Quản lý Năng lượng',
    titleEn: 'Rooftop Solar PV & Energy Management',
    shortTitle: 'Điện mặt trời & Năng lượng',
    shortTitleEn: 'Solar & Energy',
    subtitle:
      'Khảo sát mái nhà có vật cản che bóng, bố trí tấm pin quang điện, chỉnh góc nghiêng/hướng mái theo giờ nắng và cân bằng tải với hệ lưu trữ BESS.',
    subtitleEn:
      'Survey a shaded rooftop, place PV panels outside shadow zones, tune tilt/azimuth across daylight hours, and balance building load with BESS storage.',
    careerIds: [
      'ky-su-dien-mat-troi-va-nang-luong-gio',
      'chuyen-vien-kiem-toan-nang-luong',
      'ky-su-quan-ly-nang-luong-cong-trinh-vi-luoi',
      'chuyen-vien-tu-van-cong-trinh-xanh-leed',
    ],
    thumbnail: '/assets/labs/solar.webp',
    thumbnailAlt: 'Mô hình mái nhà lắp đặt tấm pin mặt trời, biến tần inverter và hệ thống lưu trữ năng lượng 3D',
    status: 'available',
    category: 'Năng lượng tái tạo & Hiệu quả năng lượng',
    categoryEn: 'Renewable Energy & Efficiency',
    estimatedMinutes: 12,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô hình giáo dục khảo sát bố trí và cân bằng tải — KHÔNG thay thế khảo sát kết cấu mái, tính toán an toàn điện một chiều DC cao áp hay thiết kế thi công thật.',
    safetyNoteEn:
      'Educational rooftop layout and load-balance model — NOT a substitute for structural roof surveys, high-voltage DC safety design, or licensed installation.',
    assumptionsNote:
      'Giả định công suất mỗi tấm pin 550 Wp, bức xạ đỉnh chuẩn 1.000 W/m², tổn thất hệ thống 14% và biểu đồ phụ tải công trình giả lập (đơn vị kW, kWh, kWp, m², °).',
    assumptionsNoteEn:
      'Assumes 550 Wp per PV panel, 1,000 W/m² peak reference irradiance, 14% system loss, and a simulated building load curve (units: kW, kWh, kWp, m², °).',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (Solar PV & Building Energy)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'ev_battery_charging',
    title: 'Bộ pin xe điện BMS & Trạm sạc nhanh',
    titleEn: 'EV Battery Pack, BMS & Fast Charging',
    shortTitle: 'Pin & Trạm sạc EV',
    shortTitleEn: 'EV Battery & Charging',
    subtitle:
      'Kiểm tra điện áp/nhiệt độ từng cụm cell trong bộ pin cắt lớp, xử lý mất cân bằng cell & quá nhiệt khi sạc nhanh DC bằng BMS và hệ làm mát chất lỏng.',
    subtitleEn:
      'Inspect cell voltages and temperatures inside a cutaway EV battery pack, resolve cell imbalance and DC fast-charge overheating via BMS balancing and liquid cooling.',
    careerIds: [
      'ky-su-pin-va-tram-sac-xe-dien',
      'ky-su-thiet-ke-o-to-dien',
      'ky-thuat-vien-bao-duong-xe-may-dien',
    ],
    thumbnail: '/assets/labs/ev-battery.webp',
    thumbnailAlt: 'Bộ pin xe điện cắt lớp hiển thị các cụm cell, mạch BMS, tấm làm mát chất lỏng và trụ sạc DC 3D',
    status: 'available',
    category: 'Xe điện, Pin & Hạ tầng sạc',
    categoryEn: 'EV Battery & Charging Infrastructure',
    estimatedMinutes: 12,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô phỏng kỹ thuật giáo dục — KHÔNG hướng dẫn tháo mở, đo kiểm hay tác động trực tiếp lên bộ pin cao áp (400V–800V) và trạm sạc xe điện ngoài thực tế.',
    safetyNoteEn:
      'Educational engineering simulation — NEVER open, probe, or service real high-voltage (400V–800V) EV battery packs or live DC charging equipment.',
    assumptionsNote:
      'Giả lập bộ pin lithium-ion 400V theo cụm cell đại diện với ngưỡng nhiệt an toàn 20–45°C và cơ chế hạ công suất (BMS derating) đơn giản hóa cho học sinh THPT.',
    assumptionsNoteEn:
      'Simulated representative 400V lithium-ion module pack with 20–45°C target thermal window and simplified BMS derating logic for high-school learning.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (EV Battery Systems & Charging)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'quantum',
    title: 'Bên trong máy tính lượng tử',
    titleEn: 'Inside a quantum computer',
    shortTitle: 'Điện toán lượng tử',
    shortTitleEn: 'Quantum Computing',
    subtitle:
      'Hạ nhiệt buồng siêu lạnh xuống 15 mK, bắn xung vi sóng điều khiển Qubit trên cầu Bloch 3D và tạo trạng thái rối lượng tử Bell.',
    subtitleEn:
      'Cool a dilution refrigerator to 15 mK, drive Bloch-sphere qubits with microwave gates and entangle a Bell pair.',
    careerIds: [
      'ky-su-dien-toan-luong-tu',
      'ky-su-phan-cung-luong-tu',
      'chuyen-gia-mat-ma-hau-luong-tu',
    ],
    thumbnail: '/assets/labs/quantum.webp',
    thumbnailAlt: 'Buồng siêu lạnh máy tính lượng tử và quả cầu Bloch Qubit 3D',
    status: 'available',
    category: 'Công nghệ lượng tử',
    categoryEn: 'Quantum Technology',
    estimatedMinutes: 12,
    difficulty: 'nang_cao',
    safetyNote:
      'Mô phỏng trực quan hóa toán học trạng thái 2-qubit và buồng siêu lạnh; chỉ phục vụ mục đích học tập và hướng nghiệp.',
    safetyNoteEn:
      'Educational 2-qubit mathematical and cryostat visualization for learning and career exploration only.',
    assumptionsNote:
      'Mô phỏng lý tưởng hóa cổng lượng tử H, X, Y, Z, T, CNOT và nhiệt độ tầng siêu lạnh 15 mK (bỏ qua nhiễu decoherence phức tạp ở mức vật lý sâu).',
    assumptionsNoteEn:
      'Idealized H, X, Y, Z, T, CNOT gate simulation and 15 mK dilution stage model omitting full hardware decoherence dynamics.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio (Quantum Lab)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'semiconductor',
    title: 'Bên trong một vi mạch',
    titleEn: 'Inside a microchip',
    shortTitle: 'Kỹ thuật bán dẫn',
    shortTitleEn: 'Semiconductors',
    subtitle:
      'Từ phiến silicon đến chip hoàn chỉnh. Căn chỉnh chân tiếp xúc, đặt chip vào socket và kiểm tra bằng đầu dò.',
    subtitleEn:
      'Follow silicon from wafer to packaged chip. Align contact pins, seat the chip and run probe diagnostics.',
    careerIds: [
      'ky-su-thiet-ke-vi-mach-front-end',
      'ky-su-kiem-thu-vi-mach',
      'ky-su-layout-vi-mach',
      'ky-su-dong-goi-va-kiem-tra-ban-dan',
      'ky-su-che-tao-phien-ban-dan',
      'ky-thuat-vien-phong-sach',
    ],
    thumbnail: '/assets/labs/semiconductor.webp',
    thumbnailAlt: 'Phiến wafer silicon và socket kiểm thử vi mạch bán dẫn 3D',
    status: 'available',
    category: 'Kỹ thuật bán dẫn',
    categoryEn: 'Semiconductor Engineering',
    estimatedMinutes: 12,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô hình giáo dục mô phỏng quy trình đóng gói và đo kiểm vi mạch trong phòng sạch; không thay thế quy trình an toàn hóa chất/ESD nhà máy thật.',
    safetyNoteEn:
      'Educational cleanroom IC packaging and testing overview; not real fab chemical or ESD safety training.',
    assumptionsNote:
      'Đơn giản hóa các công đoạn chuỗi giá trị bán dẫn (thiết kế, chế tạo wafer, đóng gói, đo kiểm ATE) để học sinh dễ hình dung.',
    assumptionsNoteEn:
      'Simplifies semiconductor value-chain stages (design, fab, packaging, ATE testing) for student exploration.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio (Semiconductor Lab)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'automotive',
    title: 'Dưới nắp ca-pô',
    titleEn: 'Under the hood',
    shortTitle: 'Chẩn đoán ô tô',
    shortTitleEn: 'Automotive Diagnostics',
    subtitle:
      'Đọc dấu hiệu, tìm nguyên nhân. Khám phá khoang máy, kiểm tra linh kiện và khởi động động cơ sau sửa chữa.',
    subtitleEn:
      'Read the symptoms and find the cause. Inspect engine components and test the engine after servicing.',
    careerIds: [
      'ky-thuat-vien-chan-doan-o-to',
      'ky-su-khi-dong-hoc-va-khung-gam',
      'giam-sat-chat-luong-lap-rap-o-to',
    ],
    thumbnail: '/assets/labs/automotive.webp',
    thumbnailAlt: 'Khoang động cơ ô tô và bảng chẩn đoán kỹ thuật 3D',
    status: 'available',
    category: 'Kỹ thuật ô tô',
    categoryEn: 'Automotive Engineering',
    estimatedMinutes: 12,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô hình chẩn đoán khoang máy cơ bản phục vụ định hướng nghề; thực tế xưởng cần bảo hộ lao động và quy trình khóa an toàn động cơ.',
    safetyNoteEn:
      'Introductory engine-bay diagnostic simulation for career exploration; real workshops require PPE and lockout procedures.',
    assumptionsNote:
      'Tập trung vào khoang động cơ đốt trong và quy trình kiểm tra lỗi linh kiện cơ bản; tách biệt hoàn toàn với phòng 3D Pin & Trạm sạc xe điện.',
    assumptionsNoteEn:
      'Focuses on conventional engine-bay component diagnostics; distinct from the EV Battery & Charging 3D studio.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio (Automotive Lab)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'architecture',
    title: 'Không gian để sống',
    titleEn: 'Spaces for living',
    shortTitle: 'Kiến trúc & Nội thất',
    shortTitleEn: 'Architecture & Design',
    subtitle:
      'Bố trí một ngôi nhà có ánh sáng và nhịp sống riêng. Thử mặt bằng, nội thất và hướng nắng.',
    subtitleEn:
      'Give a home its own light and rhythm. Explore floor plans, furniture layouts and sunlight.',
    careerIds: [
      'kien-truc-su-cong-trinh',
      'nha-thiet-ke-noi-that',
      'chuyen-vien-thiet-ke-chieu-sang',
      'chuyen-vien-tu-van-vi-khi-hau-phong-thuy',
    ],
    thumbnail: '/assets/labs/architecture.webp',
    thumbnailAlt: 'Mô hình bố trí mặt bằng nhà ở, nội thất và hướng nắng 3D',
    status: 'available',
    category: 'Kiến trúc & Thiết kế',
    categoryEn: 'Architecture & Design',
    estimatedMinutes: 10,
    difficulty: 'co_ban',
    safetyNote:
      'Mô phỏng ý tưởng tổ chức không gian và ánh sáng tự nhiên; không thay thế bản vẽ kết cấu và quy chuẩn xây dựng hợp chuẩn.',
    safetyNoteEn:
      'Conceptual space-planning and daylighting exploration; not structural engineering or building-code blueprints.',
    assumptionsNote:
      'Mô phỏng góc chiếu nắng theo thời điểm trong ngày và bố cục nội thất cơ bản trong nhà ở dân dụng.',
    assumptionsNoteEn:
      'Simplified diurnal sun-angle and residential interior layout simulation.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio (Architecture Lab)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'agriculture',
    title: 'Một hệ sinh thái nhỏ',
    titleEn: 'A small ecosystem',
    shortTitle: 'Nông nghiệp thông minh',
    shortTitleEn: 'Smart Agriculture',
    subtitle:
      'Lắng nghe cây qua dữ liệu. Cân bằng ánh sáng, độ ẩm và dinh dưỡng trong nhà kính.',
    subtitleEn:
      'Listen to plants through data. Balance light, moisture and nutrients inside a greenhouse.',
    careerIds: [
      'ky-su-nong-nghiep-nha-kinh',
      'chuyen-vien-dinh-duong-cay-trong-thuy-canh',
    ],
    thumbnail: '/assets/labs/agriculture.webp',
    thumbnailAlt: 'Nhà kính nông nghiệp công nghệ cao với cảm biến ánh sáng và tưới tiêu 3D',
    status: 'available',
    category: 'Nông nghiệp thông minh',
    categoryEn: 'Smart Agriculture',
    estimatedMinutes: 8,
    difficulty: 'co_ban',
    safetyNote:
      'Mô phỏng điều khiển môi trường nhà kính giáo dục; canh tác thực tế cần tuân thủ quy định phân bón và an toàn sinh học.',
    safetyNoteEn:
      'Educational greenhouse telemetry simulation; real farming requires agronomic safety and biosafety standards.',
    assumptionsNote:
      'Mô phỏng mối quan hệ đơn giản giữa ánh sáng, độ ẩm đất/không khí và dinh dưỡng cây trồng trong nhà màng.',
    assumptionsNoteEn:
      'Simplified greenhouse model linking light, moisture, and nutrient levels to plant health.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio (Smart Agriculture Lab)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'circuit',
    title: 'Thắp sáng ý tưởng',
    titleEn: 'Light up an idea',
    shortTitle: 'Mạch điện & Điện tử cơ bản',
    shortTitleEn: 'Basic Circuits & Electronics',
    subtitle:
      'Theo dấu dòng điện trên bàn thực hành. Đóng mạch, điều chỉnh điện áp và quan sát bóng đèn.',
    subtitleEn:
      'Trace current across a workbench. Close the circuit, vary the voltage and observe the bulb.',
    careerIds: [
      'ky-su-thiet-ke-mach-in-pcb',
      'ky-su-phan-mem-nhung',
    ],
    thumbnail: '/assets/labs/circuit.webp',
    thumbnailAlt: 'Bàn thực hành mạch điện tử 12V-24V với nguồn, công tắc và tải bóng đèn 3D',
    status: 'available',
    category: 'Điện tử & Phần cứng',
    categoryEn: 'Electronics & Hardware',
    estimatedMinutes: 6,
    difficulty: 'co_ban',
    safetyNote:
      'Phòng thí nghiệm mạch DC điện áp thấp (6V–24V) mô phỏng cho người mới bắt đầu — KHÔNG dùng cho mạch điện lưới 220V/380V.',
    safetyNoteEn:
      'Beginner low-voltage DC (6V–24V) bench simulation — NOT applicable to 220V/380V mains electricity.',
    assumptionsNote:
      'Mô phỏng định luật Ohm cơ bản trên bàn thí nghiệm điện áp thấp; tách biệt với phòng 3D Điện công nghiệp & Tủ điều khiển.',
    assumptionsNoteEn:
      'Basic Ohm-law low-voltage benchtop model; distinct from the 3-phase Industrial Electrical & Control Panel studio.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio (Circuit Workbench Lab)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
];

export const LAB_ACCENTS: Record<LabId, string> = {
  industrial_electrical: '#f59e0b',
  hvac_thermal: '#38bdf8',
  solar_energy: '#34d399',
  ev_battery_charging: '#60a5fa',
  quantum: '#a78bfa',
  semiconductor: '#7dd8d2',
  automotive: '#99c5e5',
  architecture: '#e1bd92',
  agriculture: '#b7d69f',
  circuit: '#f1c88e',
};

/**
 * Explicit primary lab selection for careers associated with multiple 3D labs.
 * Guarantees deterministic launch behavior when a student clicks "Thử phòng 3D" from a career card.
 */
const CAREER_PRIMARY_LAB_OVERRIDE: Record<string, LabId> = {
  'ky-su-van-hanh-bms-toa-nha': 'industrial_electrical',
  'ky-su-ha-tang-lam-mat-trung-tam-du-lieu': 'hvac_thermal',
  'ky-su-quan-ly-nang-luong-cong-trinh-vi-luoi': 'solar_energy',
  'chuyen-vien-tu-van-cong-trinh-xanh-leed': 'solar_energy',
};

const LAB_BY_ID = new Map<LabId, LabMetadata>(LAB_REGISTRY.map((lab) => [lab.labId, lab]));

export const ALL_LAB_IDS: LabId[] = LAB_REGISTRY.map((lab) => lab.labId);

export function isValidLabId(labId: string | null | undefined): labId is LabId {
  return Boolean(labId && LAB_BY_ID.has(labId as LabId));
}

export function getLabById(labId: string | null | undefined): LabMetadata | undefined {
  if (!labId) return undefined;
  return LAB_BY_ID.get(labId as LabId);
}

export function getAvailableLabs(): LabMetadata[] {
  return LAB_REGISTRY.filter((lab) => lab.status === 'available');
}

export function canOpenLab(labId: string | null | undefined): boolean {
  const lab = getLabById(labId);
  return Boolean(lab && lab.status === 'available');
}

export function getLabsForCareer(careerId: string | null | undefined): LabMetadata[] {
  if (!careerId) return [];
  return LAB_REGISTRY.filter(
    (lab) => lab.status === 'available' && lab.careerIds.includes(careerId),
  );
}

export function getPrimaryLabForCareer(careerId: string | null | undefined): LabMetadata | undefined {
  if (!careerId) return undefined;
  const overrideId = CAREER_PRIMARY_LAB_OVERRIDE[careerId];
  if (overrideId) {
    const preferred = getLabById(overrideId);
    if (preferred && preferred.status === 'available' && preferred.careerIds.includes(careerId)) {
      return preferred;
    }
  }
  return getLabsForCareer(careerId)[0];
}

export function hasAvailable3DLab(careerId: string | null | undefined): boolean {
  return Boolean(getPrimaryLabForCareer(careerId));
}
