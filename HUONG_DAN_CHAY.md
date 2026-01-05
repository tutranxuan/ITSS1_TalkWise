# Hướng Dẫn Chạy Chương Trình TalkWise

## Yêu Cầu Hệ Thống

- Node.js (phiên bản 14 trở lên)
- MongoDB (local hoặc MongoDB Atlas)
- npm hoặc yarn

## Bước 1: Cài Đặt Dependencies

### Cài đặt dependencies cho Backend:
```bash
cd backend
npm install
```

### Cài đặt dependencies cho Frontend:
```bash
cd frontend
npm install
```

## Bước 2: Cấu Hình MongoDB

Tạo file `.env` trong thư mục `backend` với nội dung:

```env
MONGO_URI=mongodb://localhost:27017/talkwise
PORT=3001
```

**Lưu ý:**
- Nếu dùng MongoDB Atlas, thay `MONGO_URI` bằng connection string từ Atlas
- Nếu MongoDB chạy trên port khác, điều chỉnh cho phù hợp

## Bước 3: Khởi Tạo Dữ Liệu (Tùy Chọn)

Nếu chưa có dữ liệu, chạy script seed để thêm dữ liệu mẫu:

```bash
cd backend
npm run seed
```

## Bước 4: Chạy Chương Trình

### Cách 1: Chạy Thủ Công (Khuyến Nghị)

**Terminal 1 - Chạy Backend:**
```bash
cd backend
npm start
```

Backend sẽ chạy tại: `http://localhost:3001`

**Terminal 2 - Chạy Frontend:**
```bash
cd frontend
npm start
```

Frontend sẽ tự động mở tại: `http://localhost:3000`

### Cách 2: Chạy Tự Động (Windows PowerShell)

Chạy file script:
```powershell
.\start-dev.ps1
```

Script này sẽ:
- Khởi động backend trong background
- Đợi 3 giây để server khởi động
- Test API
- Hiển thị thông tin URL

**Sau đó mở terminal khác và chạy frontend:**
```bash
cd frontend
npm start
```

## Kiểm Tra

1. **Backend API:** Mở trình duyệt và truy cập `http://localhost:3001`
   - Nếu thấy JSON response với message "TalkWise API Server" → Backend đã chạy thành công

2. **Frontend:** Tự động mở tại `http://localhost:3000`
   - Nếu không tự mở, truy cập thủ công

## Các Endpoint API

- **Search:** `GET http://localhost:3001/api/search?q=<query>`
- **Suggest:** `GET http://localhost:3001/api/search/suggest?q=<query>`
- **Get Phrase:** `GET http://localhost:3001/api/search/:id`
- **Register:** `POST http://localhost:3001/api/auth/register`
- **Login:** `POST http://localhost:3001/api/auth/login`
- **Update Profile:** `POST http://localhost:3001/api/auth/update-profile`
- **Change Password:** `POST http://localhost:3001/api/auth/change-password`

## Xử Lý Lỗi Thường Gặp

### Lỗi: "MongoDB connection failed"
- Kiểm tra MongoDB đã được cài đặt và đang chạy
- Kiểm tra `MONGO_URI` trong file `.env` đúng chưa
- Nếu dùng MongoDB Atlas, kiểm tra IP whitelist

### Lỗi: "Port 3001 already in use"
- Đóng các ứng dụng đang dùng port 3001
- Hoặc thay đổi `PORT` trong file `.env`

### Lỗi: "Port 3000 already in use"
- Đóng các ứng dụng đang dùng port 3000
- React sẽ tự động hỏi dùng port khác

### Frontend không kết nối được Backend
- Kiểm tra backend đã chạy chưa
- Kiểm tra CORS đã được cấu hình trong `backend/app.js`
- Kiểm tra URL API trong các component frontend

## Dừng Chương Trình

- Nhấn `Ctrl + C` trong terminal để dừng backend hoặc frontend
- Nếu dùng `start-dev.ps1`, đóng cửa sổ PowerShell

## Cấu Trúc Thư Mục

```
ITSS1/
├── backend/          # Backend API (Node.js + Express)
│   ├── config/       # Cấu hình database
│   ├── models/       # MongoDB models
│   ├── routes/       # API routes
│   ├── scripts/      # Scripts (seed data)
│   ├── utils/        # Utilities
│   ├── app.js        # Express app
│   ├── index.js      # Entry point
│   └── package.json
├── frontend/         # Frontend (React)
│   ├── public/       # Static files
│   ├── src/          # Source code
│   │   ├── components/  # React components
│   │   ├── contexts/    # React contexts
│   │   └── styles/      # CSS files
│   └── package.json
└── start-dev.ps1     # Script chạy tự động (Windows)
```

## Lưu Ý

- Backend phải chạy trước frontend
- Đảm bảo MongoDB đang chạy trước khi start backend
- Nếu thay đổi code, React sẽ tự động reload (hot reload)
- Backend cần restart thủ công khi thay đổi code

