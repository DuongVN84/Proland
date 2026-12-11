# Prompts thực hành

Sao chép **từng prompt một** vào trợ lý lập trình khi đang mở đúng thư mục dự án trong VS Code. Đọc phần việc trợ lý định làm, xem các tệp đã thay đổi và chạy lệnh kiểm tra trước khi chuyển prompt tiếp theo. Không dán mật khẩu, khóa API, thông tin khách hàng thật hay giấy tờ cá nhân vào prompt.

Thứ tự đề xuất: **1 → 2 → 3 → 7 → 4 → 5 → 6**. Prompt 7 chuẩn bị static export trước khi tạo backend và phát hành.

## Prompt 1 — Khởi tạo ứng dụng

```text
Tôi là người mới học lập trình và đang làm website giới thiệu bất động sản. Hãy xem cấu trúc dự án hiện tại trước, không xóa hoặc ghi đè các thay đổi có sẵn. Nếu dự án chưa có ứng dụng, hãy tạo website Next.js dùng TypeScript theo mẫu App Router ổn định hiện nay, cấu hình để có thể tạo static export ra thư mục out/ và phát hành trên Cloudflare Pages hoặc máy chủ Nginx/Caddy. Dùng tiếng Việt cho nội dung giao diện, thiết kế responsive ưu tiên điện thoại, dễ đọc và dễ sử dụng. Tạo trang chủ tối giản với khu vực tiêu đề, giới thiệu, tin nổi bật và nút liên hệ; chưa thêm dữ liệu giả như thể là tin thật. Hướng dẫn tôi bằng các bước ngắn: cần cài gì, chạy lệnh nào và mở trang ở đâu. Không tạo backend Rust ở giai đoạn này. Tránh tính năng cần Next.js server runtime; nếu có điểm không tương thích static export, giải thích trước khi thay đổi. Chạy build, xác nhận thư mục out/ được tạo, báo chính xác kết quả và không che lỗi.
```

## Prompt 2 — Đọc danh sách từ thư mục

```text
Hãy triển khai dữ liệu nhà đất từ data/properties.json và ảnh đã duyệt trong public/properties/, không lưu danh sách bất động sản vào cơ sở dữ liệu. Đọc schema hiện có và dùng kiểu TypeScript rõ ràng: type land/house; diện tích khu đất riêng với diện tích xây dựng/tổng diện tích sàn; landDetails và buildingDetails; giá null hiển thị “Liên hệ”. Tạo trang danh sách và trang chi tiết theo id; chỉ hiển thị status available, ẩn draft và không trình bày reserved/sold như đang bán. Không đưa nội dung từ docs/data-samples lên website. Hai record hiện tại là dữ liệu GIẢ, chỉ dùng kiểm tra giao diện; không tự biến chúng thành tin thật. Thêm trạng thái không có tin và ảnh thay thế khi ảnh lỗi. Giữ giao diện dễ dùng trên điện thoại. Kiểm tra build và báo các tệp/lệnh tôi cần biết.
```

## Prompt 3 — Kênh liên hệ và biểu mẫu

```text
Thêm khu vực liên hệ với cấu hình tập trung cho số điện thoại và URL Zalo, Facebook Messenger, WhatsApp, Viber; để giá trị mẫu rỗng/dễ nhận biết, không tự bịa số hoặc URL. Ẩn nút cho kênh chưa cấu hình. Nút gọi dùng liên kết tel; các kênh còn lại mở liên kết chính thức ở tab mới với thuộc tính an toàn phù hợp. Thêm biểu mẫu tư vấn gồm tên tùy chọn, một phương thức liên hệ bắt buộc (số điện thoại hoặc kênh khách muốn dùng), bất động sản quan tâm tùy chọn, nội dung ngắn tùy chọn và ô đồng ý cho việc liên hệ/xử lý dữ liệu. Không yêu cầu dữ liệu nhạy cảm. Chưa giả vờ lưu vào CSDL; để biểu mẫu có giao diện trạng thái và ghi rõ sẽ nối với backend ở bước sau. Báo rõ rằng tin nhắn gửi qua ứng dụng ngoài website không tự động được lưu. Thêm kiểm tra nhập liệu thân thiện và kiểm tra build.
```

## Prompt 4 — Tạo schema và bảo vệ Supabase

```text
Hãy tạo migration SQL cho Supabase/PostgreSQL để lưu yêu cầu tư vấn vào bảng leads. Chỉ lưu dữ liệu tối thiểu: id, created_at, tên tùy chọn, phương thức liên hệ, giá trị liên hệ, property_id tùy chọn, message tùy chọn, consent và trạng thái xử lý nội bộ. Thêm ràng buộc độ dài/giá trị hợp lệ và chỉ mục cần thiết. Bật Row Level Security. Thiết kế sao cho khách truy cập công khai không thể đọc, cập nhật hay xóa leads; không tạo chính sách SELECT công khai. Việc ghi dữ liệu công khai sẽ đi qua Supabase Edge Function dùng secret phía máy chủ. Không đặt khóa, URL thật, dữ liệu cá nhân hay thông tin đăng nhập vào tệp SQL hoặc mã nguồn. Giải thích cách chạy migration và cách kiểm tra quyền, nhưng không thực thi thao tác phá hủy dữ liệu có sẵn. Nêu rõ các giới hạn chống spam cần cấu hình và xác minh riêng.
```

## Prompt 5 — Edge Function và kết nối biểu mẫu

```text
Tạo Supabase Edge Function để nhận yêu cầu từ biểu mẫu và ghi vào bảng leads. Function phải xác thực phương thức/request body, giới hạn kích thước và độ dài các trường, kiểm tra consent, chỉ nhận các trường cho phép, không tin property_id hoặc bất kỳ dữ liệu nào từ trình duyệt, trả lỗi phù hợp khi không ghi được và không ghi nội dung liên hệ vào log. Dùng secret SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY phía Function; tuyệt đối không đặt service_role/secret trong frontend, tệp public, Git hay biến môi trường có tiền tố NEXT_PUBLIC_. Cập nhật frontend để gọi URL Function từ NEXT_PUBLIC_LEADS_API_URL (đây là URL công khai, không phải secret), hiển thị trạng thái đang gửi/thành công/thất bại và chống bấm gửi lặp. Nếu Supabase gateway cần header apikey, chỉ dùng publishable/anon key được thiết kế để công khai; không dùng secret/service_role key trong trình duyệt. Không nói “đã gửi” nếu Function trả lỗi. Function dành cho biểu mẫu khách chưa đăng nhập phải được cấu hình xác thực phù hợp; nếu tắt yêu cầu JWT, bắt buộc giải thích rủi ro endpoint công khai và triển khai biện pháp chống spam, xác thực dữ liệu, giới hạn tần suất phù hợp. Cấu hình CORS theo các origin dự kiến nhưng không xem CORS là cơ chế bảo vệ endpoint. Hướng dẫn cấu hình secrets và deploy bằng placeholder; không yêu cầu tôi dán khóa vào cuộc trò chuyện. Chạy kiểm tra/build và chỉ ra cách kiểm thử an toàn bằng dữ liệu giả.
```

## Prompt 7 — Static export và khả năng chuyển máy chủ

```text
Chuẩn bị website Next.js hiện tại để có thể phát hành như website tĩnh lên Cloudflare Pages và sau này chuyển nguyên bản build sang máy chủ tự thuê. Trước tiên kiểm tra dự án và liệt kê các tính năng hiện tại không tương thích static export; không xóa tính năng một cách âm thầm. Cấu hình output: 'export' nếu phù hợp. Các trang chi tiết nhà đất lấy từ data/properties.json cần được tạo tĩnh tại build-time với generateStaticParams; ảnh cần dùng được trong static export, không phụ thuộc Image Optimization server của Next.js. Không thêm API route/route handler ghi dữ liệu phía Next.js; biểu mẫu gọi URL API được cấu hình công khai riêng, ví dụ NEXT_PUBLIC_LEADS_API_URL. URL này không phải secret. Không đưa service_role, secret key hoặc dữ liệu riêng tư vào bundle. Tạo hướng dẫn triển khai với build command và thư mục output chính xác theo package.json. Nếu dự án phù hợp, tạo Dockerfile tối thiểu dùng Nginx để phục vụ thư mục out, có fallback/đường dẫn cho trang chi tiết và cấu hình header an toàn ở mức cơ bản; không chứa khóa. Bảo đảm Supabase Edge Function vẫn là backend lưu lead. Chạy build, xác nhận thư mục out được tạo và liệt kê giới hạn của giải pháp.
```

## Prompt 6 — Rà soát trước phát hành

```text
Rà soát website bất động sản hiện tại trước khi phát hành. Kiểm tra luồng biểu mẫu từ trình duyệt đến Edge Function đến bảng Supabase, lỗi mạng, xác thực dữ liệu, consent, gửi lặp, nội dung thành công/thất bại, quyền RLS và việc không có secret/service_role trong bundle frontend hoặc Git. Kiểm tra link liên hệ, trang danh sách/chi tiết, ảnh lỗi, tin đã bán, responsive điện thoại, nhãn biểu mẫu/khả năng dùng bàn phím, tiêu đề và mô tả trang. Không sửa ngoài phạm vi. Chỉ ra vấn đề theo mức độ và sửa các lỗi trực tiếp thuộc phạm vi sau khi giải thích ngắn. Chạy lint/test/build sẵn có; báo lệnh đã chạy và kết quả chính xác. Không dùng dữ liệu khách hàng thật và không in giá trị secrets ra màn hình.
```
