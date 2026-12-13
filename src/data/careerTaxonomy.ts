import type { CareerGroupTaxonomyItem, DataProvenance } from '../types/index.ts';

/**
 * Editorial career navigation taxonomy for CHẠM VIỆC.
 * Explicitly separated from official MOET higher-education fields (Circular 09/2022/TT-BGDĐT).
 */
export const CAREER_TAXONOMY_META: {
  taxonomyKind: 'editorial_navigation';
  version: string;
  noteVi: string;
  noteEn: string;
  provenance: DataProvenance;
} = {
  taxonomyKind: 'editorial_navigation',
  version: '2026.12',
  noteVi:
    'Hệ thống phân nhóm điều hướng kho nghề nghiệp do CHẠM VIỆC biên tập nhằm giúp học sinh THPT duyệt nghề theo bối cảnh công việc thực tế. Đây không phải danh mục ngành đào tạo chính thức của Bộ GD&ĐT.',
  noteEn:
    'Editorial career navigation clusters curated by CHẠM VIỆC to help high school students browse professions by real-world work context. Distinct from official MOET higher-education fields.',
  provenance: {
    source: 'CHẠM VIỆC Editorial Career Navigation Taxonomy',
    checkedAt: '2026-12-06',
    verificationStatus: 'editorial_curated',
    scope: 'Career directory filtering & discovery across Vietnam high-school guidance catalog',
    notes: 'Reconciled against all group IDs present in CAREERS_DATA and legacy UI filter keys.',
  },
};

export const CAREER_TAXONOMY_GROUPS: CareerGroupTaxonomyItem[] = [
  {
    id: 'dien-nhiet-hvac',
    labelVi: 'Điện công nghiệp, Nhiệt lạnh & Hệ thống công trình',
    labelEn: 'Industrial Electrical, Thermal & HVAC Systems',
    shortLabelVi: 'Điện & Nhiệt lạnh',
    shortLabelEn: 'Electrical & HVAC',
    descriptionVi:
      'Điện công nghiệp, tủ điều khiển, nhiệt lạnh HVAC, kho lạnh, vận hành tòa nhà BMS và hạ tầng làm mát trung tâm dữ liệu.',
    descriptionEn:
      'Industrial power & control panels, HVAC thermal engineering, cold-chain refrigeration, BMS operations, and data center cooling.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Zap',
    accentColor: '#D97706',
    aliases: [
      'dien',
      'dien cong nghiep',
      'tu dien',
      'nhiet',
      'nhiet lanh',
      'hvac',
      'bms',
      'kho lanh',
      'lam mat trung tam du lieu',
      'data center cooling',
      'he thong dien',
    ],
    priorityTheme: true,
  },
  {
    id: 'nang-luong-moi-truong',
    labelVi: 'Năng lượng, Kiểm toán Năng lượng & Môi trường',
    labelEn: 'Energy, Energy Audit & Environment',
    shortLabelVi: 'Năng lượng & Môi trường',
    shortLabelEn: 'Energy & Environment',
    descriptionVi:
      'Điện mặt trời, năng lượng tái tạo, vi lưới, kiểm toán và quản lý năng lượng công trình, bảo vệ môi trường và khí hậu.',
    descriptionEn:
      'Solar PV, renewable energy, microgrids, energy auditing & building energy management, environment, and climate resilience.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Sun',
    accentColor: '#059669',
    aliases: [
      'nang luong',
      'nang luong tai tao',
      'dien mat troi',
      'solar',
      'kiem toan nang luong',
      'quan ly nang luong',
      'vi luoi',
      'moi truong',
      'esg',
      'khi hau',
    ],
    legacyGroupIds: ['nang-luong-moi-truong'],
    priorityTheme: true,
  },
  {
    id: 'o-to-robot',
    labelVi: 'Ô tô, Xe điện, Cơ điện tử & Robot',
    labelEn: 'Automotive, EV, Mechatronics & Robotics',
    shortLabelVi: 'Ô tô, EV & Robot',
    shortLabelEn: 'Auto, EV & Robotics',
    descriptionVi:
      'Kỹ thuật ô tô, pin và trạm sạc xe điện, cơ điện tử, tự động hóa nhà máy và robot công nghiệp.',
    descriptionEn:
      'Automotive diagnostics, EV battery & charging infrastructure, mechatronics, factory automation, and industrial robotics.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Bot',
    accentColor: '#2563EB',
    aliases: [
      'o to',
      'xe dien',
      'ev',
      'pin xe dien',
      'tram sac',
      'co dien tu',
      'tu dong hoa',
      'robot',
      'co khi',
      'che tao',
    ],
    legacyGroupIds: ['ky-thuat-che-tao'],
    priorityTheme: true,
  },
  {
    id: 'phan-mem-ai',
    labelVi: 'Phần mềm, Trí tuệ nhân tạo & Dữ liệu',
    labelEn: 'Software, AI & Data',
    shortLabelVi: 'Phần mềm & AI',
    shortLabelEn: 'Software & AI',
    descriptionVi:
      'Phát triển phần mềm, khoa học dữ liệu, học máy, điện toán đám mây và điện toán lượng tử.',
    descriptionEn:
      'Software engineering, data science, machine learning, cloud platforms, and quantum computing.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Cpu',
    accentColor: '#4F46E5',
    aliases: ['cntt', 'it', 'phan mem', 'lap trinh', 'ai', 'tri tue nhan tao', 'du lieu', 'data', 'luong tu', 'quantum'],
    legacyGroupIds: ['cong-nghe-thong-tin'],
  },
  {
    id: 'ban-dan',
    labelVi: 'Bán dẫn, Vi mạch & Phần cứng',
    labelEn: 'Semiconductors, IC Design & Hardware',
    shortLabelVi: 'Bán dẫn & Vi mạch',
    shortLabelEn: 'Semiconductors & IC',
    descriptionVi:
      'Thiết kế vi mạch RTL, kiểm thử chip, layout vật lý, đóng gói OSAT, phần cứng nhúng và phần cứng lượng tử.',
    descriptionEn:
      'RTL IC design, chip verification, physical layout, OSAT packaging/testing, embedded hardware, and quantum hardware.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Microchip',
    accentColor: '#7C3AED',
    aliases: ['ban dan', 'vi mach', 'chip', 'ic', 'phan cung', 'dien tu', 'vien thong', 'mach dien'],
    legacyGroupIds: ['dien-tu-ban-dan'],
  },
  {
    id: 'an-toan-thong-tin',
    labelVi: 'An toàn thông tin & Mạng máy tính',
    labelEn: 'Cybersecurity & Computer Networks',
    shortLabelVi: 'An toàn thông tin',
    shortLabelEn: 'Cybersecurity',
    descriptionVi:
      'Phòng thủ mạng, kiểm thử xâm nhập, vận hành SOC, mật mã học và an ninh hậu lượng tử.',
    descriptionEn:
      'Network defense, penetration testing, SOC operations, cryptography, and post-quantum security.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'ShieldCheck',
    accentColor: '#0F766E',
    aliases: ['an ninh mang', 'an toan thong tin', 'cybersecurity', 'soc', 'pentest', 'mat ma', 'mang may tinh'],
    legacyGroupIds: ['an-ninh-cong-nghe'],
  },
  {
    id: 'xay-dung',
    labelVi: 'Xây dựng & Hạ tầng kỹ thuật',
    labelEn: 'Civil Engineering & Infrastructure',
    shortLabelVi: 'Xây dựng & Hạ tầng',
    shortLabelEn: 'Construction',
    descriptionVi:
      'Kết cấu công trình, cầu đường, quản lý dự án xây dựng, BIM và hạ tầng giao thông đô thị.',
    descriptionEn:
      'Structural engineering, roads & bridges, construction management, BIM, and urban civil infrastructure.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'HardHat',
    accentColor: '#B45309',
    aliases: ['xay dung', 'ket cau', 'cau duong', 'ha tang', 'bim', 'cong trinh'],
    legacyGroupIds: ['xay-dung-kien-truc'],
  },
  {
    id: 'kien-truc-noi-that',
    labelVi: 'Kiến trúc, Quy hoạch & Nội thất',
    labelEn: 'Architecture, Urban Planning & Interior Design',
    shortLabelVi: 'Kiến trúc & Nội thất',
    shortLabelEn: 'Architecture',
    descriptionVi:
      'Thiết kế kiến trúc công trình, quy hoạch đô thị, cảnh quan và không gian nội thất.',
    descriptionEn:
      'Architectural design, urban planning, landscape architecture, and interior spatial design.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Compass',
    accentColor: '#9A3412',
    aliases: ['kien truc', 'noi that', 'quy hoach', 'canh quan', 'do thi'],
  },
  {
    id: 'nong-nghiep',
    labelVi: 'Nông nghiệp Công nghệ cao & Thủy sản',
    labelEn: 'High-Tech Agriculture & Fisheries',
    shortLabelVi: 'Nông nghiệp CNC',
    shortLabelEn: 'AgriTech',
    descriptionVi:
      'Canh tác nhà màng IoT, thủy canh, chọn tạo giống, chăn nuôi công nghệ cao và nuôi trồng thủy sản.',
    descriptionEn:
      'IoT greenhouses, hydroponics, crop breeding, smart livestock, and sustainable aquaculture.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Sprout',
    accentColor: '#15803D',
    aliases: ['nong nghiep', 'lam nghiep', 'thuy san', 'nha mang', 'thuy canh', 'nong nghiep cong nghe cao'],
    legacyGroupIds: ['nong-lam-thuy-san'],
  },
  {
    id: 'y-te',
    labelVi: 'Y tế, Chăm sóc Sức khỏe & Phục hồi',
    labelEn: 'Medicine, Healthcare & Rehabilitation',
    shortLabelVi: 'Y tế & Sức khỏe',
    shortLabelEn: 'Healthcare',
    descriptionVi:
      'Bác sĩ lâm sàng, điều dưỡng, chẩn đoán hình ảnh, phục hồi chức năng và y học dự phòng.',
    descriptionEn:
      'Clinical medicine, nursing, diagnostic imaging, physical rehabilitation, and preventive healthcare.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'HeartPulse',
    accentColor: '#DC2626',
    aliases: ['y khoa', 'y te', 'bac si', 'dieu duong', 'suc khoe', 'benh vien', 'phuc hoi'],
    legacyGroupIds: ['y-khoa-suc-khoe', 'the-thao-suc-khoe'],
  },
  {
    id: 'duoc-sinh-hoc',
    labelVi: 'Dược phẩm & Công nghệ Sinh học',
    labelEn: 'Pharmacy & Biotechnology',
    shortLabelVi: 'Dược & Sinh học',
    shortLabelEn: 'Pharma & Biotech',
    descriptionVi:
      'Dược lâm sàng, bào chế thuốc, kiểm nghiệm dược phẩm, công nghệ sinh học y sinh và khoa học sự sống.',
    descriptionEn:
      'Clinical pharmacy, pharmaceutics, drug QA/QC, biomedical biotechnology, and life sciences.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'FlaskConical',
    accentColor: '#0D9488',
    aliases: ['duoc', 'duoc pham', 'sinh hoc', 'cong nghe sinh hoc', 'biotech', 'khoa hoc tu nhien'],
    legacyGroupIds: ['khoa-hoc-tu-nhien'],
  },
  {
    id: 'tai-chinh-ngan-hang',
    labelVi: 'Tài chính, Ngân hàng & Fintech',
    labelEn: 'Finance, Banking & Fintech',
    shortLabelVi: 'Tài chính & Ngân hàng',
    shortLabelEn: 'Finance & Banking',
    descriptionVi:
      'Phân tích tài chính, ngân hàng, kế toán - kiểm toán, quản trị rủi ro và công nghệ tài chính.',
    descriptionEn:
      'Financial analysis, banking, accounting & auditing, risk management, and financial technology.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Landmark',
    accentColor: '#0284C7',
    aliases: ['tai chinh', 'ngan hang', 'ke toan', 'kiem toan', 'fintech', 'kinh te', 'chung khoan'],
    legacyGroupIds: ['kinh-te-tai-chinh'],
  },
  {
    id: 'thuong-mai-dien-tu',
    labelVi: 'Thương mại điện tử & Kinh doanh hiện đại',
    labelEn: 'E-Commerce & Modern Retail Business',
    shortLabelVi: 'TMĐT & Kinh doanh',
    shortLabelEn: 'E-Commerce & Retail',
    descriptionVi:
      'Vận hành sàn thương mại điện tử, bán lẻ đa kênh, phân tích kinh doanh và phát triển sản phẩm.',
    descriptionEn:
      'E-commerce marketplace operations, omnichannel retail, commercial analytics, and business development.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'ShoppingBag',
    accentColor: '#EA580C',
    aliases: ['thuong mai dien tu', 'tmdt', 'kinh doanh', 'ban le', 'quan tri kinh doanh', 'ecommerce'],
    legacyGroupIds: ['kinh-doanh-thuong-mai'],
  },
  {
    id: 'logistics',
    labelVi: 'Logistics, Chuỗi cung ứng & Ngoại thương',
    labelEn: 'Logistics, Supply Chain & Foreign Trade',
    shortLabelVi: 'Logistics & Chuỗi cung ứng',
    shortLabelEn: 'Logistics',
    descriptionVi:
      'Quản trị kho vận, giao nhận quốc tế, hải quan, cảng biển và điều phối chuỗi cung ứng.',
    descriptionEn:
      'Warehousing, international freight forwarding, customs operations, port logistics, and supply chain planning.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Truck',
    accentColor: '#0369A1',
    aliases: ['logistics', 'chuoi cung ung', 'xuat nhap khau', 'ngoai thuong', 'van tai', 'cang bien'],
    legacyGroupIds: ['logistics-chuoi-cung-ung'],
  },
  {
    id: 'truyen-thong-marketing',
    labelVi: 'Truyền thông, Marketing & Báo chí',
    labelEn: 'Media, Marketing & Journalism',
    shortLabelVi: 'Truyền thông & Marketing',
    shortLabelEn: 'Media & Marketing',
    descriptionVi:
      'Tiếp thị số, quản trị thương hiệu, quan hệ công chúng, báo chí và sản xuất nội dung đa nền tảng.',
    descriptionEn:
      'Digital marketing, brand management, public relations, journalism, and multi-platform content production.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Megaphone',
    accentColor: '#DB2777',
    aliases: ['marketing', 'truyen thong', 'bao chi', 'pr', 'content', 'quang cao', 'digital marketing'],
    legacyGroupIds: ['truyen-thong-bao-chi'],
  },
  {
    id: 'thiet-ke-my-thuat',
    labelVi: 'Thiết kế, Mỹ thuật & Sáng tạo Số',
    labelEn: 'Design, Fine Arts & Digital Creativity',
    shortLabelVi: 'Thiết kế & Mỹ thuật',
    shortLabelEn: 'Design & Arts',
    descriptionVi:
      'Thiết kế đồ họa, UI/UX, hoạt hình 2D/3D, thiết kế thời trang và nghệ thuật thị giác.',
    descriptionEn:
      'Graphic design, UI/UX, 2D/3D animation, fashion design, and visual arts.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Palette',
    accentColor: '#9333EA',
    aliases: ['thiet ke', 'ui', 'ux', 'do hoa', 'my thuat', 'nghe thuat', 'thoi trang', 'sang tao'],
    legacyGroupIds: ['nghe-thuat-thiet-ke'],
  },
  {
    id: 'ngon-ngu',
    labelVi: 'Ngôn ngữ & Giao tiếp Quốc tế',
    labelEn: 'Languages & International Communication',
    shortLabelVi: 'Ngôn ngữ & Quốc tế',
    shortLabelEn: 'Languages',
    descriptionVi:
      'Biên - phiên dịch hội nghị, ngôn ngữ thương mại, quan hệ quốc tế và giao tiếp liên văn hóa.',
    descriptionEn:
      'Conference interpreting, translation, business languages, international relations, and intercultural work.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Globe',
    accentColor: '#0891B2',
    aliases: ['ngon ngu', 'phien dich', 'bien dich', 'tieng anh', 'tieng trung', 'tieng nhat', 'tieng han', 'quoc te'],
    legacyGroupIds: ['ngon-ngu-quoc-te'],
  },
  {
    id: 'giao-duc',
    labelVi: 'Giáo dục, Sư phạm & Đào tạo',
    labelEn: 'Education, Pedagogy & Training',
    shortLabelVi: 'Giáo dục & Sư phạm',
    shortLabelEn: 'Education',
    descriptionVi:
      'Giảng dạy phổ thông, thiết kế chương trình học, công nghệ giáo dục (EdTech) và phát triển năng lực.',
    descriptionEn:
      'K-12 teaching, instructional design, educational technology (EdTech), and learning development.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'GraduationCap',
    accentColor: '#1D4ED8',
    aliases: ['giao duc', 'su pham', 'giao vien', 'giang vien', 'dao tao', 'edtech'],
    legacyGroupIds: ['giao-duc-su-pham'],
  },
  {
    id: 'luat-chinh-sach',
    labelVi: 'Luật học, Pháp chế & Chính sách công',
    labelEn: 'Law, Legal Compliance & Public Policy',
    shortLabelVi: 'Luật & Chính sách',
    shortLabelEn: 'Law & Policy',
    descriptionVi:
      'Luật sư tranh tụng, pháp chế doanh nghiệp, quản lý nhà nước, sở hữu trí tuệ và phân tích chính sách.',
    descriptionEn:
      'Litigation, corporate legal counsel, public administration, intellectual property, and policy analysis.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Scale',
    accentColor: '#475569',
    aliases: ['luat', 'phap ly', 'phap che', 'luat su', 'chinh sach', 'quan ly nha nuoc'],
    legacyGroupIds: ['luat-chinh-tri'],
  },
  {
    id: 'tam-ly-xa-hoi',
    labelVi: 'Tâm lý học, Công tác Xã hội & Cộng đồng',
    labelEn: 'Psychology, Social Work & Community Services',
    shortLabelVi: 'Tâm lý & Xã hội',
    shortLabelEn: 'Psychology & Social',
    descriptionVi:
      'Tham vấn tâm lý học đường, tâm lý tổ chức, công tác xã hội và phát triển cộng đồng bền vững.',
    descriptionEn:
      'School counseling, organizational psychology, social work, and community development.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Users',
    accentColor: '#BE185D',
    aliases: ['tam ly', 'cong tac xa hoi', 'xa hoi', 'nhan van', 'cong dong', 'tham van'],
    legacyGroupIds: ['khoa-hoc-xa-hoi'],
  },
  {
    id: 'du-lich-am-thuc',
    labelVi: 'Du lịch, Khách sạn & Ẩm thực',
    labelEn: 'Tourism, Hospitality & Culinary Arts',
    shortLabelVi: 'Du lịch & Khách sạn',
    shortLabelEn: 'Hospitality',
    descriptionVi:
      'Điều hành tour lữ hành, quản trị khách sạn - khu nghỉ dưỡng, tổ chức sự kiện và nghệ thuật ẩm thực.',
    descriptionEn:
      'Tour operations, hotel & resort management, event management, and culinary arts.',
    taxonomyKind: 'editorial_navigation',
    iconName: 'Utensils',
    accentColor: '#CA8A04',
    aliases: ['du lich', 'khach san', 'nha hang', 'am thuc', 'lu hanh', 'su kien', 'hospitality'],
    legacyGroupIds: ['du-lich-khach-san'],
  },
];

const GROUP_BY_ID = new Map<string, CareerGroupTaxonomyItem>();
const LEGACY_TO_CANONICAL_GROUP = new Map<string, string>();

for (const item of CAREER_TAXONOMY_GROUPS) {
  GROUP_BY_ID.set(item.id, item);
  LEGACY_TO_CANONICAL_GROUP.set(item.id, item.id);
  for (const legacyId of item.legacyGroupIds ?? []) {
    LEGACY_TO_CANONICAL_GROUP.set(legacyId, item.id);
  }
}

export const VALID_CAREER_GROUP_IDS = new Set<string>(CAREER_TAXONOMY_GROUPS.map((g) => g.id));

export function replaceCareerTaxonomy(items: CareerGroupTaxonomyItem[]): void {
  if (!Array.isArray(items) || items.length === 0) return;
  CAREER_TAXONOMY_GROUPS.splice(0, CAREER_TAXONOMY_GROUPS.length, ...items);
  GROUP_BY_ID.clear();
  LEGACY_TO_CANONICAL_GROUP.clear();
  VALID_CAREER_GROUP_IDS.clear();
  for (const item of CAREER_TAXONOMY_GROUPS) {
    GROUP_BY_ID.set(item.id, item);
    LEGACY_TO_CANONICAL_GROUP.set(item.id, item.id);
    VALID_CAREER_GROUP_IDS.add(item.id);
    for (const legacyId of item.legacyGroupIds ?? []) {
      LEGACY_TO_CANONICAL_GROUP.set(legacyId, item.id);
    }
  }
}

/**
 * Resolves a career group ID or legacy UI filter ID to a canonical editorial group ID.
 * Returns null if unrecognized (never silently coerces unknown groups to an unrelated category).
 */
export function normalizeCareerGroup(rawGroup: string | undefined | null): string | null {
  if (!rawGroup) return null;
  const trimmed = rawGroup.trim().toLowerCase();
  if (!trimmed || trimmed === 'all') return null;
  return LEGACY_TO_CANONICAL_GROUP.get(trimmed) ?? null;
}

export function getCareerGroupById(groupId: string | undefined | null): CareerGroupTaxonomyItem | undefined {
  const normalized = normalizeCareerGroup(groupId);
  return normalized ? GROUP_BY_ID.get(normalized) : undefined;
}

export function getCareerGroupLabel(
  groupId: string | undefined | null,
  language: 'vi' | 'en' = 'vi',
): string {
  const item = getCareerGroupById(groupId);
  if (!item) return language === 'en' ? 'Uncategorized' : 'Chưa phân nhóm';
  return language === 'en' ? item.labelEn : item.labelVi;
}

export function getCareerFilterGroups(
  careers: { group?: string }[],
  language: 'vi' | 'en' = 'vi',
): Array<{ id: string; label: string; shortLabel: string; count: number; priorityTheme?: boolean }> {
  const counts = new Map<string, number>();
  for (const career of careers) {
    const gid = normalizeCareerGroup(career.group);
    if (gid) counts.set(gid, (counts.get(gid) ?? 0) + 1);
  }
  return CAREER_TAXONOMY_GROUPS.map((item) => ({
    id: item.id,
    label: language === 'en' ? item.labelEn : item.labelVi,
    shortLabel: language === 'en' ? item.shortLabelEn : item.shortLabelVi,
    count: counts.get(item.id) ?? 0,
    priorityTheme: item.priorityTheme,
  }));
}
