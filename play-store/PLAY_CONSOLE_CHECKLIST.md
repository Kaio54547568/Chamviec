# Checklist Phát hành CHẠM VIỆC lên Google Play Console (Capacitor 7 — Android)

Hướng dẫn từng bước bằng tiếng Việt từ lúc hoàn tất thông tin đến khi phát hành bản chính thức (**Production**) cho ứng dụng **CHẠM VIỆC - Hướng Nghiệp** (`com.chamviec.app`) đóng gói bằng **Capacitor 7** (Android WebView native — **không có thanh địa chỉ trình duyệt ngay khi mở app**).

---

## Thông tin kỹ thuật cố định (v1.0.0)

| Tham số | Giá trị |
| :--- | :--- |
| **Tên ứng dụng trên Play Store** | `CHẠM VIỆC - Hướng Nghiệp` |
| **Tên hiển thị dưới icon (Launcher)** | `CHẠM VIỆC` |
| **Package Name (Application ID)** | `com.chamviec.app` |
| **Version Name / Version Code** | `1.0.0` / `1` |
| **Công nghệ đóng gói Android** | Capacitor 7 (`capacitor.config.json`, `android/`, `targetSdk = 35`, `minSdk = 23`) |
| **WebView Origin (nội bộ trên máy)** | `https://localhost` (`androidScheme: "https"`) — không hiện thanh URL |
| **Production Backend & Web URL** | `https://chamviec2026.vercel.app/` (nạp từ `.env.capacitor` qua `VITE_API_BASE_URL`) |
| **Privacy Policy URL** | `https://chamviec2026.vercel.app/privacy` |
| **Delete Account URL** | `https://chamviec2026.vercel.app/delete-account` |
| **Tài khoản người dùng** | Đăng nhập/Đăng ký Email & Mật khẩu **tùy chọn** (Supabase Auth) + tự xóa tài khoản trong app; chế độ khách miễn phí không cần đăng nhập |
| **Nhà phát triển (Play Console)** | `Kaio Works` *(Tài khoản cá nhân, phối hợp cùng Nhóm dự án CHẠM VIỆC)* |
| **Email hỗ trợ** | `jenniferha311@gmail.com` |
| **Upload Keystore cục bộ** | `C:\Users\ADMIN\Documents\Pixelbound-Signing\pixelbound-upload.jks` |

---

## GIAI ĐOẠN 0: Rà soát thông tin, cấu hình Supabase Auth và deploy Backend/Web lên Vercel

> **Quan trọng:** Các thay đổi hiện đang giữ cục bộ để bạn rà soát (chưa `git commit` / `git push`).

- [x] **0.1. Thông tin nhà phát triển & email hỗ trợ chính thức đã được điền sẵn** (`Kaio Works (phối hợp cùng Nhóm dự án CHẠM VIỆC)` và `jenniferha311@gmail.com`) đồng bộ tại:
  - `public/privacy.html` & `public/delete-account.html` (cả Tiếng Việt và Tiếng Anh)
  - `src/components/PrivacyPolicyView.tsx`
  - `play-store/STORE_LISTING_VI.md`
  - `play-store/DATA_SAFETY_GUIDE.md`
- [ ] **0.2. Cấu hình Supabase Auth email rate limit TRƯỚC khi mời 12+ Closed Testers:**
  - **Cảnh báo quan trọng:** Dịch vụ gửi email xác nhận mặc định của Supabase Free Plan bị giới hạn rất thấp (chỉ khoảng **2–4 email/giờ**). Nếu nhiều tester đăng ký tài khoản cùng lúc trong giai đoạn Closed Testing sẽ gặp lỗi giới hạn gửi email.
  - Khuyến nghị chọn **1 trong 2 cách** trong **Supabase Dashboard → Authentication**:
    1. **Nhanh nhất cho giai đoạn Closed Testing:** Vào **Providers → Email** → tắt tạm **Confirm email** (`OFF`) để học sinh/tester đăng ký xong đăng nhập và đồng bộ ngay lập tức.
    2. **Chuẩn production lâu dài:** Vào **Project Settings → Auth → SMTP Settings** và cấu hình **Custom SMTP** (ví dụ Resend, Brevo hoặc Postmark) để gửi email xác nhận ổn định không bị giới hạn 2–4 email/giờ.
- [ ] **0.3. Kiểm tra trước khi push:**
  - Chạy `npm run lint` và `npm run build` để đảm bảo web & TypeScript build sạch.
  - Chạy `git status` để chắc chắn **KHÔNG** có file bí mật hoặc artifact build (`*.jks`, `android/keystore.properties`, `android/local.properties`, `android/app/src/main/assets/public/`, `*.aab`, `*.apk`) bị theo dõi bởi Git.
- [ ] **0.4. Commit & Push lên GitHub để Vercel deploy production:**
  - Bản deploy Vercel cần có sẵn **CORS cho origin `https://localhost`** (`src/server/database.ts`, `api/cham-ai.ts`, `api/cham-ai-stream.ts`, `vercel.json`) và endpoint xóa tài khoản `POST /api/account?action=delete` để ứng dụng Android Capacitor hoạt động đầy đủ!
  - Sau khi Vercel deploy xong, mở trình duyệt kiểm tra HTTP 200 tại 4 URL:
    1. `https://chamviec2026.vercel.app/`
    2. `https://chamviec2026.vercel.app/privacy` *(trang Chính sách Quyền riêng tư tĩnh — bắt buộc cho Play Console)*
    3. `https://chamviec2026.vercel.app/delete-account` *(trang Xóa tài khoản tĩnh — bắt buộc cho chính sách Account Deletion của Google Play)*
    4. `https://chamviec2026.vercel.app/manifest.webmanifest` *(cho bản PWA web)*

---

## GIAI ĐOẠN 1: Build file `.aab` có chữ ký (Signed Android App Bundle)

- [ ] **1.1. Chạy script build release 1 lệnh trên Windows PowerShell:**
  ```powershell
  cd C:\Users\ADMIN\Desktop\CODES\Chamviec
  .\scripts\build-android.ps1 -Mode release
  ```
  - Script tự động chọn **JDK 21** (`C:\Users\ADMIN\.jdks\jbr-21.0.11`, bắt buộc cho Capacitor 7 / `JavaVersion.VERSION_21`) và `ANDROID_HOME` (`C:\Users\ADMIN\AppData\Local\Android\Sdk`).
  - Script tự chạy `npm run build:capacitor` (nạp `VITE_API_BASE_URL=https://chamviec2026.vercel.app` từ `.env.capacitor`) → `npx cap sync android` → Gradle `bundleRelease`.
  - Script kiểm tra keystore tại `C:\Users\ADMIN\Documents\Pixelbound-Signing\pixelbound-upload.jks` và hỏi tương tác `Key alias`, `Keystore password`, `Key password` qua `Read-Host -AsSecureString` (hoặc đọc từ biến môi trường `CHAMVIEC_KEYSTORE_*` / file gitignored `android/keystore.properties`), rồi tự xóa sạch biến môi trường trong khối `finally`.
- [ ] **1.2. Xác nhận đầu ra:**
  - File `.aab` đã ký nằm tại: `android\app\build\outputs\bundle\release\app-release.aab`.
  - *(Tùy chọn test trên máy thật trước khi upload)* Chạy `.\scripts\build-android.ps1 -Mode debug` để tạo `android\app\build\outputs\apk\debug\app-debug.apk` (hoặc thêm `-AlsoApk` khi build release).
  - **Tuyệt đối không commit** file `.jks`, `android/keystore.properties`, `.apk` hay `.aab` lên Git.

---

## GIAI ĐOẠN 2: Tạo ứng dụng trên Google Play Console & Điền App Content / Store Listing

- [ ] **2.1. Tạo ứng dụng mới (Create app):**
  - Mở [Google Play Console](https://play.google.com/console) → **Create app**.
  - App name: `CHẠM VIỆC - Hướng Nghiệp`
  - Default language: **Vietnamese (`vi`)**
  - App or game: **App** | Free or paid: **Free**
  - Xác nhận Developer Program Policies & US export laws → **Create app**.
- [ ] **2.2. Hoàn thành phần App Content (Nội dung ứng dụng):**
  - Mở tài liệu [`play-store/DATA_SAFETY_GUIDE.md`](./DATA_SAFETY_GUIDE.md) và điền từng mục theo đúng hướng dẫn:
    - Privacy policy: `https://chamviec2026.vercel.app/privacy`
    - App access: **All functionality is available without special access** *(toàn bộ tính năng chính mở ngay ở chế độ khách; tài khoản Email/Mật khẩu là tùy chọn để đồng bộ đám mây)*
    - Ads: **No**
    - Content ratings (IARC): trả lời bảng hỏi → nhận chứng nhận 3+ / Everyone
    - Target audience: **13–15, 16–17, 18+** (hoặc **16–17, 18+**; **KHÔNG chọn dưới 13 tuổi**)
    - News apps / Health apps / Government apps / Financial features: **No**
    - Data safety:
      - Account creation: **Username, password, and other authentication** (Optional)
      - Account & data deletion URL: **`https://chamviec2026.vercel.app/delete-account`**
      - Data types: điền chính xác bảng trong mục 1.2 của `DATA_SAFETY_GUIDE.md` (gồm `Personal info → Name, Email address, User IDs, Phone number, Other info` và `Messages → Other in-app messages` xử lý tức thời cho CHẠM AI)
    - AI-generated content: khai báo sử dụng Generative AI (CHẠM AI) kèm banner chú thích AI & nút "Báo cáo" tích hợp sẵn.
- [ ] **2.3. Hoàn thành Main Store Listing (Trang cửa hàng):**
  - Sao chép tên, mô tả ngắn, mô tả đầy đủ, danh mục (`Education`), thẻ và email hỗ trợ từ [`play-store/STORE_LISTING_VI.md`](./STORE_LISTING_VI.md).
  - Upload tài sản đồ họa từ `play-store/assets/`:
    - App icon: `play-store/assets/app-icon-512.png` (`512×512`)
    - Feature graphic: `play-store/assets/feature-graphic-1024x500.png` (`1024×500`)
    - Phone screenshots: toàn bộ 6 ảnh trong `play-store/assets/screenshots/` (`01-home.png` → `06-simulation-tasks.png`).

---

## GIAI ĐOẠN 3: Tải `.aab` lên Internal Testing & Kiểm thử trên điện thoại Android thật

> **Điểm vượt trội của Capacitor:** Vì CHẠM VIỆC chạy trong **Android WebView native** (gói toàn bộ giao diện React + font chữ ngay trong app), ứng dụng **KHÔNG có thanh địa chỉ trình duyệt Chrome** ngay từ lần mở đầu tiên — bạn **KHÔNG bắt buộc** phải lấy SHA-256 Play App Signing dán vào `assetlinks.json` để ẩn thanh URL như khi dùng TWA! *(File `public/.well-known/assetlinks.json` chỉ cần cập nhật nếu sau này bạn muốn thêm Android App Links mở trực tiếp link web vào app.)*

- [ ] **3.1. Tạo bản phát hành Internal Testing:**
  - Vào **Testing → Internal testing → Create new release**.
  - Nếu Play Console hỏi bật **Play App Signing**, chọn **Continue / Use Google-generated key** (mặc định khuyến nghị).
  - Upload file `android\app\build\outputs\bundle\release\app-release.aab`.
  - Release name: `1.0.0 (1)` | Release notes: sao chép mục What's New v1.0.0 trong `STORE_LISTING_VI.md`.
  - Bấm **Next → Save → Start rollout to Internal testing**.
- [ ] **3.2. Kiểm thử thực tế trên điện thoại Android:**
  - Thêm email của bạn vào danh sách tester ở **Internal testing** → mở opt-in link → cài đặt ứng dụng từ Google Play.
  - Mở ứng dụng **CHẠM VIỆC** và kiểm tra:
    - [ ] Splash screen hiển thị gọn gàng trên nền kem ấm `#FFF8F1`, chuyển vào giao diện mượt mà.
    - [ ] Thanh điều hướng dưới cùng (5 tab Material 3 + nút **Thêm** mở bottom sheet) và nút nổi **CHẠM AI** không chồng lấn, không tràn ngang.
    - [ ] Nút **Back** phần cứng/vuốt cạnh Android hoạt động tự nhiên (đóng hộp thoại Đăng nhập/Tài khoản, CHẠM AI, bottom sheet → quay lại tab trước → về Trang chủ → thoát app).
    - [ ] Kiểm thử **Chế độ khách** (dùng ngay không cần đăng nhập) VÀ **Tài khoản tùy chọn** (tạo tài khoản test → làm RIASEC → đồng bộ Web ↔ Android → mở **Tài khoản → Xóa tài khoản** 2 bước → xác nhận tài khoản bị xóa vĩnh viễn và cache cục bộ được dọn sạch).
    - [ ] Các chức năng gọi API online (CHẠM AI hỏi đáp, nút **Báo cáo** phản hồi AI, danh sách đợt Trải nghiệm doanh nghiệp, đăng ký EIE) hoạt động bình thường với backend `https://chamviec2026.vercel.app`.
    - [ ] Mở liên kết ngoài (website trường đại học, YouTube) mở gọn trong trình duyệt ngoài (`@capacitor/browser`) và quay lại app trơn tru.
    - [ ] Mở mục **Quyền riêng tư** trong app và xác nhận hiển thị đúng thông tin `Kaio Works`, email `jenniferha311@gmail.com` và liên kết `/delete-account`.

---

## GIAI ĐOẠN 4: Closed Testing (Bắt buộc với tài khoản cá nhân tạo sau 11/2023)

Nếu tài khoản Google Play của bạn là **tài khoản cá nhân (Personal account)** mới:
- [ ] **4.1. Xác nhận lại cấu hình Supabase Auth email rate limit (bước 0.2)** trước khi gửi link mời tester, để tránh tester đăng ký tài khoản cùng lúc gặp lỗi giới hạn email xác nhận.
- [ ] **4.2. Tạo bản phát hành Closed testing:**
  - Vào **Testing → Closed testing → Manage track → Create new release**.
  - Chọn **Add from library** để dùng lại đúng file `.aab` (v1.0.0) đã kiểm thử ở Internal Testing, rồi gửi xét duyệt (Review release).
- [ ] **4.3. Tuyển tối thiểu 12 người thử nghiệm (Testers) trong 14 ngày liên tục:**
  - Tạo Email list (tối thiểu 12–15 Gmail để dự phòng người rời sớm), gửi link opt-in cho người thử nghiệm (bạn bè, giáo viên, học sinh, người thân dùng Android).
  - Nhắc mọi người:
    1. Bấm **Become a tester** trên link opt-in.
    2. Tải cài ứng dụng từ Play Store.
    3. Giữ ứng dụng trên máy và mở trải nghiệm định kỳ trong **ít nhất 14 ngày liên tục**.
- [ ] **4.4. Ghi nhận phản hồi & cải thiện (nếu có):**
  - Thu thập góp ý thực tế từ tester (tốc độ tải, hiển thị trên màn hình nhỏ, đồng bộ tài khoản, gợi ý ngành nghề) — bạn sẽ cần tóm tắt các góp ý này khi gửi đơn xin lên Production.

---

## GIAI ĐOẠN 5: Xin quyền Production & Phát hành chính thức

- [ ] **5.1. Gửi đơn Apply for production access** (sau khi bộ đếm 12 tester / 14 ngày hoàn tất):
  - Trả lời trung thực, cụ thể về nhóm thử nghiệm, phản hồi đã nhận được và cách bạn kiểm chứng ứng dụng sẵn sàng cho học sinh THPT Việt Nam.
- [ ] **5.2. Phát hành lên Production:**
  - Vào **Release → Production → Create new release** → chọn `.aab` đã xác minh → **Review release → Start rollout to Production**.
  - Chờ Google Play duyệt (thường 1–7 ngày cho ứng dụng mới).

---

## PHỤ LỤC: Quy trình chuyển sang Tên miền riêng (Custom Domain) trong tương lai

Khi bạn mua tên miền riêng (ví dụ `https://chamviec.vn`), thực hiện theo đúng thứ tự sau để **không làm gián đoạn người dùng đang cài app v1.0.0**:

1. **Bước 1 — Cấu hình tên miền mới trên Vercel (chạy song song domain cũ):**
   - Gắn `chamviec.vn` vào project Vercel hiện tại.
   - **Giữ nguyên** `chamviec2026.vercel.app` hoạt động bình thường (KHÔNG xóa ngay) để người dùng bản v1.0.0 chưa kịp cập nhật vẫn gọi API thành công.
   - Xác minh cả `https://chamviec.vn/privacy` và `https://chamviec.vn/delete-account` trả HTTP 200, và thêm `https://chamviec.vn` vào danh sách origin CORS trong `src/server/database.ts`.
2. **Bước 2 — Cập nhật API Base URL & tăng phiên bản Android:**
   - Đổi `VITE_API_BASE_URL=https://chamviec.vn` trong file `.env.capacitor`.
   - Tăng phiên bản trong `android/app/build.gradle`: `versionCode 2`, `versionName "1.1.0"`.
3. **Bước 3 — Build `.aab` mới & phát hành bản cập nhật:**
   - Chạy lại `.\scripts\build-android.ps1 -Mode release` bằng **đúng cùng Upload Keystore cũ** (`pixelbound-upload.jks`).
   - Upload lên Play Console → kiểm thử trên Internal Testing → phát hành Production.
4. **Bước 4 — Cập nhật URL trên Google Play Console:**
   - Đổi **Website** thành `https://chamviec.vn/`, **Privacy Policy URL** thành `https://chamviec.vn/privacy`, và **Delete account URL** thành `https://chamviec.vn/delete-account` trong Play Console.
