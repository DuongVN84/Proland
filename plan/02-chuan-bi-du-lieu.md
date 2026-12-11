# Chuẩn bị thư mục dữ liệu

## Nguyên tắc

- Danh sách nhà đất là tệp nội dung trong dự án, không phải bản ghi trong CSDL. Mỗi bất động sản có một mã ngắn, ổn định; ảnh nằm trong thư mục con tương ứng.
- Chỉ đưa thông tin đã được phép công khai. Đừng đặt giấy tờ tùy thân, hợp đồng, thông tin đăng nhập hay ảnh riêng tư vào thư mục website.
- Nếu cần sửa nội dung, cập nhật tệp dữ liệu rồi triển khai lại website. Bản đầu chưa cần trang quản trị.

## Cấu trúc gợi ý

```text
public/
  properties/
    nha-pho-001/
      mat-tien.webp
      phong-khach.webp
    dat-nen-002/
      tong-quan.webp
data/
  properties.json
```

`public/` chứa tệp được trình duyệt tải xuống; không lưu thông tin bí mật ở đây. Dữ liệu bất động sản trong JSON cũng sẽ được công khai cùng website. Nếu dự án được khởi tạo với cấu trúc khác, giữ nguyên cấu trúc dự án và điều chỉnh đường dẫn tương ứng.

## Các trường nên có

- `id`: mã duy nhất, viết thường, không dấu; dùng trong URL và tên thư mục ảnh.
- `title`: tiêu đề ngắn, trung thực.
- `type`: loại hình như `house`, `land`, `apartment`.
- `status`: ví dụ `available`, `reserved`, `sold`; cập nhật ngay khi tình trạng thay đổi.
- `price`: số tiền dạng số, không chứa dấu phân cách; `currency` là mã tiền tệ như `VND`. Có thể để `null` nếu muốn hiển thị “Liên hệ”.
- `areaM2`: diện tích mét vuông dạng số.
- `location`: tỉnh/thành, quận/huyện hoặc khu vực được phép công bố. Chỉ nêu địa chỉ chính xác khi chủ sở hữu cho phép và bạn cân nhắc an toàn.
- `description`: mô tả có kiểm chứng, không đưa cam kết tuyệt đối hoặc thông tin pháp lý chưa xác minh.
- `features`: danh sách tiện ích/đặc điểm.
- `images`: đường dẫn ảnh tương đối từ thư mục `public`, ảnh đầu tiên làm ảnh đại diện.
- `updatedAt`: ngày cập nhật theo định dạng `YYYY-MM-DD`.

## Ví dụ `data/properties.json`

```json
[
  {
    "id": "nha-pho-001",
    "title": "Nhà phố gần trung tâm",
    "type": "house",
    "status": "available",
    "price": 3500000000,
    "currency": "VND",
    "areaM2": 72,
    "location": {
      "city": "Tên tỉnh/thành",
      "district": "Tên quận/huyện"
    },
    "description": "Thay bằng thông tin đã kiểm chứng và được phép công khai.",
    "features": ["3 phòng ngủ", "Đường ô tô"],
    "images": [
      "/properties/nha-pho-001/mat-tien.webp",
      "/properties/nha-pho-001/phong-khach.webp"
    ],
    "updatedAt": "2026-12-01"
  }
]
```

Đây chỉ là dữ liệu mẫu, không phải thông tin bất động sản thật. Giữ cú pháp JSON hợp lệ: dấu nháy kép, không có dấu phẩy thừa ở cuối danh sách.

## Chuẩn bị ảnh

1. Chọn khoảng 5–10 ảnh rõ nét cho mỗi tin nếu có; đặt ảnh đại diện trước trong `images`.
2. Đặt tên tệp ngắn, không dấu, dễ hiểu; giữ đúng phần mở rộng và đường dẫn trong JSON.
3. Nén ảnh, ưu tiên WebP hoặc JPEG phù hợp; tránh ảnh quá lớn làm website tải chậm.
4. Kiểm tra quyền sử dụng ảnh và nội dung ảnh. Gỡ/che giấy tờ, khuôn mặt, biển số hoặc chi tiết riêng tư khi cần.
5. Xóa siêu dữ liệu vị trí (EXIF/GPS) nếu ảnh chụp có thể chứa thông tin vị trí không muốn công khai.

## Danh sách kiểm tra trước khi đăng

- [ ] Mã `id` không bị trùng; tên thư mục ảnh khớp mã.
- [ ] Mọi đường dẫn ảnh đều có tệp thật và hiển thị được.
- [ ] Giá, đơn vị, diện tích, loại đất/nhà và tình trạng được kiểm tra.
- [ ] Không có thông tin chủ sở hữu/khách hàng hoặc tài liệu chưa được phép công khai.
- [ ] Đã kiểm tra quyền đăng ảnh và nội dung.
- [ ] Tin đã bán/không còn nhận khách được cập nhật hoặc ẩn kịp thời.
