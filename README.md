# Proland — Website bất động sản

Website giới thiệu bất động sản bằng tiếng Việt, tối ưu cho điện thoại và có thể xuất thành website tĩnh để triển khai trên Cloudflare Pages hoặc máy chủ Nginx/Caddy.

## Chạy trên máy tính

1. Cài Node.js 24 LTS và Git.
2. Mở thư mục dự án trong VS Code, mở Terminal → New Terminal.
3. Cài các thư viện lần đầu:

   ```powershell
   npm install
   ```

4. Chạy website:

   ```powershell
   npm run dev
   ```

5. Mở địa chỉ `http://localhost:3000` trong trình duyệt. Dừng máy chủ bằng `Ctrl+C` trong terminal.

## Dữ liệu và liên hệ

- Danh sách nằm trong [data/properties.json](./data/properties.json); các tin mẫu đều là dữ liệu giả ở trạng thái `draft` nên không hiển thị như tin đang bán.
- Danh sách công khai ở `/bat-dong-san/`; mỗi tin `available` có trang chi tiết `/bat-dong-san/<id>/`. Đổi nội dung/ảnh/trạng thái cần build và phát hành lại.
- Ảnh công khai đặt trong `public/properties/<id>/`. Chỉ dùng ảnh đã được phép đăng và đã kiểm tra metadata/vị trí.
- Điện thoại và liên kết liên hệ nằm trong [data/contact.json](./data/contact.json). Để trống kênh nào thì website sẽ không hiển thị nút cho kênh đó.
- Biểu mẫu gửi qua Supabase Edge Function chỉ sau khi bạn cấu hình URL/key public/Turnstile ở `.env.local`, secrets của Function và deploy migration. Nếu chưa cấu hình, nút gửi bị khóa; không có dữ liệu giả được ghi. Tin nhắn gửi trực tiếp qua Zalo, Messenger, WhatsApp hoặc Viber không tự động được website ghi nhận.
- Migration Supabase, Edge Function, cách cấu hình an toàn và hướng dẫn kiểm thử nằm trong [supabase/README.md](./supabase/README.md). Chưa cấu hình kết nối tới project Supabase của bạn.
- Không đưa giấy tờ, thông tin khách hàng hoặc khóa bí mật vào `public/` hay các tệp JSON công khai. Tài liệu gốc trong `docs/data-samples/` được Git bỏ qua.

## Static export và kiểm tra tương thích

Dự án hiện phù hợp với static export; không cần xóa tính năng:

- `next.config.ts` đã đặt `output: "export"` và `trailingSlash: true`, nên `next build` tạo HTML tĩnh vào `out/`.
- Trang chi tiết trong `app/bat-dong-san/[id]/page.tsx` lấy ID từ dữ liệu local qua `generateStaticParams`; chỉ những trang được xuất ở thời điểm build mới có HTML riêng.
- `next/image` đang dùng `unoptimized: true`, nên ảnh được phục vụ trực tiếp từ `public/` mà không cần Next.js Image Optimization server.
- Biểu mẫu trong client gọi Supabase Edge Function qua URL công khai được cấu hình lúc build. Việc ghi lead vẫn do Supabase xử lý, không cần Next.js runtime.
- Không tìm thấy Next.js API route/Route Handler, Server Action, cookie/header request-time, rewrite, redirect hoặc Proxy trong ứng dụng hiện tại.

Static export không cung cấp Next.js server khi có request. Nếu sau này thêm những tính năng trên, cần dùng backend/dịch vụ riêng hoặc chuyển sang kiểu deploy có Next.js server; không được kỳ vọng chúng tự chạy trong `out/`.

## Build và phát hành

Trong `package.json`, lệnh build là `npm run build` (chạy `next build`); với cấu hình hiện tại thư mục output chính xác là `out/`.

```powershell
npm ci
npm run lint
npm run typecheck
npm run build
Test-Path .\out\index.html
```

Kết quả lệnh cuối cần là `True`. Cloudflare Pages dùng build command `npm run build` và build output directory `out`. Nếu đặt `NEXT_PUBLIC_LEADS_API_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` và `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, cấu hình chúng trong môi trường build của Pages; các giá trị `NEXT_PUBLIC_*` là công khai và được nhúng vào bundle. Không đặt service_role/secret hoặc dữ liệu riêng tư vào các biến này.

### Phục vụ cùng thư mục `out/` bằng Docker/Nginx

Dockerfile này **không build lại ứng dụng**; nó đóng gói nguyên thư mục `out/` đã tạo ở bước trên. `.dockerignore` chỉ đưa `out/` và `nginx.conf` vào build context, không đưa `.env.local`, mã nguồn hay secret vào image.

```powershell
npm ci
npm run build
docker build -t proland-static .
docker run --rm -p 8080:80 proland-static
```

Mở `http://localhost:8080`. `nginx.conf` phục vụ route có thư mục `index.html` (bao gồm `/bat-dong-san/<id>/`), trả trang `404.html` khi không có tệp và thêm một số header bảo mật cơ bản. Khi dùng VPS, đặt TLS ở Caddy/Nginx reverse proxy; chỉ bật HSTS sau khi HTTPS và tên miền đã được xác nhận. Docker Engine cần được cài và chạy để build/chạy container.

Static export không hỗ trợ dữ liệu nhà đất thay đổi tức thời: cập nhật JSON/ảnh/trạng thái cần build và phát hành lại. Supabase Edge Function vẫn là backend lưu lead. Chạy `npm run test:edge` để kiểm tra Function với mạng giả lập trước khi thử end-to-end bằng dữ liệu giả.

Xem [plan/README.md](./plan/README.md) để đọc hướng dẫn làm dữ liệu, kết nối Supabase và triển khai.
