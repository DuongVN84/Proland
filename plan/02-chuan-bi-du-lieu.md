# Chuẩn bị thư mục dữ liệu bất động sản

## Những gì có trong dữ liệu mẫu

Các tệp được tìm thấy trong `docs/data-samples/` gồm hai nhóm:

- **Căn nhà:** ảnh mặt tiền, đường/khu nhà và tiện ích xung quanh; ảnh chụp giấy chứng nhận có thông tin thửa đất, diện tích đất/nhà, diện tích sàn và dữ liệu định danh. Một số ảnh có chữ chèn vị trí/ngày giờ cùng thông tin GPS.
- **Lô đất:** ảnh hiện trạng, sơ đồ thửa đất, ảnh tra cứu bản đồ và đường đi; có thông tin diện tích/kích thước, loại đất/thời hạn sử dụng, mã thửa/tờ bản đồ và lịch sử đăng ký thế chấp đã xóa. Ảnh chú giải quy hoạch hoặc phần đất của người khác cần kiểm tra nguồn và xác minh độc lập trước khi sử dụng.

Các tệp gốc có tài liệu pháp lý, mã định danh, dữ liệu vị trí và thông tin lịch sử tài chính/pháp lý. **Không đưa ảnh giấy chứng nhận, ảnh tra cứu hồ sơ, ảnh chụp màn hình bản đồ, hoặc bản gốc chưa xử lý vào website hay kho Git công khai.** Không tự suy luận tình trạng pháp lý hiện tại từ một ảnh chụp cũ. Tóm tắt pháp lý chỉ được đăng sau khi người bán cho phép và thông tin đã được xác minh cập nhật.

## Cấu trúc dữ liệu của website

Tệp dữ liệu được website đọc là `data/properties.json`. Ảnh được phép công khai mới được đặt trong `public/properties/`:

```text
data/
  properties.json
public/
  properties/
    lo-dat-mau-001/
      placeholder.svg
      mat-tien.webp       # Thay bằng ảnh đã được duyệt và xử lý metadata
    nha-pho-mau-002/
      placeholder.svg
      mat-tien.webp
docs/
  data-samples/           # Tài liệu gốc; giữ riêng, không đưa lên Git/website
```

`public/` được tải xuống công khai. `data/properties.json` cũng được đóng gói vào website tĩnh, vì vậy chỉ chứa thông tin quảng cáo đã được duyệt. Tài liệu gốc trong `docs/data-samples/` được thêm vào `.gitignore`; giữ bản sao lưu an toàn ở nơi riêng. Không dùng thư mục `public/` để chứa tài liệu nội bộ.

Trong dự án hiện đã có `data/properties.json` với hai hồ sơ **giả lập**, đều đặt `status` là `draft` và dùng ảnh placeholder. Hãy thay nội dung bằng thông tin đã kiểm chứng, thay ảnh bằng bản được phép đăng, rồi chỉ chuyển sang `available` khi tin đã sẵn sàng công khai. Không coi các con số, giá, khu vực hay mô tả trong hồ sơ mẫu là dữ liệu thật.

## Các trường trong JSON

- `id`: mã duy nhất, viết thường, không dấu; dùng làm tên thư mục ảnh và URL.
- `title`: tiêu đề đã duyệt.
- `type`: `land` (đất) hoặc `house` (nhà).
- `status`: `draft`, `available`, `reserved` hoặc `sold`. Website phải ẩn tin `draft`; tin `sold` không được trình bày như đang bán.
- `price`: số nguyên VND hoặc `null` nếu muốn khách liên hệ hỏi giá. Không ghi chuỗi có dấu chấm/phẩy vào trường này.
- `areaM2`: diện tích khu đất, đơn vị m².
- `location`: khu vực được phép công khai. Không đưa địa chỉ chính xác/toạ độ nếu chưa được người bán duyệt.
- `landDetails`: thông tin phù hợp với đất, như kích thước mặt tiền/chiều sâu, mục đích sử dụng và thời hạn. Các thông tin pháp lý cần đối chiếu giấy tờ mới nhất.
- `buildingDetails`: `null` với lô đất; với nhà có thể gồm loại nhà, diện tích xây dựng, tổng diện tích sàn, số tầng, phòng ngủ và phòng tắm. Không tự cộng/trộn diện tích khu đất, diện tích xây dựng và tổng diện tích sàn.
- `legalSummary`: tóm tắt ngắn đã được xác minh và cho phép công khai; không chứa mã giấy chứng nhận, mã hồ sơ, tên chủ sở hữu hoặc lịch sử vay/thế chấp.
- `description`, `features`: nội dung quảng cáo trung thực, có thể kiểm chứng.
- `mapUrl`: mặc định `null`; chỉ thêm liên kết bản đồ nếu chủ sở hữu đồng ý công khai vị trí đó.
- `images`: đường dẫn ảnh công khai, ảnh đầu tiên làm ảnh đại diện. Không trỏ đến ảnh/tài liệu nằm trong `docs/data-samples`.
- `updatedAt`: ngày kiểm tra/cập nhật nội dung gần nhất, định dạng `YYYY-MM-DD`.

## Ảnh trước khi đưa lên website

1. Chọn riêng ảnh quảng cáo được phép sử dụng; không chọn ảnh giấy chứng nhận, hồ sơ vay, ảnh chụp bản đồ/quy hoạch chưa xác minh.
2. Tạo bản sao đã xử lý, không chỉnh sửa/xóa tài liệu gốc. Xóa metadata EXIF/GPS và chữ đè tiết lộ tọa độ hoặc thời gian chụp nếu không muốn công khai.
3. Kiểm tra ảnh không để lộ giấy tờ, khuôn mặt/biển số của người khác, số điện thoại, màn hình thiết bị hay chi tiết nhạy cảm.
4. Nén ảnh WebP/JPEG, đặt tên không dấu, kiểm tra quyền sử dụng và mở thử ảnh sau khi xử lý.
5. Đặt bản đã duyệt vào đúng `public/properties/<id>/` và cập nhật đúng đường dẫn trong JSON.

## Checklist trước khi bật tin

- [ ] Đã thay dữ liệu giả; không còn tiêu đề/mô tả nói đây là dữ liệu mẫu.
- [ ] `status` chỉ chuyển sang `available` sau khi nội dung được duyệt.
- [ ] Mã tin không trùng; thư mục và đường dẫn ảnh tồn tại.
- [ ] Giá, diện tích khu đất, diện tích xây dựng và diện tích sàn được phân biệt/đối chiếu.
- [ ] Khu vực, bản đồ và thông tin tiện ích được người bán cho phép công khai.
- [ ] Tình trạng pháp lý/quy hoạch được kiểm tra cập nhật; không dùng ảnh tài liệu làm bằng chứng quảng cáo.
- [ ] Ảnh đăng đã kiểm tra quyền sử dụng, metadata và thông tin riêng tư.
- [ ] Không có giấy tờ, dữ liệu khách hàng hoặc khóa bí mật trong `public/` hay JSON.
