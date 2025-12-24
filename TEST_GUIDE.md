# Hướng Dẫn Test Ứng Dụng TalkWise

## 1. Khởi động Ứng Dụng

### Backend (Terminal 1):
```powershell
cd backend
npm start
```
✅ Backend chạy tại: `http://localhost:3001`

### Frontend (Terminal 2):
```powershell
cd frontend
npm start
```
✅ Frontend chạy tại: `http://localhost:3000`

---

## 2. Các Chức Năng Chính

### A. Đăng Ký / Đăng Nhập
- **Đăng ký**: Nhập email, tên hiển thị, mật khẩu (≥6 ký tự)
- **Đăng nhập**: Email + mật khẩu
- **Sau đăng nhập**: 
  - Lịch sử tìm kiếm và học tập được lưu trên server
  - Đăng nhập ở máy khác vẫn có dữ liệu

### B. Tìm Kiếm (Search)
- **Auto-suggest**: Nhập ≥2 ký tự → hiển thị gợi ý (debounce 300ms)
- **Lịch sử tìm kiếm**: Click vào ô search trống → hiển thị 10 lịch sử gần nhất
- **Keyboard**: ⬆️⬇️ di chuyển, Enter chọn, Esc đóng
- **Kết quả**: Hiển thị tiếng Việt, Nhật, Romaji, Tags

### C. Chi Tiết Mẫu Câu
- Click vào kết quả → Xem chi tiết
- Tự động lưu vào lịch sử học tập
- Hiển thị: ví dụ, giải thích, bối cảnh sử dụng

### D. Hồ Sơ (Profile)
- Xem thông tin cá nhân
- **Lịch sử học tập**: 
  - Phân trang (20 mục/trang)
  - Lọc theo thời gian: Tất cả / Hôm nay / Tuần / Tháng
  - Tìm kiếm trong lịch sử

### E. Cài Đặt (Settings)
- **Font**: Default / Gothic / Mincho / Meiryo
- **Cỡ chữ**: 12px - 24px (slider)
- **Dark mode**: Bật/tắt
- **Thông báo**: Bật/tắt
- **Tự động lưu lịch sử**: Bật/tắt
- **Đổi mật khẩu**: Cần đăng nhập
- **Xóa lịch sử**: Xóa tất cả lịch sử tìm kiếm + học tập

---

## 3. Test Cases

### Test 1: Đăng Ký Tài Khoản
1. Vào trang `/register`
2. Nhập email, tên, mật khẩu
3. ✅ Chuyển về trang đăng nhập sau khi thành công

### Test 2: Đăng Nhập
1. Vào trang `/login`
2. Nhập email, mật khẩu đã đăng ký
3. ✅ Chuyển về trang chính, hiển thị tên người dùng

### Test 3: Tìm Kiếm
1. Nhập "xin chào" → Enter
2. ✅ Hiển thị kết quả có từ khóa liên quan
3. ✅ Lưu vào lịch sử tìm kiếm

### Test 4: Xem Chi Tiết
1. Click vào 1 kết quả
2. ✅ Hiển thị trang chi tiết
3. ✅ Tự động lưu vào lịch sử học tập

### Test 5: Lịch Sử Học Tập
1. Vào Profile → "学習履歴を見る"
2. ✅ Hiển thị các câu đã xem
3. ✅ Lọc theo "今日" → chỉ hiện lịch sử hôm nay

### Test 6: Dark Mode
1. Vào Settings → Bật Dark Mode
2. ✅ Toàn bộ giao diện chuyển tối
3. Refresh trang → ✅ Vẫn giữ dark mode

### Test 7: Đồng Bộ Dữ Liệu (Cần Đăng Nhập)
1. Đăng nhập tài khoản A trên máy 1
2. Tìm kiếm vài từ khóa
3. Đăng nhập tài khoản A trên máy 2
4. ✅ Lịch sử tìm kiếm hiển thị giống nhau

---

## 4. Dữ Liệu Test

### Từ khóa tìm kiếm:
- Tiếng Việt: `xin chào`, `cảm ơn`, `tạm biệt`, `Việt Nam`
- Tiếng Nhật: `こんにちは`, `ありがとう`, `さようなら`
- Romaji: `konnichiwa`, `arigatou`

### Chủ đề có sẵn:
- Chào hỏi, Cảm ơn, Xin lỗi
- Đám cưới, Tang lễ
- Sức khỏe, Chủ đề nhạy cảm

---

## 5. Kiểm Tra Database

### Cấu trúc Collections trong MongoDB:

| Collection | Mô tả |
|------------|-------|
| `users` | Thông tin tài khoản người dùng |
| `phrases` | Dữ liệu mẫu câu Việt-Nhật |
| `searchhistories` | Lịch sử tìm kiếm của user |
| `learninghistories` | Lịch sử học tập (câu đã xem) |
| `usersettings` | Cài đặt người dùng |

### Seed dữ liệu mẫu câu:
```powershell
cd backend
node scripts/seedPhrases.js
```
✅ Output: `Seed completed.`

### Kiểm tra số lượng dữ liệu (MongoDB Compass hoặc CLI):
```javascript
// Mẫu câu
db.phrases.countDocuments()

// Người dùng
db.users.countDocuments()

// Lịch sử tìm kiếm
db.searchhistories.countDocuments()

// Lịch sử học tập
db.learninghistories.countDocuments()

// Cài đặt người dùng
db.usersettings.countDocuments()
```

### Xem dữ liệu mẫu:
```javascript
// Xem 5 mẫu câu đầu tiên
db.phrases.find().limit(5).pretty()

// Xem lịch sử tìm kiếm của 1 user
db.searchhistories.find({ user_id: ObjectId("USER_ID") }).sort({ searched_at: -1 })

// Xem cài đặt của 1 user
db.usersettings.findOne({ user_id: ObjectId("USER_ID") })
```

### Xóa dữ liệu test (Cẩn thận!):
```javascript
// Xóa tất cả lịch sử tìm kiếm
db.searchhistories.deleteMany({})

// Xóa tất cả lịch sử học tập
db.learninghistories.deleteMany({})

// Xóa user test (theo email)
db.users.deleteOne({ email: "test@example.com" })
```

### Kiểm tra kết nối MongoDB:
- File cấu hình: `backend/.env`
- Biến môi trường: `MONGO_URI`
- Nếu lỗi kết nối: Kiểm tra IP whitelist trên MongoDB Atlas

---

## 6. API Endpoints

| Endpoint | Mô tả |
|----------|-------|
| `GET /api/search?q=` | Tìm kiếm đầy đủ |
| `GET /api/search/suggest?q=` | Auto-suggest |
| `GET /api/search/:id` | Chi tiết mẫu câu |
| `POST /api/auth/register` | Đăng ký |
| `POST /api/auth/login` | Đăng nhập |
| `GET /api/user/settings/:userId` | Lấy cài đặt |
| `PUT /api/user/settings/:userId` | Cập nhật cài đặt |
| `GET /api/user/search-history/:userId` | Lấy lịch sử tìm kiếm |
| `GET /api/user/learning-history/:userId` | Lấy lịch sử học tập |

---

## 7. Lưu Ý

- Backend phải chạy trước khi test API
- MongoDB phải được kết nối (kiểm tra file `.env`)
- Chưa đăng nhập: Dữ liệu lưu localStorage (chỉ trên máy hiện tại)
- Đã đăng nhập: Dữ liệu lưu MongoDB (đồng bộ mọi nơi)

