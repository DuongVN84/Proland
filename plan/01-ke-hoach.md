# Lộ trình từng bước

## 1. Chốt phạm vi phiên bản đầu tiên

Làm một website gọn, thân thiện trên điện thoại:

- Trang chủ: giới thiệu ngắn, nhà đất nổi bật, nút liên hệ.
- Trang danh sách: ảnh, khu vực, giá, diện tích, loại nhà đất và bộ lọc cơ bản.
- Trang chi tiết: thư viện ảnh, mô tả, thông tin đã xác minh và biểu mẫu tư vấn.
- Kênh liên hệ: gọi điện, Zalo, Facebook Messenger, WhatsApp, Viber (chỉ hiển thị kênh bạn có tài khoản/đường dẫn hợp lệ).
- Trang chính sách quyền riêng tư ngắn, nói rõ dữ liệu nào được thu và dùng vào việc gì.

Không làm ở bản đầu: tài khoản khách hàng, thanh toán, bản đồ có định vị chính xác, nhập liệu qua trang quản trị, tự động đồng bộ tin nhắn từ các ứng dụng.

## 2. Chuẩn bị dữ liệu và hình ảnh

1. Giữ tài liệu gốc trong `docs/data-samples/` làm nguồn tham khảo riêng; thư mục này đã được thêm vào `.gitignore` vì chứa ảnh hồ sơ/vị trí. Không đưa tài liệu gốc vào `public/`.
2. Tạo bản sao ảnh quảng cáo đã được cho phép, gỡ metadata GPS/chữ vị trí nếu cần và đặt vào `public/properties/<id>/`.
3. Thay hai hồ sơ giả trong `data/properties.json` bằng thông tin đã đối chiếu; tách diện tích đất, diện tích xây dựng và tổng diện tích sàn. Giữ `status: "draft"` đến khi tin được duyệt để công khai.
4. Chỉ đưa thông tin pháp lý/quy hoạch đã xác minh và được phép công khai; không đăng số thửa/số tờ, mã giấy chứng nhận, lịch sử thế chấp hoặc tọa độ chính xác nếu không có chủ đích rõ ràng.
5. Chuẩn bị số điện thoại ở định dạng quốc tế và URL chính thức của từng kênh liên hệ.

## 3. Tạo ứng dụng giao diện

1. Cài Node.js bản LTS và Git; mở dự án trong VS Code.
2. Dùng prompt 1 trong [03-prompts.md](./03-prompts.md) để tạo ứng dụng Next.js/TypeScript.
3. Dùng prompt 2 để đọc danh sách JSON và hiển thị trang chủ, danh sách, chi tiết.
4. Dùng prompt 3 để thêm nút liên hệ và biểu mẫu có xác thực phía trình duyệt.
5. Dùng prompt 7 để kiểm tra cấu hình static export và khả năng đóng gói. Mỗi trang chi tiết theo mã tin cần được tạo khi build (static params); không dựa vào API/server runtime của Next.js.
6. Chạy website trên máy tính, sau đó xem trên điện thoại hoặc chế độ responsive. Kiểm tra ảnh, nội dung, liên kết và thao tác bàn phím.

## 4. Tạo nơi lưu yêu cầu khách hàng

1. Tạo dự án Supabase và lưu thông tin truy cập trong trình quản lý mật khẩu cá nhân.
2. Tạo bảng `leads` theo prompt 4. Chỉ thu thông tin thật sự cần thiết: tên (tùy chọn), số điện thoại hoặc kênh liên hệ, mã bất động sản quan tâm (tùy chọn), nội dung ngắn (tùy chọn), thời gian tạo và trạng thái xử lý.
3. Bật Row Level Security (RLS). Không tạo chính sách cho phép công chúng đọc danh sách khách hàng. Không cho phép trình duyệt truy vấn bảng để đọc dữ liệu khách.
4. Tạo Edge Function để kiểm tra dữ liệu, giới hạn tốc độ/chống spam phù hợp và ghi yêu cầu vào bảng. Đặt `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` trong Secrets của Supabase Function, không trong mã frontend.
5. Dùng prompt 5 để kết nối biểu mẫu với Function; hiển thị thông báo thành công/lỗi rõ ràng. Không khẳng định đã lưu thành công nếu máy chủ báo lỗi.
6. Gửi thử một yêu cầu giả lập; kiểm tra nó xuất hiện trong Supabase, người không đăng nhập không thể đọc bảng, và không gửi dữ liệu nhạy cảm lên log.

> Khóa `publishable`/`anon` có thể được thiết kế để dùng ở trình duyệt nếu chính sách RLS an toàn. Tuy nhiên, khóa này không phải bí mật và không thay thế RLS. Với luồng trong kế hoạch, trình duyệt gọi Edge Function; khóa `service_role` chỉ nằm trong Secrets phía máy chủ. Không chép bất kỳ khóa nào vào prompt/chat công khai.

## 5. Hoàn thiện và kiểm tra

- Dùng prompt 6 để kiểm tra giao diện, lỗi nhập liệu, trạng thái đang gửi, lỗi mạng, chống gửi lặp và hiển thị trên màn hình nhỏ.
- Xem lại quyền riêng tư: thông báo mục đích thu thập, cách liên hệ, thời hạn lưu và cách yêu cầu xóa dữ liệu. Chỉ thu dữ liệu khách đồng ý cung cấp.
- Kiểm tra mọi URL liên hệ, giá, diện tích, vị trí, ảnh và nội dung được phép công bố.
- Chạy kiểm tra/build theo hướng dẫn của dự án; xử lý lỗi trước khi phát hành.
- Không ghi dữ liệu khách hàng thật vào môi trường thử nghiệm. Không lưu khóa trong Git. Kiểm tra lịch sử Git nếu lỡ từng thêm khóa; thu hồi và tạo khóa mới nếu đã lộ.

## 6. Phát hành

Làm theo hướng dẫn có ảnh chụp/từng thao tác tại [04-trien-khai.md](./04-trien-khai.md). Phương án khuyến nghị: Cloudflare Pages cho website tĩnh và Supabase cho PostgreSQL/Edge Function.

1. Đẩy mã nguồn không chứa bí mật lên kho Git.
2. Kết nối kho Git với Cloudflare Pages; dùng build `npm run build` (hoặc `npx next build` nếu đúng cấu hình dự án) và thư mục kết quả `out`.
3. Triển khai Edge Function, đặt secrets trong Supabase, cấu hình URL Function và CORS theo đúng tên miền website.
4. Kiểm tra cả URL mặc định miễn phí và, nếu có, tên miền riêng; tên miền riêng thường phải mua riêng.
5. Gửi yêu cầu thử, kiểm tra bản ghi trong Supabase và kiểm tra quyền đọc bảng không công khai; xóa dữ liệu thử sau khi xác nhận.

**Lưu ý gói miễn phí:** giới hạn, điều kiện sử dụng và giá có thể thay đổi. Supabase Free hiện có giới hạn tài nguyên và dự án không hoạt động có thể bị tạm dừng; không xem gói miễn phí là cam kết uptime/backup cho dữ liệu khách hàng quan trọng. Kiểm tra trang giá và chính sách mới nhất trước khi nhận lead thật.

## 7. Khi nào nên dùng Rust?

Rust có thể dùng để viết API riêng bằng Axum, nhưng sẽ cần nơi chạy backend, cấu hình triển khai, giám sát, cập nhật và bảo mật máy chủ. Đây là hướng học tập tốt khi bạn đã nắm được luồng website và cơ sở dữ liệu. Không nên đưa khóa đặc quyền vào ứng dụng trình duyệt dù backend được viết bằng Rust. Nếu muốn chuyển sang Rust, hãy giữ nguyên giao diện và thay Edge Function bằng API Rust chạy phía máy chủ, sau đó kiểm thử lại xác thực, giới hạn gửi và quyền CSDL.

## 8. Nguyên tắc để chuyển nhà cung cấp

- Dùng static export và lưu toàn bộ nội dung/ảnh bất động sản trong Git; bản build là thư mục `out`.
- Để URL nhận lead trong biến cấu hình công khai riêng (ví dụ `NEXT_PUBLIC_LEADS_API_URL`), không nhúng secret. Cloudflare có thể gọi Supabase Edge Function; máy chủ riêng có thể gọi API riêng.
- Giữ schema DB trong migration SQL và lưu mã nguồn Edge Function cùng dự án. Ghi rõ biến môi trường cần thiết trong tài liệu, chỉ dùng tên biến và giá trị mẫu, không ghi giá trị thật.
- Nếu tự thuê VPS, có thể phục vụ `out` bằng Nginx/Caddy trong Docker. Supabase vẫn là CSDL được quản lý; chỉ chuyển database/API sang máy tự thuê khi bạn chủ động thay đổi kiến trúc và đã lên kế hoạch sao lưu, cập nhật, TLS, firewall, giám sát và phục hồi.
