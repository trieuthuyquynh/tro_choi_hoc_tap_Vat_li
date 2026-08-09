# ⚛️ VẬT LÍ MASTER - TRÒ CHƠI HỌC TẬP MÔN VẬT LÍ THPT
### (BỘ SÁCH GIÁO KHOA "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG" - KHỐI 10, 11, 12)

Chào mừng Thầy/Cô và các bạn học sinh đến với nền tảng trò chơi học tập và ôn tập môn **Vật Lí THPT**! Nền tảng được phát triển trên nền **React 18 + Vite + TypeScript + Tailwind CSS**, hỗ trợ kết nối trực tiếp với **Cơ sở dữ liệu Supabase (PostgreSQL)** và tối ưu hóa để triển khai nhanh chóng lên **Vercel**.

---

## 🌟 Các Tính Năng Cốt Lõi

### 1. 🎯 3 Dạng Trò Chơi Học Tập Tương Tác:
1. **Đấu Trường Trắc Nghiệm 4 Đáp Án (Quiz Arena)**:
   - Đếm ngược thời gian (Timer), chuỗi trả lời đúng liên tiếp (Streak Bonus), âm thanh Web Audio sống động.
   - Hiển thị công thức Vật lí KaTeX sắc nét ($v = v_0 + at$, $E_k = \frac{1}{2}mv^2$, $\lambda = \frac{v}{f}$, $PV = nRT$...).
   - Lời giải chi tiết và phương pháp tư duy sau mỗi câu hỏi.
2. **Phòng Thí Nghiệm Đúng / Sai (True / False Lab)**:
   - Thiết kế theo chuẩn cấu trúc đề thi tốt nghiệp THPT mới của Bộ GD&ĐT (1 bối cảnh vật lí kèm 4 nhận định $a, b, c, d$).
   - Đánh giá phân hóa và tính điểm theo bậc thang chuẩn xác.
3. **Ghép Đôi Khái Niệm & Công Thức (Physics Match Maker)**:
   - Trò chơi nối tương tác: *Đại lượng $\leftrightarrow$ Đơn vị SI*, *Hiện tượng $\leftrightarrow$ Bản chất*, *Công thức $\leftrightarrow$ Ý nghĩa*.
   - Hiệu ứng nối dây điện quang neon và âm thanh chimes vui nhộn.

### 2. 📚 Cấu Trúc Khối Lớp $\rightarrow$ Chương $\rightarrow$ Bài Học:
- **Vật lí 10**: Mở đầu & Động học, Động lực học Newton, Năng lượng & Công cơ học, Động lượng & Va chạm, Chuyển động tròn & Biến dạng vật rắn.
- **Vật lí 11**: Dao động điều hòa, Sóng cơ & Sóng điện từ, Điện trường, Dòng điện không đổi & Mạch điện, Từ trường & Cảm ứng điện từ.
- **Vật lí 12** *(Chuẩn GDPT 2018 mới)*: Vật lí nhiệt, Khí lí tưởng & Phương trình Clapeyron, Từ trường nâng cao, Vật lí hạt nhân.

### 3. 🔬 Kho Học Liệu Số & Mô Phỏng Thí Nghiệm Ảo PhET:
- Tích hợp nhúng trực tiếp thí nghiệm ảo PhET Interactive Simulations (Định luật Newton, Con lắc, Mạch điện DC, Khí lý tưởng...).
- Cho phép Giáo viên tải lên và phân loại tài liệu PDF, Video bài giảng, Infographic.

### 4. 🏫 Quản Lý Lớp Học & Phân Quyền User:
- **Học sinh (`student`)**: Tham gia lớp học bằng mã code, chơi game, xem học liệu, lưu điểm số.
- **Giáo viên (`teacher`)**: Quản lý lớp, tạo mã lớp, tải lên học liệu, soạn câu hỏi 3 dạng, giao bài và xem bảng điểm.
- **Quản trị viên (`admin`)**: Toàn quyền quản trị người dùng, ngân hàng đề thi và cấu hình hệ thống.

---

## 🚀 Hướng Dẫn Kết Nối Supabase

1. Đăng nhập vào [Supabase Dashboard](https://supabase.com/dashboard) và tạo 1 Project mới.
2. Mở tab **SQL Editor** trong Supabase Dashboard.
3. Mở file [supabase/schema.sql](file:///d:/2026-2027/BDTX%20H%C3%88%202026/tao-web/tro_choi_on_tap_vat_li/supabase/schema.sql), copy toàn bộ nội dung và bấm **Run** để khởi tạo các bảng, RLS và triggers.
4. Mở tiếp file [supabase/seed_data.sql](file:///d:/2026-2027/BDTX%20H%C3%88%202026/tao-web/tro_choi_on_tap_vat_li/supabase/seed_data.sql), copy toàn bộ nội dung và bấm **Run** để nạp dữ liệu chuẩn SGK Kết Nối Tri Thức 10, 11, 12.
5. Vào **Project Settings $\rightarrow$ API**, sao chép `Project URL` và `anon public key` dán vào file `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
   ```

---

## 🌐 Hướng Dẫn Deploy Lên Vercel

1. Đẩy mã nguồn lên GitHub:
   ```bash
   git init
   git add .
   git commit -m "Khoi tao he thong Tro choi Hoc tap Vat li THPT KNTT"
   git branch -M main
   git remote add origin https://github.com/username/tro-choi-vat-li.git
   git push -u origin main
   ```
2. Đăng nhập vào [Vercel](https://vercel.com/) $\rightarrow$ Chọn **Add New... $\rightarrow$ Project**.
3. Import repository GitHub vừa tạo.
4. Tại mục **Environment Variables**, thêm 2 biến:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Bấm **Deploy**. Vercel sẽ tự động build và cung cấp đường link website trực tuyến!
