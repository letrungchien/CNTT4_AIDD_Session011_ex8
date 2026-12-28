import subprocess,re
M=[('src/date.js','booking.startTime > current.time','booking.startTime >= current.time','Lịch bắt đầu đúng giờ hiện tại coi là chưa bắt đầu'),
('src/date.js','endTime > startTime;','endTime >= startTime;','Cho giờ kết thúc bằng giờ bắt đầu'),
('src/date.js','([01]\\d|2[0-3])','\\d?\\d','Bỏ kiểm dạng giờ (nhận 9:00 và 24:00)'),
('server/index.js',"if (existing.status !== 'booked') {","if (false) {",'Bỏ kiểm lịch đã hủy'),
('server/index.js',"if (!isBookingNotStarted(existing, getCurrentLocalDateTime())) {","if (false) {",'Bỏ kiểm lịch đã bắt đầu ở API đổi giờ'),
('server/index.js',"    return send(response, 501,","    db.prepare('UPDATE bookings SET start_time = ?, end_time = ? WHERE id = ?').run(payload.startTime, payload.endTime, bookingId);\n    return send(response, 501,",'Lưu giờ mới dù trả 501')]
for f,a,b,n in M:
    o=open(f).read(); assert o.count(a)==1,(n,o.count(a))
    open(f,'w').write(o.replace(a,b))
    r=subprocess.run(['npm','test'],capture_output=True,text=True).stdout
    open(f,'w').write(o)
    red=re.findall(r'^not ok \d+ - (.*)$',r,re.M)
    print(f"- {n}: {'ĐỎ' if red else 'XANH'}"); [print('    not ok:',x) for x in red]
