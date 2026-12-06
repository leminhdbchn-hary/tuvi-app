# Lá số Tử Vi

Ứng dụng web lập và luận giải lá số Tử Vi theo trường phái Việt Nam (Thái Thứ Lang). Phần luận giải lấy từ sách *Tử Vi Đẩu Số Tinh Thành* (Đại Đức Sơn Nhân), chạy hoàn toàn trên trình duyệt, không cần mạng AI hay tài khoản nào.

## Cách mở

Trình duyệt không cho trang mở thẳng bằng `file://` đọc các file JSON, nên cần chạy một máy chủ tĩnh nhỏ:

```bash
python3 -m http.server 8000
```

Rồi mở http://localhost:8000 trong trình duyệt.

Hoặc bật **GitHub Pages** (Settings → Pages → Deploy from branch `main`, thư mục `/`) để có đường link gửi cho người khác. Lưu ý: GitHub Pages của tài khoản miễn phí chỉ dùng được với repo công khai.

## Tính năng

- Nhập ngày giờ sinh (dương lịch hoặc âm lịch), giới tính, năm xem.
- Vẽ lá số 12 cung, an chính tinh, phụ tinh, tứ hóa, đại hạn, tiểu hạn, lưu niên.
- Bấm vào từng cung để đọc luận giải dễ hiểu, luận giải tổng hợp (bộ sao, vòng Trường Sinh, lưu tứ hóa, lời khuyên) và nguyên văn sách để đối chiếu.
- Bài luận giải tổng hợp tự động trên trang Tổng quan: tính cách, công việc tiền bạc, tình cảm, sức khỏe, vận hạn, lời khuyên.
- Trang tổng quan: Mệnh, Cục, Thân, cách cục, vận hạn năm xem.
- Tra cứu toàn văn sách.

## Quy ước

- Hóa khí năm Canh: Nhật Vũ Âm Đồng; Nhâm: Lương Tử Phủ Vũ; Mậu: Khoa Hữu Bật.
- Tháng nhuận tính như tháng thường.
- Sinh từ 23 giờ tính sang ngày hôm sau.

## Cấu trúc

| File | Nội dung |
|---|---|
| `index.html` | Giao diện và luận giải |
| `engine.js` | Lịch âm, an sao |
| `plain.js` | Lời giải dễ hiểu cho từng sao, từng cung |
| `extra.js` | Luận giải tổng hợp: bộ chính tinh, bộ phụ tinh, Trường Sinh, ngũ hành, đại hạn, lưu hóa, lời khuyên |
| `data/*.json` | Nội dung sách đã tách theo sao và cung |
| `parse.py` | Script tách sách thành `data/*.json` (cần file sách gốc dạng .txt, không kèm trong repo) |

Nội dung luận giải chỉ để tham khảo.
