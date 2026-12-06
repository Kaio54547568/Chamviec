# Báo cáo Bàn giao Mở rộng CHẠM VIỆC

- **Ngày bàn giao:** 06/12/2026
- **Nhánh triển khai:** `codex/expand-chamviec` (nền so sánh: `main` tại commit `adea15a`)
- **Trạng thái triển khai:** Hoàn tất đầy đủ 4 nhóm yêu cầu mở rộng + nền dữ liệu chuẩn hóa + kiểm thử tự động & trình duyệt; **chưa push, chưa deploy production, chưa chạy migration lên cơ sở dữ liệu production**.
- **Tài liệu liên quan:**
  - Báo cáo kiểm toán dữ liệu chi tiết: [`docs/DATA_AUDIT_REPORT.md`](./DATA_AUDIT_REPORT.md)
  - Sổ theo dõi nguồn & giấy phép tài sản: [`docs/ASSET_LICENSES.md`](./ASSET_LICENSES.md)
  - Migration SQL idempotent (chờ review): [`supabase/migrations/202612060001_catalog_versioning_and_ai_reports.sql`](../supabase/migrations/202612060001_catalog_versioning_and_ai_reports.sql)
  - Bộ kiểm thử mở rộng: [`tests/expansion.test.ts`](../tests/expansion.test.ts)

---

## 1. Tóm tắt 4 nhóm công việc đã triển khai

### Nhóm 1 — Chuẩn hóa nền dữ liệu, Taxonomy, Provenance & Đồng bộ Catalog có phiên bản
- **Phân tách lớp dữ liệu & định danh ổn định (`src/types/index.ts`, `src/data/careerTaxonomy.ts`):**
  - Tách bạch 6 thực thể dữ liệu: Nghề nghiệp (`Career`), Ngành chuẩn (`CanonicalMajor` theo Thông tư 09/2022/TT-BGDĐT), Chương trình tuyển sinh của trường (`UniversityProgram`), Nhóm/lĩnh vực tuyển sinh, Bản ghi điểm xét tuyển (`AdmissionRecord`) và Phòng 3D (`LabMetadata`).
  - Hợp nhất toàn bộ bộ lọc kho nghề qua `src/data/careerTaxonomy.ts` gồm **21 nhóm điều hướng biên tập** (gắn nhãn rõ `taxonomyKind: 'editorial_navigation'`, tách biệt với mã lĩnh vực đào tạo chính thức của Bộ GD&ĐT), giải quyết triệt để tình trạng 19/20 nhóm lọc cũ bị lệch với `CAREERS_DATA`.
  - Bổ sung `DataProvenance` (`source`, `sourceUrl`, `checkedAt`, `verificationStatus`, `scope`, `notes`) cho hồ sơ nghề, ngành chuẩn và phòng 3D; tuyệt đối không gắn `verified_official` cho nội dung biên tập.
- **Đồng bộ Catalog có phiên bản & Migration Idempotent (`src/utils/catalog.ts`, `src/server/catalog.ts`, `scripts/migrateSupabase.ts`):**
  - Áp dụng `CATALOG_SCHEMA_VERSION = 2` và `CATALOG_CONTENT_VERSION = '2026.12.06'`. Khi DB từ xa cũ hơn (`staleRemoteDetected`), hệ thống bảo vệ các bản sửa nội dung mới ở local thay vì để DB cũ ghi đè âm thầm, đồng thời **giữ nguyên các bản ghi do quản trị viên chỉnh sửa** (`edited_by_admin` / `editedByAdmin`).
  - `scripts/migrateSupabase.ts` hỗ trợ chế độ `--dry-run` (chạy an toàn khi offline, không ghi vào DB) và cờ `--force-overwrite-admin` rõ ràng khi cần ghi đè.
  - Chuẩn hóa **empty-list semantics** cho `consultation_experts`: khi nguồn dữ liệu trả về rỗng `[]`, mọi dữ liệu chuyên gia cũ/gỡ công bố sẽ bị xóa khỏi bộ nhớ đệm ngay lập tức.
  - Công cụ kiểm toán tự động [`scripts/auditCatalogData.ts`](../scripts/auditCatalogData.ts) kiểm tra trùng ID, liên kết mồ côi, mã ngành, `has3D` và toàn vẹn SHA-256 của snapshot `20261107`.

### Nhóm 2 — Mở rộng nghề kỹ thuật hiện đại & 4 phòng thực hành 3D mới trên Unified Registry
- **Nội dung nghề nghiệp (`src/data/modernCareers.ts`, `src/data/careers.ts`, `src/utils/recommendation.ts`, `src/utils/i18nData.ts`):**
  - Giữ nguyên **100% 203 ID nghề nền** (bảo toàn hồ sơ/lưu trữ cũ của học sinh, bao gồm các nghề giáo viên và không thêm phòng 3D giáo viên trong đợt này).
  - Thêm mới **8 hồ sơ nghề kỹ thuật** chưa có trong kho (tổng `203 → 211` nghề, `0` trùng lặp):
    1. `ky-su-dien-cong-nghiep-tu-dieu-khien` — Kỹ sư Điện công nghiệp & Tủ điều khiển
    2. `ky-su-nhiet-lanh-hvac` — Kỹ sư Nhiệt lạnh & Hệ thống HVAC
    3. `ky-su-nhiet-cong-nghiep-lo-hoi` — Kỹ sư Kỹ thuật Nhiệt công nghiệp & Lò hơi / Tận dụng nhiệt thải
    4. `ky-thuat-vien-kho-lanh-chuoi-lanh` — Kỹ thuật viên Hệ thống Kho lạnh & Chuỗi cung ứng lạnh
    5. `ky-su-van-hanh-bms-toa-nha` — Kỹ sư Vận hành Hệ thống Quản lý Tòa nhà (BMS)
    6. `ky-su-ha-tang-lam-mat-trung-tam-du-lieu` — Kỹ sư Hạ tầng & Làm mát Trung tâm Dữ liệu
    7. `chuyen-vien-kiem-toan-nang-luong` — Chuyên viên Kiểm toán Năng lượng
    8. `ky-su-quan-ly-nang-luong-cong-trinh-vi-luoi` — Kỹ sư Quản lý Năng lượng Công trình & Vi lưới
  - Nâng cấp chiều sâu **10 hồ sơ hiện có** (giữ nguyên ID): Điện mặt trời & Gió, Pin & Trạm sạc xe điện, Thiết kế ô tô điện, Bảo dưỡng xe máy điện, Robot & Cánh tay máy, Cơ điện tử – Tự động hóa, Thiết kế mạch in PCB, Phần mềm nhúng, Tuabin gió ngoài khơi, Tư vấn công trình xanh LEED.
  - Mọi hồ sơ mới/nâng cấp đều có nhật trình (`dailyRoutine`) đặc thù riêng, sản phẩm đầu ra, công cụ, khó khăn thực tế, đa lộ trình học tập (Đại học/Cao đẳng/Trung cấp/Đào tạo nghề) và `provenance` trung thực (`editorial_curated`; báo cáo IEA 2025 chỉ trích dẫn làm bối cảnh kỹ năng năng lượng quốc tế, không khẳng định lương hay thiếu hụt cục bộ tại Việt Nam).
- **4 phòng thực hành 3D hoàn chỉnh & Unified Lab Registry (`src/data/labRegistry.ts`, `src/components/simulations/labLoaders.ts`, `LabGallery.tsx`, `SimulationTasksView.tsx`):**
  - Tách biệt hoàn toàn metadata tuần tự hóa được (`LAB_REGISTRY` cho server/AI/tests/UI) khỏi React lazy loaders (`LAB_LOADERS`), nâng tổng số phòng 3D khả dụng từ **6 → 10 phòng** (giữ nguyên 100% cả 6 phòng cũ: Bán dẫn, Ô tô, Kiến trúc, Nông nghiệp, Mạch điện, Lượng tử; xóa sạch các nhãn số cố định `5`/`6`/`4`).
  - **Phòng 1 — Điện công nghiệp & Tủ điều khiển (`IndustrialElectricalSimulation3D.tsx`, `labId: 'industrial_electrical'`):** Tủ điện 3 pha 400V mô phỏng (MCCB 3P, Contactor K1, Rơ-le nhiệt OL1, E-Stop, đèn tháp, động cơ 5.5 kW kéo băng tải, ampe kìm số). Khác biệt hoàn toàn với phòng `CircuitSimulation3D`; có quy trình 5 bước, khóa liên động an toàn (chặn xử lý lỗi khi chưa ngắt MCCB), lỗi kẹt tải/mất pha, đo ampe kìm, đặt lại & phản tư.
  - **Phòng 2 — Nhiệt lạnh & HVAC (`HvacThermalSimulation3D.tsx`, `labId: 'hvac_thermal'`):** Mô hình cắt lớp máy nén, dàn ngưng, van tiết lưu, dàn lạnh + phin lọc gió, ống gió và phòng học có cảm biến BMS. Truy vết chu trình 4 bước, xử lý phin lọc bám bụi & dàn nóng bị che gió, cân bằng nhiệt độ tiện nghi (`24–26 °C`) với điện năng (`≤ 1.85 kW`), công khai đơn vị (`°C`, `kW`, `m³/h`, `bar mô phỏng`).
  - **Phòng 3 — Điện mặt trời & Quản lý năng lượng (`SolarEnergySimulation3D.tsx`, `labId: 'solar_energy'`):** Mái nhà có vật cản che bóng động (bồn nước inox, tum cầu thang), 6 vùng đặt tấm pin tương tác 3D, góc nghiêng/hướng mái, thanh thời gian `06:00–18:00`, inverter và tùy chọn BESS 10 kWh. Công khai giả định (`550 Wp/tấm`, `1.000 W/m²`, tổn thất `14%`) và bài toán đánh đổi diện tích – sản lượng – chi phí giả lập.
  - **Phòng 4 — Pin & Trạm sạc xe điện (`EvBatteryChargingSimulation3D.tsx`, `labId: 'ev_battery_charging'`):** Bộ pin cắt lớp 6 module cell 400V, mạch BMS, tấm làm mát chất lỏng + bơm/quạt tuần hoàn và trụ sạc nhanh DC/AC (khác biệt hoàn toàn phòng động cơ ô tô cũ). Xử lý quá nhiệt cục bộ & lệch điện áp cell tại Module M4, tự động ngắt bảo vệ quá nhiệt BMS (`≥ 55 °C`) kèm nút khôi phục an toàn.
  - **Mở trực tiếp từ thẻ nghề & bảo vệ điểm RIASEC:** Cờ `has3D` đồng bộ 100% với `labRegistry.ts` (`35` nghề ↔ `10` phòng); bấm **"Thử phòng 3D"** trên thẻ nghề mở thẳng đúng phòng 3D (không ép rơi về bài tập 2D). Hoàn thành phòng 3D lưu vào `profile.labCompletions` để phản tư và **tuyệt đối không cộng/đổi điểm RIASEC**.
  - **Chế độ thay thế khi thiếu WebGL:** Cả `LabGallery` lẫn 4 phòng mới có chế độ hiển thị thay thế không cần WebGL và **không đánh dấu hoàn thành 3D** ở chế độ thay thế.
  - **Tài sản & giấy phép:** 4 thumbnail mới (`electrical.webp`, `hvac.webp`, `solar.webp`, `ev-battery.webp`, chuẩn `960×540`) được dựng 100% từ Three.js nội bộ, ghi nhận đầy đủ trong [`docs/ASSET_LICENSES.md`](./ASSET_LICENSES.md).

### Nhóm 3 — Chuẩn hóa ngành đào tạo (Thông tư 09/2022/TT-BGDĐT) & Hệ thống bộ lọc tuyển sinh
- **Ngành chuẩn & Ánh xạ xác minh (`src/data/majors.ts`, `src/data/programMajorMap.ts`):**
  - Chuẩn hóa toàn bộ 25 ngành cũ và mở rộng lên **43 ngành chuẩn** (41 mã 7 chữ số đối chiếu theo Thông tư 09/2022/TT-BGDĐT + 2 nhãn ghép `ai-ds`, `cong-nghe-luong-tu` để rõ `officialCode: null`, `isCompositeLabel: true`, loại bỏ mã tự đặt `7480199`).
  - Ánh xạ chương trình `UniversityProgram` bằng quy tắc xác minh 2 tầng (`exact_code` + `verified_override`), **xóa bỏ đối sánh substring hai chiều**; các nhóm ngành gộp, mã thí điểm (`75202A1`), và chương trình quốc tế (RMIT) giữ trạng thái `unmapped` minh bạch và luôn xem được ở bộ lọc *Tất cả*.
- **Bộ lọc chuẩn hóa (`src/utils/admissionData.ts`, `src/utils/vietnameseSearch.ts`, `UniversityAdmissionsView.tsx`, `UniversityProgramDirectory.tsx`):**
  - Tách bạch hoàn toàn **Phương thức / Kỳ thi** (`THPT`, `Học bạ`, `TSA`, `HSA`, `ĐGNL ĐHQG TP.HCM (V-ACT)`, `SPT`, `Kết hợp`, `Khác`) khỏi **Tổ hợp môn chuẩn** (`A00`, `A01`, `B00`, `D01`, `K01`… — `0` rò rỉ `TSA`/`HSA`/`ĐGNL`/`SPT` vào danh sách tổ hợp).
  - Phân biệt rõ **Điểm trúng tuyển** vs **Điểm sàn**, thang điểm và nguồn công bố; giữ nguyên hàng rào bảo vệ `isThptComparable` (chỉ so sánh điểm thi THPT dự kiến thang 30 với bản ghi điểm trúng tuyển THPT thang 30 tương thích).
  - Địa điểm theo cơ sở tuyển sinh (`campus` ưu tiên trước; thiếu cơ sở hiển thị `Chưa rõ`), hỗ trợ ghi chú thay đổi địa danh hành chính theo năm (`ADMINISTRATIVE_PROVINCE_NOTES`).
  - Lọc **AND giữa các nhóm**, **OR trong nhóm chọn nhiều**, tự động reset bộ lọc con không còn hợp lệ (`pruneInvalidChildFilters`), chip bộ lọc đang áp dụng (`×` từng chip & `Xóa tất cả`), tìm kiếm tiếng Việt không dấu (`điện`/`dien`/`HVAC`/`BMS`/`7520201`), tổng số lượng động (`0` con số `23 trường` ghi cứng).

### Nhóm 4 — Tab Tư vấn chuyên gia trung thực & Chatbot tự nhiên có kiểm soát
- **Tab Tư vấn chuyên gia (`src/data/consultation.ts`, `ConsultationView.tsx`, `ExpertCard.tsx`, `ExpertDetail.tsx`, `consultationFixtures.ts`):**
  - Tích hợp qua `?tab=consultation`, menu `Thêm` trên Desktop và sheet `Thêm` trên Mobile, giữ nguyên thanh điều hướng 1 hàng không chồng chéo và hỗ trợ nút Back Android (`chamviec:back`).
  - **Dữ liệu production mặc định rỗng (`[]`)**: hiển thị trạng thái trung thực *"Đội ngũ chuyên gia đang được chuẩn bị & thẩm định"*, quy trình dự kiến 4 bước và 2 nút điều hướng hoạt động tới **Khám phá kho nghề** và **Mở CHẠM AI**. Tuyệt đối không có chuyên gia giả, học vị/ảnh/giá/đánh giá giả hay form đặt lịch giả.
  - Chuẩn bị sẵn `ExpertCard` / `ExpertDetail` xử lý trường tùy chọn (không hiển thị số `0` khi thiếu dữ liệu), fallback chữ viết tắt khi ảnh thiếu/lỗi, bọc chữ dài tốt; bộ fixture hư cấu chỉ tồn tại trong `consultationFixtures.ts` phục vụ test, tuyệt đối không import vào UI công khai.
- **Chatbot tự nhiên & Báo cáo AI trung thực (`src/server/chamAiPresets.ts`, `chamAiPipeline.ts`, `chamAiService.ts`, `api/cham-ai*.ts`, `api/ai-reports.ts`, `ChamAiChatbot.tsx`, `PhuongAssistantModal.tsx`):**
  - Hợp nhất toàn bộ luồng streaming, non-streaming và `PhuongAssistantModal` qua **1 pipeline dùng chung** (`chamAiPipeline.ts`), thống nhất nhân cách CHẠM AI (`mình / em`, bỏ khung 4 mục cứng nhắc, tối đa 1 câu hỏi làm rõ, không ép làm RIASEC, không hỏi lại thông tin đã nêu trong lịch sử).
  - Thư viện **39 preset biên tập** cho **13 intent** (vượt mức tối thiểu ≥24 preset / ≥12 intent), tách biệt hoàn toàn khỏi quick-prompt gợi ý bấm ở UI; chỉ trả lời deterministic cho ý định ổn định (`greeting`, `app_guidance`, trạng thái rỗng `expert_consultation`); **0 số liệu điểm chuẩn/học phí/lương ghi cứng trong preset**.
  - Nâng cấp truy hồi có chuẩn hóa dấu, bám ngữ cảnh câu hỏi tiếp nối (*"còn nghề đó thì sao"*, *"em thích sửa máy hơn"*), loại bỏ khớp chữ RIASEC đơn lẻ và loại bỏ hành vi lấp đầy bằng 3 trường/nghề đầu tiên; bảo vệ biên tin cậy & chặn prompt injection.
  - Đảm bảo parser SSE an toàn khi chunk UTF-8 tiếng Việt bị cắt giữa ký tự (`createSseStreamParser`), dừng luồng `AbortController` sạch và không sinh phản hồi dự phòng lặp khi đã stream một phần.
  - **Báo cáo AI trung thực (`POST /api/ai-reports`, `GET /api/ai-reports` chỉ dành cho admin):** lưu trường tối thiểu không chứa PII vào bảng `public.ai_reports`, có rate-limit theo IP (`10 lượt / 10 phút → 429`). Chỉ báo *"Đã gửi báo cáo tới đội ngũ CHẠM VIỆC — Cảm ơn bạn!"* khi server xác nhận `201 { delivered: true }`; nếu offline hoặc DB chưa sẵn sàng (`503`), lưu nháp cục bộ và thông báo trung thực *"Chưa gửi được tới máy chủ — đã lưu nháp trên máy"* kèm nút **"Thử gửi lại"**.

---

## 2. Thống kê số liệu Trước (`adea15a`) & Sau mở rộng

Chi tiết đầy đủ từng bản ghi chưa ánh xạ xem tại [`docs/DATA_AUDIT_REPORT.md`](./DATA_AUDIT_REPORT.md).

| Chỉ số kiểm toán | Trước (`adea15a`) | Sau mở rộng (`codex/expand-chamviec`) | Nguồn / Ghi chú |
|---|---:|---:|---|
| Tổng hồ sơ nghề (`CAREERS_DATA`) | 203 | **211** (+8 mới, +10 nâng cấp chiều sâu) | 100% giữ nguyên 203 ID cũ; `0` trùng ID |
| Phòng thực hành 3D khả dụng (`LAB_REGISTRY`) | 6 | **10** (+4 phòng mới, giữ 6 phòng cũ) | 10/10 thumbnail `.webp` hợp lệ trên đĩa |
| Nghề gắn `has3D: true` khớp registry | Không kiểm soát đồng bộ | **35/35** (`0` lệch registry) | Đồng bộ tự động từ `labRegistry.ts` |
| Nhóm điều hướng kho nghề (`careerTaxonomy.ts`) | 19/20 nhóm lọc bị lệch | **21/21** nhóm khớp dữ liệu (`0` nhóm chết) | Nhãn rõ `editorial_navigation` |
| Liên kết mồ côi `MAJORS_DATA.linkedCareerIds` | **38** | **0** | Sửa toàn bộ bằng ID nghề thực tế |
| Nghề có `linkedMajorIds` hợp lệ | 3 / 203 | **211 / 211** (`0` liên kết mồ côi) | Nhất quán hai chiều với `MAJORS_DATA` |
| Tổng ngành chuẩn (`MAJORS_DATA`) | 25 (2 mã ghép/tự đặt) | **43** (41 mã TT 09/2022 + 2 nhãn ghép `officialCode: null`) | Gỡ mã tự đặt `7480199`; tách `7480107` & `7460108` |
| Chương trình đại học ánh xạ xác minh (`978` mục) | 0 (dùng substring 2 chiều) | **382 / 978** (`253` mã 7 chữ số + `129` đối chiếu mã trường) | **596** mục chưa ánh xạ giữ nguyên tên/mã gốc, gắn trạng thái minh bạch |
| Bản ghi điểm tuyển sinh (`20261107`) | 3.304 (`820` tham khảo, `566` chưa rõ thang) | **3.304** (SHA-256 khớp **100%**, `1.850` tương thích THPT thang 30) | Không sửa file snapshot gốc; `0` rò rỉ `TSA`/`HSA`/`ĐGNL` vào tổ hợp môn |
| Chuyên gia tư vấn công khai mặc định | Chưa có tab | **0** (`[]` rỗng trung thực) | `0` hồ sơ giả / đặt lịch giả |
| Thư viện Preset Chatbot | 0 (khung 4 mục cứng) | **39 preset / 13 intent** | ≥2 biến thể tiếng Việt mỗi intent bắt buộc; `0` điểm chuẩn ghi cứng |

**Nguồn tra cứu chính đã sử dụng:**
- Danh mục ngành đào tạo trình độ đại học — **Thông tư 09/2022/TT-BGDĐT**: `https://vanban.chinhphu.vn/?docid=205986&pageid=27160`
- Bối cảnh kỹ năng nhân lực năng lượng quốc tế (chỉ tham khảo bối cảnh quốc tế, không thay thế dữ liệu lao động/lương Việt Nam) — **IEA World Energy Employment 2025**: `https://www.iea.org/reports/world-energy-employment-2025`
- Dữ liệu điểm chuẩn & chương trình đào tạo đóng gói — Snapshot `public/data/admissions/manifest.json` (`20261107`, 23 trường đại học).

---

## 3. Hướng dẫn mở rộng bằng cấu trúc mới (Developer Guide)

### 3.1. Thêm một hồ sơ nghề nghiệp mới
1. Mở [`src/data/modernCareers.ts`](../src/data/modernCareers.ts) và thêm đối tượng `Career` vào mảng `MODERN_CAREERS` với `id` slug duy nhất (không sửa ID cũ).
2. Gán `group` thuộc một trong 21 nhóm hợp lệ tại [`src/data/careerTaxonomy.ts`](../src/data/careerTaxonomy.ts), điền đầy đủ `dailyRoutine` đặc thù nghề, `deliverables`, `toolsUsed`, `difficultiesAndTradeoffs`, `entryPathways`, `linkedMajorIds` (trỏ tới ID tồn tại trong `src/data/majors.ts`) và `provenance` (`verificationStatus: 'editorial_curated'`, `checkedAt`, `source`, `scope`).
3. Nếu cần bản dịch tiếng Anh tùy chỉnh, thêm bản ghi tương ứng vào `MODERN_CAREER_EN_OVERRIDES` trong [`src/utils/i18nData.ts`](../src/utils/i18nData.ts).
4. Chạy `npx tsx scripts/auditCatalogData.ts` và `npm test` để xác nhận 0 lỗi liên kết/taxonomy.

### 3.2. Thêm một phòng thực hành 3D mới
1. Thêm `LabId` mới vào union `LabId` trong [`src/types/index.ts`](../src/types/index.ts).
2. Khai báo metadata tuần tự hóa được (tiêu đề VI/EN, `careerIds`, `thumbnail`, `status: 'available'`, `safetyNote`, `assumptionsNote`, `provenance`) trong `LAB_REGISTRY` tại [`src/data/labRegistry.ts`](../src/data/labRegistry.ts) (tuyệt đối không import React vào file này).
3. Xây dựng component 3D tái sử dụng `createLabStudio` (`labStudio.ts`), `beveledBox` (`labGeometry.ts`), `<LabToolbar />`, `labs.css`, nhận props `{ onClose, onComplete?: (payload?: LabCompletionRecord) => void }`, có `dispose()`, xử lý `webglcontextlost`, pause khi ẩn tab, và fallback không WebGL không gọi `onComplete`.
4. Đăng ký lazy loader vào `LAB_LOADERS` trong [`src/components/simulations/labLoaders.ts`](../src/components/simulations/labLoaders.ts).
5. Đặt thumbnail `.webp` vào `public/assets/labs/<ten>.webp` và cập nhật nguồn/giấy phép tại [`docs/ASSET_LICENSES.md`](./ASSET_LICENSES.md). Cờ `has3D` trên thẻ nghề và số đếm phòng ở `LabGallery` sẽ **tự động cập nhật**.

### 3.3. Thêm hoặc cập nhật ngành chuẩn (Canonical Major)
1. Kiểm tra mã 7 chữ số chính thức theo Thông tư 09/2022/TT-BGDĐT (và văn bản sửa đổi bổ sung tại thời điểm cập nhật). Nếu là nhóm/nhãn ghép không có mã 7 chữ số riêng, đặt `officialCode: null` và `isCompositeLabel: true`.
2. Thêm bản ghi vào `MAJORS_DATA` trong [`src/data/majors.ts`](../src/data/majors.ts) kèm `linkedCareerIds` tồn tại trong `CAREERS_DATA`, `aliases` (phục vụ tìm kiếm không dấu) và `provenance`.
3. Nếu trường có mã xét tuyển riêng ánh xạ 1-1 đã xác minh, bổ sung vào `VERIFIED_PROGRAM_OVERRIDES` trong [`src/data/programMajorMap.ts`](../src/data/programMajorMap.ts). Không dùng substring hai chiều.
4. Chạy `npx tsx scripts/auditCatalogData.ts --write-report` để cập nhật báo cáo kiểm toán.

### 3.4. Thêm chuyên gia tư vấn thật (khi sẵn sàng công bố)
1. Sau khi áp dụng migration SQL tạo bảng `public.consultation_experts`, nhập hồ sơ đã thẩm định với `publish_status = 'draft'` (kiểm tra đủ trường `id`, `slug`, `name`, `title`, `organization`, `specialties`, `verified_credentials`, `provenance`).
2. Chỉ chuyển sang `publish_status = 'published'` sau khi xác minh thông tin thực tế. Khi cần gỡ công bố, đặt `publish_status = 'unpublished'` hoặc xóa hàng — `replaceConsultationExperts` và `getPublishedExperts` đảm bảo chuyên gia gỡ công bố biến mất ngay khỏi UI.
3. Không bao giờ import `src/data/consultationFixtures.ts` vào mã production.

### 3.5. Thêm preset cho Chatbot CHẠM AI
1. Mở [`src/server/chamAiPresets.ts`](../src/server/chamAiPresets.ts) và thêm mục `ChamAiPreset` vào `CHAM_AI_PRESETS` với đầy đủ `id`, `intent`, `language` (`vi`/`en`), `deliveryMode` (`style_exemplar` cho câu hỏi cá nhân hóa; `deterministic_direct` **chỉ** cho intent ổn định), `conditions`, `requiredFields`, `styleExamples`, `template`, `followUpQuestion`, `suggestedAction` và `dataSources`.
2. Không ghi cứng điểm chuẩn, học phí, lương hoặc quy chế thay đổi theo năm trong preset; dùng dữ liệu retrieval động từ `chamAiPipeline.ts`.
3. Thêm kịch bản kiểm thử tương ứng vào `tests/expansion.test.ts` (sử dụng `setChamAiProviderForTest` để không gọi API trả phí).

### 3.6. Biến môi trường sử dụng (Không chứa bí mật)
| Biến môi trường | Phạm vi | Mô tả |
|---|---|---|
| `GEMINI_API_KEY` *(hoặc `API_KEY`)* | Server | Khóa Google Gemini API cho CHẠM AI; nếu bỏ trống, hệ thống tự chuyển sang chế độ `curated-grounding-offline` trung thực. |
| `GEMINI_MODEL` | Server | Model Gemini ưu tiên (cấu hình động qua env, không khóa cứng một model duy nhất). |
| `GEMINI_FALLBACK_MODELS` | Server | Danh sách model dự phòng phân tách bởi dấu phẩy khi model chính gặp lỗi/quá tải. |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | Server | Kết nối Supabase cho tài khoản, đồng bộ hồ sơ, catalog và bảng `public.ai_reports` / `public.consultation_experts`. |
| `DATABASE_URL` | Script migration | Chuỗi kết nối PostgreSQL chỉ dùng khi chạy thủ công `scripts/migrateSupabase.ts` để áp dụng SQL migration. |
| `VITE_API_BASE_URL` | Frontend (Capacitor) | URL gốc máy chủ API cho bản Android Capacitor (`https://chamviec2026.vercel.app`); để trống khi build Web để dùng đường dẫn tương đối `/api/*`. |

---

## 4. Báo cáo kiểm thử, môi trường thực hiện & quy trình áp dụng lên Production

### 4.1. Môi trường kiểm thử
- **Hệ điều hành:** Windows (`PowerShell 5.1.26100.9818`)
- **Runtime:** Node.js `v24.14.1`, npm `11.11.0`, Vite `8.3.2`
- **Trình duyệt E2E & WebGL:** Microsoft Edge `158.0.4370.61` (headless CDP, hardware WebGL + kiểm thử giả lập không có WebGL)
- **Môi trường Android:** JDK `21.0.11` (`C:\Users\ADMIN\.jdks\jbr-21.0.11`), Android SDK (`C:\Users\ADMIN\AppData\Local\Android\Sdk`, Gradle `8.11.1`, `minSdk 24`, `targetSdk 36`, `versionCode 2`).
- **Lưu ý thiết bị thật:** Bản build Android debug APK đã được biên dịch thành công trên máy build Windows; **chưa thực hiện kiểm thử trực tiếp trên điện thoại Android vật lý** và chưa đóng gói phát hành Play Store mới trong nhánh này.

### 4.2. Tổng hợp kết quả kiểm thử tự động & build
| Lệnh / Hạng mục kiểm thử | Kết quả | Chi tiết |
|---|---|---|
| `npm run lint` (`tsc --noEmit`) | **ĐẠT (0 lỗi)** | Toàn bộ mã TypeScript client, server, API & test sạch lỗi |
| `node --import tsx --test tests/expansion.test.ts` | **ĐẠT (16/16)** | Bao quát data audit, taxonomy, 10 labs, canonical majors, filter AND/OR & reset con, catalog stale/offline/idempotent, consultation rỗng & fixtures, ≥22 kịch bản chatbot, streaming/non-streaming parity, UTF-8 split SSE & honest AI reports |
| `node --import tsx --test tests/admissions.test.ts` | **ĐẠT (4/4)** | Khớp 100% SHA-256 snapshot `20261107`, `isThptComparable`, phân trang catalog |
| `npm test` (tổng 39 bài test) | **37/39 ĐẠT** | **0 lỗi phát sinh mới.** Chỉ còn **2 lỗi baseline có từ trước (`adea15a`)** tại `tests/regressions.test.ts:90` và `tests/regressions.test.ts:137` (do chính sách cho phép khách đăng ký trải nghiệm/EIE ở commit `6e40230`; giữ nguyên test theo nguyên tắc không tắt test baseline). |
| `npx tsx scripts/auditCatalogData.ts` | **ĐẠT (`passed: true`)** | `0` trùng ID, `0` liên kết mồ côi, `0` lệch nhóm, `0` lệch `has3D`, `0` rò rỉ tổ hợp, `100%` SHA-256 snapshot |
| `npx tsx scripts/migrateSupabase.ts --dry-run` | **ĐẠT (exit 0)** | `mode: dry-run-offline`, 4.686 bản ghi local, `consultationExpertsSeedCount: 0`, không chạm DB production |
| `npm run build` (Web) | **ĐẠT (`1.88s`)** | Chunk lazy-load đầy đủ cho 10 phòng 3D & `ConsultationView`; giữ đường dẫn `/api/*` tương đối |
| `npm run build:capacitor` | **ĐẠT (`922ms`)** | Nhúng `https://chamviec2026.vercel.app` vào bundle Capacitor chính xác |
| `.\scripts\build-android.ps1 -Mode debug -SkipWebBuild` | **ĐẠT (`BUILD SUCCESSFUL`)** | Tạo `android/app/build/outputs/apk/debug/app-debug.apk` (`7.38 MB`), xác nhận **`No Gradle daemons are running.`** sau build |

### 4.3. Kiểm thử trình duyệt thực tế, tương tác 3D & độ ổn định CPU/GPU/Bộ nhớ
- **Bố cục & điều hướng:** Desktop `1280×800` (`69px` thanh đơn, 13 nút điều khiển, **0 chồng chéo**, `0px` tràn ngang); Mobile `390×844` & `360×844` (**`0px` tràn ngang** trên cả 5 tab chính: `home`, `recommendations`, `admissions`, `tasks`, `consultation`).
- **Mở phòng 3D trực tiếp từ thẻ nghề:** Tìm `"Tủ điều khiển"` trong `Kho 211 Nghề` → bấm `"Thử phòng 3D: Điện công nghiệp"` → mở thẳng `IndustrialElectricalSimulation3D` (không rơi sang 2D); nút Back Android (`chamviec:back`) đóng modal 3D mà không rời tab.
- **4 phòng 3D mới + 6 phòng cũ:** `LabGallery` hiển thị `CHẠM STUDIO / 01—10`, `10/10` ảnh thumbnail tải thành công (`brokenImgs: []`), tương tác điều khiển thực tế hoạt động trên cả 4 phòng mới (đổi MCCB 25A, vệ sinh lọc gió HVAC tăng gió `374 → 720 m³/h`, bật Vùng C mái pin mặt trời, đổi chế độ sạc EV & chứng kiến ngắt bảo vệ quá nhiệt BMS tại `55.7 °C`).
- **Kiểm tra rò rỉ bộ nhớ & WebGL (6 chu kỳ mở/đóng liên tiếp trên Edge `158.0.4370.61`, `--enable-precise-memory-info`, đo sau `HeapProfiler.collectGarbage`):**
  - Heap JS trước mở: **`15.01 MB`**
  - Heap JS đỉnh khi dựng WebGL: **`31.66 MB`**
  - Heap JS sau 6 chu kỳ đóng + GC: **`15.35 MB`** (độ lệch **`+0.34 MB`**, không tăng tuyến tính)
  - Số `<canvas>` WebGL rò rỉ sau khi đóng: **`0`**
- **Chế độ không có WebGL:** Khi giả lập `getContext('webgl'/'webgl2') -> null`, giao diện hiển thị banner thông báo rõ ràng, mở chế độ thay thế thành công và `localStorage` ghi nhận **`0` lượt hoàn thành 3D** (đúng quy tắc không đánh dấu hoàn thành 3D).
- **Chatbot & Báo cáo AI trung thực:** Kiểm thử hội thoại 2 lượt (điện/Toán + hỏi chuyên gia) hoạt động tự nhiên, nút gợi ý mở tab/lab hoạt động, gửi báo cáo khi server trả `503` hiển thị đúng trạng thái nháp cục bộ + nút **"Thử gửi lại"**, bấm thử lại gặp `201` xác nhận đã gửi thành công. **0 lỗi Console/Page exception** xuyên suốt kịch bản.

### 4.4. Các lỗi thực tế được QA phát hiện & xử lý dứt điểm trước bàn giao
1. **`src/utils/admissionData.ts:273` (`isThptComparable`):** Đã sửa điều kiện kiểm tra `cutoffScore !== undefined` để bảo toàn test nền `tests/admissions.test.ts:20` trong khi vẫn chặn mọi giá trị điểm không hợp lệ.
2. **`src/App.tsx:128–161` & các modal con (`chamviec:back`):** Đã phát hiện lỗi thứ tự sự kiện `AT_TARGET` trên `window` khiến nút Back Android thoát tab trước khi đóng phòng 3D/modal; đã vá sạch bằng guard ở `App.tsx` + `{ capture: true }` ở các modal.
3. **`src/server/chamAiPipeline.ts:1260`:** Đã phát hiện câu *"Gia đình em khó khăn tài chính…"* bị phân loại nhầm sang `family_pressure` do từ khóa `"gia đình"`; đã thu hẹp `hasFamily` và đồng bộ fallback 1:1 giữa streaming và non-streaming.
4. **`src/i18n/translations.ts:221,623`:** Đã phát hiện phụ đề tab Thử nghề còn ghi cứng *"5 phòng thực hành 3D"* (VI) / *"4 interactive 3D WebGL labs"* (EN); đã cập nhật sang nhãn không phụ thuộc số cứng.

### 4.5. Lỗi còn lại (Baseline trước triển khai)
- **2 bài test baseline cũ trong `tests/regressions.test.ts` (không phải lỗi phát sinh từ đợt mở rộng):**
  1. `enterprise API rejects guests without consuming a seat` (`tests/regressions.test.ts:90` — trả `201` thay vì `401`).
  2. `admin and EIE APIs require an authenticated account` (`tests/regressions.test.ts:137` — trả `200` thay vì `401`).
  - *Tái hiện:* chạy `npm test`.
  - *Nguyên nhân:* Từ commit `6e40230` sản phẩm đã chuyển sang chế độ khách (guest-first) cho phép học sinh đăng ký trải nghiệm & EIE không cần đăng nhập bắt buộc, trong khi 2 assertion cũ vẫn kỳ vọng `401`. Không tắt test để đảm bảo minh bạch; cần quyết định sản phẩm riêng nếu muốn cập nhật 2 test này.

### 4.6. Quy trình áp dụng dữ liệu & migration an toàn lên Production (khi được phê duyệt)
> **Lưu ý:** Tuyệt đối **chưa** chạy các bước dưới đây trong đợt triển khai này. Chỉ thực hiện sau khi reviewer phê duyệt PR từ nhánh `codex/expand-chamviec`.

1. **Sao lưu trước khi áp dụng:** Tạo bản snapshot/backup cơ sở dữ liệu Supabase production.
2. **Review & kiểm tra dry-run với kết nối thật (chỉ đọc):**
   ```powershell
   npx tsx scripts/auditCatalogData.ts
   npx tsx scripts/migrateSupabase.ts --dry-run
   ```
   Kiểm tra báo cáo JSON in ra (`toInsert`, `toUpdate`, `skippedAdminEdited`, xác nhận `consultationExpertsSeedCount: 0`).
3. **Áp dụng SQL Migration idempotent:** Chạy nội dung file [`supabase/migrations/202612060001_catalog_versioning_and_ai_reports.sql`](../supabase/migrations/202612060001_catalog_versioning_and_ai_reports.sql) trong Supabase SQL Editor (hoặc qua `DATABASE_URL`).
4. **Cập nhật seed có bảo toàn chỉnh sửa quản trị:**
   ```powershell
   npx tsx scripts/migrateSupabase.ts
   ```
   Chạy lại `npx tsx scripts/migrateSupabase.ts --dry-run` lần 2 để xác nhận `toInsert: 0`, `toUpdate: 0` (idempotent).
5. **Triển khai Web & kiểm tra smoke test production:** Merge vào `main`, kiểm tra Vercel live (`GET /api/account?action=catalog&page=0`, `POST /api/ai-reports` trả `201`, `GET /api/ai-reports` không đăng nhập trả `401`, `POST /api/cham-ai/stream` hoạt động).
6. **Đóng gói Android (khi sẵn sàng phát hành bản mới):** Tăng `versionCode` trong `android/app/build.gradle` và chạy `.\scripts\build-android.ps1 -Mode release -AlsoApk` rồi kiểm thử trên thiết bị Android thật trước khi tải lên Play Console.

---

## 5. Bằng chứng giao diện (Visual Evidence)

Toàn bộ ảnh chụp được thu trực tiếp từ bản build production chạy trên `vite preview` (Microsoft Edge `158.0.4370.61`):

| # | Màn hình / Kịch bản | Tệp ảnh bằng chứng | Điểm đã xác minh trực quan |
|---|---|---|---|
| 1 | Bộ lọc tuyển sinh chuẩn hóa (Desktop `1280×800`) | [`docs/expansion-evidence/01-standardized-filters-desktop.png`](./expansion-evidence/01-standardized-filters-desktop.png) | Thanh điều hướng 1 hàng không chồng chéo; tách biệt **Phương thức / Kỳ thi** với **Tổ hợp môn (A00..X26)**; tìm không dấu `"dien"`; chip `Từ khóa: "dien" ×` & `Xóa tất cả` |
| 2 | Tab Tư vấn chuyên gia rỗng (Desktop `1280×800`) | [`docs/expansion-evidence/02-consultation-empty-state.png`](./expansion-evidence/02-consultation-empty-state.png) | Trạng thái rỗng trung thực *"Đội ngũ chuyên gia đang được chuẩn bị & thẩm định"*, `0` hồ sơ giả / form đặt lịch giả, nút **Khám phá kho nghề** & **Mở CHẠM AI** |
| 3 | Phòng 3D #1: Điện công nghiệp & Tủ điều khiển | [`docs/expansion-evidence/03-lab-industrial-electrical.png`](./expansion-evidence/03-lab-industrial-electrical.png) | Tủ điện 3 pha 400V, MCCB/K1/OL1, ampe kìm, băng tải động cơ, 4 góc máy, lưu ý an toàn & giả định rõ ràng |
| 4 | Phòng 3D #2: Nhiệt lạnh & HVAC | [`docs/expansion-evidence/04-lab-hvac-thermal.png`](./expansion-evidence/04-lab-hvac-thermal.png) | Mô hình cắt lớp 4 bước chu trình lạnh & phòng học; phản hồi sau thao tác vệ sinh phin lọc gió (`720 m³/h`), đơn vị °C/kW/m³/h/bar mô phỏng |
| 5 | Phòng 3D #3: Điện mặt trời & Quản lý năng lượng | [`docs/expansion-evidence/05-lab-solar-energy.png`](./expansion-evidence/05-lab-solar-energy.png) | Mái nhà có bóng đổ bồn nước & tum thang, vùng thoáng nắng Vùng C vừa bật (`12 tấm`, `6.6 kWp`, `18.8 kWh/ngày`), giả định `550 Wp/tấm` |
| 6 | Phòng 3D #4: Pin & Trạm sạc xe điện (BMS) | [`docs/expansion-evidence/06-lab-ev-battery.png`](./expansion-evidence/06-lab-ev-battery.png) | Bộ pin cắt lớp 6 module cell, mạch BMS, trụ sạc nhanh DC và trạng thái kích hoạt **ngắt bảo vệ quá nhiệt BMS (`55.7 °C ≥ 55 °C`)** kèm nút **Khôi phục BMS** |
| 7 | Hội thoại tự nhiên CHẠM AI | [`docs/expansion-evidence/07-chatbot-natural-conversation.png`](./expansion-evidence/07-chatbot-natural-conversation.png) | Giọng văn tự nhiên (`mình / em`), trả lời thẳng vào ý học sinh (*"Em thích điện nhưng sợ học nặng Toán"*), nền sau xác nhận phụ đề 3D không còn số cứng `5` |
| 8 | Giao diện Mobile `390×844` (Tab Tư vấn chuyên gia) | [`docs/expansion-evidence/08-mobile-consultation-390.png`](./expansion-evidence/08-mobile-consultation-390.png) | `0px` tràn ngang trên mobile, giữ nguyên thanh điều hướng đáy 5 mục gọn gàng |
| 9 | Báo cáo phản hồi AI xác nhận từ máy chủ | [`docs/expansion-evidence/09-chatbot-ai-report-confirmed.png`](./expansion-evidence/09-chatbot-ai-report-confirmed.png) | Luồng gửi báo cáo trung thực sau bước thử lại (`503` nháp cục bộ → `201` *"Đã gửi báo cáo tới đội ngũ CHẠM VIỆC — Cảm ơn bạn!"*) |
