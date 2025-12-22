# 🔧 Hướng Dẫn Khắc Phục Vấn Đề Tìm Kiếm

## ❌ Vấn Đề: "Gõ chữ nhưng không thấy kết quả"

### 🔍 Nguyên Nhân và Cách Khắc Phục

---

## **Bước 1: Kiểm Tra Backend đang chạy?**

### Terminal 1 - Khởi động Backend:
```powershell
cd backend
npm start
```

✅ **Nếu thấy:**
```
MongoDB connected
TalkWise backend running on port 3001
```

---

## **Bước 2: Kiểm Tra Dữ Liệu có trong Database?**

### Terminal 2 - Seed dữ liệu (chỉ cần 1 lần):
```powershell
cd backend
npm run seed
```

✅ **Output:**
```
Seed completed.
```

---

## **Bước 3: Test API Trực Tiếp**

### Trong Terminal 3 - Test suggest API:
```powershell
$result = Invoke-RestMethod -Uri "http://localhost:3001/api/search/suggest?q=chao" -Method Get
$result | ConvertTo-Json
```

✅ **Nên thấy kết quả gợi ý**

### Test full search API:
```powershell
$result = Invoke-RestMethod -Uri "http://localhost:3001/api/search?q=chao" -Method Get
$result | ConvertTo-Json
```

✅ **Nên thấy danh sách kết quả với `items` array**

---

## **Bước 4: Kiểm Tra Frontend**

### Terminal 4 - Khởi động Frontend:
```powershell
cd frontend
npm start
```

✅ **Frontend chạy tại: http://localhost:3000**

---

## **Bước 5: Debug trong Browser**

1. Mở **Chrome DevTools** (F12)
2. Vào tab **Console**
3. Gõ chữ trong search bar
4. Nhấn nút **検索** (Tìm kiếm)
5. Xem console output:

✅ **Sẽ thấy:**
```
🔍 Searching for: chao
✅ Search response: {query: "chao", page: 1, limit: 20, total: X, items: Array(X)}
```

❌ **Nếu thấy lỗi:**
```
❌ Error performing search: AxiosError...
```

---

## **Bước 6: Kiểm Tra Network Request**

1. Mở **DevTools** → Tab **Network**
2. Nhập "chao" và nhấn Enter
3. Tìm request tới `http://localhost:3001/api/search?q=chao`
4. Xem **Response** tab

✅ **Status nên là 200**
✅ **Response nên có `items` array**

---

## **Checklist Troubleshooting**

- [ ] Backend chạy tại port 3001 ✓
- [ ] MongoDB connected ✓
- [ ] Dữ liệu đã được seed (npm run seed) ✓
- [ ] Frontend chạy tại port 3000 ✓
- [ ] API request thành công (status 200) ✓
- [ ] Search results hiển thị ✓

---

## **Lệnh Nhanh**

### Bắt đầu từ đầu:

```powershell
# Terminal 1: Backend
cd backend
npm run seed    # Seed dữ liệu
npm start       # Khởi động server

# Terminal 2: Frontend
cd frontend
npm start       # Khởi động frontend
```

Truy cập: **http://localhost:3000**

---

## **Các Từ Khóa Test**

Thử search các từ khóa sau:
- ✅ `chao`
- ✅ `xin chào`
- ✅ `cảm ơn`
- ✅ `Việt Nam`
- ✅ `こんにちは`
- ✅ `konnichiwa`

---

## **Common Issues**

### ❌ "Something is already running on port 3000"
```powershell
# Tìm process trên port 3000
netstat -ano | findstr :3000

# Kill process (thay 12345 bằng PID thực tế)
taskkill /PID 12345 /F
```

### ❌ "Cannot connect to MongoDB"
- Kiểm tra `.env` có `MONGO_URI` đúng không
- Kiểm tra kết nối internet
- Đảm bảo MongoDB Atlas IP whitelist

### ❌ "API returns empty results"
- Chạy `npm run seed` lại
- Kiểm tra database có dữ liệu: 
  ```powershell
  # Trong MongoDB Compass hoặc CLI
  db.phrases.count()
  ```

---

## **Thành Công Khi**

✅ Gõ từ khóa → Thấy gợi ý (auto-suggest)
✅ Nhấn Enter/Search → Thấy danh sách kết quả
✅ Mỗi kết quả hiển thị: VI, JA, Romaji, Tags
✅ Kết quả lưu vào lịch sử tìm kiếm
