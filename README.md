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
- Biểu mẫu tư vấn hiện chỉ kiểm tra thông tin trên trình duyệt; chưa gửi hoặc lưu dữ liệu. Backend sẽ được nối ở bước sau. Tin nhắn gửi trực tiếp qua Zalo, Messenger, WhatsApp hoặc Viber không tự động được website ghi nhận.
- Migration Supabase cho yêu cầu tư vấn và hướng dẫn áp dụng/kiểm tra quyền nằm trong [supabase/README.md](./supabase/README.md). Chưa chạy migration lên project nào.
- Không đưa giấy tờ, thông tin khách hàng hoặc khóa bí mật vào `public/` hay các tệp JSON công khai. Tài liệu gốc trong `docs/data-samples/` được Git bỏ qua.

## Kiểm tra và build website tĩnh

```powershell
npm run lint
npm run typecheck
npm run build
Test-Path .\out\index.html
```

Kết quả lệnh cuối cần là `True`. Thư mục `out/` có thể được tải lên Cloudflare Pages hoặc được phục vụ bằng Nginx/Caddy. Do đang dùng static export, website chưa có backend hoặc biểu mẫu lưu phản hồi.

Xem [plan/README.md](./plan/README.md) để đọc hướng dẫn làm dữ liệu, kết nối Supabase và triển khai.
