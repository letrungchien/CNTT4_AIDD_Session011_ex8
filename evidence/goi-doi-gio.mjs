// Gọi thử API đổi giờ trên máy chủ đang chạy (npm run server).
// Chạy: node evidence/goi-doi-gio.mjs        Cổng khác: PORT=xxxx
const base = `http://localhost:${process.env.PORT || 5191}`;
const call = async (method, path, payload) => {
  const response = await fetch(base + path, {
    method,
    headers: {'content-type': 'application/json'},
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const text = await response.text();
  if (method !== 'GET') console.log(`${method} ${path} ${JSON.stringify(payload)}\n  -> ${response.status} ${text}`);
  return text;
};
const find = async (title) => JSON.parse(await call('GET', '/api/bookings')).filter((item) => item.title === title).at(-1);
const show = (label, item) => console.log(`${label}: id ${item.id}, ${item.date} ${item.startTime}–${item.endTime}, ${item.status}`);

const booking = {roomId: 1, owner: 'Nam', date: '2027-06-01'};
await call('POST', '/api/bookings', {...booking, title: 'Thử đổi giờ', startTime: '09:00', endTime: '10:00'});
await call('POST', '/api/bookings', {...booking, title: 'Lịch chặn', startTime: '15:00', endTime: '16:00'});
const target = await find('Thử đổi giờ');
show('\nTrước', target);

console.log('\n1. Dữ liệu hợp lệ, giờ mới còn trống');
await call('PATCH', `/api/bookings/${target.id}/reschedule`, {startTime: '11:00', endTime: '12:00'});
show('Sau', await find('Thử đổi giờ'));

console.log('\n2. Giờ mới chồng "Lịch chặn" 15:00–16:00');
await call('PATCH', `/api/bookings/${target.id}/reschedule`, {startTime: '15:30', endTime: '16:30'});
show('Sau', await find('Thử đổi giờ'));
