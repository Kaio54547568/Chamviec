# Báo cáo Kiểm toán Dữ liệu CHẠM VIỆC (Trước & Sau Chuẩn hóa)

- **Ngày kiểm toán:** 2026-12-06
- **Nhánh triển khai:** `main` (nền so sánh: commit `adea15a`)
- **Trạng thái kiểm tra tự động (`npx tsx scripts/auditCatalogData.ts`):** **ĐẠT (0 lỗi toàn vẹn)**
- **Nguồn đối chiếu ngành chuẩn:** Thông tư 09/2022/TT-BGDĐT (`https://vanban.chinhphu.vn/?docid=205986&pageid=27160`)
- **Snapshot tuyển sinh:** `20261107` (SHA-256 kiểm khớp 100% với `public/data/admissions/manifest.json`, không chỉnh sửa hash gốc)

---

## 1. Bảng so sánh Trước (`adea15a`) và Sau chuẩn hóa

| Hạng mục kiểm toán | Trước (`adea15a`) | Sau chuẩn hóa | Ghi chú |
|---|---:|---:|---|
| Tổng số hồ sơ nghề (`CAREERS_DATA`) | 203 | 211 | Giữ nguyên 203 ID cũ, bổ sung mới không trùng lặp |
| Trùng ID (nghề / ngành / trường / lab / bản ghi / chương trình) | 0 | 0 | Kiểm tra tự động toàn bộ tập dữ liệu |
| Liên kết mồ côi `MAJORS_DATA.linkedCareerIds` | **38** | **0** | Toàn bộ liên kết ngành → nghề đều trỏ tới ID tồn tại |
| Liên kết mồ côi `CAREERS_DATA.linkedMajorIds` | 0 (chỉ 3/203 nghề có liên kết) | **0** (211/211 nghề có liên kết) | Quan hệ nhiều-nhiều nhất quán hai chiều |
| Liên kết mồ côi `LAB_REGISTRY.careerIds` | Chưa có registry | **0** | Toàn bộ 16 phòng 3D map tới ID nghề hợp lệ |
| Nghề có `group` lệch bộ lọc kho nghề | **19/20 nhóm UI không khớp** | **0** (21/21 nhóm hoạt động) | Hợp nhất qua `src/data/careerTaxonomy.ts` (`editorial_navigation`) |
| Tổng số ngành trong `MAJORS_DATA` | 25 (2 mã sai/ghép: `7480107` ghép AI+DS, `7480199` tự đặt) | 43 (41 mã chuẩn TT 09/2022 + 2 nhãn ghép `officialCode: null`) | Gỡ hoàn toàn mã tự đặt; tách rõ `7480107` & `7460108` |
| Nhãn ghép tự gắn mã 7 chữ số | **2** (`ai-ds`, `cong-nghe-luong-tu`) | **0** | Để `officialCode: null`, `isCompositeLabel: true` |
| Nghề `has3D: true` nhưng không có phòng 3D khả dụng | Không kiểm soát tự động | **0** (62 nghề ↔ 16 phòng 3D) | Đồng bộ 100% từ `src/data/labRegistry.ts` |
| Ảnh thumbnail phòng 3D bị thiếu trên đĩa | Không kiểm soát tự động | **0** (16/16 ảnh hợp lệ) | Kiểm tra trực tiếp file `public/assets/labs/*.webp` |
| Kỳ thi (TSA/HSA/ĐGNL/SPT) lẫn vào danh sách tổ hợp môn | **Có (TSA, ĐGNL trong dropdown tổ hợp)** | **0** | Tách biệt `classifyAdmissionMethod` và `extractSubjectCombinations` |
| Ánh xạ `UniversityProgram` (978 mục) bằng quy tắc xác minh | Chưa có (dùng substring 2 chiều) | **382/978** (`253` mã chuẩn + `129` đối chiếu mã trường) | 596 mục chưa ánh xạ được gắn trạng thái rõ, vẫn xem được ở bộ lọc Tất cả |
| Toàn vẹn SHA-256 snapshot tuyển sinh `20261107` | Khớp | **Khớp 100%** | Không sửa file snapshot gốc |

---

## 2. Phân loại & chất lượng dữ liệu Tuyển sinh (Snapshot `20261107`)

- Tổng bản ghi điểm: **3304** (Nguồn chính thức trường: **2484**, Nguồn tham khảo: **820**)
- Bản ghi tương thích so sánh điểm thi THPT thang 30 (`isThptComparable`): **1850**
- Bản ghi chưa đối chiếu thang điểm (bị loại khỏi so sánh điểm THPT dự kiến): **566**
- Bản ghi chưa rõ tỉnh/thành cơ sở (`campusProvince: null` → hiển thị `Chưa rõ`, không suy đoán trụ sở): **34**
- Bản ghi ánh xạ ngành chuẩn: **1269/3304** (mã 7 chữ số: 985, đối chiếu mã trường: 284, chưa ánh xạ: 2035)
- Bản ghi chưa suy được nhóm lĩnh vực (vẫn hiển thị ở bộ lọc Tất cả): **888**

### Phân bố theo Phương thức / Kỳ thi (`classifyAdmissionMethod`)

| Phương thức / Kỳ thi | Số bản ghi |
|---|---:|
| `THPT` | 2437 |
| `COMBINED` | 601 |
| `HOC_BA` | 214 |
| `HSA` | 28 |
| `DGNL_HCM` | 24 |

---

## 3. Ánh xạ `UniversityProgram` & Danh sách chưa ánh xạ (Unmapped)

Nguyên tắc ánh xạ (`src/data/programMajorMap.ts`):
1. Chỉ gán `exact_code` khi mã xét tuyển mang mã 7 chữ số đúng chuẩn Thông tư 09/2022/TT-BGDĐT thuộc bộ ngành chuẩn.
2. Chỉ gán `verified_override` cho các mã xét tuyển riêng của trường (HUST, UET, HCMUT, TMU, FTU, AJC, VNUA, NEU) đã kiểm chứng 1-1 với ngành chuẩn.
3. **Không dùng substring hai chiều**. Nhóm ngành gộp (`kind: 'group'`), chương trình liên ngành/song ngành, mã thí điểm (`75202A1`), chương trình cấp bằng quốc tế (RMIT) và các mã ngoài bộ ngành trọng tâm giữ trạng thái `unmapped` minh bạch và luôn hiển thị trong bộ lọc Tất cả.

### Thống kê lý do chưa ánh xạ (596/978 mục)

| Lý do chưa ánh xạ | Số mục |
|---|---:|
| Mã 7 chữ số ngoài bộ ngành trọng tâm hiện tại (giữ nguyên mã & tên gốc) | 328 |
| Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. | 227 |
| Chương trình đại học quốc tế (RMIT Việt Nam) không dùng mã ngành 7 chữ số của Bộ GD&ĐT. | 20 |
| Nhóm ngành hoặc cụm chương trình gộp nhiều ngành chuẩn; không gán cứng về một ngành đơn lẻ. | 18 |
| Mã thí điểm/riêng của trường (75202A1); chưa có mã 7 chữ số chuẩn Thông tư 09/2022/TT-BGDĐT. | 1 |
| Mã thí điểm/riêng của trường (75202A1TA); chưa có mã 7 chữ số chuẩn Thông tư 09/2022/TT-BGDĐT. | 1 |
| Mã thí điểm/riêng của trường (75202a1TA); chưa có mã 7 chữ số chuẩn Thông tư 09/2022/TT-BGDĐT. | 1 |

### Số mục chưa ánh xạ theo trường

| Mã trường (`universityId`) | Số mục chưa ánh xạ |
|---|---:|
| `ctu` | 76 |
| `neu` | 66 |
| `ueh` | 50 |
| `hcmut-vnuhcm` | 47 |
| `hnue` | 45 |
| `ftu` | 41 |
| `hust` | 37 |
| `qnu` | 35 |
| `ued-udn` | 31 |
| `ajc` | 24 |
| `tmu` | 20 |
| `rmit-vn` | 20 |
| `vnua` | 18 |
| `dut-udn` | 16 |
| `hmu` | 15 |
| `ump-hcm` | 13 |
| `uet-vnu` | 10 |
| `hue-med` | 8 |
| `uit-vnuhcm` | 6 |
| `fpt-hn` | 6 |
| `tnu-med` | 6 |
| `hpmu` | 4 |
| `hlu` | 2 |

### Trích lục các mục chưa ánh xạ (60 mục đầu tiên — toàn bộ danh sách xuất qua `getUnmappedPrograms()`)

| Trường | Mã xét tuyển | Loại | Tên công bố gốc | Lý do chưa ánh xạ |
|---|---|---|---|---|
| `uet-vnu` | `CN4` | program | Cơ kỹ thuật | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `uet-vnu` | `CN7` | program | Kỹ thuật không gian | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `uet-vnu` | `CN17` | program | Kỹ thuật Robot | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `uet-vnu` | `CN19` | program | Kỹ thuật vật liệu | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `uet-vnu` | `CN10` | program | Công nghệ nông nghiệp | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `uet-vnu` | `CN18` | program | Thiết kế công nghiệp và Đồ họa | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `uet-vnu` | `CN14` | program | Hệ thống thông tin | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `uet-vnu` | `CN15` | program | Mạng máy tính và truyền thông dữ liệu | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `uet-vnu` | `CN3` | program | Vật lý kỹ thuật | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `uet-vnu` | `CN13` | program | Kỹ thuật năng lượng | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `dut-udn` | `7510105` | program | Công nghệ kỹ thuật vật liệu xây dựng | Mã ngành chuẩn 7510105 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7510202` | program | Công nghệ chế tạo máy | Mã ngành chuẩn 7510202 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7510601` | program | Quản lý công nghiệp | Mã ngành chuẩn 7510601 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7510701` | program | Công nghệ dầu khí và khai thác dầu | Mã ngành chuẩn 7510701 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7520118` | program | Kỹ thuật hệ thống công nghiệp | Mã ngành chuẩn 7520118 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7520122` | program | Kỹ thuật Tàu thủy | Mã ngành chuẩn 7520122 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `PFIEV` | program | Chương trình đào tạo kỹ sư chất lượng cao Việt - Pháp (PFIEV) | Chương trình dùng mã xét tuyển riêng hoặc liên ngành chưa có bảng đối chiếu 1-1 chính thức. |
| `dut-udn` | `7520215` | program | Chương trình tiên tiến Việt - Mỹ chuyên ngành Hệ thống nhúng và IoT thuộc ngành Kỹ thuật điện, điện tử | Mã ngành chuẩn 7520215 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7520301` | program | Kỹ thuật hóa học | Mã ngành chuẩn 7520301 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7540101` | program | Công nghệ thực phẩm | Mã ngành chuẩn 7540101 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7580202` | program | Kỹ thuật xây dựng công trình thủy | Mã ngành chuẩn 7580202 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7580205` | program | Kỹ thuật xây dựng công trình giao thông | Mã ngành chuẩn 7580205 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7580205A` | program | Kỹ thuật xây dựng công trình giao thông, chuyên ngành Xây dựng đường sắt tốc độ cao và đường sắt đô thị | Mã ngành chuẩn 7580205 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7580210` | program | Kỹ thuật cơ sở hạ tầng | Mã ngành chuẩn 7580210 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7580301` | program | Kinh tế xây dựng | Mã ngành chuẩn 7580301 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `dut-udn` | `7850101` | program | Quản lý tài nguyên và môi trường | Mã ngành chuẩn 7850101 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140103` | program | Công nghệ giáo dục | Mã ngành chuẩn 7140103 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140201` | program | Giáo dục Mầm non | Mã ngành chuẩn 7140201 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140202` | program | Giáo dục Tiểu học | Mã ngành chuẩn 7140202 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140204` | program | Giáo dục Công dân | Mã ngành chuẩn 7140204 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140205` | program | Giáo dục Chính trị | Mã ngành chuẩn 7140205 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140206` | program | Giáo dục Thể chất | Mã ngành chuẩn 7140206 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140210` | program | Sư phạm Tin học | Mã ngành chuẩn 7140210 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140211` | program | Sư phạm Vật lý | Mã ngành chuẩn 7140211 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140212` | program | Sư phạm Hóa học | Mã ngành chuẩn 7140212 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140213` | program | Sư phạm Sinh học | Mã ngành chuẩn 7140213 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140218` | program | Sư phạm Lịch sử | Mã ngành chuẩn 7140218 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140219` | program | Sư phạm Địa lý | Mã ngành chuẩn 7140219 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140221` | program | Sư phạm Âm nhạc | Mã ngành chuẩn 7140221 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140222` | program | Sư phạm Mỹ thuật | Mã ngành chuẩn 7140222 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140247` | program | Sư phạm Khoa học tự nhiên | Mã ngành chuẩn 7140247 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140248` | program | Giáo dục pháp luật | Mã ngành chuẩn 7140248 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140249` | program | Sư phạm Lịch sử - Địa lý | Mã ngành chuẩn 7140249 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7140250` | program | Sư phạm Tin học và Công nghệ Tiểu học | Mã ngành chuẩn 7140250 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7229010` | program | Lịch sử (chuyên ngành Quan hệ quốc tế) | Mã ngành chuẩn 7229010 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7229030` | program | Văn học | Mã ngành chuẩn 7229030 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7229040` | program | Văn hóa học | Mã ngành chuẩn 7229040 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7310501` | program | Địa lý học (chuyên ngành  Địa lý du lịch) | Mã ngành chuẩn 7310501 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7310630` | program | Việt Nam học (chuyên ngành Văn hóa du lịch) | Mã ngành chuẩn 7310630 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7320108` | program | Quan hệ công chúng | Mã ngành chuẩn 7320108 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7440112A` | program | Hóa học (Chuyên ngành Hóa Dược) | Mã ngành chuẩn 7440112 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7440112B` | program | Hóa học (Chuyên ngành Hóa phân tích - Ứng dụng) | Mã ngành chuẩn 7440112 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7520401` | program | Vật lý kỹ thuật | Mã ngành chuẩn 7520401 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7620101` | program | Nông nghiệp (chuyên ngành Nông nghiệp thông minh) | Mã ngành chuẩn 7620101 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7760101` | program | Công tác xã hội | Mã ngành chuẩn 7760101 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7760103` | program | Hỗ trợ giáo dục người khuyết tật | Mã ngành chuẩn 7760103 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `ued-udn` | `7850101` | program | Quản lý tài nguyên và môi trường | Mã ngành chuẩn 7850101 chưa nằm trong bộ ngành trọng tâm của CHẠM VIỆC; giữ nguyên tên và mã gốc của trường. |
| `hcmut-vnuhcm` | `108` | group | Nhóm ngành Điện - Điện tử - Viễn thông - Tự động hóa - Thiết kế vi mạch | Nhóm ngành hoặc cụm chương trình gộp nhiều ngành chuẩn; không gán cứng về một ngành đơn lẻ. |
| `hcmut-vnuhcm` | `112` | group | Nhóm ngành Dệt - May | Nhóm ngành hoặc cụm chương trình gộp nhiều ngành chuẩn; không gán cứng về một ngành đơn lẻ. |
| `hcmut-vnuhcm` | `114` | group | Nhóm ngành Hóa - Thực phẩm - Sinh học | Nhóm ngành hoặc cụm chương trình gộp nhiều ngành chuẩn; không gán cứng về một ngành đơn lẻ. |
