# Cấu hình đăng nhập Google cho ComHub

Hướng dẫn này dùng Supabase Cloud và chạy ComHub trên máy local. Chuẩn bị quyền chỉnh sửa project Google Cloud và Supabase, Node.js 24 với npm, Java 21 và Maven. Hai thư mục mã nguồn là `fe-resource-management` và `be-resource-management`.

## 1. Lấy thông tin từ Supabase

1. Mở [Supabase Dashboard](https://supabase.com/dashboard) và chọn project dùng cho ComHub. Nếu thiết lập môi trường mới, tạo project rồi lưu mật khẩu database để dùng ở bước 5.
2. Mở **Connect**, sao chép **Project URL** và **Publishable key** (`sb_publishable_…`). Publishable key cũng có trong **Settings → API Keys**. Dùng URL dạng `https://<project-ref>.supabase.co` cho cả FE và BE, bỏ dấu `/` ở cuối. [Tài liệu API keys của Supabase](https://supabase.com/docs/guides/getting-started/api-keys)
3. Vào **Authentication → Sign In / Providers → Google**, sao chép **Callback URL (for OAuth)**. Với domain mặc định, URL có dạng `https://<project-ref>.supabase.co/auth/v1/callback`. [Hướng dẫn Google của Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)

Khi làm local với Supabase Cloud, điền các URL như sau.

| Nơi điền | Giá trị local |
| --- | --- |
| Google → Authorized JavaScript origins | `http://localhost:5173` |
| Google → Authorized redirect URIs | Callback URL lấy từ Supabase, ví dụ `https://<project-ref>.supabase.co/auth/v1/callback` |
| Supabase → Site URL | `http://localhost:5173` |
| Supabase → Redirect URLs | `http://localhost:5173/login` |
| FE → `VITE_API_URL` | `http://localhost:8080` |
| BE → `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` |

Sau khi người dùng chọn tài khoản, Google chuyển trình duyệt về callback của Supabase. Supabase xử lý OAuth rồi chuyển tiếp về `/login` của ComHub. FE dùng Supabase access token để gọi `/api/auth/me` trên BE.

## 2. Tạo OAuth client ở Google Cloud

1. Mở [Google Auth Platform](https://console.cloud.google.com/auth/overview), chọn đúng Google Cloud project. Nếu thấy **Get started**, bấm để thiết lập ứng dụng lần đầu.
2. Trong **Branding**, điền tên ứng dụng, email hỗ trợ và email liên hệ. Trong **Audience**, chọn **External** nếu dùng tài khoản Gmail cá nhân. Dùng **Internal** khi ứng dụng phục vụ thành viên trong tổ chức Google Workspace của bạn. Nếu ứng dụng ở trạng thái **Testing**, thêm Gmail dự định dùng vào **Test users**. [Hướng dẫn màn hình đồng ý của Google](https://developers.google.com/workspace/guides/configure-oauth-consent)
3. Trong **Data Access**, kiểm tra các scope đăng nhập cơ bản gồm `openid`, `https://www.googleapis.com/auth/userinfo.email` và `https://www.googleapis.com/auth/userinfo.profile`. Thêm `openid` nếu còn thiếu. [Hướng dẫn scope của Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google#setup-required-scopes)
4. Vào **Clients → Create client**. Chọn **Web application** và đặt tên dễ nhận ra, ví dụ `ComHub Local`.
5. Trong **Authorized JavaScript origins**, bấm **Add URI** và nhập `http://localhost:5173`. Trong **Authorized redirect URIs**, bấm **Add URI** và dán nguyên Callback URL của Supabase lấy ở bước 1. Giữ nguyên giao thức, tên miền, đường dẫn và dấu `/` đúng theo URL đã sao chép. [Quy tắc redirect URI của Google](https://developers.google.com/identity/protocols/oauth2/web-server)
6. Bấm **Create**. Lưu **Client ID** và **Client Secret** của cùng OAuth client để điền vào Supabase.

Nếu đã có OAuth client cho ComHub, mở client đó để thêm hoặc sửa các URL tương ứng. Lưu Client Secret trong nơi quản lý bí mật của bạn.

## 3. Bật Google và cấu hình URL trên Supabase

1. Mở đúng project và vào **Authentication → Sign In / Providers → Google**.
2. Bật Google, điền **Client ID** vào ô **Client IDs** và **Client Secret** vào ô **Client Secret**, rồi bấm **Save**. Đây là nơi Supabase đọc thông tin OAuth của Google. [Hướng dẫn bật Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
3. Vào **Authentication → URL Configuration**. Đặt **Site URL** là `http://localhost:5173` nếu project dành cho local. Nếu project đang phục vụ production, giữ **Site URL** là URL production.
4. Trong **Redirect URLs**, thêm chính xác `http://localhost:5173/login`. Bấm lưu. Nếu đổi host hoặc cổng của FE, thêm địa chỉ `/login` tương ứng. [Hướng dẫn Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)

## 4. Điền cấu hình FE

Mở terminal trong `fe-resource-management`. Tạo file local từ mẫu nếu file chưa có.

```bash
test -e .env.local || cp .env.example .env.local
```

Điền vào `.env.local` và thay URL project, publishable key bằng giá trị lấy ở bước 1.

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_API_URL=http://localhost:8080
```

Các biến `VITE_*` đi vào mã chạy trên trình duyệt. Dùng publishable key ở đây và giữ Client Secret của Google, Supabase secret key và mật khẩu database trong nơi lưu bí mật phù hợp. Khởi động lại Vite sau khi sửa `.env.local`. [Cách Vite đọc file môi trường](https://vite.dev/guide/env-and-mode)

## 5. Điền cấu hình BE

Mở terminal trong `be-resource-management`. Tạo `.env` nếu file chưa có.

```bash
test -e .env || cp .env.example .env
```

Điền hai biến dành cho đăng nhập trong `.env`. `CORS_ALLOWED_ORIGINS` là địa chỉ trình duyệt dùng để mở FE, gồm giao thức, host và cổng.

```dotenv
SUPABASE_URL=https://<project-ref>.supabase.co
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

- Nếu cấu hình lại trên cùng database, giữ thông số kết nối đang dùng. Với project Supabase mới, vào **Connect → Session pooler**, lấy host và user, rồi điền `DB_URL=jdbc:postgresql://<pooler-host>:5432/postgres?sslmode=require`, `DB_USERNAME=postgres.<project-ref>` và `DB_PASSWORD` bằng mật khẩu database của project. Dùng đúng host và user Supabase hiển thị. [Hướng dẫn kết nối PostgreSQL](https://supabase.com/docs/guides/database/connecting-to-postgres)
- Điền `OMNIROUTE_BASE_URL` và `OMNIROUTE_MANAGEMENT_TOKEN` của môi trường. BE cần hai biến này khi khởi động. Điền `NANGO_BASE_URL` và `NANGO_API_KEY` nếu dùng tích hợp Nango.
- BE lấy khóa công khai từ `<SUPABASE_URL>/auth/v1/.well-known/jwks.json` và xác minh access token có `aud` là `authenticated`. Project Supabase phải dùng khóa ký JWT `ES256` hoặc `RS256`. Nếu project cũ đang dùng `HS256`, xem quy trình chuyển khóa ký của Supabase trước khi đổi. [Tài liệu khóa ký JWT](https://supabase.com/docs/guides/auth/signing-keys)

## 6. Chạy và đăng nhập lần đầu

Trong terminal của BE, chạy lệnh sau và đợi ứng dụng khởi động ở cổng `8080`.

```bash
mvn spring-boot:run
```

Trong terminal của FE, chạy các lệnh sau. `--strictPort` giúp phát hiện cổng `5173` đang bận để URL đăng nhập giữ đúng cấu hình.

```bash
npm ci
npm run dev -- --port 5173 --strictPort
```

1. Mở `http://localhost:5173/login` trong trình duyệt và bấm **Continue with Google**.
2. Chọn Gmail đã cấu hình cho ứng dụng. Hoàn tất đăng nhập trong cùng trình duyệt và giữ nguyên địa chỉ `localhost` trong suốt luồng đăng nhập.
3. Sau khi quay về ComHub, menu tài khoản sẽ hiển thị tên và email. Tài khoản Google tự có quyền `viewer` và hiển thị nhãn **Workspace member**.
4. Nếu cần đối chiếu, mở **Authentication → Users** trong Supabase để xem tài khoản và UID. Trong DevTools → **Network** của trình duyệt, request `GET /api/auth/me` phải trả `200 OK`.

## 7. Cấp quyền quản trị khi cần

1. Người dùng đăng nhập Google ít nhất một lần để Supabase tạo tài khoản.
2. Trong **Authentication → Users**, tìm đúng email rồi sao chép **User UID**.
3. Mở **SQL Editor** của cùng project, tạo truy vấn mới, thay `<user-uid>` và chạy.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
    || '{"resource_management_roles":["admin"]}'::jsonb
where id = '<user-uid>'::uuid
returning id, email, raw_app_meta_data->'resource_management_roles' as roles;
```

Kiểm tra truy vấn trả về đúng một dòng và đúng email. Người dùng đăng xuất rồi đăng nhập lại để token mới có quyền `admin` và ComHub hiện mục **Administration**. `viewer` được cấp tự động cho tài khoản Google. Quyền này cho phép xem danh bạ, phòng ban và dự án, cũng như quản lý khóa OmniRoute và kết nối Nango của chính tài khoản.

Với tài khoản cũ đã có khóa OmniRoute hoặc kết nối Nango, xem mục **Liên kết tài khoản cũ** trong file `README` của repo `be-resource-management`.

## 8. Cấu hình khi lên production

Ví dụ FE ở `https://app.example.com` và BE ở `https://api.example.com`.

1. Trên Google Cloud, thêm `https://app.example.com` vào **Authorized JavaScript origins**. Lấy **Authorized redirect URI** từ Google provider của project Supabase production. Nếu dùng chung project Supabase với local và giữ nguyên domain xác thực, callback của Supabase giữ cùng giá trị. Trong **Audience**, kiểm tra trạng thái xuất bản phù hợp với người dùng cần đăng nhập. [Hướng dẫn Google của Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
2. Trên Supabase production, đặt **Site URL** là `https://app.example.com` và thêm `https://app.example.com/login` vào **Redirect URLs**. [Hướng dẫn Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
3. Trước khi build FE, đặt `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` theo project production, rồi đặt `VITE_API_URL=https://api.example.com`. Build lại FE mỗi khi các giá trị này thay đổi. [Cách Vite đóng gói biến môi trường](https://vite.dev/guide/env-and-mode)
4. Trên BE, đặt `SUPABASE_URL` theo cùng project, `CORS_ALLOWED_ORIGINS=https://app.example.com` và thông số database của môi trường production. Khởi động lại BE để áp dụng.
5. Cấu hình máy chủ FE trả về `index.html` khi mở trực tiếp `/login` để React Router nhận callback. Kiểm tra đăng nhập lại bằng địa chỉ production.

## 9. Xử lý lỗi thường gặp

| Dấu hiệu | Kiểm tra và cách sửa |
| --- | --- |
| Google báo `redirect_uri_mismatch` | Mở đúng OAuth client trong Google Cloud. So sánh **Authorized redirect URIs** với Callback URL ở trang Google provider của Supabase. |
| Google báo `access_denied` | Kiểm tra **Audience**, trạng thái **Testing**, danh sách **Test users** và tài khoản đang chọn. |
| Supabase báo Google provider chưa bật hoặc trả `invalid_client` | Bật Google và lưu lại Client ID, Client Secret của cùng OAuth client trong đúng project. |
| Đăng nhập xong quay về sai trang hoặc `/login` trả `404` | Kiểm tra **Site URL**, danh sách **Redirect URLs**, host và cổng FE. Khi triển khai, kiểm tra máy chủ FE trả `index.html` cho `/login`. |
| ComHub yêu cầu cấu hình `VITE_SUPABASE_URL` hoặc `VITE_SUPABASE_PUBLISHABLE_KEY` | Kiểm tra `.env.local` nằm ở thư mục gốc của FE, hai biến có giá trị và thuộc cùng project. Khởi động lại Vite. |
| Trình duyệt báo lỗi CORS hoặc `ComHub could not reach the server` | Kiểm tra BE đã chạy, `VITE_API_URL` trỏ đến đúng BE và `CORS_ALLOWED_ORIGINS` có địa chỉ FE đang mở. |
| `/api/auth/me` trả `401` | So sánh project URL trên FE và BE, kiểm tra khóa ký JWT của Supabase, rồi đăng xuất và đăng nhập lại. |
| `/api/auth/me` trả `403` hoặc app yêu cầu cấp quyền viewer | Chọn **Continue with Google** và kiểm tra BE đang chạy bản có cấp `viewer` tự động. Khởi động lại BE sau khi cập nhật bản chạy. |
| Đã cấp `admin` nhưng chưa hiện **Administration** | Kiểm tra UID ở bước 7 và đăng xuất rồi đăng nhập lại để nhận token mới. |
