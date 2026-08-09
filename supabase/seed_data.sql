-- ==============================================================================
-- DỮ LIỆU NẠP MẪU CHUẨN 100% SGK VẬT LÍ THPT "KẾT NỐI TRI THỨC VỚI CUỘC SỐNG"
-- (Thầy/Cô chỉ cần copy và paste toàn bộ file này vào Supabase SQL Editor rồi bấm RUN)
-- ==============================================================================

-- 1. NẠP KHỐI LỚP (10, 11, 12)
INSERT INTO public.grades (grade_level, title, description) VALUES
(10, 'Vật Lí Khối 10 (KNTT)', 'Chuyển động, Động lực học Newton, Năng lượng, Động lượng và Biến dạng vật rắn'),
(11, 'Vật Lí Khối 11 (KNTT)', 'Dao động điều hòa, Sóng cơ - sóng điện từ, Điện trường, Mạch điện không đổi và Cảm ứng từ'),
(12, 'Vật Lí Khối 12 (KNTT)', 'Vật lí nhiệt, Thuyết động học khí lí tưởng, Từ trường và Vật lí hạt nhân')
ON CONFLICT (grade_level) DO NOTHING;

-- 2. NẠP CÁC CHƯƠNG HỌC
INSERT INTO public.chapters (id, grade, chapter_number, title, description) VALUES
('ch-10-1', 10, 1, 'Mở đầu & Mô tả chuyển động', 'Khái niệm chuyển động, độ dịch chuyển, vận tốc, gia tốc và chuyển động biến đổi đều.'),
('ch-10-2', 10, 2, 'Động lực học (Định luật Newton & Lực)', 'Tổng hợp lực, 3 định luật Newton, các lực cơ bản (ma sát, trọng lực, đàn hồi) và cân bằng.'),
('ch-10-3', 10, 3, 'Năng lượng, Công & Công suất', 'Công cơ học, công suất, động năng, thế năng và định luật bảo toàn cơ năng.'),
('ch-11-1', 11, 1, 'Dao động', 'Dao động điều hòa, các đại lượng đặc trưng, phương trình li độ, vận tốc, gia tốc và con lắc.'),
('ch-11-2', 11, 2, 'Sóng', 'Sóng cơ học, truyền sóng, bước sóng, giao thoa sóng và sóng dừng trên dây.'),
('ch-11-4', 11, 4, 'Dòng điện không đổi & Mạch điện', 'Cường độ dòng điện, định luật Ohm toàn mạch, nguồn điện, điện trở và công suất điện.'),
('ch-12-1', 12, 1, 'Vật lí nhiệt', 'Mô hình phân tử, thang nhiệt độ Kelvin, nội năng, định luật 1 NĐLH và nhiệt dung riêng.'),
('ch-12-2', 12, 2, 'Khí lí tưởng', 'Mô hình khí lí tưởng, định luật Boyle, Charles và phương trình trạng thái Clapeyron.'),
('ch-12-4', 12, 4, 'Vật lí hạt nhân', 'Cấu trúc hạt nhân, độ hụt khối, năng lượng liên kết, hiện tượng phóng xạ và phân hạch.')
ON CONFLICT (id) DO NOTHING;

-- 3. NẠP CÁC BÀI HỌC
INSERT INTO public.lessons (id, chapter_id, grade, lesson_number, title, summary, key_formulas, objectives) VALUES
('les-10-1-1', 'ch-10-1', 10, 1, 'Độ dịch chuyển và Quãng đường đi được', 'Phân biệt độ dịch chuyển (vectơ) và quãng đường (đại lượng vô hướng). Vận tốc trung bình và tốc độ.', '["\\\\vec{d} = \\\\vec{x}_2 - \\\\vec{x}_1", "v_{tb} = \\\\frac{s}{\\\\Delta t}", "\\\\vec{v} = \\\\frac{\\\\Delta \\\\vec{d}}{\\\\Delta t}"]'::jsonb, '["Phân biệt độ dịch chuyển và quãng đường.", "Tính vận tốc trung bình."]'),
('les-10-1-2', 'ch-10-1', 10, 2, 'Chuyển động thẳng biến đổi đều & Rơi tự do', 'Gia tốc, phương trình vận tốc, phương trình toạ độ và công thức rơi tự do.', '["a = \\\\frac{v - v_0}{\\\\Delta t}", "v = v_0 + at", "d = v_0 t + \\\\frac{1}{2}at^2", "v^2 - v_0^2 = 2ad", "h = \\\\frac{1}{2}gt^2"]'::jsonb, '["Vận dụng phương trình chuyển động biến đổi đều.", "Giải bài toán rơi tự do."]'),
('les-11-1-1', 'ch-11-1', 11, 1, 'Mô tả dao động điều hòa', 'Phương trình li độ, vận tốc, gia tốc, chu kì, tần số và pha dao động.', '["x = A\\\\cos(\\\\omega t + \\\\varphi)", "v = -\\\\omega A\\\\sin(\\\\omega t + \\\\varphi)", "a = -\\\\omega^2 x", "\\\\omega = \\\\frac{2\\\\pi}{T} = 2\\\\pi f"]'::jsonb, '["Hiểu bản chất của dao động điều hòa.", "Ứng dụng vòng tròn lượng giác."]'),
('les-11-2-1', 'ch-11-2', 11, 2, 'Sóng cơ và Sự truyền sóng', 'Bước sóng, tốc độ truyền sóng, phương trình sóng, giao thoa và sóng dừng.', '["\\\\lambda = v \\\\cdot T = \\\\frac{v}{f}", "u_M = A\\\\cos(\\\\omega t - \\\\frac{2\\\\pi x}{\\\\lambda})", "L = k\\\\frac{\\\\lambda}{2}"]'::jsonb, '["Giải thích điều kiện giao thoa sóng.", "Tính toán bước sóng và vị trí bụng/nút."]'),
('les-12-1-1', 'ch-12-1', 12, 1, 'Mô hình động học phân tử & Nội năng', 'Cấu trúc chất, thang nhiệt độ Kelvin, định luật 1 Nhiệt động lực học và nhiệt dung riêng.', '["T(K) = t(^\\\\circ\\\\text{C}) + 273.15", "\\\\Delta U = Q + A", "Q = mc\\\\Delta T"]'::jsonb, '["Hiểu mô hình động học phân tử.", "Áp dụng định luật 1 NĐLH chuẩn xác."]'),
('les-12-2-1', 'ch-12-2', 12, 2, 'Phương trình trạng thái khí lí tưởng', 'Mô hình khí lí tưởng, định luật Boyle, định luật Charles và phương trình Clapeyron-Mendeleev.', '["p_1 V_1 = p_2 V_2", "\\\\frac{V_1}{T_1} = \\\\frac{V_2}{T_2}", "\\\\frac{p_1 V_1}{T_1} = \\\\frac{p_2 V_2}{T_2}", "pV = nRT"]'::jsonb, '["Vận dụng các định luật chất khí.", "Phân tích các đường đẳng quá trình trên đồ thị."]')
ON CONFLICT (id) DO NOTHING;

-- 4. NẠP HỌC LIỆU SỐ & MÔ PHỎNG PHET
INSERT INTO public.learning_materials (id, lesson_id, grade, title, description, material_type, url, author_name) VALUES
(uuid_generate_v4(), 'les-10-1-2', 10, 'Thí nghiệm ảo PhET: Lực và Chuyển Động Newton', 'Mô phỏng tương tác lực kéo, lực ma sát và gia tốc vật trên mặt phẳng ngang.', 'phet', 'https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_all.html', 'PhET Interactive Simulations'),
(uuid_generate_v4(), 'les-11-1-1', 11, 'Thí nghiệm ảo PhET: Dao động Con Lắc Lò Xo & Con Lắc Đơn', 'Quan sát chuyển hóa động năng, thế năng và dao động điều hòa.', 'phet', 'https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_all.html', 'PhET Interactive Simulations'),
(uuid_generate_v4(), 'les-12-2-1', 12, 'Thí nghiệm ảo PhET: Khí Lí Tưởng & Các Định Luật Chất Khí', 'Mô phỏng buồng chứa phân tử khí: nén thể tích và khảo sát áp suất.', 'phet', 'https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_all.html', 'PhET Interactive Simulations')
ON CONFLICT DO NOTHING;

-- 5. NẠP BỘ CÂU HỎI TRẮC NGHIỆM 4 ĐÁP ÁN (DẠNG 1)
INSERT INTO public.questions (id, lesson_id, grade, question_type, content, options, correct_answer, explanation, difficulty, points) VALUES
('mcq-10-1', 'les-10-1-1', 10, 'multiple_choice', 'Độ dịch chuyển $\\vec{d}$ và quãng đường đi được $s$ của một vật chuyển động có mối liên hệ như thế nào?', '[{"key": "A", "text": "Luôn luôn bằng nhau ($|\\\\vec{d}| = s$)"}, {"key": "B", "text": "Độ lớn độ dịch chuyển luôn nhỏ hơn hoặc bằng quãng đường ($|\\\\vec{d}| \\\\le s$)"}, {"key": "C", "text": "Độ lớn độ dịch chuyển luôn lớn hơn quãng đường ($|\\\\vec{d}| > s$)"}, {"key": "D", "text": "Độ dịch chuyển là đại lượng vô hướng luôn mang giá trị dương"}]'::jsonb, 'B', 'Quãng đường là chiều dài quỹ đạo (s >= 0). Độ dịch chuyển nối điểm đầu và cuối nên |d| <= s.', 'easy', 10),
('mcq-11-1', 'les-11-1-1', 11, 'multiple_choice', 'Một vật dao động điều hòa theo phương trình $x = 6\\cos(4\\pi t - \\frac{\\pi}{3})\\text{ cm}$. Vận tốc cực đại của vật là:', '[{"key": "A", "text": "$v_{\\\\max} = 24\\\\pi\\\\text{ cm/s}$"}, {"key": "B", "text": "$v_{\\\\max} = 6\\\\pi\\\\text{ cm/s}$"}, {"key": "C", "text": "$v_{\\\\max} = 12\\\\pi\\\\text{ cm/s}$"}, {"key": "D", "text": "$v_{\\\\max} = 96\\\\pi^2\\\\text{ cm/s}$"}]'::jsonb, 'A', 'Vận tốc cực đại v_max = omega * A = 4pi * 6 = 24pi cm/s.', 'easy', 10),
('mcq-12-1', 'les-12-1-1', 12, 'multiple_choice', 'Nhiệt độ sôi của nước là $100^\\circ\\text{C}$. Trong thang nhiệt độ Kelvin, giá trị này tương ứng với:', '[{"key": "A", "text": "$373{,}15\\\\text{ K}$"}, {"key": "B", "text": "$273{,}15\\\\text{ K}$"}, {"key": "C", "text": "$173{,}15\\\\text{ K}$"}, {"key": "D", "text": "$0\\\\text{ K}$"}]'::jsonb, 'A', 'T(K) = t(C) + 273.15 = 100 + 273.15 = 373.15 K.', 'easy', 10)
ON CONFLICT (id) DO NOTHING;
