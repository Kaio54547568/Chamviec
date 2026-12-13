import type { LabId, LabMetadata } from '../types/index.ts';
import {
  EXTENDED_LAB_ACCENTS,
  EXTENDED_LAB_GROUP_MAP,
  EXTENDED_LAB_METADATA,
} from './extendedLabs.ts';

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
    labId: 'robotics_automation',
    title: 'Cánh tay Robot 6 trục & Băng tải Tự động',
    titleEn: '6-Axis Robotics & Automated Sorting',
    shortTitle: 'Robot & Tự động hóa',
    shortTitleEn: 'Robotics & Automation',
    subtitle:
      'Hiệu chỉnh cảm biến quang, dạy điểm quỹ đạo Pick → Place và chạy chu kỳ phân loại sản phẩm trên cánh tay robot 6 trục.',
    subtitleEn:
      'Calibrate optical sensors, teach Pick-to-Place waypoints, and run automated sorting cycles on a 6-axis industrial robot arm.',
    careerIds: [
      'ky-su-robot-va-canh-tay-may',
      'ky-su-co-dien-tu-tu-dong-hoa',
      'ky-su-xe-tu-hanh-adas',
      'ky-su-tu-dong-hoa-trung-tam-phan-loai',
    ],
    thumbnail: '/assets/labs/robotics.webp',
    thumbnailAlt: 'Cánh tay robot công nghiệp 6 trục phân loại sản phẩm trên băng tải cảm biến quang 3D',
    status: 'available',
    category: 'Robot & Tự động hóa',
    categoryEn: 'Robotics & Automation',
    estimatedMinutes: 10,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô hình giáo dục minh họa quỹ đạo và cảm biến robot công nghiệp — KHÔNG thay thế quy trình an toàn vùng làm việc robot (ISO 10218) tại nhà máy thực tế.',
    safetyNoteEn:
      'Educational industrial robotics trajectory simulation — NOT a substitute for factory robot-cell safety training (ISO 10218).',
    assumptionsNote:
      'Đơn giản hóa động học ngược 6 trục, tốc độ băng tải và tín hiệu cảm biến quang phục vụ trải nghiệm phân loại tự động cho học sinh THPT.',
    assumptionsNoteEn:
      'Simplifies 6-axis inverse kinematics, conveyor throughput, and optical-sensor calibration for high-school career exploration.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (Industrial Robotics & Automation)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'medical_clinical',
    title: 'Phòng Lâm sàng & Giám sát Sinh hiệu',
    titleEn: 'Clinical Bay & Vital Signs Monitoring',
    shortTitle: 'Y tế & Lâm sàng',
    shortTitleEn: 'Clinical Healthcare',
    subtitle:
      'Đọc monitor ECG/SpO2, phát hiện cảnh báo tụt oxy và tắc bơm truyền dịch mô phỏng theo thứ tự ưu tiên lâm sàng.',
    subtitleEn:
      'Read simulated ECG/SpO2 monitors, spot low-oxygen and IV pump occlusion alerts, and follow clinical escalation steps.',
    careerIds: [
      'bac-si-da-khoa-noi-khoa',
      'bac-si-ngoai-khoa-phau-thuat',
      'dieu-duong-vien-cap-cuu',
      'bac-si-nhi-khoa',
      'ky-thuat-vien-phuc-hoi-chuc-nang',
    ],
    thumbnail: '/assets/labs/medical.webp',
    thumbnailAlt: 'Phòng lâm sàng bệnh viện với giường bệnh, monitor sinh hiệu ECG/SpO2 và bơm truyền dịch 3D',
    status: 'available',
    category: 'Y tế & Chăm sóc sức khỏe',
    categoryEn: 'Healthcare & Clinical',
    estimatedMinutes: 10,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô hình giáo dục hướng nghiệp — KHÔNG phải hướng dẫn chẩn đoán, xử trí cấp cứu hay điều trị y tế thực tế.',
    safetyNoteEn:
      'Educational career-exploration simulation — NOT clinical diagnosis, emergency protocol, or medical treatment instructions.',
    assumptionsNote:
      'Các chỉ số ECG, SpO2 (%), nhịp tim (bpm), huyết áp và lưu lượng oxy/truyền dịch được mô phỏng định tính giúp học sinh hiểu quy trình phối hợp lâm sàng.',
    assumptionsNoteEn:
      'Simulated ECG, SpO2 (%), heart rate (bpm), blood pressure, and flow values illustrate clinical monitoring workflows only.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (Clinical Monitoring & Nursing)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'network_cybersec',
    title: 'Trung tâm Giám sát An ninh mạng (SOC)',
    titleEn: 'Network & SOC Cybersecurity Room',
    shortTitle: 'An ninh mạng & SOC',
    shortTitleEn: 'Network & Cybersec',
    subtitle:
      'Truy vết luồng DDoS/quét cổng trên tủ rack 42U, cấu hình tường lửa giới hạn tốc độ và cách ly VLAN nghi ngờ.',
    subtitleEn:
      'Trace DDoS/port-scan bursts across 42U server racks, apply firewall rate limits, and isolate suspicious VLANs.',
    careerIds: [
      'ky-su-giam-sat-soc-an-ninh-mang',
      'chuyen-gia-kiem-thu-xam-nhap-hacker-mu-trang',
      'ky-su-bao-mat-dam-may-cloud-security',
      'chuyen-gia-dieu-tra-dau-vet-so-forensics',
      'quan-tri-vien-he-thong-mang-network-admin',
      'ky-su-devsecops',
    ],
    thumbnail: '/assets/labs/network-soc.webp',
    thumbnailAlt: 'Phòng máy chủ SOC với tủ rack 42U, tường lửa phần cứng và luồng gói tin quang 3D',
    status: 'available',
    category: 'An toàn thông tin & Mạng',
    categoryEn: 'Cybersecurity & Networks',
    estimatedMinutes: 10,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô hình vận hành phòng thủ mạng giáo dục — KHÔNG cung cấp công cụ hay hướng dẫn tấn công xâm nhập hệ thống thực tế.',
    safetyNoteEn:
      'Defensive network operations educational model — provides NO offensive hacking instructions or exploitation tools.',
    assumptionsNote:
      'Mô phỏng độ trễ (ms), tải CPU switch, lưu lượng gói tin và cơ chế tường lửa giới hạn tốc độ / cách ly VLAN ở mức trực quan giáo dục.',
    assumptionsNoteEn:
      'Visualizes simulated latency (ms), switch CPU load, packet traffic, and firewall rate-limiting / VLAN isolation for learning.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (Network Defense & SOC)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'smart_logistics',
    title: 'Kho vận Thông minh & Điều phối AGV',
    titleEn: 'Smart Warehouse & AGV Fulfillment',
    shortTitle: 'Kho vận & Logistics',
    shortTitleEn: 'Smart Logistics',
    subtitle:
      'Phân luồng xe tự hành AGV, mở làn xuất nhanh cho đơn gấp và cân bằng tốc độ băng tải đóng gói hết dồn ứ.',
    subtitleEn:
      'Route autonomous AGV carts, open express outbound lanes, and balance packing conveyor throughput to clear bottlenecks.',
    careerIds: [
      'quan-ly-kho-van-thong-minh',
      'ky-su-tu-dong-hoa-trung-tam-phan-loai',
      'chuyen-vien-dieu-phoi-van-tai-da-phuong-thuc',
      'chuyen-vien-ke-hoach-chuoi-cung-ung',
      'dieu-do-cang-bien-container',
    ],
    thumbnail: '/assets/labs/logistics.webp',
    thumbnailAlt: 'Kho vận thông minh với giá kệ pallet, xe tự hành AGV và khu vực xuất nhập hàng 3D',
    status: 'available',
    category: 'Logistics & Chuỗi cung ứng',
    categoryEn: 'Logistics & Supply Chain',
    estimatedMinutes: 10,
    difficulty: 'co_ban',
    safetyNote:
      'Mô hình điều phối luồng hàng giáo dục — kho thực tế cần quy định an toàn giao thông nội bộ cho xe nâng và xe tự hành AGV.',
    safetyNoteEn:
      'Educational warehouse flow simulation — real fulfillment centers enforce strict forklift and AGV aisle safety zones.',
    assumptionsNote:
      'Mô phỏng thông lượng đơn/giờ, độ trễ làn xuất hàng và tốc độ băng tải đóng gói nhằm minh họa bài toán giải tỏa nút thắt cổ chai logistics.',
    assumptionsNoteEn:
      'Models simulated orders/hour throughput, outbound dock queues, and packing-conveyor balance to demonstrate bottleneck optimization.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (Smart Warehouse & Supply Chain)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'media_studio',
    title: 'Phim trường & Ánh sáng Studio 3 điểm',
    titleEn: 'Film Studio & 3-Point Lighting',
    shortTitle: 'Phim trường & Truyền thông',
    shortTitleEn: 'Media Studio',
    subtitle:
      'Cân chỉnh đèn Key, Fill, Rim Light, nhiệt độ màu Kelvin và góc máy quay để xử lý cảnh ngược sáng đạt chuẩn phát sóng.',
    subtitleEn:
      'Balance Key, Fill, and Rim studio lights, Kelvin color temperature, and camera framing to fix backlit shots.',
    careerIds: [
      'nha-san-xuat-video-podcast',
      'nguoi-sang-tao-noi-dung-da-nen-tang',
      'dao-dien-nghe-thuat-art-director',
      'chuyen-vien-to-chuc-su-kien-truyen-thong',
      'hoa-si-dien-hoat-2d-3d',
    ],
    thumbnail: '/assets/labs/media-studio.webp',
    thumbnailAlt: 'Phim trường 3D với bàn dẫn chương trình, hệ đèn Key/Fill/Rim Light và máy quay trên ray trượt',
    status: 'available',
    category: 'Truyền thông & Sáng tạo',
    categoryEn: 'Media & Creative Studio',
    estimatedMinutes: 8,
    difficulty: 'co_ban',
    safetyNote:
      'Mô hình bố trí ánh sáng và khung hình giáo dục — phim trường thực tế cần đảm bảo an toàn chân đèn, nhiệt đèn và dây nguồn.',
    safetyNoteEn:
      'Educational lighting and framing simulation — real film sets require stand ballast, cable management, and lamp-heat safety.',
    assumptionsNote:
      'Các thông số độ sáng EV, tỷ lệ tương phản Key:Fill và nhiệt độ màu 3200K–6500K được chuẩn hóa trực quan cho việc học thiết lập ánh sáng 3 điểm.',
    assumptionsNoteEn:
      'Exposure EV, Key:Fill contrast ratio, and 3200K–6500K color temperature readouts are simplified for learning 3-point studio lighting.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (Film Lighting & Media Production)',
      checkedAt: '2026-12-06',
      verificationStatus: 'editorial_curated',
      scope: 'High school career exploration — simplified educational model',
    },
  },
  {
    labId: 'civil_bridge',
    title: 'Kỹ thuật Xây dựng & Kết cấu Cầu thép',
    titleEn: 'Civil Engineering & Steel Bridge Truss',
    shortTitle: 'Xây dựng & Kết cấu cầu',
    shortTitleEn: 'Civil & Bridge',
    subtitle:
      'Chạy xe tải kiểm định 30 tấn qua cầu, đọc bản đồ màu ứng suất – độ võng và chọn hệ giàn Warren/Pratt đạt hệ số an toàn.',
    subtitleEn:
      'Run a 30-ton test truck across a steel bridge, read live stress/deflection maps, and size Warren/Pratt trusses safely.',
    careerIds: [
      'ky-su-ket-cau-cong-trinh',
      'ky-su-ha-tang-giao-thong-cau-duong',
      'ky-su-giam-sat-thi-cong',
      'ky-su-cong-trinh-ngam-metro',
      'quan-ly-du-an-xay-dung',
    ],
    thumbnail: '/assets/labs/civil-bridge.webp',
    thumbnailAlt: 'Cầu giàn thép bắc qua hẻm sông với bản đồ màu ứng suất kết cấu và xe tải thử tải 3D',
    status: 'available',
    category: 'Xây dựng & Kết cấu hạ tầng',
    categoryEn: 'Civil & Structural Engineering',
    estimatedMinutes: 10,
    difficulty: 'trung_binh',
    safetyNote:
      'Mô hình cơ học kết cấu trực quan giáo dục — KHÔNG thay thế phần mềm phân tích phần tử hữu hạn hay tính toán thiết kế cầu thật.',
    safetyNoteEn:
      'Simplified educational structural visualization — NOT finite-element analysis or real civil bridge design software.',
    assumptionsNote:
      'Mô phỏng tải trọng xe kiểm định 30 tấn giả lập, ứng suất tương đối trên thanh giàn, độ võng (mm giả lập) và ngân sách so sánh giữa dầm đơn, giàn Warren và giàn Pratt.',
    assumptionsNoteEn:
      'Models a simulated 30-ton test truck, relative truss-member stress, approximate deflection (mm), and cost trade-offs across Beam, Warren, and Pratt designs.',
    licenseNote: 'CHẠM VIỆC procedural Three.js scene & original studio thumbnail (internal project asset).',
    provenance: {
      source: 'CHẠM VIỆC Studio Curriculum (Civil & Bridge Structural Engineering)',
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
  ...EXTENDED_LAB_METADATA,
];

export const LAB_ACCENTS: Record<LabId, string> = {
  ...(EXTENDED_LAB_ACCENTS as Partial<Record<LabId, string>>),
  industrial_electrical: '#f59e0b',
  hvac_thermal: '#38bdf8',
  solar_energy: '#34d399',
  ev_battery_charging: '#60a5fa',
  robotics_automation: '#fb923c',
  medical_clinical: '#f43f5e',
  network_cybersec: '#22d3ee',
  smart_logistics: '#38bdf8',
  media_studio: '#e879f9',
  civil_bridge: '#fbbf24',
  quantum: '#a78bfa',
  semiconductor: '#7dd8d2',
  automotive: '#99c5e5',
  architecture: '#e1bd92',
  agriculture: '#b7d69f',
  circuit: '#f1c88e',
} as Record<LabId, string>;

export type LabGalleryGroupId =
  | 'all'
  | 'energy_electrical'
  | 'tech_robotics'
  | 'healthcare_life'
  | 'civil_architecture'
  | 'operations_creative';

export interface LabGalleryGroupMeta {
  id: LabGalleryGroupId;
  labelVi: string;
  labelEn: string;
  labIds: LabId[];
}

export const LAB_GALLERY_GROUPS: LabGalleryGroupMeta[] = [
  {
    id: 'all',
    labelVi: 'Tất cả',
    labelEn: 'All',
    labIds: LAB_REGISTRY.map((lab) => lab.labId),
  },
  {
    id: 'energy_electrical',
    labelVi: 'Năng lượng, Điện & Môi trường',
    labelEn: 'Energy, Power & Environment',
    labIds: [
      'industrial_electrical',
      'hvac_thermal',
      'solar_energy',
      'ev_battery_charging',
      'circuit',
      ...EXTENDED_LAB_GROUP_MAP.energy_electrical,
    ],
  },
  {
    id: 'tech_robotics',
    labelVi: 'Công nghệ, AI & Robot',
    labelEn: 'Tech, AI & Robotics',
    labIds: [
      'robotics_automation',
      'network_cybersec',
      'quantum',
      'semiconductor',
      'automotive',
      ...EXTENDED_LAB_GROUP_MAP.tech_robotics,
    ],
  },
  {
    id: 'healthcare_life',
    labelVi: 'Y tế, Sinh học & Nông nghiệp',
    labelEn: 'Healthcare, Bio & Agri',
    labIds: [
      'medical_clinical',
      'agriculture',
      ...EXTENDED_LAB_GROUP_MAP.healthcare_life,
    ],
  },
  {
    id: 'civil_architecture',
    labelVi: 'Xây dựng, Đô thị & Thiết kế',
    labelEn: 'Civil, Urban & Design',
    labIds: [
      'civil_bridge',
      'architecture',
      ...EXTENDED_LAB_GROUP_MAP.civil_architecture,
    ],
  },
  {
    id: 'operations_creative',
    labelVi: 'Vận hành, Kinh doanh & Pháp luật',
    labelEn: 'Operations, Business & Law',
    labIds: [
      'smart_logistics',
      'media_studio',
      ...EXTENDED_LAB_GROUP_MAP.operations_creative,
    ],
  },
];

export function getLabGalleryGroup(labId: LabId): Exclude<LabGalleryGroupId, 'all'> {
  const found = LAB_GALLERY_GROUPS.find((g) => g.id !== 'all' && g.labIds.includes(labId));
  return (found?.id as Exclude<LabGalleryGroupId, 'all'>) || 'tech_robotics';
}

/**
 * Explicit primary lab selection for careers associated with multiple 3D labs.
 * Guarantees deterministic launch behavior when a student clicks "Thử phòng 3D" from a career card.
 */
const CAREER_PRIMARY_LAB_OVERRIDE: Record<string, LabId> = {
  'ky-su-van-hanh-bms-toa-nha': 'industrial_electrical',
  'ky-su-ha-tang-lam-mat-trung-tam-du-lieu': 'hvac_thermal',
  'ky-su-quan-ly-nang-luong-cong-trinh-vi-luoi': 'solar_energy',
  'chuyen-vien-tu-van-cong-trinh-xanh-leed': 'solar_energy',
  'ky-su-robot-va-canh-tay-may': 'robotics_automation',
  'ky-su-co-dien-tu-tu-dong-hoa': 'robotics_automation',
  'ky-su-tu-dong-hoa-trung-tam-phan-loai': 'smart_logistics',
  'ky-su-xe-tu-hanh-adas': 'adas_autonomous_rig',
};

let LAB_BY_ID = new Map<LabId, LabMetadata>(LAB_REGISTRY.map((lab) => [lab.labId, lab]));

export const ALL_LAB_IDS: LabId[] = LAB_REGISTRY.map((lab) => lab.labId);

export function replaceLabRegistry(labs: LabMetadata[]): void {
  if (!Array.isArray(labs) || !labs.length) return;
  LAB_REGISTRY.splice(0, LAB_REGISTRY.length, ...labs);
  LAB_BY_ID = new Map<LabId, LabMetadata>(LAB_REGISTRY.map((lab) => [lab.labId, lab]));
  ALL_LAB_IDS.splice(0, ALL_LAB_IDS.length, ...LAB_REGISTRY.map((lab) => lab.labId));
  const allGroup = LAB_GALLERY_GROUPS.find((g) => g.id === 'all');
  if (allGroup) {
    allGroup.labIds = LAB_REGISTRY.map((lab) => lab.labId);
  }
}

export function replaceLabGalleryGroups(groups: LabGalleryGroupMeta[]): void {
  if (!Array.isArray(groups) || !groups.length) return;
  LAB_GALLERY_GROUPS.splice(0, LAB_GALLERY_GROUPS.length, ...groups);
}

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
