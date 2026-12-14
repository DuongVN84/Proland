# Supabase: lưu yêu cầu tư vấn

Migration [20261214084000_create_leads_table.sql](./migrations/20261214084000_create_leads_table.sql) tạo bảng `public.leads`. Website hiện vẫn chưa kết nối tới Supabase; migration này chỉ chuẩn bị cấu trúc và quyền cho bước triển khai Edge Function sau.

## Dữ liệu được lưu

- `id`, `created_at`: mã và thời điểm tạo, do PostgreSQL tự tạo.
- `name`: tên tùy chọn, tối đa 80 ký tự.
- `contact_method`: `phone`, `zalo`, `messenger`, `whatsapp` hoặc `viber`.
- `contact_value`: thông tin khách chọn để được liên hệ, tối đa 120 ký tự.
- `property_id`: mã bất động sản tùy chọn, tối đa 100 ký tự; không có khóa ngoại vì danh sách tin nằm trong JSON.
- `message`: nội dung tùy chọn, tối đa 500 ký tự.
- `consent`: bắt buộc phải là `true`.
- `status`: trạng thái nội bộ, mặc định `new`; các giá trị hợp lệ là `new`, `contacted`, `closed`, `spam`.

Các trường tùy chọn phải là `NULL` hoặc có nội dung không chỉ gồm khoảng trắng. Không có chỉ mục trên tên, thông tin liên hệ hoặc nội dung tin nhắn. Hai chỉ mục phục vụ tra cứu lead mới nhất và lọc theo trạng thái.

## Quyền truy cập

- RLS được bật và ép buộc; migration không tạo chính sách RLS nào.
- `PUBLIC`, `anon` và `authenticated` không có quyền đọc, thêm, sửa hoặc xóa hàng.
- `service_role` chỉ được `INSERT` các trường biểu mẫu đã cho phép; không được đọc lead hoặc đặt `id`, `created_at`, `status`. Supabase Edge Function sẽ dùng khóa server-side để ghi lead và cần bỏ `.select()` sau lệnh insert.
- Không có quyền `UPDATE`/`DELETE` cho ứng dụng công khai. Quản trị viên có thể xem và xử lý lead qua công cụ quản trị Supabase với quyền phù hợp.
- Không đưa `service_role`, access token, mật khẩu CSDL hoặc thông tin cá nhân vào frontend, `public/`, Git hay nội dung gửi cho trợ lý. Migration không chứa URL hoặc khóa thật.

## Áp dụng migration lên Supabase

Chỉ làm bước này sau khi đã tạo Supabase project và xác nhận đây là đúng project cần dùng. Migration dùng `CREATE TABLE` (không dùng `IF NOT EXISTS`) để dừng lại an toàn nếu bảng `leads` đã tồn tại; không xóa hoặc sửa bảng hiện có. Nếu project đã có bảng `leads`, hãy dừng lại và so sánh schema/migration trước khi tiếp tục.

Các lệnh sau chạy trong Terminal của VS Code tại thư mục gốc dự án. Cần Node.js 20 trở lên và `npm`.

1. Cài Supabase CLI cục bộ cho dự án:

   ```powershell
   npm install --save-dev supabase
   ```

2. Tạo cấu hình CLI nếu `supabase/config.toml` chưa có. Không dùng tùy chọn `--force`:

   ```powershell
   npx supabase init
   ```

   Giữ nguyên thư mục `supabase/migrations/` và các migration đã có.

3. Đăng nhập CLI. Trình duyệt sẽ yêu cầu xác nhận tài khoản Supabase:

   ```powershell
   npx supabase login
   ```

   Access token được CLI lưu trên máy; không chép token vào mã nguồn hoặc gửi qua chat.

4. Lấy Project Reference từ địa chỉ Dashboard của đúng project, rồi liên kết CLI:

   ```powershell
   npx supabase link --project-ref <PROJECT_REF>
   ```

   Thay `<PROJECT_REF>` bằng mã project của bạn. Nếu CLI hỏi mật khẩu database, nhập trực tiếp vào dấu nhắc bảo mật; không đặt mật khẩu trong lệnh, Git hay tệp cấu hình.

5. Đọc kỹ danh sách migration sắp áp dụng:

   ```powershell
   npx supabase migration list
   ```

   Nếu có migration chưa quen thuộc hoặc remote đã có thay đổi schema chưa được quản lý bằng migration, dừng lại và kiểm tra trước.

6. Đẩy migration đang chờ lên project đã liên kết:

   ```powershell
   npx supabase db push
   ```

   Chỉ xác nhận khi CLI hiển thị đúng project và đúng migration. Không chạy `supabase db reset` trên project có dữ liệu cần giữ. Nếu bạn chưa từng dùng CLI và chỉ muốn thử trước, hãy tạo project thử nghiệm riêng để không ảnh hưởng dữ liệu thật.

Không chạy thủ công cùng migration này trong SQL Editor rồi sau đó chạy `db push`: chạy một lần qua CLI sẽ lưu lịch sử migration đồng bộ. Nếu buộc phải chạy thủ công, hãy hiểu rằng cần đồng bộ lịch sử migration trước khi tiếp tục dùng CLI.

## Kiểm tra cấu hình quyền

Sau khi migration thành công, có thể chạy câu truy vấn chỉ đọc sau trong Supabase **SQL Editor**:

```sql
SELECT
  has_table_privilege('anon', 'public.leads', 'SELECT') AS anon_can_select,
  has_table_privilege('anon', 'public.leads', 'INSERT') AS anon_can_insert,
  has_table_privilege('anon', 'public.leads', 'UPDATE') AS anon_can_update,
  has_table_privilege('anon', 'public.leads', 'DELETE') AS anon_can_delete,
  has_table_privilege('authenticated', 'public.leads', 'SELECT') AS authenticated_can_select,
  has_table_privilege('authenticated', 'public.leads', 'INSERT') AS authenticated_can_insert,
  has_table_privilege('authenticated', 'public.leads', 'UPDATE') AS authenticated_can_update,
  has_table_privilege('authenticated', 'public.leads', 'DELETE') AS authenticated_can_delete,
  has_table_privilege('service_role', 'public.leads', 'SELECT') AS service_role_can_select;

SELECT
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS rls_forced
FROM pg_class AS c
JOIN pg_namespace AS n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname = 'leads';

SELECT policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'leads';
```

Kết quả mong muốn: tất cả quyền của `anon` và `authenticated` là `false`; `service_role_can_select` là `false`; `rls_enabled` và `rls_forced` là `true`; truy vấn cuối trả về **0 dòng**. Có thể kiểm tra thêm rằng `service_role` chỉ được insert các cột biểu mẫu:

```sql
SELECT
  has_column_privilege('service_role', 'public.leads', 'contact_value', 'INSERT') AS service_role_can_insert_contact,
  has_column_privilege('service_role', 'public.leads', 'consent', 'INSERT') AS service_role_can_insert_consent,
  has_column_privilege('service_role', 'public.leads', 'status', 'INSERT') AS service_role_can_set_status;
```

Kết quả cần lần lượt là `true`, `true`, `false`. Các truy vấn này kiểm tra quyền PostgreSQL, không tạo hoặc thay đổi dữ liệu. Không thử mở quyền công khai để kiểm tra. Sau này, kiểm thử end-to-end bằng Function trên môi trường thử nghiệm và dữ liệu giả; endpoint công khai phải chỉ trả kết quả chung, không trả nội dung lead.

## Chống spam và quyền riêng tư

Migration chỉ ràng buộc cấu trúc và quyền CSDL; **không** tự chống bot hay giới hạn tần suất endpoint. Trước khi bật biểu mẫu công khai, Edge Function cần xác thực nội dung/phương thức, giới hạn body, chỉ nhận trường cho phép, kiểm tra consent, không ghi thông tin liên hệ vào log và dùng secret chỉ phía máy chủ. Cấu hình riêng và kiểm tra thực tế:

- Giới hạn tần suất theo IP hoặc giải pháp tương đương; đặt giới hạn phù hợp, cân nhắc NAT/mạng dùng chung và không giữ IP lâu hơn cần thiết.
- Có thể dùng Cloudflare Turnstile hoặc CAPTCHA tương đương; backend phải xác minh token bằng secret. Chỉ hiển thị widget ở frontend là chưa đủ.
- Cấu hình quota/usage alert cho Supabase và Function, theo dõi lỗi và có quy trình xử lý khi bị spam.
- CORS chỉ giới hạn trình duyệt nào đọc phản hồi; nó không ngăn bot hoặc chương trình gọi trực tiếp endpoint.
- Công khai mục đích sử dụng, thời hạn lưu, người được truy cập lead và cách khách yêu cầu cập nhật/xóa thông tin. Chỉ thu thông tin cần thiết.

Việc áp dụng migration không đồng nghĩa biểu mẫu đã gửi/lưu được lead. Tích hợp Function, chống spam và kiểm thử riêng là các bước sau.

## Tài liệu chính thức

- [Supabase CLI: bắt đầu và liên kết project](https://supabase.com/docs/guides/local-development/cli/getting-started)
- [Supabase: triển khai database migrations](https://supabase.com/docs/guides/deployment/database-migrations)
- [Supabase: Row Level Security và quyền](https://supabase.com/docs/guides/database/postgres/row-level-security)
