# Supabase: lưu yêu cầu tư vấn

Hai migration trong [migrations/](./migrations/) tạo bảng `public.leads` và bộ đếm giới hạn tần suất riêng. Website chỉ gửi và lưu lead sau khi bạn tự cấu hình Supabase, Cloudflare Turnstile và các biến môi trường theo hướng dẫn bên dưới.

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
- `lead_rate_limits` chỉ lưu HMAC-SHA-256 của IP, không lưu IP thô. RPC `consume_lead_rate_limit` dùng cửa sổ cố định 15 phút, cho phép tối đa 8 yêu cầu/IP; dữ liệu rate-limit cần được dọn định kỳ.

## Áp dụng migration lên Supabase

Chỉ làm bước này sau khi đã tạo Supabase project và xác nhận đây là đúng project cần dùng. Migration dùng `CREATE TABLE` (không dùng `IF NOT EXISTS`) để dừng lại an toàn nếu bảng `leads` đã tồn tại; không xóa hoặc sửa bảng hiện có. Nếu project đã có bảng `leads`, hãy dừng lại và so sánh schema/migration trước khi tiếp tục.

Các lệnh sau chạy trong Terminal của VS Code tại thư mục gốc dự án. Cần Node.js 20 trở lên và `npm`.

1. Cài Supabase CLI cục bộ cho dự án:

   ```powershell
   npm install --save-dev supabase
   ```

2. Đăng nhập CLI. Trình duyệt sẽ yêu cầu xác nhận tài khoản Supabase:

   ```powershell
   npx supabase login
   ```

   Access token được CLI lưu trên máy; không chép token vào mã nguồn hoặc gửi qua chat.

3. Lấy Project Reference từ địa chỉ Dashboard của đúng project, rồi liên kết CLI:

   ```powershell
   npx supabase link --project-ref <PROJECT_REF>
   ```

   Thay `<PROJECT_REF>` bằng mã project của bạn. Nếu CLI hỏi mật khẩu database, nhập trực tiếp vào dấu nhắc bảo mật; không đặt mật khẩu trong lệnh, Git hay tệp cấu hình.

4. Đọc kỹ danh sách migration sắp áp dụng:

   ```powershell
   npx supabase migration list
   ```

   Nếu có migration chưa quen thuộc hoặc remote đã có thay đổi schema chưa được quản lý bằng migration, dừng lại và kiểm tra trước.

5. Đẩy migration đang chờ lên project đã liên kết:

   ```powershell
   npx supabase db push
   ```

   Chỉ xác nhận khi CLI hiển thị đúng project và đúng migration. Không chạy `supabase db reset` trên project có dữ liệu cần giữ. Nếu bạn chưa từng dùng CLI và chỉ muốn thử trước, hãy tạo project thử nghiệm riêng để không ảnh hưởng dữ liệu thật.

Function nhận yêu cầu từ khách chưa đăng nhập nên `supabase/config.toml` đặt riêng `verify_jwt = false`. Đây là endpoint công khai: bất kỳ ai cũng có thể gọi trực tiếp, và `apikey` publishable chỉ là mã nhận diện ứng dụng công khai, không xác minh danh tính hay chặn bot. Không dùng thiết lập này cho Function xử lý dữ liệu nhạy cảm khác. Endpoint này chỉ được mở sau khi đã bật Turnstile xác minh server-side, giới hạn tần suất trong database, kiểm tra dữ liệu nghiêm ngặt, CORS allowlist, giới hạn body và giám sát; CORS/API key không thay thế các biện pháp đó. Không được đặt `service_role` hoặc secret ở frontend. Không chạy thủ công cùng migration trong SQL Editor rồi sau đó chạy `db push`: chạy một lần qua CLI sẽ lưu lịch sử migration đồng bộ. Nếu bảng `leads` hoặc `lead_rate_limits` đã tồn tại, hãy dừng lại để đối chiếu; migration cố ý không dùng `IF NOT EXISTS`, không xóa hoặc sửa bảng cũ.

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

## Edge Function, chống spam và quyền riêng tư

Function tại `supabase/functions/submit-lead/index.ts`:

- Chỉ chấp nhận `POST` JSON tối đa 8 KiB; xác thực kiểu/độ dài từng trường, consent, phương thức liên hệ, và chỉ lưu các cột cho phép. `property_id` phải nằm trong allowlist `ALLOWED_PROPERTY_IDS` ở phía server; không tin ID gửi từ trình duyệt.
- Bắt buộc xác minh Cloudflare Turnstile ở phía server. Chỉ sau khi Siteverify xác nhận đúng hostname/action và rate-limit RPC cho phép, Function mới ghi lead. Function chỉ trả thành công khi PostgreSQL xác nhận insert.
- Không ghi nội dung biểu mẫu, IP hay khóa vào log. Lỗi lưu trữ trả lỗi chung; client không nhận chi tiết PostgreSQL.
- Dùng `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` do Supabase cấp cho Edge Runtime. Đây là secret chỉ phía máy chủ.
- `verify_jwt = false` vì khách chưa đăng nhập; frontend gửi `apikey` chứa publishable key công khai để gateway nhận diện project. Key này không phải xác thực người dùng. Bất kỳ ai cũng có thể gọi endpoint trực tiếp; Turnstile xác minh phía server, rate limit, xác thực dữ liệu, giới hạn body và giám sát đều là điều kiện bắt buộc. Không tắt các lớp này để khắc phục lỗi deploy.
- CORS chỉ cho phép origin khai báo trong `ALLOWED_ORIGINS`; CORS không ngăn script/bot gọi trực tiếp. Function lấy IP từ `x-forwarded-for` do gateway chuyển tiếp, chọn giá trị cuối và **fail closed** nếu thiếu/sai định dạng. Trước khi phát hành, kiểm tra header này trên Supabase thật và xác nhận proxy ghi đè/nối giá trị client đúng cách; không dựa vào header do người gọi tự khai báo nếu chưa xác minh.

### Chạy test đơn vị và thử local

`npm run test:edge` chạy test với `fetch` giả lập, không kết nối Supabase/Cloudflare và không ghi dữ liệu. Có thể chạy các kiểm tra dự án:

```powershell
npm run test:edge
npm run lint
npm run typecheck
npm run build
```

Để thử Function end-to-end cần Docker Desktop đang chạy:

1. Tạo file local từ mẫu; file `.env` đã bị Git bỏ qua:

   ```powershell
   Copy-Item supabase/functions/.env.example supabase/functions/.env
   ```

   Điền `TURNSTILE_SECRET_KEY` bằng test secret bên dưới, `LEADS_RATE_LIMIT_HMAC_SECRET` bằng chuỗi ngẫu nhiên tối thiểu 32 byte, `ALLOWED_ORIGINS=http://localhost:3000`, và chỉ mã ID thử nghiệm vào `ALLOWED_PROPERTY_IDS`. Để trống allowlist nếu không kiểm thử chọn tin. Local Supabase tự cấp `SUPABASE_URL` và khóa local cho Edge Runtime.

2. Khởi tạo local Supabase và chạy migration trên database local:

   ```powershell
   npx supabase start
   ```

   Lệnh này khởi động stack local; không tác động project Supabase đã lưu trữ. Không dùng `supabase db reset` cho project có dữ liệu cần giữ.

3. Trong terminal khác, phục vụ Function:

   ```powershell
   npx supabase functions serve submit-lead --env-file supabase/functions/.env
   ```

4. Chạy `npx supabase status` để lấy API URL và publishable key local. Không chụp/chia sẻ output vì có thể chứa khóa local. Tạo `.env.local` ở thư mục gốc với giá trị local:

   ```dotenv
   NEXT_PUBLIC_LEADS_API_URL=http://127.0.0.1:54321/functions/v1/submit-lead
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<LOCAL_PUBLISHABLE_KEY>
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
   ```

   Sau đó chạy `npm run dev`, gửi yêu cầu chỉ với dữ liệu giả, và xác nhận bản ghi xuất hiện trong database local. Kiểm tra thêm consent chưa chọn, property ID ngoài allowlist và response lỗi. Không dùng dữ liệu khách hàng thật.

Cloudflare cung cấp test keys cố định: sitekey luôn thành công `1x00000000000000000000AA`, secret luôn thành công `1x0000000000000000000000000000000AA`; secret luôn thất bại là `2x0000000000000000000000000000000AA`. Chỉ dùng các test keys khi local/CI; **không dùng ở production**. Xem [tài liệu test keys của Cloudflare](https://developers.cloudflare.com/turnstile/troubleshooting/testing/).

### Cấu hình production và deploy

1. Tạo `.env.local` ở root (không commit; `.gitignore` đã bỏ qua), điền ba biến public:

   ```dotenv
   NEXT_PUBLIC_LEADS_API_URL=https://<PROJECT_REF>.supabase.co/functions/v1/submit-lead
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<PUBLISHABLE_KEY>
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=<TURNSTILE_SITE_KEY>
   ```

   Dùng URL Function chính xác của project, publishable key và sitekey Turnstile. `NEXT_PUBLIC_*` sẽ được nhúng vào JS công khai khi build; thay đổi các giá trị này cần build/redeploy lại. Không đặt `service_role`, secret key hay Turnstile secret trong biến `NEXT_PUBLIC_*`.

2. Tạo secret HMAC riêng tối thiểu 32 byte bằng password manager hoặc công cụ tạo số ngẫu nhiên an toàn. Trong Dashboard Supabase, vào **Edge Functions → Secrets** và thêm `ALLOWED_ORIGINS` (origin đầy đủ, phân tách bằng dấu phẩy, không có `*` hay dấu `/` cuối), `ALLOWED_PROPERTY_IDS` (chỉ ID đang `available`), `TURNSTILE_SECRET_KEY`, `LEADS_RATE_LIMIT_HMAC_SECRET`. Có thể cấu hình qua CLI `npx supabase secrets set --env-file <FILE_LOCAL_KHONG_COMMIT>`. Không dán secret vào chat hay lệnh có thể bị lưu lại trong lịch sử shell.

3. Supabase cung cấp `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` cho Edge Runtime; không đặt hai giá trị này vào frontend, `.env.local`, Git hay gửi cho người khác. Nếu project chỉ dùng key-format mới, kiểm tra biến service-role được Supabase inject theo tài liệu project trước khi triển khai.

4. Đồng bộ `ALLOWED_PROPERTY_IDS` với các tin `available`. Nếu allowlist không cập nhật, yêu cầu chọn một ID cũ sẽ bị từ chối; không dùng nội dung trình duyệt làm nguồn xác minh.

5. Liên kết đúng project và deploy:

   ```powershell
   npx supabase login
   npx supabase link --project-ref <PROJECT_REF>
   npx supabase functions deploy submit-lead
   ```

   `verify_jwt = false` đã được khai báo riêng cho Function nhận form trong `supabase/config.toml`; không tắt JWT cho function khác. Sau deploy, xác nhận Dashboard chỉ áp dụng thiết lập này cho `submit-lead`. Function URL và publishable key là công khai; service-role và Turnstile secret thì không.

6. Tạo cấu hình Turnstile production giới hạn hostname về tên miền website. Gửi form giả, xác nhận thành công chỉ khi Function thật sự trả `201`, rồi kiểm tra dữ liệu trong Supabase Dashboard. Thử consent chưa chọn/input sai và xác nhận thất bại; truy cập đọc bảng bằng quyền `anon` phải bị từ chối.

Không thêm origin production vào CORS cho đến khi sẵn sàng phát hành. Chỉ thêm `localhost` vào secrets local; không đưa origin thử nghiệm vào allowlist production trừ khi thật sự cần.

### Lưu giữ bộ đếm rate-limit

`lead_rate_limits` giữ HMAC IP để đếm yêu cầu lặp; HMAC là dữ liệu giả danh, không phải dữ liệu hoàn toàn ẩn danh. Bảo vệ secret HMAC, giới hạn người có quyền và dọn các mục cũ định kỳ. Quản trị viên có thể xóa **chỉ dữ liệu giới hạn cũ** trong SQL Editor:

```sql
DELETE FROM public.lead_rate_limits
WHERE window_started_at < now() - interval '24 hours';
```

Truy vấn này không đụng tới `leads`; xác nhận đúng project trước khi chạy. Cân nhắc lập lịch cleanup sau khi xác minh `pg_cron` và quyền trong project. Rate limit 8/15 phút áp dụng theo IP, vì vậy người dùng chung Wi‑Fi/NAT có thể bị giới hạn cùng nhau; theo dõi thực tế và điều chỉnh hợp lý.

Policy CORS và API key công khai không ngăn việc gọi trực tiếp. Giữ Turnstile, rate limit, giới hạn body/dữ liệu và giám sát bật. Nếu `x-forwarded-for` không được proxy tin cậy thiết lập đúng, không phát hành endpoint cho tới khi dùng được nguồn IP đáng tin cậy.

Website hiện chưa được cấu hình với project/keys của bạn. Không có lead nào được gửi hoặc lưu cho tới khi bạn tự hoàn thành các bước trên.

## Tài liệu chính thức

- [Supabase CLI: bắt đầu và liên kết project](https://supabase.com/docs/guides/local-development/cli/getting-started)
- [Supabase: triển khai database migrations](https://supabase.com/docs/guides/deployment/database-migrations)
- [Supabase: Row Level Security và quyền](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase: xác thực Edge Function](https://supabase.com/docs/guides/functions/auth-headers)
- [Supabase: secrets của Edge Function](https://supabase.com/docs/guides/functions/secrets)
- [Supabase: CORS cho Edge Function](https://supabase.com/docs/guides/functions/cors)
- [Supabase: deploy Edge Function](https://supabase.com/docs/guides/functions/deploy)
