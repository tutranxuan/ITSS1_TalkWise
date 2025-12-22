# Hướng Dẫn Test Chức Năng Tìm Kiếm

## 1. Khởi động Backend và Frontend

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

## 2. Chức Năng Đã Hoàn Thiện

### A. Lịch Sử Tìm Kiếm (Search History)
- **Khi nào hiển thị**: Click vào search bar khi chưa nhập gì
- **Lưu trữ**: Lưu 10 từ khóa gần nhất trong localStorage
- **Tương tác**:
  - ✅ Click vào từ khóa → Tự động tìm kiếm
  - ✅ Click nút X → Xóa từ khóa đó
  - ✅ Click "すべて削除" → Xóa toàn bộ lịch sử

### B. Auto-Suggest (Gợi Ý Tìm Kiếm)
- **Khi nào hiển thị**: Nhập >= 2 ký tự
- **Debounce**: 300ms (tránh gọi API quá nhiều)
- **Hiển thị**: 
  - Tiếng Việt (chính)
  - Tiếng Nhật (phụ)
- **Keyboard Navigation**:
  - ⬆️ ⬇️ Di chuyển giữa các gợi ý
  - Enter: Chọn gợi ý đang active
  - Esc: Đóng dropdown

### C. Tìm Kiếm Đầy Đủ
- **API Endpoint**: `GET /api/search/full?q={query}`
- **Hiển thị kết quả**:
  - Tiếng Việt
  - Tiếng Nhật
  - Romaji (nếu có)
  - Tags (nếu có)
- **Trạng thái**: Loading indicator khi đang search

---

## 3. Test Cases

### Test 1: Lịch Sử Tìm Kiếm
1. Nhập "xin chào" → Enter
2. Nhập "cảm ơn" → Enter
3. Nhập "tạm biệt" → Enter
4. Click vào search bar (ô trống)
5. ✅ Dropdown hiển thị 3 từ khóa vừa tìm

### Test 2: Auto-Suggest
1. Nhập "xin" (2 ký tự)
2. Đợi 300ms
3. ✅ Dropdown hiển thị các gợi ý có "xin"
4. Hover vào gợi ý → ✅ Highlight
5. Click vào gợi ý → ✅ Tự động search

### Test 3: Keyboard Navigation
1. Nhập "こんにちは"
2. Nhấn ⬇️ ⬇️ để di chuyển
3. ✅ Gợi ý được highlight
4. Nhấn Enter → ✅ Search gợi ý đang active

### Test 4: Tìm Kiếm và Hiển Thị Kết Quả
1. Nhập "Việt Nam" → Enter
2. ✅ Hiển thị loading "検索中..."
3. ✅ Kết quả hiển thị với đầy đủ thông tin
4. ✅ Số lượng kết quả hiển thị: "検索結果 (X件)"

### Test 5: Không Có Kết Quả
1. Nhập "asdfghjkl" → Enter
2. ✅ Hiển thị "検索結果が見つかりませんでした"

### Test 6: Click Outside để Đóng
1. Click vào search bar → Dropdown xuất hiện
2. Click ra ngoài search area
3. ✅ Dropdown tự động đóng

---

## 4. Kiểm Tra API Trực Tiếp

### Test Auto-Suggest:
```powershell
Invoke-RestMethod -Uri "http://localhost:3001/api/search/suggest?q=xin" -Method Get
```

### Test Full Search:
```powershell
Invoke-RestMethod -Uri "http://localhost:3001/api/search/full?q=Việt Nam" -Method Get
```

---

## 5. Dữ Liệu Test Mẫu

Các từ khóa để test:
- Tiếng Việt: `xin chào`, `cảm ơn`, `Việt Nam`, `tạm biệt`
- Tiếng Nhật: `こんにちは`, `ありがとう`, `さようなら`
- Romaji: `konnichiwa`, `arigatou`

---

## 6. Các Tính Năng Đã Implement

✅ Search History (localStorage)
✅ Auto-Suggest với debounce
✅ Full-text Search
✅ Keyboard Navigation (Arrow keys, Enter, Esc)
✅ Click Outside to Close
✅ Loading States
✅ Error Handling
✅ Responsive UI
✅ Animation Effects

---

## 7. Lưu Ý

- Backend phải chạy trước khi test API
- MongoDB phải được kết nối
- Port mặc định: Backend (3001), Frontend (3000)
- Dữ liệu lưu trong localStorage không mất khi refresh
- Auto-suggest có delay 300ms để tối ưu performance
