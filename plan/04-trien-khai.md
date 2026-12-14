# Triển khai lên Internet và chuyển sang máy chủ riêng

## Kiến trúc khuyến nghị

```text
Khách truy cập
   |-- mở website tĩnh (HTML/CSS/JS + ảnh) --> Cloudflare Pages
   |-- gửi biểu mẫu -----------------------> Supabase Edge Function
                                                   |
                                                   +--> Supabase PostgreSQL
```

- **Website:** Next.js static export; mã nguồn và nội dung nằm trong GitHub, bản build nằm ở `out/`.
- **Hosting miễn phí ban đầu:** Cloudflare Pages, kết nối GitHub để tự build khi cập nhật mã. Có URL dạng `ten-du-an.pages.dev` và HTTPS; mua tên miền riêng là chi phí riêng.
- **Backend/CSDL:** Supabase Edge Function và PostgreSQL. Supabase tiếp tục lưu lead dù sau này chuyển giao diện sang máy chủ khác.
- **Khả năng chuyển đổi:** có thể phục vụ cùng thư mục `out/` bằng Nginx/Caddy. Có thể giữ Supabase làm dịch vụ CSDL hoặc thay Function bằng API do bạn tự vận hành.

Website là tĩnh nên không chạy Node.js thường trực ở Cloudflare Pages. Những trang chi tiết theo mã tin cần được tạo khi build. Khi cập nhật tệp JSON hoặc ảnh, cần tạo và phát hành bản build mới.

## Lưu ý gói miễn phí

- Các gói miễn phí có thể đổi giới hạn/điều khoản. Đọc trang giá và điều khoản hiện hành trước khi dùng cho hoạt động kinh doanh; không có cam kết rằng dịch vụ miễn phí luôn còn miễn phí.
- Cloudflare Pages Free hiện giới hạn số build đồng thời, số build mỗi tháng, số lượng tệp và kích thước mỗi tệp. Hãy xem [giới hạn Pages hiện hành](https://developers.cloudflare.com/pages/platform/limits/). Tối ưu ảnh và không tải lên ảnh gốc quá lớn.
- Supabase Free có giới hạn dung lượng/tài nguyên; dự án miễn phí không hoạt động có thể bị tạm dừng. Điều đó có thể làm biểu mẫu ngừng lưu lead cho đến khi dự án được mở lại. Xem [giá Supabase hiện hành](https://supabase.com/pricing). Khi lead trở nên quan trọng, cân nhắc gói trả phí, sao lưu phù hợp và thử quy trình khôi phục.
- Tên miền riêng không nằm trong lựa chọn “miễn phí hoàn toàn”; có thể bắt đầu bằng tên miền `pages.dev`.

## A. Chuẩn bị trước khi phát hành

1. Hoàn tất các bước trong [01-ke-hoach.md](./01-ke-hoach.md) và kiểm tra website trên máy tính/điện thoại.
2. Tạo GitHub account và kho mã nguồn riêng. Không đẩy `.env.local`, file secrets, bản sao dữ liệu khách hàng hoặc khóa Supabase lên Git.
3. Kiểm tra `.gitignore` có loại trừ `.env*` (ngoại trừ tệp mẫu an toàn như `.env.example`) và các file build. Nếu đã từng đẩy khóa lên Git, xóa khỏi Git không đủ: thu hồi/tạo khóa mới ngay.
4. Chạy build static ở máy của bạn. Dự án cần tạo được thư mục `out/`; nếu lệnh build không tạo ra `out`, chưa tiến hành cấu hình Cloudflare.
5. Hoàn thành schema, RLS và Edge Function trước khi đưa biểu mẫu lên Internet. Dùng dữ liệu thử, không dùng thông tin khách hàng thật.

## B. Tạo Supabase và triển khai biểu mẫu

1. Tạo project Supabase; chọn khu vực gần phần lớn khách truy cập/đội ngũ của bạn nếu khu vực đó có sẵn.
2. Lưu connection/dashboard access trong trình quản lý mật khẩu. Không chụp hoặc gửi khóa bí mật qua chat.
3. Làm theo [hướng dẫn migration leads](../supabase/README.md): xem lại schema, liên kết đúng project, áp dụng migration bằng Supabase CLI và xác minh quyền. Migration không tạo quyền đọc/ghi công khai; không có chính sách SELECT công khai.
4. Deploy Function `submit-lead` theo [hướng dẫn Supabase](../supabase/README.md). Vì khách chưa đăng nhập, Function này dùng `verify_jwt = false` riêng cho endpoint nhận form. Endpoint công khai; publishable key không xác thực người gọi. Chỉ mở cho khách sau khi Turnstile server-side, rate-limit, xác thực dữ liệu, giới hạn body và giám sát đã được cấu hình.
5. Chỉ Function dùng `SUPABASE_SERVICE_ROLE_KEY` để insert; tuyệt đối không cấp khóa đó cho website. Function chỉ lưu các trường cho phép, xác minh consent/property ID, giới hạn body, trả trạng thái lỗi rõ ràng và không ghi dữ liệu liên hệ vào log.
6. CORS chỉ cho phép origin cần thiết: tên miền `pages.dev`/tên miền chính thức khi thực sự dùng. Thêm `localhost` chỉ ở môi trường phát triển; không dùng wildcard `*`. CORS không ngăn chương trình gọi trực tiếp endpoint.
7. Xác nhận rate limit lấy IP từ header proxy tin cậy, giới hạn dùng chung Wi‑Fi/NAT không gây ảnh hưởng quá mức và có quy trình dọn HMAC IP cũ. Không mở public endpoint nếu header IP chưa được xác minh.
8. Thử Function bằng test đơn vị và môi trường Supabase local với dữ liệu giả. Xác nhận lead thử xuất hiện ở môi trường thử nghiệm, request sai bị từ chối, khách công khai không đọc được bảng và production bundle không có service-role/secret. Không kiểm thử bằng dữ liệu khách thật.

## C. Đưa website lên Cloudflare Pages

1. Tạo kho GitHub, đẩy mã nguồn đã kiểm tra lên nhánh `main`. Không đẩy khóa hay file môi trường thật.
2. Đăng nhập Cloudflare Dashboard → **Workers & Pages** → tạo ứng dụng Pages → kết nối GitHub và chọn đúng repository/nhánh.
3. Chọn preset **Next.js (Static HTML Export)**. Theo hướng dẫn Cloudflare hiện hành, cấu hình điển hình là:
   - Build command: `npm run build` nếu `package.json` có script build gọi `next build`; nếu không, dùng lệnh build tương ứng trong dự án.
   - Build output directory: `out`
   - Root directory: thư mục chứa `package.json` (nếu ứng dụng nằm trong thư mục con của repo).
4. Nếu có cấu hình biến `NEXT_PUBLIC_LEADS_API_URL`, đặt đúng URL Supabase Function trong cấu hình build của Cloudflare. Đây là URL công khai, không phải secret. Nếu Supabase gateway cần header `apikey`, chỉ cấu hình publishable/anon key được thiết kế để công khai; key này vẫn cần RLS an toàn và không thể thay thế kiểm tra ở Function. Giá trị biến `NEXT_PUBLIC_*` được nhúng vào mã tải xuống bởi trình duyệt; tuyệt đối không dùng tiền tố đó cho khóa secret/service-role.
5. Bắt đầu deployment và chờ trạng thái thành công. Mở URL `*.pages.dev`, kiểm tra trang chủ, trang chi tiết, ảnh và liên kết trên điện thoại.
6. Gửi một lead thử. Kiểm tra thông báo thành công, bản ghi trong Supabase và quyền không thể đọc dữ liệu từ website. Nếu lỗi, xem log Function/Pages đã lọc thông tin nhạy cảm; không chia sẻ ảnh chụp chứa secrets.
7. Với mỗi cập nhật dữ liệu nhà đất: cập nhật JSON/ảnh đã kiểm duyệt → commit/push → chờ Pages build → kiểm tra URL live. Tin đã bán cần được ẩn/cập nhật nhanh.

Cloudflare có thể tạo preview deployment cho thay đổi. Không kết nối preview với môi trường chứa lead thật nếu chưa có chủ đích; dùng CORS/env riêng hoặc chỉ kiểm thử bằng dữ liệu giả.

## D. Tên miền riêng (tùy chọn)

1. Mua tên miền từ nhà đăng ký phù hợp (có phí gia hạn hằng năm); có thể bỏ qua bước này lúc đầu.
2. Thêm tên miền trong Pages → **Custom domains** và làm theo chỉ dẫn DNS mà Cloudflare cung cấp. Tránh tự đoán giá trị bản ghi.
3. Chờ trạng thái tên miền/HTTPS hoạt động; kiểm tra cả `www` và tên miền gốc nếu cấu hình cả hai.
4. Cập nhật allowlist CORS của Edge Function theo origin chính thức, ví dụ `https://www.tenmiencuaban.vn`. Cập nhật URL liên hệ/SEO nếu cần.
5. Kiểm tra website và gửi lead thử trên tên miền chính thức. Sau đó xóa dữ liệu thử.

## E. Chuyển website tĩnh sang VPS tự thuê

Static export có thể phục vụ bởi web server bất kỳ. Dự án hiện dùng `npm run build` và xuất nguyên bản vào `out/`; Dockerfile/Nginx phục vụ chính thư mục đó, không dựng Next.js server và không thay backend Supabase. Tham khảo [Next.js Static Exports](https://nextjs.org/docs/app/guides/static-exports) và [Cloudflare hướng dẫn deploy Next.js static site](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/).

1. Giữ mã nguồn, JSON, ảnh, migration và Function trong kho Git; không phụ thuộc tính năng runtime độc quyền của Cloudflare Pages.
2. Tạo `out/` bằng `npm ci` rồi `npm run build`. Xác nhận `out/index.html` tồn tại trước khi đóng gói.
3. Từ thư mục dự án, chạy `docker build -t proland-static .`; Dockerfile sao chép `out/` đã build vào Nginx. `.dockerignore` chỉ cho `out/` và `nginx.conf` vào build context.
4. Chạy thử bằng `docker run --rm -p 8080:80 proland-static`, mở `http://localhost:8080`, kiểm tra trang chủ, `/bat-dong-san/`, trang chi tiết dạng `/bat-dong-san/<id>/` và trang 404. Nginx dùng `index.html` trong thư mục route, không fallback mọi đường dẫn về trang chủ.
5. Đưa container lên VPS, chỉ mở cổng web cần thiết; trỏ DNS tên miền về VPS và bật HTTPS bằng Caddy hoặc reverse proxy Nginx. Cấu hình HSTS ở nơi kết thúc TLS sau khi HTTPS hoạt động.
6. Giá trị `NEXT_PUBLIC_*` được nhúng khi build và không phải secrets; truyền URL API/publishable key/Turnstile sitekey qua môi trường build phù hợp. Không đưa service_role, secret key, `.env.local` hay dữ liệu khách vào Docker image.
7. Nếu tiếp tục dùng Supabase, giữ Edge Function làm backend, cập nhật CORS theo origin mới và giữ secrets trong Supabase.
8. Nếu muốn bỏ phụ thuộc vào Edge Function, triển khai API riêng (ví dụ Axum/Rust) ở VPS; API đó gọi Supabase/PostgreSQL từ server bằng secret được lưu trong secret manager/biến môi trường máy chủ, không nằm trong frontend. Bổ sung kiểm tra dữ liệu, rate limit, log an toàn, backup/monitoring và cập nhật bảo mật.
9. Chạy cùng checklist kiểm thử như Cloudflare Pages: đường dẫn chi tiết, ảnh, HTTPS, biểu mẫu, quyền RLS, lead thử và khôi phục khi deploy lỗi.

**Lưu ý:** VPS “tự thuê” thường không miễn phí và bạn chịu trách nhiệm cập nhật hệ điều hành, firewall, TLS, sao lưu, uptime và khôi phục. Đừng tự host PostgreSQL/Supabase chỉ để tiết kiệm vài thao tác nếu chưa có kinh nghiệm vận hành dữ liệu.

## F. Giới hạn của static export

- Không có Next.js API routes/Server Actions hay xử lý bí mật phía website tĩnh; biểu mẫu cần gọi API riêng.
- Tạo trang chi tiết từ danh sách có sẵn lúc build; khi thêm/xóa tin phải build và deploy lại.
- Không có truy vấn CSDL nhà đất lúc chạy. Đây là chủ ý để nội dung tin vẫn đọc từ thư mục.
- `NEXT_PUBLIC_*` là thông tin công khai trong browser bundle; chỉ dùng cho URL/API key được thiết kế để công khai.
- CORS không bảo vệ endpoint trước ứng dụng gọi trực tiếp. Function public cần xác thực, chống spam/rate limit và chính sách dữ liệu tối thiểu.
- Nginx image phục vụ tệp tĩnh, không chạy Next.js runtime hoặc Supabase Function; Docker Engine cần có sẵn để build/chạy container. HTTPS, sao lưu máy chủ, cập nhật image và giám sát vẫn là trách nhiệm người vận hành.

## Liên kết tài liệu chính thức

- [Cloudflare: Next.js static site trên Pages](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)
- [Cloudflare Pages: giới hạn hiện hành](https://developers.cloudflare.com/pages/platform/limits/)
- [Next.js: Static Exports](https://nextjs.org/docs/app/guides/static-exports)
- [Supabase: giá và giới hạn gói](https://supabase.com/pricing)
- [Supabase: tài liệu Edge Functions](https://supabase.com/docs/guides/functions)
