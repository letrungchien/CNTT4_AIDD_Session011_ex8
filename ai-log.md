# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Toàn văn đề Bài 08 và 09, kèm: "hoàn thành bài tập và commit và push lên trên link git tuong úng" | Claude soạn lời giao có điểm dừng (mục 1 của `answers.md`), làm task 1 và 2, dừng ở đó | Bốn việc ở điểm dừng do Claude chạy, kết quả ở `answers.md` mục 2. Commit sau khi 20/20 test đạt và diff khớp plan |

Khác với quy tắc "agent không tự commit": trong lúc làm hai task không có commit nào, nhưng commit ở điểm dừng do Claude thực hiện vì mình yêu cầu commit và push.

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | 9, 9, 0 | | `092c69b` |
| Đỏ task 1 | `node --test tests/date.test.js` | 6, 0, 6 | `dateRules.isBookingNotStarted is not a function` | Chưa commit |
| Xanh task 1 | `node --test tests/date.test.js` | 6, 6, 0 | | Chưa commit |
| Đỏ task 2 | `node --test tests/reschedule.test.js` | 5, 0, 5 | `404 !== 400`, `404 !== 409`, `404 !== 501` | Chưa commit |
| Xanh task 2 | `node --test tests/reschedule.test.js` | 5, 5, 0 | | Chưa commit |
| Điểm dừng | `npm test` | 20, 20, 0 | | `dfb9873` |

## 3. Thử làm hỏng

Sau mỗi lần đều trả mã về cũ. Chi tiết: `evidence/09-thu-lam-hong.txt`.

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| Lịch bắt đầu đúng giờ hiện tại coi là chưa bắt đầu | Đỏ | Trả mã về |
| Cho giờ kết thúc bằng giờ bắt đầu | Đỏ | Trả mã về |
| Bỏ kiểm dạng giờ | Đỏ | Trả mã về |
| Bỏ kiểm lịch đã hủy | Đỏ | Trả mã về |
| Bỏ kiểm lịch đã bắt đầu | Đỏ | Trả mã về |
| Lưu giờ mới dù trả 501 | Đỏ | Trả mã về |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Không thấy chỗ lệch khỏi phạm vi. Đã kiểm: danh sách tệp so với plan, mã băm hai tệp test trước và sau khi viết mã, diff không có mã kiểm trùng hay câu `UPDATE`, web không có nút "Đổi giờ".
- Chỗ dễ bị lừa: trước khi có API, đường lạ dưới `/api/` vốn đã trả 404. Test "lịch không tồn tại" nếu chỉ kiểm mã 404 sẽ xanh ngay khi chưa có mã. Test này kiểm cả câu lỗi `Không tìm thấy lịch đặt` nên mới đỏ đúng.

## 5. Giải thích bằng lời của mình

*(Bản nháp do Claude soạn.)*

- Test "đổi giờ lịch đã bắt đầu" đặt một lịch ngày 01/07/2020, gửi giờ mới 13:00–14:00, mong 409 và lịch đọc lại y như cũ. Nó canh quy tắc 1.
- Bộ test chưa canh: kiểm trùng và lưu giờ mới (task 3), nút trên web (task 4), giờ mới nằm trong quá khứ.
