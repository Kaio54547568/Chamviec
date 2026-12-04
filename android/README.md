# CHẠM VIỆC — Native Android App (Capacitor 7)

Dự án ứng dụng Android native bọc bằng **Capacitor 7** cho **CHẠM VIỆC - Hướng Nghiệp** (`com.chamviec.app`). Ứng dụng chạy trong Android WebView native — **không có thanh địa chỉ trình duyệt (URL bar)** và không cần cấu hình Digital Asset Links (`assetlinks.json`) để ẩn thanh trình duyệt như TWA.

## Cấu hình ứng dụng

| Thuộc tính | Giá trị |
|---|---|
| **Application ID** | `com.chamviec.app` |
| **Tên trên Play Store** | `CHẠM VIỆC - Hướng Nghiệp` |
| **Tên hiển thị trên Launcher** | `CHẠM VIỆC` |
| **Version** | `1.0.0` (`versionCode = 1`) |
| **WebView Origin** | `https://localhost` (`androidScheme: "https"`) |
| **Production API Base URL** | `https://chamviec2026.vercel.app` (nạp từ `.env.capacitor` khi build `vite build --mode capacitor`) |
| **SDK Targets** | `minSdk = 23`, `compileSdk = 35`, `targetSdk = 35` (Android 15+) |
| **Permissions** | Chỉ `android.permission.INTERNET` (`usesCleartextTraffic="false"`) |
| **Capacitor Plugins** | `@capacitor/app`, `@capacitor/browser`, `@capacitor/splash-screen`, `@capacitor/status-bar` |
| **Config File** | `capacitor.config.json` (dùng JSON để tương thích hoàn toàn với TypeScript 7.0.2 của dự án) |

## Yêu cầu môi trường máy build (Windows)

- **Node.js & npm**: đã cài trong repo (`npm install`).
- **JDK 21** (bắt buộc bởi Capacitor 7 / Gradle 8.11.1 / `JavaVersion.VERSION_21`):
  - Đường dẫn mặc định trên máy: `C:\Users\ADMIN\.jdks\jbr-21.0.11`
  - **Lưu ý quan trọng**: `JAVA_HOME` mặc định hệ thống là JDK 23 (gây lỗi tương thích với Gradle 8.11.1), còn JDK 17 không biên dịch được target Java 21 của Capacitor 7. Luôn dùng script `scripts/build-android.ps1` (tự động chọn JDK 21) hoặc đặt `CHAMVIEC_JDK_HOME` / `JAVA_HOME` trỏ tới JDK 21 trước khi chạy `gradlew.bat`.
- **Android SDK**: `C:\Users\ADMIN\AppData\Local\Android\Sdk` (cần `platforms/android-35` và `build-tools/35.0.0+`).
- **Upload Keystore** (đã xác nhận tồn tại trên máy):
  `C:\Users\ADMIN\Documents\Pixelbound-Signing\pixelbound-upload.jks`

## Cách build nhanh (1 lệnh PowerShell)

Từ thư mục gốc repo (`c:\Users\ADMIN\Desktop\CODES\Chamviec`):

### 1. Build Debug APK (cài thử trực tiếp lên điện thoại / emulator)

```powershell
.\scripts\build-android.ps1 -Mode debug
```

Script tự chạy `npm run build:capacitor` -> `npx cap sync android` -> `gradlew.bat assembleDebug`.

Output: `android\app\build\outputs\apk\debug\app-debug.apk`

### 2. Build Signed Release AAB (upload lên Google Play Console)

```powershell
.\scripts\build-android.ps1 -Mode release
```

Script sẽ:
1. Tự đặt `JAVA_HOME` (JDK 21) và `ANDROID_HOME`.
2. Build bản web cho Capacitor (`vite build --mode capacitor` với `VITE_API_BASE_URL=https://chamviec2026.vercel.app`) và đồng bộ tài nguyên web + plugin vào `android/`.
3. Kiểm tra keystore tại `C:\Users\ADMIN\Documents\Pixelbound-Signing\pixelbound-upload.jks`.
4. Hỏi tương tác `Key alias`, `Keystore password`, và `Key password` bằng `Read-Host -AsSecureString` (không ghi ra đĩa, tự xóa sạch biến môi trường trong khối `finally`).
5. Build file AAB đã ký tại `android\app\build\outputs\bundle\release\app-release.aab`.

Các tùy chọn thêm:
- Build cả file Release APK song song với AAB:
  ```powershell
  .\scripts\build-android.ps1 -Mode release -AlsoApk
  ```
- In dấu vân tay SHA-256 của upload keystore sau khi build:
  ```powershell
  .\scripts\build-android.ps1 -Mode release -PrintSha256
  ```
- Chạy dry-run Release không ký (không hỏi mật khẩu, phục vụ kiểm thử build):
  ```powershell
  .\scripts\build-android.ps1 -Mode release -Unsigned
  ```
- Bỏ qua bước build web nếu vừa chạy `npm run cap:sync` ngay trước đó:
  ```powershell
  .\scripts\build-android.ps1 -Mode debug -SkipWebBuild
  ```

### 3. Cung cấp thông tin ký không tương tác (tùy chọn)

Bạn có thể dùng 1 trong 2 cách (cả 2 đều an toàn và KHÔNG bao giờ commit lên Git):

- **Biến môi trường**: `CHAMVIEC_KEYSTORE_PATH`, `CHAMVIEC_KEYSTORE_PASSWORD`, `CHAMVIEC_KEY_ALIAS`, `CHAMVIEC_KEY_PASSWORD`
- **File local `android/keystore.properties`** (đã nằm trong `.gitignore` — xem mẫu tại [keystore.properties.example](keystore.properties.example))

> **Quy tắc bảo mật**: KHÔNG BAO GIỜ commit `*.jks`, `*.keystore`, `android/keystore.properties`, hoặc mật khẩu vào Git.

## Upload lên Google Play Console

1. Chạy `.\scripts\build-android.ps1 -Mode release` để tạo file đã ký `android\app\build\outputs\bundle\release\app-release.aab`.
2. Đảm bảo backend trên Vercel (`https://chamviec2026.vercel.app`) đã được deploy bản mới nhất (gồm CORS cho `https://localhost` và trang `/privacy`).
3. Vào **Google Play Console -> Testing -> Closed testing** (hoặc **Internal testing** trước) -> tạo release mới -> tải lên `app-release.aab`.
4. Do ứng dụng dùng **Capacitor native WebView**, app mở toàn màn hình native ngay lập tức mà **không** cần bước sao chép SHA-256 vào `assetlinks.json` để ẩn thanh địa chỉ Chrome.

## Lưu ý đồng bộ web & tăng phiên bản

- Khi sửa giao diện hoặc logic web, chạy `npm run cap:sync` (hoặc chạy thẳng `.\scripts\build-android.ps1`), toàn bộ bundle mới từ `dist/` sẽ tự động được copy vào `android/app/src/main/assets/public/` (thư mục này nằm trong `.gitignore`).
- Trước mỗi bản phát hành mới lên Play Console, tăng `versionCode` (ví dụ `1` -> `2`) và `versionName` (ví dụ `"1.0.0"` -> `"1.0.1"`) trong `android/app/build.gradle`.
- Nếu đổi sang tên miền backend riêng trong tương lai (ví dụ `https://chamviec.vn`), chỉ cần cập nhật `VITE_API_BASE_URL` trong `.env.capacitor`, cập nhật allowlist CORS ở backend và build lại `.aab`.
