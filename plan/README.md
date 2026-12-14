# Kế hoạch làm website bất động sản

Bộ tài liệu này dành cho người mới lập trình, muốn giới thiệu nhà/đất từ hình ảnh và thông tin đang có sẵn trong thư mục, đồng thời nhận yêu cầu tư vấn vào PostgreSQL/Supabase.

## Đề xuất ngắn gọn

- **Giai đoạn đầu:** dùng Next.js + TypeScript ở chế độ static export, Cloudflare Pages để phát hành website tĩnh miễn phí theo gói hiện có, Supabase PostgreSQL và Supabase Edge Function để nhận biểu mẫu. Cách này ít phải tự vận hành máy chủ hơn; trang web vẫn có thể chạy từ thư mục `out` trên máy chủ riêng.
- **Danh sách bất động sản:** lưu nội dung trong các tệp JSON và ảnh trong thư mục dự án. Không cần nhập danh sách vào cơ sở dữ liệu. Có thể cập nhật nội dung bằng cách sửa tệp.
- **Triển khai linh hoạt:** giao diện tĩnh không phụ thuộc máy chủ Node.js đang chạy. Có thể triển khai cùng bản build lên Cloudflare Pages hoặc một máy chủ riêng có Nginx/Caddy; API lưu lead được cấu hình qua URL công khai và có thể là Supabase Edge Function hoặc API riêng.
- **Rust:** Rust rất tốt, nhưng không bắt buộc để làm website. Với người mới, không nên bắt đầu bằng một backend Rust riêng vì phải tự triển khai và vận hành thêm dịch vụ. Có thể học Rust sau đó để thay thế Edge Function bằng API Axum nếu có nhu cầu.
- **Liên hệ:** website có biểu mẫu để lưu yêu cầu vào CSDL và các nút gọi điện/Zalo/Messenger/WhatsApp/Viber để mở ứng dụng tương ứng. Tin nhắn gửi trực tiếp qua các ứng dụng này **không tự động được lưu** vào CSDL. Muốn ghi nhận chúng tự động cần tích hợp API/webhook chính thức của từng nền tảng, thường có bước đăng ký và phê duyệt riêng.
- **Khóa Supabase:** trình duyệt chỉ được dùng khóa `publishable`/`anon` khi cần; không bao giờ đưa `secret`/`service_role` vào mã frontend, JSON công khai, Git hoặc ảnh chụp màn hình. Bản hướng dẫn ưu tiên gửi biểu mẫu qua Edge Function và giữ bí mật máy chủ trong Supabase.

## Đọc và làm theo thứ tự

1. [Lộ trình từng bước](./01-ke-hoach.md) — chuẩn bị, xây dựng, kiểm tra và phát hành.
2. [Chuẩn bị thư mục dữ liệu](./02-chuan-bi-du-lieu.md) — cấu trúc thư mục, ví dụ dữ liệu, ảnh và các lưu ý riêng tư.
3. [Prompts thực hành](./03-prompts.md) — sao chép từng prompt vào trợ lý lập trình, làm lần lượt và kiểm tra kết quả trước khi sang bước kế tiếp.
4. [Triển khai Internet và máy chủ riêng](./04-trien-khai.md) — hướng dẫn Cloudflare Pages + Supabase Free, tên miền, kiểm tra sau phát hành và cách đóng gói để chuyển máy chủ.
5. [Dữ liệu mẫu `properties.json`](../data/properties.json) — hai hồ sơ giả lập (một lô đất, một căn nhà), đang ở trạng thái nháp.
6. [Migration và quyền bảng leads](../supabase/README.md) — tạo schema PostgreSQL, áp dụng an toàn và kiểm tra RLS/quyền truy cập.

## Trước khi bắt đầu

- Sao lưu ảnh và tài liệu gốc.
- Tài liệu gốc mẫu trong `docs/data-samples/` có ảnh giấy tờ và vị trí; thư mục được Git bỏ qua. Không chuyển tài liệu gốc lên GitHub hoặc `public/`.
- Tập hợp số điện thoại/kênh liên hệ mà bạn thật sự sử dụng, đường dẫn trang cá nhân/doanh nghiệp, danh sách nhà đất và giá đã được phép công bố.
- Không đưa giấy tờ tùy thân, thông tin chủ sở hữu chưa được phép công khai, địa chỉ nhà riêng nhạy cảm, thông tin đăng nhập hoặc khóa API vào website hay prompt.
- Tên nhà đất, giá, diện tích, vị trí và tình trạng pháp lý cần được bạn kiểm tra; website không tự xác minh các thông tin này.

## Kết quả mong muốn

- Website hiển thị danh sách và trang chi tiết bất động sản từ dữ liệu trong thư mục.
- Khách có thể gửi yêu cầu tư vấn qua biểu mẫu; yêu cầu được lưu trong Supabase và chỉ người được cấp quyền mới xem được.
- Khách có thể chọn gọi điện hoặc mở kênh nhắn tin. Nội dung trao đổi trên ứng dụng bên ngoài vẫn được xử lý trong chính ứng dụng đó, trừ khi bạn triển khai tích hợp chính thức riêng.
