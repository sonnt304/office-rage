# OFFICE RAGE

**Một ngày công sở không thể nhịn hơn.**

▶️ **Chơi ngay:** https://sonnt304.github.io/office-rage/

Game 3D hài hước trên trình duyệt về một ngày của dân văn phòng Hà Nội. Phóng xe máy giờ cao điểm Trần Duy Hưng,
chửi bảo vệ giữ thang máy, ném bánh kem vào mặt sếp, giành miếng sườn ở căng tin, oẳn tù tì ai thua trả tiền trà đá,
tối thứ Sáu đi karaoke quẩy tung nóc. Mỗi tình huống bạn chọn: nhịn, cà khịa, hay nổi điên.

## Các màn chơi

- 🛵 **Đường đi làm**: Trần Duy Hưng → Nguyễn Chí Thanh → ROX Tower. Kẹt xe, chó đuổi, hết xăng, công an thổi vào lề.
- 🛗 **Thang máy**: chửi thằng bảo vệ điều thang, đánh rắm siêu thối, hoặc lẩm bẩm như thằng dở hơi.
- 💼 **Văn phòng**: đập bàn, ném ghế, đuổi sếp, móc hàm thủng trần. Bảo vệ xông lên thì hóa thân thành **Anh Hùng Bàn Phím**.
- 🍚 **Giờ cơm trưa**: đua giành miếng sườn cuối cùng.
- 🧊 **Trà đá vỉa hè**: cắn hướng dương, ăn kẹo lạc, trốn sếp, oẳn tù tì ai thua trả tiền.
- 🌧️ **Tan làm**: mưa ngập, xe chết máy giữa biển nước.
- 🎤 **Tối thứ Sáu**: karaoke bấm phím theo nhịp kiểu Audition.

## Điểm nổi bật

- Hỗn loạn vật lý: bàn ghế, thùng giấy, đồng nghiệp đều đá bay hay ném được.
- Ba lựa chọn cho mỗi tình huống, mỗi lựa chọn có mini-game và kết quả riêng.
- Nhiều cái kết, có kết thúc ẩn cho người thân thiện, ít bạo lực.
- Mở khóa trang phục.
- **Combo**: đập liên tục để nối combo, combo càng dài điểm nhân càng to (tới x4), có 7 nấc từ *Ngứa Tay* tới *THẦN ĐẬP PHÁ*.
- **Biến cố trong ngày**: mỗi lần chơi bốc một biến cố (trọng lực mặt trăng, rò rỉ ga, sinh nhật sếp, sàn cao su...).
- **Thử thách hôm nay**: cả ngày dùng chung một biến cố và bộ nhiệm vụ, có kỷ lục riêng.
- **Đồ nghề**: dép tổ ong, chảo gang, bàn phím cơ, bình cứu hỏa, gậy tự sướng, cục gạch Nokia; mở dần theo thành tích cộng dồn.
- Vết cà phê, mực, kem, bọt còn lại trên sàn; răng bay; bánh kem dính màn hình. Hạng mới SS và SSS.
- Lời lẽ tục tĩu mặc định, có nút **Lời lẽ: lịch sự** ở màn hình chính để che từ tục.
- **Đại Chiến Văn Phòng**: chế độ nhiều người chơi (tối đa 8 người) đấm nhau, ném nhau loạn xạ.

## Cấu trúc

| File | Vai trò |
|---|---|
| `index.html` | Toàn bộ game (WebGL2, một file). Chơi đơn chạy ở bất kỳ đâu, kể cả GitHub Pages |
| `server.js` | Máy chủ Node.js cho chế độ nhiều người: phục vụ `index.html` và chuyển tiếp dữ liệu qua WebSocket |
| `package.json` | Phụ thuộc duy nhất: `ws` |

Cần Node.js 18 trở lên để chạy máy chủ.

## 1. Chơi trong mạng LAN (công ty, quán net, nhà)

```bash
npm install
node server.js          # hoặc: PORT=3000 node server.js
```

Máy chủ in ra địa chỉ LAN, ví dụ `http://192.168.1.10:8080`. Mọi người trong cùng mạng mở địa chỉ đó,
bấm **Đại chiến văn phòng (nhiều người)**, nhập cùng một **mã phòng** rồi **Vào phòng**.
Ô "Máy chủ" tự điền `ws://192.168.1.10:8080`. Một người bấm **Bắt đầu trận** là cả phòng vào trận.

Nếu máy khác không vào được: mở cổng 8080 trên tường lửa của máy chạy server
(Windows: cho phép Node.js qua Windows Defender Firewall).

## 2. Chạy trên VPS

```bash
git clone <repo-của-bạn> office-rage && cd office-rage
npm install
npm install -g pm2
PORT=8080 pm2 start server.js --name office-rage
pm2 save && pm2 startup
```

Mở `http://IP-VPS:8080`. Muốn có tên miền và HTTPS, đặt Nginx phía trước (WebSocket cần 2 dòng `Upgrade`):

```nginx
server {
  server_name game.ten-mien-cua-ban.vn;
  location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
  }
}
```

Sau đó `certbot --nginx -d game.ten-mien-cua-ban.vn`. Khi trang chạy bằng `https://`, ô máy chủ tự điền `wss://...`.

Hoặc dùng Docker:

```bash
docker build -t office-rage . && docker run -d -p 8080:8080 --restart unless-stopped office-rage
```

## 3. GitHub Pages

GitHub Pages chỉ phục vụ file tĩnh, nên chế độ chơi đơn chạy ngay, còn chế độ nhiều người vẫn cần `server.js`
chạy ở đâu đó (VPS ở mục 2). Trang GitHub Pages là `https://`, nên máy chủ phải có `wss://` (Nginx + certbot).
Người chơi nhập `wss://game.ten-mien-cua-ban.vn` vào ô "Máy chủ" (game nhớ cho lần sau).

## Điều khiển Đại Chiến Văn Phòng

- Mũi tên / WASD: di chuyển (theo hướng màn hình)
- Space: lao vào người khác, hoặc ném món đồ đang cầm
- E: nhặt đồ gần nhất (ghế xoay, thùng giấy, bình nước, chậu cây, thùng rác...)
- T: khiêu khích · Esc: rời trận
- Mỗi người 5 nấc máu, 3 mạng. Ai trụ lại cuối cùng thắng. Sếp đi tuần định kỳ: đứng gần là mất máu.

## Ghi chú kỹ thuật

- Máy chủ chỉ chuyển tiếp tin, không tính toán trận đấu. Mỗi máy tự quyết máu của chính mình khi nhận đòn
  (tránh "trúng oan" do độ trễ). Trạng thái gửi 15 lần/giây, có nội suy vị trí.
- Giới hạn 8 người/phòng, chống spam tin nhắn, tên người chơi được lọc ký tự.
- Không lưu dữ liệu gì trên máy chủ; tiến độ chơi đơn (kết cục, tủ đồ, kỷ lục) lưu trong trình duyệt.
- Dựng hình: mọi khối hộp, cầu, trụ và biển hiệu được vẽ theo lô (instancing), nên mỗi khung hình chỉ còn khoảng 30 đến 350 lệnh vẽ.
  Điện thoại và máy yếu tự dùng mức nhẹ hơn (độ phân giải 1.25x, khử răng cưa 2x, bản đồ bóng 1024).

---

> ⚠️ Game mang tính giải trí, châm biếm đời sống công sở. Vui lòng không áp dụng với sếp thật.
