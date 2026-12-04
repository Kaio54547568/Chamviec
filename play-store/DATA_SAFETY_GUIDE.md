# Hướng dẫn Khai báo Data Safety & App Content trên Google Play Console — CHẠM VIỆC (v1.0.0)

Tài liệu này được đối chiếu trực tiếp từ mã nguồn thực tế của **CHẠM VIỆC** (`com.chamviec.app`, `https://chamviec2026.vercel.app/`):
- `src/utils/storage.ts` (lưu trữ cục bộ `localStorage`)
- `src/components/AuthContext.tsx` (chế độ khách thuần v1 — không có luồng đăng ký/đăng nhập)
- `src/components/EnterpriseExperienceView.tsx` & `src/server/persistentHandlers.ts` (`POST /api/enterprise/register`)
- `src/components/Admission2026Center.tsx` & `src/server/persistentHandlers.ts` (`POST /api/eie/register-english-account`)
- `src/components/ChamAiChatbot.tsx`, `api/cham-ai-stream.ts` & `src/server/chamAiService.ts` (`POST /api/cham-ai/stream`, `@google/genai`)
- `src/components/VideoStoriesView.tsx` (nhúng video qua `youtube-nocookie.com`)
- `package.json`, `capacitor.config.json` & `android/` (ứng dụng Android native bọc bằng **Capacitor 7**, không tích hợp SDK quảng cáo, không tích hợp SDK phân tích/theo dõi, chỉ dùng quyền `INTERNET`, `usesCleartextTraffic="false"`)

> **Lưu ý trước khi gửi xét duyệt:** Thông tin nhà phát triển **Kaio Works (phối hợp cùng Nhóm dự án CHẠM VIỆC)** và email hỗ trợ **`jenniferha311@gmail.com`** đã được điền đồng bộ trong `public/privacy.html` và `src/components/PrivacyPolicyView.tsx`. Hãy đảm bảo đã deploy bản mới nhất lên `https://chamviec2026.vercel.app/privacy` trước khi bấm gửi xét duyệt trên Play Console.

---

## PHẦN 1: DATA SAFETY (AN TOÀN DỮ LIỆU) — ĐIỀN TỪNG MỤC

### 1.1. Tổng quan thu thập & bảo mật (Data collection and security)

| Câu hỏi trên Play Console | Lựa chọn chính xác | Giải thích dựa trên mã nguồn |
| :--- | :--- | :--- |
| **Does your app collect or share any of the required user data types?** | **Yes** | Ứng dụng có 2 biểu mẫu đăng ký tự nguyện gửi dữ liệu lên máy chủ (`POST /api/enterprise/register`, `POST /api/eie/register-english-account`) và hộp thoại **CHẠM AI** gửi câu hỏi + ngữ cảnh học tập lên máy chủ để gọi Google Gemini API. |
| **Is all of the user data collected by your app encrypted in transit?** | **Yes** | Toàn bộ kết nối sử dụng HTTPS/TLS (`https://chamviec2026.vercel.app`, Supabase HTTPS, Google Gemini API HTTPS). |
| **Which of the following methods of account creation does your app support?** | **My app does not allow users to create an account** | Phiên bản v1.0.0 hoạt động ở **Guest Mode thuần** (`AuthContext.tsx` có `requireLogin: () => true`, không hiển thị UI đăng ký/đăng nhập). |
| **Do you provide a way for users to request that their data is deleted?** | **Yes** *(khuyến nghị)* | Người dùng có thể gửi yêu cầu xóa dữ liệu đã đăng ký (Trải nghiệm doanh nghiệp / EIE) qua email hỗ trợ `jenniferha311@gmail.com` được công bố rõ tại `https://chamviec2026.vercel.app/privacy` (và tự xóa hồ sơ cục bộ trên thiết bị bất cứ lúc nào). Điền **Delete data URL**: `https://chamviec2026.vercel.app/privacy` *(phần Quyền của người dùng & Xóa dữ liệu)*. |
| **Independent security review** | **No** *(bỏ qua / không đánh dấu)* | Không cần nếu chưa có chứng nhận MASA. |

---

### 1.2. Các loại dữ liệu cần khai báo (Data types)

> **Lưu ý quy tắc của Google Play Data Safety:**
> - Dữ liệu chỉ lưu cục bộ trong `localStorage` trên thiết bị (`cham_viec_student_profile_v2`, `cham_viec_riasec_answers`, `cham_viec_lang`, `cham_lab_quality`, `cham_viec_ai_reports`) **KHÔNG** bị tính là "collected" vì không rời khỏi thiết bị.
> - Kết quả trắc nghiệm RIASEC ở chế độ khách (`POST /api/test-attempts`) chỉ gửi 24 số nguyên `1–5` để tính điểm và **không ghi vào cơ sở dữ liệu** khi chưa có tài khoản (`persistentHandlers.ts` dòng 95–126).
> - Theo định nghĩa của Google Play, việc chuyển tiếp prompt cho **Google Gemini API** để xử lý sinh câu trả lời dưới vai trò **Service Provider** (nhà cung cấp hạ tầng xử lý theo ủy quyền của ứng dụng, không bán hay dùng cho quảng cáo) **không** được tính là "Shared with third parties", nhưng vẫn cần công bố rõ ràng trong Chính sách Quyền riêng tư (đã có sẵn trong `public/privacy.html`).

Hãy đánh dấu **CHỈ** các mục sau trong bảng **Data types**:

#### Nhóm 1: **Personal info** (Thông tin cá nhân)
| Mục con | Chọn? | Collected / Shared | Processed ephemerally? | Required or Optional? | Purpose (Mục đích) | Nguồn trong mã nguồn |
| :--- | :---: | :--- | :---: | :--- | :--- | :--- |
| **Name** | **Có** | **Collected** *(không Shared)* | **No** *(lưu khi đăng ký)* | **Users can choose** (Optional) | **App functionality** | `studentName`, `guardianName` trong `EnterpriseExperienceView.tsx`; `fullName` trong `Admission2026Center.tsx` (EIE). |
| **Email address** | **Có** | **Collected** *(không Shared)* | **No** | **Users can choose** (Optional) | **App functionality** | `studentEmail` trong `EnterpriseExperienceView.tsx`; `contactEmail` trong `Admission2026Center.tsx` (EIE). |
| **Phone number** | **Có** | **Collected** *(không Shared)* | **No** | **Users can choose** (Optional) | **App functionality** | `studentPhone`, `guardianPhone` trong `EnterpriseExperienceView.tsx`. |
| **Other info** | **Có** | **Collected** *(không Shared)* | **No** | **Users can choose** (Optional) | **App functionality** | `schoolName`, `grade`, `isInternationalStudent`, `specialRequests` (`EnterpriseExperienceView.tsx`); `gradeLevel` (`Admission2026Center.tsx`). |
| User IDs / Address / Race / Political / Sexual orientation | **Không** | — | — | — | — | Không thu thập. |

#### Nhóm 2: **Messages** hoặc **App activity** (cho tính năng hỏi đáp CHẠM AI)
| Mục con | Chọn? | Collected / Shared | Processed ephemerally? | Required or Optional? | Purpose (Mục đích) | Nguồn trong mã nguồn |
| :--- | :---: | :--- | :---: | :--- | :--- | :--- |
| **Messages → Other in-app messages** *(hoặc App activity → Other user-generated content)* | **Có** | **Collected** *(không Shared)* | **Yes** *(xử lý tức thời, máy chủ CHẠM VIỆC không lưu lịch sử chat vào DB)* | **Users can choose** (Optional) | **App functionality** | `ChamAiChatbot.tsx` gửi `message`, `chatHistory` (tối đa 10 lượt gần nhất) và ngữ cảnh học tập không định danh tới `/api/cham-ai/stream` để gọi Google Gemini API. |

> **Lưu ý chọn 1 trong 2 cho CHẠM AI:** Với chatbot AI, Play Console chấp nhận khai báo ở **Messages → Other in-app messages** (hoặc **App activity → Other user-generated content**), đánh dấu **Collected = Yes**, **Processed ephemerally = Yes**, **Optional = Yes**, **Purpose = App functionality**. Không cần đánh dấu cả hai nếu không trùng chức năng; khuyến nghị chọn **Messages → Other in-app messages** vì phản ánh sát nhất tin nhắn chat với trợ lý AI.

#### Các nhóm KHÔNG thu thập (Để trống / KHÔNG chọn):
- **Location** (Approximate / Precise): **KHÔNG** (không xin quyền vị trí, không đọc GPS/IP để định vị).
- **Financial info** (User payment info, Purchase history, Credit score...): **KHÔNG** (không có cổng thanh toán trực tuyến, `paymentGatewayStatus: 'NOT_CONFIGURED'`, không có IAP; chi phí tham quan doanh nghiệp nếu có là hoạt động ngoại khóa trực tiếp bên ngoài ứng dụng).
- **Health and fitness**: **KHÔNG**.
- **Photos and videos / Audio / Files and docs / Calendar / Contacts**: **KHÔNG**.
- **Web browsing**: **KHÔNG**.
- **App info and performance** (Crash logs, Diagnostics): **KHÔNG** (không cài Crashlytics, Sentry hay SDK telemetry).
- **Device or other IDs**: **KHÔNG** (không dùng Advertising ID, không gắn Google Analytics / Firebase Analytics / Meta SDK).

---

## PHẦN 2: CÁC KHAI BÁO APP CONTENT BẮT BUỘC KHÁC

### 2.1. Privacy Policy (Chính sách quyền riêng tư)
- **URL điền vào Play Console:** `https://chamviec2026.vercel.app/privacy`
- Đã kiểm tra: trả về trang HTML tĩnh độc lập (`public/privacy.html` qua rewrite `/privacy -> /privacy.html` trong `vercel.json`), không cần JavaScript nên bot kiểm duyệt Google Play đọc trực tiếp được 100%, song ngữ Việt/Anh, có hướng dẫn xóa dữ liệu.

### 2.2. App Access (Quyền truy cập ứng dụng cho đội ngũ kiểm duyệt)
- Chọn: **All functionality in my app is available without any access restrictions** *(Toàn bộ tính năng đều truy cập được mà không cần đăng nhập hay quyền đặc biệt)*.
- Nếu cần để lại ghi chú cho reviewer (khi có ô ghi chú):
  > *v1.0.0 runs in pure guest mode with no login or account required. All career assessments, 200+ careers, simulation tasks, university cutoffs, and CHẠM AI are accessible immediately. Enterprise Experience programs listed in the app are real-world, offline in-person educational site visits organized outside the app (not digital goods or in-app purchases).*

### 2.3. Ads (Quảng cáo)
- **Does your app contain ads?** → **No, my app does not contain ads.**
- Lý do: Không tích hợp AdMob, LevelPlay hay bất kỳ mạng quảng cáo nào; không đặt banner/video quảng cáo trong web app.

### 2.4. Content Rating (Đánh giá độ tuổi — IARC Questionnaire)
- **Email nhận chứng nhận IARC:** `jenniferha311@gmail.com`
- **Category trong bảng hỏi IARC:** **Reference, News, or Educational** *(Ứng dụng giáo dục / tham khảo)*.
- **Câu trả lời đề xuất theo thực tế ứng dụng:**
  - Violence / Fear / Sexuality / Simulated Gambling / Controlled Substances / Crude Humor / Profanity: **No** (tất cả).
  - Does the app allow users to interact or exchange content with other users (user-to-user chat, forums, social sharing)? → **No** *(chỉ có chatbot AI 1-1 với học sinh, không có diễn đàn công khai hay nhắn tin giữa người dùng với nhau)*.
  - Does the app share user's current physical location with other users? → **No**.
  - Does the app allow users to purchase digital goods? → **No**.
  - Is the app a web browser or search engine? → **No** *(là ứng dụng hướng nghiệp chuyên biệt chạy trong Android WebView native bằng Capacitor 7, chỉ kết nối API tới backend `https://chamviec2026.vercel.app`)*
- **Kết quả dự kiến:** **PEGI 3 / ESRB Everyone (E) / IARC 3+**.

### 2.5. Target Audience and Content (Đối tượng mục tiêu)
- **Target age groups:** Chọn **13–15**, **16–17**, và **18 and over** *(hoặc chỉ **16–17** và **18 and over** nếu muốn tối giản rủi ro xét duyệt độ tuổi)*.
- **TUYỆT ĐỐI KHÔNG chọn** các nhóm **Under 5**, **6–8**, hoặc **9–12**!
  - Lý do: CHẠM VIỆC phục vụ học sinh THPT lớp 10–12 (15–18 tuổi) chọn ngành đại học & nghề nghiệp. Việc chọn nhóm dưới 13 tuổi sẽ kích hoạt chính sách *Google Play Families Policy* không phù hợp với sản phẩm.
- **Could your store listing unintentionally appeal to children?** → **No** *(giao diện hướng nghiệp & tuyển sinh đại học thiết kế chững chạc dành cho học sinh THPT / thanh thiếu niên, không dùng nhân vật hoạt hình trẻ nhỏ)*.

### 2.6. News Apps / COVID-19 / Health Apps / Government Apps / Financial Features
| Mục khai báo | Lựa chọn | Lưu ý tuân thủ |
| :--- | :--- | :--- |
| **News apps** | **No** | Dải "Tin Tuyển Sinh 2026" là thông tin tổng hợp quy chế & lịch tuyển sinh giáo dục, không phải báo chí/tin tức tổng hợp. |
| **Health apps** | **No** | Thông tin nghề Bác sĩ/Điều dưỡng/Dược sĩ chỉ nhằm mục đích hướng nghiệp giáo dục, không chẩn đoán hay tư vấn y tế. |
| **Government apps** | **No** | Ứng dụng độc lập, không đại diện cho Bộ GD&ĐT hay cơ quan nhà nước; luôn gắn liên kết nguồn chính thức để học sinh đối chiếu. |
| **Financial features** | **My app doesn't provide any financial features** | Không cho vay, ví điện tử hay thanh toán trong app. Ghi chú về `ticketPriceVND` ở tab Trải nghiệm doanh nghiệp đã ghi rõ là chương trình tham quan trực tiếp ngoài đời thực tổ chức bên ngoài ứng dụng. |

### 2.7. AI-Generated Content Policy (Chính sách nội dung do AI tạo)
- **Does your app use generative AI to create content for users?** → **Yes** (tính năng **CHẠM AI** sử dụng Google Gemini API).
- **Biện pháp tuân thủ đã tích hợp sẵn trong ứng dụng (`src/components/ChamAiChatbot.tsx`):**
  1. **Thông báo minh bạch (AI Disclaimer):** Banner rõ ràng ngay đầu khung chat CHẠM AI (song ngữ VI/EN) nhắc người dùng nội dung được tạo tự động bởi AI chỉ mang tính tham khảo hướng nghiệp và cần đối chiếu nguồn tuyển sinh chính thức.
  2. **Cơ chế báo cáo trong ứng dụng (In-app Reporting):** Mọi phản hồi của CHẠM AI đều có nút **"Báo cáo" / "Report"** mở hộp chọn lý do (`Thông tin không chính xác`, `Nội dung không phù hợp`, `Không an toàn cho học sinh`, `Khác` + ghi chú tùy chọn), lưu báo cáo (`cham_viec_ai_reports`), hiển thị xác nhận đã tiếp nhận và cho phép ẩn/hiện nội dung đã báo cáo.
  3. **Kiểm soát ngữ cảnh an toàn (System Prompt Guardrails):** `src/server/chamAiService.ts` giới hạn vai trò CHẠM AI trong tư vấn hướng nghiệp trung thực, phù hợp lứa tuổi học sinh THPT, không bịa đặt điểm chuẩn và khuyến cáo không nhập dữ liệu nhạy cảm.

---

## PHẦN 3: LƯU Ý VỀ DỊCH VỤ BÊN THỨ BA & QUYỀN ANDROID

1. **YouTube Embedded Videos (`VideoStoriesView.tsx`):**
   - Nhúng qua tên miền tăng cường riêng tư `https://www.youtube-nocookie.com/embed/...` và có nút mở trực tiếp sang YouTube khi cần.
   - Đã được công bố trong `public/privacy.html` (khi người dùng bấm phát video, YouTube/Google có thể xử lý dữ liệu kết nối theo Chính sách quyền riêng tư của Google).
2. **Quyền Android trong `android/app/src/main/AndroidManifest.xml` (Capacitor 7):**
   - Chỉ khai báo quyền tối thiểu `android.permission.INTERNET` và khóa `android:usesCleartextTraffic="false"` (chỉ cho phép HTTPS) — không xin quyền Camera, Micro, Vị trí, Bộ nhớ hay Danh bạ.
   - Các liên kết bên ngoài (website trường đại học, YouTube) được mở an toàn qua `@capacitor/browser` (Chrome Custom Tabs) và giao diện chính chạy trong WebView cục bộ (`https://localhost`) không có thanh địa chỉ trình duyệt.
   - Giúp quá trình kiểm duyệt tự động của Google Play nhanh chóng và không phát sinh cảnh báo quyền nhạy cảm.
