# Bài 08: Đổi giờ theo lô, dừng sau task 2

> Cách làm: Claude (agent) viết mã, chạy lệnh, soạn tài liệu này và commit/push theo yêu cầu của mình. Mọi kết quả bên dưới lấy từ lần chạy thật, lưu trong `evidence/`.

## 1. Lời giao

> Làm theo `docs/plans/reschedule.md`, **chỉ task 1 và task 2**.
>
> - Mỗi task: viết test trước, chạy cho thấy đỏ đúng lý do, rồi mới viết mã cho xanh. Không sửa test sau khi đã đỏ.
> - Chỉ sửa các tệp ở mục "File sẽ sửa" của task 1 và task 2.
> - **Dừng sau task 2** và báo kết quả. Yêu cầu hợp lệ tạm trả 501.
> - **Chưa làm task 3** (kiểm trùng, lưu giờ mới) **và task 4** (nút "Đổi giờ").
> - Không commit trong lúc làm; chỉ commit sau khi đã kiểm ở điểm dừng.

## 2. Bốn việc ở điểm dừng

| Việc | Kết quả | Bằng chứng |
|---|---|---|
| `npm test` | 20 test, 20 pass, 0 fail (9 cũ + 6 task 1 + 5 task 2) | `evidence/05-diem-dung-npm-test.txt` |
| `git status`, `git diff --stat` | 2 tệp sửa, 2 tệp mới, khớp plan (bảng dưới) | `evidence/06-diem-dung-git.txt` |
| Đọc diff, đối chiếu quy tắc | Quy tắc 1, 2 đạt; quy tắc 3 chưa làm, đúng phạm vi | `evidence/07-diem-dung.diff` |
| Commit | `dfb9873` | `git log` |

### So với "File sẽ sửa"

| Tệp | Plan | Thực tế |
|---|---|---|
| `tests/date.test.js` | Task 1 | Mới (`??`), chỉ thấy bằng `git status` |
| `src/date.js` | Task 1 | Sửa, +11 dòng |
| `tests/reschedule.test.js` | Task 2 | Mới (`??`), chỉ thấy bằng `git status` |
| `server/index.js` | Task 1, 2 | Sửa |
| `src/MyBookingsView.jsx`, `src/styles.css` | Task 4 | Không đụng, đúng phạm vi |

Mã băm SHA-256 của hai tệp test lúc đỏ và ở điểm dừng giống nhau, nên test không bị sửa để cho xanh.

### Đối chiếu quy tắc

| Quy tắc trong plan | Trong diff | Kết luận |
|---|---|---|
| 1. Chỉ đổi lịch "Đã đặt", chưa bắt đầu | `existing.status !== 'booked'` trả 409; `!isBookingNotStarted(...)` trả 409, dùng giờ máy chủ | Đạt |
| 2. Giờ kết thúc sau giờ bắt đầu, dạng HH:MM | `isValidTimeRange` sai thì trả 400 | Đạt |
| 3. Không chồng lịch khác | Không có mã kiểm trùng | Chưa có, thuộc task 3 |
| Không thấy lịch: 404; hợp lệ: 501, không lưu | Có, không có câu `UPDATE` nào | Đạt |

## 3. Biên bản điểm dừng

**Đã có**

- `isBookingNotStarted` và `isValidTimeRange` trong `src/date.js`; API hủy lịch dùng chung hàm thứ nhất.
- `PATCH /api/bookings/:id/reschedule` kiểm đầu vào: 404, 400, 409. Thân trống hoặc JSON hỏng trả 400, máy chủ không dừng.
- 11 test mới. Làm hỏng 6 chỗ thì cả 6 lần đều đỏ (`evidence/09-thu-lam-hong.txt`).

**Chưa có**

- Chưa lưu giờ mới: yêu cầu hợp lệ trả 501 (task 3).
- Chưa kiểm trùng: giờ mới chồng lịch khác cũng trả 501, chưa phải 409 (task 3).
- Chưa có nút "Đổi giờ" trên "Lịch của tôi" (task 4), xem `evidence/10-web-chua-co-nut-doi-gio.png`.

**Cần quyết trước task 3**

- Plan không nói giờ *mới* có được ở quá khứ không (ví dụ 15:00 đổi lịch 16:00 hôm nay về 08:00). Mã hiện không chặn.
- API đặt lịch vẫn nhận giờ dạng `9:00`, vì sửa chỗ này nằm ngoài plan. Giờ lưu dạng đó so sánh theo chuỗi sẽ sai khi kiểm trùng.

## 4. Tự kiểm một điều "chưa có"

Gọi API đổi giờ với dữ liệu hợp lệ trên máy chủ thật, cơ sở dữ liệu tạm (`evidence/08-goi-api-doi-gio.txt`):

| Gọi | Máy chủ trả | Lịch sau khi gọi |
|---|---|---|
| 09:00–10:00 đổi thành 11:00–12:00, còn trống | `501 {"error":"Chức năng đổi giờ chưa hoàn thành"}` | Vẫn 09:00–10:00 |
| Đổi thành 15:30–16:30, chồng lịch 15:00–16:00 | `501`, cùng nội dung | Vẫn 09:00–10:00 |

Chạy lại: `npm run server` ở một terminal, `node evidence/goi-doi-gio.mjs` ở terminal khác. Lệnh này thêm hai lịch thử ngày 01/06/2027 vào `server/data.db`; xóa tệp đó để về dữ liệu ban đầu.
