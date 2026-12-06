import type { ConsultationExpert } from '../types/index.ts';

/**
 * DEV & TEST ONLY — Clearly labeled fictional fixtures for validating
 * `ExpertCard`, `ExpertDetail`, `ConsultationView`, and publishing filters.
 *
 * NEVER import this file into `ConsultationView.tsx`, `consultation.ts`,
 * or any public production screen.
 */
export const CONSULTATION_FIXTURES_DISCLAIMER =
  'FICTIONAL_TEST_FIXTURES_ONLY — NOT REAL EXPERTS — DO NOT RENDER IN PRODUCTION';

export const FICTIONAL_CONSULTATION_FIXTURES: readonly ConsultationExpert[] = Object.freeze([
  {
    id: 'fixture-expert-complete',
    slug: 'fixture-nguyen-mau-huong-nghiep',
    name: '[MẪU KIỂM THỬ] Nguyễn Minh Mẫu',
    avatarUrl: '/logo.png',
    avatarAlt: 'Ảnh mẫu kiểm thử chuyên gia hướng nghiệp',
    title: 'Cố vấn hướng nghiệp STEM (Hồ sơ mẫu kiểm thử)',
    organization: 'Đơn vị mẫu kiểm thử CHẠM VIỆC',
    specialties: [
      'Điện công nghiệp & Tự động hóa',
      'Kỹ thuật Nhiệt lạnh & HVAC',
      'Lộ trình học nghề & Đại học kỹ thuật',
    ],
    bio: 'Hồ sơ hư cấu dành riêng cho kiểm thử tự động nhằm kiểm tra bố cục thẻ chuyên gia đầy đủ thông tin, hiển thị chứng chỉ xác minh và hộp thoại chi tiết.',
    verifiedCredentials: [
      '[MẪU] Thạc sĩ Giáo dục Hướng nghiệp (dữ liệu kiểm thử)',
      '[MẪU] Chứng nhận tham vấn nghề nghiệp chuẩn kiểm thử',
    ],
    languages: ['Tiếng Việt', 'Tiếng Anh'],
    formats: ['Trao đổi trực tuyến 1-1 (mẫu)', 'Định hướng nhóm nhỏ (mẫu)'],
    publishStatus: 'published',
    provenance: {
      source: 'CHẠM VIỆC Automated Test Fixture (Fictional)',
      checkedAt: '2026-12-06',
      verificationStatus: 'unverified',
      notes: CONSULTATION_FIXTURES_DISCLAIMER,
    },
  },
  {
    id: 'fixture-expert-broken-avatar-minimal',
    slug: 'fixture-tran-thieu-anh',
    name: '[MẪU KIỂM THỬ] Trần Thị Thiếu Ảnh',
    avatarUrl: 'https://invalid.example.invalid/missing-expert-photo.webp',
    avatarAlt: 'Ảnh lỗi để kiểm thử fallback monogram',
    title: 'Chuyên gia mẫu có trường tối giản',
    bio: 'Hồ sơ hư cấu cố tình có đường dẫn ảnh hỏng và bỏ trống tổ chức, chứng chỉ, ngôn ngữ để xác minh giao diện không hiển thị số 0 hay dữ liệu giả.',
    publishStatus: 'published',
    provenance: {
      source: 'CHẠM VIỆC Automated Test Fixture (Fictional)',
      checkedAt: '2026-12-06',
      verificationStatus: 'unverified',
      notes: CONSULTATION_FIXTURES_DISCLAIMER,
    },
  },
  {
    id: 'fixture-expert-long-text',
    slug: 'fixture-ten-va-gioi-thieu-rat-dai',
    name: '[MẪU KIỂM THỬ] Phạm Hoàng Nguyễn Quốc Khánh Dương Minh Trường — Cố Vấn Chuyển Đổi Năng Lượng & Hạ Tầng Công Trình Công Nghiệp',
    title: 'Chuyên gia cấp cao về Thiết kế Hệ thống Điện Công nghiệp, Quản lý Năng lượng Công trình, Vi lưới Điện Mặt trời & Hạ tầng Làm mát Trung tâm Dữ liệu',
    organization: 'Viện Nghiên cứu Ứng dụng Năng lượng Bền vững & Kỹ thuật Nhiệt lạnh Công nghiệp (Tên đơn vị mẫu rất dài để kiểm thử tràn chữ)',
    specialties: [
      'Kiểm toán năng lượng công nghiệp & tòa nhà thương mại',
      'Hệ thống quản lý tòa nhà BMS và điều khiển tự động',
      'Hạ tầng làm mát trung tâm dữ liệu mật độ công suất cao',
      'Kỹ thuật pin lưu trữ năng lượng và trạm sạc xe điện',
      'Đào tạo kỹ năng an toàn điện thực hành cho học sinh THPT',
    ],
    bio: 'Đây là đoạn giới thiệu hư cấu rất dài được tạo riêng cho kiểm thử hồi quy giao diện trên màn hình hẹp 360px–390px và máy tính để bàn. Mục tiêu là xác minh rằng tên dài, chức danh dài, tên đơn vị dài, danh sách nhiều chuyên môn và đoạn mô tả nhiều câu không gây tràn ngang (horizontal overflow), không cắt mất dấu tiếng Việt (Ặ Ễ Ử Ỳ), và nút xem chi tiết luôn đạt kích thước chạm tối thiểu 44px.',
    verifiedCredentials: [
      '[MẪU] Kỹ sư Điện - Nhiệt công nghiệp bậc cao (dữ liệu kiểm thử dài)',
    ],
    languages: ['Tiếng Việt'],
    formats: ['Hỏi đáp văn bản có hướng dẫn (mẫu)'],
    publishStatus: 'published',
    provenance: {
      source: 'CHẠM VIỆC Automated Test Fixture (Fictional)',
      checkedAt: '2026-12-06',
      verificationStatus: 'unverified',
      notes: CONSULTATION_FIXTURES_DISCLAIMER,
    },
  },
  {
    id: 'fixture-expert-unpublished',
    slug: 'fixture-chua-cong-bo',
    name: '[MẪU KIỂM THỬ] Lê Chưa Công Bố',
    title: 'Hồ sơ đã gỡ công bố (không được xuất hiện công khai)',
    organization: 'Đơn vị mẫu nội bộ',
    specialties: ['Kiểm thử ẩn hồ sơ unpublished'],
    bio: 'Hồ sơ này có trạng thái unpublished và tuyệt đối không được hiển thị trong danh sách công khai.',
    publishStatus: 'unpublished',
    provenance: {
      source: 'CHẠM VIỆC Automated Test Fixture (Fictional)',
      checkedAt: '2026-12-06',
      verificationStatus: 'unverified',
      notes: CONSULTATION_FIXTURES_DISCLAIMER,
    },
  },
  {
    id: 'fixture-expert-draft',
    slug: 'fixture-ban-nhap',
    name: '[MẪU KIỂM THỬ] Hoàng Bản Nháp',
    title: 'Hồ sơ nháp đang thẩm định (không được xuất hiện công khai)',
    publishStatus: 'draft',
    provenance: {
      source: 'CHẠM VIỆC Automated Test Fixture (Fictional)',
      checkedAt: '2026-12-06',
      verificationStatus: 'unverified',
      notes: CONSULTATION_FIXTURES_DISCLAIMER,
    },
  },
]);
