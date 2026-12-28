import assert from 'node:assert/strict';
import {test} from 'node:test';
// Nhập cả module để khi một hàm chưa có, từng test tự đỏ thay vì cả tệp không nạp được.
import * as dateRules from '../src/date.js';

const current = {date: '2026-12-14', time: '09:00'};

test('lịch ngày sau là chưa bắt đầu, kể cả khi giờ trong ngày nhỏ hơn giờ hiện tại', () => {
  assert.equal(dateRules.isBookingNotStarted({date: '2026-12-15', startTime: '08:00'}, current), true);
});

test('lịch ngày trước là đã bắt đầu, kể cả khi giờ trong ngày lớn hơn giờ hiện tại', () => {
  assert.equal(dateRules.isBookingNotStarted({date: '2026-12-13', startTime: '23:00'}, current), false);
});

test('cùng ngày: sau giờ hiện tại là chưa bắt đầu, đúng giờ hoặc trước đó là đã bắt đầu', () => {
  assert.equal(dateRules.isBookingNotStarted({date: '2026-12-14', startTime: '09:01'}, current), true);
  assert.equal(dateRules.isBookingNotStarted({date: '2026-12-14', startTime: '09:00'}, current), false);
  assert.equal(dateRules.isBookingNotStarted({date: '2026-12-14', startTime: '08:59'}, current), false);
});

test('khoảng giờ hợp lệ khi giờ kết thúc sau giờ bắt đầu', () => {
  assert.equal(dateRules.isValidTimeRange('09:00', '10:00'), true);
  assert.equal(dateRules.isValidTimeRange('00:00', '23:59'), true);
});

test('giờ kết thúc bằng hoặc trước giờ bắt đầu là không hợp lệ', () => {
  assert.equal(dateRules.isValidTimeRange('10:00', '10:00'), false);
  assert.equal(dateRules.isValidTimeRange('10:00', '09:00'), false);
});

test('giờ không đúng dạng HH:MM là không hợp lệ', () => {
  const badRanges = [
    ['9:00', '9:30'],
    ['09:00', '24:00'],
    ['09:60', '10:00'],
    ['09:00:00', '10:00:00'],
    ['09:00', '10:00\n'],
    ['', '10:00'],
    ['09:00', undefined],
    [null, '10:00'],
    [900, 1000],
    [['09:00'], ['10:00']],
  ];
  for (const [startTime, endTime] of badRanges) {
    assert.equal(dateRules.isValidTimeRange(startTime, endTime), false, JSON.stringify([startTime, endTime]));
  }
});
