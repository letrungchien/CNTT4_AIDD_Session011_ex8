import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

const findById = async (id) => (await app.listBookings()).find((item) => item.id === id);

const bookAndFind = async (overrides) => {
  assert.equal((await app.book(overrides)).status, 201);
  return (await app.listBookings()).find((item) => item.title === overrides.title);
};

const reschedule = (id, payload) => app.api(`/api/bookings/${id}/reschedule`, 'PATCH', payload);

test('đổi giờ lịch không tồn tại trả 404', async () => {
  const response = await reschedule(999999, {startTime: '13:00', endTime: '14:00'});
  assert.equal(response.status, 404);
  assert.equal(response.body.error, 'Không tìm thấy lịch đặt');
});

test('giờ mới sai trả 400, lịch không đổi', async () => {
  const target = await bookAndFind({date: '2099-07-01', title: 'Giờ sai'});
  const badPayloads = [
    {startTime: '14:00', endTime: '14:00'},
    {startTime: '14:00', endTime: '13:00'},
    {startTime: '9:00', endTime: '9:30'},
    {startTime: '13:00', endTime: '24:00'},
    {startTime: '13:00'},
    {},
    undefined,
  ];
  for (const payload of badPayloads) {
    const response = await reschedule(target.id, payload);
    assert.equal(response.status, 400, JSON.stringify(payload));
    assert.ok(response.body.error);
  }
  assert.deepEqual(await findById(target.id), target);
});

test('đổi giờ lịch đã hủy trả 409, lịch không đổi', async () => {
  const target = await bookAndFind({date: '2099-07-02', title: 'Đã hủy rồi'});
  await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  const response = await reschedule(target.id, {startTime: '13:00', endTime: '14:00'});
  assert.equal(response.status, 409);
  assert.deepEqual(await findById(target.id), {...target, status: 'cancelled'});
});

test('đổi giờ lịch đã bắt đầu trả 409, lịch không đổi', async () => {
  const target = await bookAndFind({date: '2020-07-01', title: 'Đã bắt đầu'});
  const response = await reschedule(target.id, {startTime: '13:00', endTime: '14:00'});
  assert.equal(response.status, 409);
  assert.deepEqual(await findById(target.id), target);
});

test('yêu cầu hợp lệ tạm trả 501, chưa lưu giờ mới (task 3 sẽ thay)', async () => {
  const target = await bookAndFind({date: '2099-07-03', title: 'Hợp lệ'});
  const response = await reschedule(target.id, {startTime: '13:00', endTime: '14:00'});
  assert.equal(response.status, 501);
  assert.deepEqual(await findById(target.id), target);
});
