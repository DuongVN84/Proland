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

1. Sao lưu ảnh gốc; tạo thư mục riêng theo hướng dẫn ở [02-chuan-bi-du-lieu.md](./02-chuan-bi-du-lieu.md).
2. Chọn ảnh được phép đăng, bỏ thông tin nhạy cảm và kiểm tra ảnh không vô tình để lộ giấy tờ/biển số/người không đồng ý xuất hiện.
3. Chuẩn hóa từng bất động sản thành một mục dữ liệu JSON; kiểm tra chính tả, giá, đơn vị và thông tin pháp lý.
4. Chuẩn bị số điện thoại ở định dạng quốc tế và URL chính thức của từng kênh liên hệ.

## 3. Tạo ứng dụng giao diện

1. Cài Node.js bản LTS và Git; mở dự án trong VS Code.
2. Dùng prompt 1 trong [03-prompts.md](./03-prompts.md) để tạo ứng dụng Next.js/TypeScript.
3. Dùng prompt 2 để đọc danh sách JSON và hiển thị trang chủ, danh sách, chi tiết.
4. Dùng prompt 3 để thêm nút liên hệ và biểu mẫu có xác thực phía trình duyệt.
5. Chạy website trên máy tính, sau đó xem trên điện thoại hoặc chế độ responsive. Kiểm tra ảnh, nội dung, liên kết và thao tác bàn phím.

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

1. Đẩy mã nguồn không chứa bí mật lên kho Git riêng hoặc kho mà bạn chủ động công khai.
2. Triển khai website lên dịch vụ hỗ trợ Next.js; cấu hình biến môi trường công khai cần thiết theo hướng dẫn của dịch vụ. Không cấu hình `service_role` ở hosting frontend.
3. Triển khai Edge Function và cấu hình secrets riêng trong Supabase.
4. Gắn tên miền, bật HTTPS, kiểm tra trên điện thoại bằng một hồ sơ thử nghiệm.
5. Sau khi xác nhận thành công, xóa dữ liệu thử nghiệm và bắt đầu nhận yêu cầu thật.

## 7. Khi nào nên dùng Rust?

Rust có thể dùng để viết API riêng bằng Axum, nhưng sẽ cần nơi chạy backend, cấu hình triển khai, giám sát, cập nhật và bảo mật máy chủ. Đây là hướng học tập tốt khi bạn đã nắm được luồng website và cơ sở dữ liệu. Không nên đưa khóa đặc quyền vào ứng dụng trình duyệt dù backend được viết bằng Rust. Nếu muốn chuyển sang Rust, hãy giữ nguyên giao diện và thay Edge Function bằng API Rust chạy phía máy chủ, sau đó kiểm thử lại xác thực, giới hạn gửi và quyền CSDL.
