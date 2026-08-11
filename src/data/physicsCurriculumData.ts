import { Chapter, Lesson, LearningMaterial, MultipleChoiceQuestion, TrueFalseQuestion, MatchingQuestion } from '../types';

// ==============================================================================
// 1. DANH MỤC CÁC CHƯƠNG HỌC (SGK VẬT LÍ KẾT NỐI TRI THỨC VỚI CUỘC SỐNG)
// ==============================================================================
export const CHAPTERS_DATA: Chapter[] = [
  // Khối 10
  {
    id: 'ch-10-1',
    grade: 10,
    chapter_number: 1,
    title: 'Mở đầu & Mô tả chuyển động',
    description: 'Khái niệm chuyển động, độ dịch chuyển, vận tốc, gia tốc, đồ thị và chuyển động biến đổi đều, rơi tự do.',
    icon: 'Compass',
    color: 'from-cyan-500 to-blue-600'
  },
  {
    id: 'ch-10-2',
    grade: 10,
    chapter_number: 2,
    title: 'Động lực học (Lực & Định luật Newton)',
    description: 'Tổng hợp lực, 3 định luật Newton, các lực cơ bản (trọng lực, ma sát, đàn hồi, lực đẩy Archimedes), cân bằng lực.',
    icon: 'Atom',
    color: 'from-blue-600 to-indigo-600'
  },
  {
    id: 'ch-10-3',
    grade: 10,
    chapter_number: 3,
    title: 'Năng lượng, Công & Công suất',
    description: 'Công cơ học, công suất, động năng, thế năng trọng trường, thế năng đàn hồi và định luật bảo toàn cơ năng.',
    icon: 'Zap',
    color: 'from-amber-500 to-orange-600'
  },
  {
    id: 'ch-10-4',
    grade: 10,
    chapter_number: 4,
    title: 'Động lượng & Va chạm',
    description: 'Định nghĩa động lượng, xung lượng của lực, định luật bảo toàn động lượng và các loại va chạm (đàn hồi, mềm).',
    icon: 'ShieldAlert',
    color: 'from-emerald-500 to-teal-600'
  },
  {
    id: 'ch-10-5',
    grade: 10,
    chapter_number: 5,
    title: 'Chuyển động tròn & Biến dạng vật rắn',
    description: 'Động học chuyển động tròn đều, gia tốc và lực hướng tâm, biến dạng kéo và nén của vật rắn theo định luật Hooke.',
    icon: 'RotateCw',
    color: 'from-purple-500 to-pink-600'
  },

  // Khối 11
  {
    id: 'ch-11-1',
    grade: 11,
    chapter_number: 1,
    title: 'Dao động',
    description: 'Dao động điều hòa, các đại lượng đặc trưng, phương trình li độ, vận tốc, gia tốc, con lắc lò xo, con lắc đơn, năng lượng.',
    icon: 'Activity',
    color: 'from-cyan-500 to-teal-500'
  },
  {
    id: 'ch-11-2',
    grade: 11,
    chapter_number: 2,
    title: 'Sóng',
    description: 'Sóng cơ học, quá trình truyền sóng, các đặc trưng của sóng, sóng âm, giao thoa sóng, sóng dừng và sóng điện từ.',
    icon: 'Radio',
    color: 'from-blue-500 to-cyan-600'
  },
  {
    id: 'ch-11-3',
    grade: 11,
    chapter_number: 3,
    title: 'Điện trường',
    description: 'Điện tích, định luật Coulomb, điện trường, cường độ điện trường, công lực điện, điện thế, hiệu điện thế và tụ điện.',
    icon: 'Sparkles',
    color: 'from-amber-400 to-amber-600'
  },
  {
    id: 'ch-11-4',
    grade: 11,
    chapter_number: 4,
    title: 'Dòng điện không đổi & Mạch điện',
    description: 'Cường độ dòng điện, định luật Ohm cho đoạn mạch và toàn mạch, nguồn điện, suất điện động, điện trở, công và công suất điện.',
    icon: 'BatteryCharging',
    color: 'from-emerald-500 to-green-600'
  },
  {
    id: 'ch-11-5',
    grade: 11,
    chapter_number: 5,
    title: 'Từ trường & Cảm ứng điện từ',
    description: 'Từ trường, cảm ứng từ, lực từ tác dụng lên dòng điện, lực Lorentz, từ thông và hiện tượng cảm ứng điện từ Faraday.',
    icon: 'Magnet',
    color: 'from-rose-500 to-pink-600'
  },

  // Khối 12 (Chương trình mới GDPT 2018 KNTT)
  {
    id: 'ch-12-1',
    grade: 12,
    chapter_number: 1,
    title: 'Vật lí nhiệt',
    description: 'Cấu trúc chất, mô hình động học phân tử, nhiệt độ, các thang nhiệt độ, nội năng, định luật 1 NĐLH, nhiệt dung riêng, nhiệt nóng chảy và nhiệt hóa hơi riêng.',
    icon: 'Flame',
    color: 'from-red-500 to-orange-600'
  },
  {
    id: 'ch-12-2',
    grade: 12,
    chapter_number: 2,
    title: 'Khí lí tưởng',
    description: 'Mô hình khí lí tưởng, định luật Boyle, định luật Charles, phương trình trạng thái khí lí tưởng Clapeyron-Mendeleev, áp suất chất khí theo động học phân tử.',
    icon: 'Wind',
    color: 'from-cyan-500 to-blue-500'
  },
  {
    id: 'ch-12-3',
    grade: 12,
    chapter_number: 3,
    title: 'Từ trường & Cảm ứng điện từ nâng cao',
    description: 'Từ trường của dòng điện chạy trong dây dẫn có hình dạng đặc biệt, lực từ giữa hai dòng điện thẳng song song, hiện tượng tự cảm, năng lượng từ trường.',
    icon: 'RadioTower',
    color: 'from-indigo-500 to-purple-600'
  },
  {
    id: 'ch-12-4',
    grade: 12,
    chapter_number: 4,
    title: 'Vật lí hạt nhân',
    description: 'Cấu tạo hạt nhân, độ hụt khối, năng lượng liên kết và liên kết riêng, hiện tượng phóng xạ (alpha, beta, gamma), định luật phóng xạ, phản ứng phân hạch và nhiệt hạch.',
    icon: 'Radiation',
    color: 'from-emerald-500 to-teal-600'
  }
];

// ==============================================================================
// 2. DANH MỤC BÀI HỌC CHI TIẾT
// ==============================================================================
export const LESSONS_DATA: Lesson[] = [
  // Lớp 10
  {
    id: 'les-10-1-1',
    chapter_id: 'ch-10-1',
    grade: 10,
    lesson_number: 1,
    title: 'Độ dịch chuyển và Quãng đường đi được',
    summary: 'Phân biệt độ dịch chuyển (vectơ) và quãng đường (đại lượng vô hướng). Vận tốc trung bình và tốc độ trung bình.',
    key_formulas: [
      '\\vec{d} = \\vec{x}_2 - \\vec{x}_1',
      'v_{tb} = \\frac{s}{\\Delta t}',
      '\\vec{v} = \\frac{\\Delta \\vec{d}}{\\Delta t}'
    ],
    objectives: [
      'Phân biệt rõ ràng giữa độ dịch chuyển và quãng đường đi được.',
      'Tính toán vận tốc trung bình và tốc độ trung bình trong các tình huống thực tế.'
    ]
  },
  {
    id: 'les-10-1-2',
    chapter_id: 'ch-10-1',
    grade: 10,
    lesson_number: 2,
    title: 'Chuyển động thẳng biến đổi đều & Rơi tự do',
    summary: 'Gia tốc, phương trình vận tốc, phương trình toạ độ, công thức độc lập thời gian và sự rơi tự do trong chân không.',
    key_formulas: [
      'a = \\frac{v - v_0}{\\Delta t}',
      'v = v_0 + at',
      'd = v_0 t + \\frac{1}{2}at^2',
      'v^2 - v_0^2 = 2ad',
      'h = \\frac{1}{2}gt^2, \\quad v = \\sqrt{2gh}'
    ],
    objectives: [
      'Vận dụng thành thạo hệ phương trình chuyển động thẳng biến đổi đều.',
      'Giải thích hiện tượng rơi tự do và tính toán các đại lượng liên quan.'
    ]
  },
  {
    id: 'les-10-2-1',
    chapter_id: 'ch-10-2',
    grade: 10,
    lesson_number: 3,
    title: 'Ba định luật Newton về chuyển động',
    summary: 'Quán tính, định luật 1 Newton; Mối liên hệ giữa lực, khối lượng và gia tốc (Định luật 2); Lực và phản lực (Định luật 3).',
    key_formulas: [
      '\\vec{F}_{hl} = m\\vec{a}',
      '\\vec{F}_{AB} = -\\vec{F}_{BA}',
      'F_{ms} = \\mu N'
    ],
    objectives: [
      'Phân tích lực tác dụng lên một vật trong hệ quy chiếu quán tính.',
      'Vận dụng định luật 2 Newton để viết phương trình động lực học.'
    ]
  },
  {
    id: 'les-10-3-1',
    chapter_id: 'ch-10-3',
    grade: 10,
    lesson_number: 4,
    title: 'Năng lượng, Công cơ học & Bảo toàn cơ năng',
    summary: 'Công của lực không đổi, công suất, động năng, thế năng trọng trường và sự bảo toàn cơ năng khi chỉ có lực thế.',
    key_formulas: [
      'A = F \\cdot s \\cdot \\cos\\alpha',
      '\\mathcal{P} = \\frac{A}{t} = F \\cdot v',
      'W_d = \\frac{1}{2}mv^2, \\quad W_t = mgz',
      'W = W_d + W_t = \\text{hằng số}'
    ],
    objectives: [
      'Xác định dấu của công phát động, công cản và công triệt tiêu.',
      'Ứng dụng định luật bảo toàn cơ năng giải bài toán chuyển động.'
    ]
  },
  {
    id: 'les-10-4-1',
    chapter_id: 'ch-10-4',
    grade: 10,
    lesson_number: 5,
    title: 'Động lượng & Định luật bảo toàn động lượng',
    summary: 'Động lượng, xung lượng của lực, hệ kín và định luật bảo toàn động lượng, ứng dụng trong chuyển động bằng phản lực và va chạm.',
    key_formulas: [
      '\\vec{p} = m\\vec{v}',
      '\\Delta \\vec{p} = \\vec{F} \\cdot \\Delta t',
      '\\vec{p}_1 + \\vec{p}_2 = \\text{hằng số}'
    ],
    objectives: [
      'Xác định vectơ động lượng của vật và hệ vật.',
      'Vận dụng định luật bảo toàn động lượng giải bài toán súng giật và va chạm mềm.'
    ]
  },
  {
    id: 'les-10-5-1',
    chapter_id: 'ch-10-5',
    grade: 10,
    lesson_number: 6,
    title: 'Chuyển động tròn đều & Biến dạng đàn hồi',
    summary: 'Tốc độ góc, gia tốc hướng tâm, lực hướng tâm và định luật Hooke về độ biến dạng kéo/nén của lò xo.',
    key_formulas: [
      'v = \\omega r, \\quad a_{ht} = \\frac{v^2}{r} = \\omega^2 r',
      'F_{ht} = m a_{ht} = m\\frac{v^2}{r}',
      'F_{dh} = k|\\Delta l|'
    ],
    objectives: [
      'Tính toán gia tốc và lực hướng tâm của vật chuyển động tròn đều.',
      'Vận dụng định luật Hooke tính độ cứng và độ biến dạng của lò xo.'
    ]
  },

  // Lớp 11
  {
    id: 'les-11-1-1',
    chapter_id: 'ch-11-1',
    grade: 11,
    lesson_number: 1,
    title: 'Mô tả dao động điều hòa',
    summary: 'Phương trình dao động, chu kì, tần số, tần số góc, pha dao động, sự lệch pha giữa li độ, vận tốc và gia tốc.',
    key_formulas: [
      'x = A\\cos(\\omega t + \\varphi)',
      'v = -\\omega A\\sin(\\omega t + \\varphi)',
      'a = -\\omega^2 x',
      '\\omega = \\frac{2\\pi}{T} = 2\\pi f',
      'A^2 = x^2 + \\frac{v^2}{\\omega^2}'
    ],
    objectives: [
      'Hiểu bản chất của dao động điều hòa và các mối quan hệ pha.',
      'Sử dụng vòng tròn lượng giác để giải bài toán thời gian và quãng đường.'
    ]
  },
  {
    id: 'les-11-2-1',
    chapter_id: 'ch-11-2',
    grade: 11,
    lesson_number: 2,
    title: 'Sóng cơ và Sự truyền sóng',
    summary: 'Khái niệm bước sóng, tốc độ truyền sóng, phương trình sóng, sóng dọc, sóng ngang, hiện tượng giao thoa và sóng dừng.',
    key_formulas: [
      '\\lambda = v \\cdot T = \\frac{v}{f}',
      'u_M(t) = A\\cos\\left(\\omega t - \\frac{2\\pi x}{\\lambda}\\right)',
      'L = k\\frac{\\lambda}{2} \\quad (\\text{hai đầu cố định})',
      'L = (2k+1)\\frac{\\lambda}{4} \\quad (\\text{một đầu cố định, một đầu tự do})'
    ],
    objectives: [
      'Giải thích điều kiện xảy ra giao thoa sóng và sóng dừng trên dây.',
      'Tính toán bước sóng, vị trí bụng sóng, nút sóng.'
    ]
  },
  {
    id: 'les-11-3-1',
    chapter_id: 'ch-11-3',
    grade: 11,
    lesson_number: 3,
    title: 'Điện trường & Điện thế - Tụ điện',
    summary: 'Định luật Coulomb, cường độ điện trường, đường sức điện, công lực điện trường, điện thế, hiệu điện thế và năng lượng điện trường tụ điện.',
    key_formulas: [
      'F = k\\frac{|q_1 q_2|}{r^2}',
      'E = \\frac{F}{q} = k\\frac{|Q|}{r^2}',
      'U = E \\cdot d, \\quad C = \\frac{Q}{U}',
      'W_e = \\frac{1}{2}CU^2 = \\frac{Q^2}{2C}'
    ],
    objectives: [
      'Tính cường độ điện trường do điện tích điểm và hệ điện tích gây ra.',
      'Phân tích năng lượng tích lũy trong tụ điện.'
    ]
  },
  {
    id: 'les-11-4-1',
    chapter_id: 'ch-11-4',
    grade: 11,
    lesson_number: 4,
    title: 'Định luật Ohm cho toàn mạch',
    summary: 'Suất điện động và điện trở trong của nguồn điện, định luật Ohm toàn mạch, hiện tượng đoản mạch và hiệu suất nguồn điện.',
    key_formulas: [
      'I = \\frac{\\mathcal{E}}{R_N + r}',
      'U_N = \\mathcal{E} - I \\cdot r = I \\cdot R_N',
      'H = \\frac{U_N}{\\mathcal{E}} = \\frac{R_N}{R_N + r}'
    ],
    objectives: [
      'Phân tích mạch điện một chiều kín gồm nguồn và điện trở ngoài.',
      'Đánh giá hiện tượng đoản mạch và biện pháp an toàn điện.'
    ]
  },
  {
    id: 'les-11-5-1',
    chapter_id: 'ch-11-5',
    grade: 11,
    lesson_number: 5,
    title: 'Từ trường & Cảm ứng điện từ',
    summary: 'Cảm ứng từ, lực từ tác dụng lên đoạn dây dẫn mang dòng điện, lực Lorentz, từ thông và hiện tượng cảm ứng điện từ Faraday.',
    key_formulas: [
      'F = I B l \\sin\\alpha',
      'f = |q| v B \\sin\\alpha',
      '\\Phi = B S \\cos\\alpha',
      'e_c = -\\frac{\\Delta \\Phi}{\\Delta t}'
    ],
    objectives: [
      'Xác định quy tắc bàn tay trái tìm chiều lực từ và lực Lorentz.',
      'Áp dụng định luật Faraday và Lenz xác định suất điện động và chiều dòng điện cảm ứng.'
    ]
  },

  // Lớp 12
  {
    id: 'les-12-1-1',
    chapter_id: 'ch-12-1',
    grade: 12,
    lesson_number: 1,
    title: 'Mô hình động học phân tử & Nội năng',
    summary: 'Thuyết động học phân tử chất khí, cấu trúc thể rắn - lỏng - khí, các thang nhiệt độ Celsius và Kelvin, định luật 1 Nhiệt động lực học.',
    key_formulas: [
      'T(K) = t(^\\circ\\text{C}) + 273.15',
      '\\Delta U = Q + A',
      'Q = mc\\Delta T',
      'Q = L \\cdot m \\quad (\\text{nhiệt hóa hơi}), \\quad Q = \\lambda m \\quad (\\text{nhiệt nóng chảy})'
    ],
    objectives: [
      'Giải thích sự nở vì nhiệt và biến thiên nội năng theo mô hình phân tử.',
      'Áp dụng định luật 1 NĐLH với quy ước dấu chuẩn xác.'
    ]
  },
  {
    id: 'les-12-2-1',
    chapter_id: 'ch-12-2',
    grade: 12,
    lesson_number: 2,
    title: 'Phương trình trạng thái khí lí tưởng',
    summary: 'Mô hình khí lí tưởng, định luật Boyle (đẳng nhiệt), định luật Charles (đẳng áp), phương trình Clapeyron-Mendeleev.',
    key_formulas: [
      'p_1 V_1 = p_2 V_2 \\quad (T = \\text{const})',
      '\\frac{V_1}{T_1} = \\frac{V_2}{T_2} \\quad (p = \\text{const})',
      '\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2}',
      'pV = nRT = \\frac{m}{M}RT'
    ],
    objectives: [
      'Vận dụng các định luật chất khí và phương trình trạng thái.',
      'Vẽ và phân tích các đồ thị biến đổi trạng thái trong hệ toạ độ (p-V, p-T, V-T).'
    ]
  },
  {
    id: 'les-12-3-1',
    chapter_id: 'ch-12-3',
    grade: 12,
    lesson_number: 3,
    title: 'Từ trường nâng cao & Hiện tượng tự cảm',
    summary: 'Từ trường của dòng điện chạy trong dây dẫn thẳng dài, ống dây hình trụ, hiện tượng tự cảm, hệ số tự cảm và năng lượng từ trường trong ống dây.',
    key_formulas: [
      'B = 2 \\times 10^{-7}\\frac{I}{r}, \\quad B = 4\\pi \\times 10^{-7} n I',
      'L = 4\\pi \\times 10^{-7} \\frac{N^2}{l} S',
      'e_{tc} = -L\\frac{\\Delta i}{\\Delta t}, \\quad W_{tu} = \\frac{1}{2}Li^2'
    ],
    objectives: [
      'Tính cảm ứng từ của các dạng dây dẫn đặc biệt.',
      'Tính suất điện động tự cảm và năng lượng từ trường ống dây.'
    ]
  },
  {
    id: 'les-12-4-1',
    chapter_id: 'ch-12-4',
    grade: 12,
    lesson_number: 4,
    title: 'Cấu tạo hạt nhân & Năng lượng liên kết',
    summary: 'Proton, neutron, số khối, độ hụt khối, hệ thức Einstein, năng lượng liên kết riêng quyết định độ bền vững của hạt nhân.',
    key_formulas: [
      '\\Delta m = [Z \\cdot m_p + (A - Z)m_n] - m_{hn}',
      'E_{lk} = \\Delta m \\cdot c^2',
      '\\varepsilon = \\frac{E_{lk}}{A} \\quad (\\text{năng lượng liên kết riêng})',
      'N(t) = N_0 \\cdot 2^{-\\frac{t}{T}} = N_0 \\cdot e^{-\\lambda t}'
    ],
    objectives: [
      'Tính độ hụt khối và năng lượng liên kết của các đồng vị bền vững.',
      'Giải thích nguyên lý phát sinh năng lượng trong phản ứng phân hạch và nhiệt hạch.'
    ]
  }
];

// ==============================================================================
// 3. DANH MỤC HỌC LIỆU SỐ (PDF, VIDEO BÀI GIẢNG, THÍ NGHIỆM ẢO PHET)
// ==============================================================================
export const MATERIALS_DATA: LearningMaterial[] = [
  {
    id: 'mat-1',
    lesson_id: 'les-10-1-2',
    grade: 10,
    title: 'Tóm tắt Lý thuyết & Công thức Rơi Tự Do (SGK KNTT)',
    description: 'Infographic tổng hợp đồ thị vận tốc, phương trình toạ độ và phương pháp giải bài toán giọt nước rơi.',
    material_type: 'pdf',
    url: 'https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_all.html',
    file_name: 'VatLi10_RoiTuDo_KNTT.pdf',
    file_size: '2.4 MB',
    author_name: 'Tổ Vật Lí THPT',
    created_at: '2026-08-01'
  },
  {
    id: 'mat-2',
    lesson_id: 'les-10-2-1',
    grade: 10,
    title: 'Thí nghiệm ảo PhET: Lực và Chuyển Động (Định luật Newton)',
    description: 'Mô phỏng tương tác lực kéo, lực ma sát và gia tốc của vật trên mặt phẳng nằm ngang.',
    material_type: 'phet',
    url: 'https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_all.html',
    author_name: 'PhET Interactive Simulations',
    created_at: '2026-08-02'
  },
  {
    id: 'mat-3',
    lesson_id: 'les-11-1-1',
    grade: 11,
    title: 'Thí nghiệm ảo PhET: Dao động Con Lắc Lò Xo & Con Lắc Đơn',
    description: 'Quan sát chuyển hóa động năng - thế năng, đồ thị li độ và sự tắt dần của dao động.',
    material_type: 'phet',
    url: 'https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_all.html',
    author_name: 'PhET Interactive Simulations',
    created_at: '2026-08-03'
  },
  {
    id: 'mat-4',
    lesson_id: 'les-11-4-1',
    grade: 11,
    title: 'Mô phỏng Mạch Điện & Định luật Ohm Toàn Mạch',
    description: 'Lắp ráp mạch điện ảo gồm nguồn, ampe kế, vôn kế, biến trở để khảo sát đường đặc tuyến V-A.',
    material_type: 'phet',
    url: 'https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_all.html',
    author_name: 'PhET Lab',
    created_at: '2026-08-04'
  },
  {
    id: 'mat-5',
    lesson_id: 'les-12-2-1',
    grade: 12,
    title: 'Thí nghiệm ảo PhET: Khí Lí Tưởng & Các Định Luật Chất Khí',
    description: 'Mô phỏng buồng chứa phân tử khí: nén thể tích, tăng nhiệt độ và quan sát biến thiên áp suất trên áp kế.',
    material_type: 'phet',
    url: 'https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_all.html',
    author_name: 'PhET Lab',
    created_at: '2026-08-05'
  }
];

// ==============================================================================
// 4. NGÂN HÀNG CÂU HỎI TRẮC NGHIỆM 4 ĐÁP ÁN (PHÂN ĐÚNG CHUẨN SGK VẬT LÍ 10, 11, 12)
// ==============================================================================
export const MULTIPLE_CHOICE_QUESTIONS: MultipleChoiceQuestion[] = [
  // ----------------------------------------------------------------------------
  // VẬT LÍ KHỐI 10 (SGK KẾT NỐI TRI THỨC)
  // ----------------------------------------------------------------------------
  {
    id: 'mcq-10-1',
    chapter_id: 'ch-10-1',
    lesson_id: 'les-10-1-1',
    grade: 10,
    question_type: 'multiple_choice',
    content: 'Độ dịch chuyển $\\vec{d}$ và quãng đường đi được $s$ của một vật chuyển động có mối liên hệ như thế nào?',
    options: [
      { key: 'A', text: 'Độ lớn độ dịch chuyển luôn luôn bằng quãng đường đi được ($|\\vec{d}| = s$)' },
      { key: 'B', text: 'Độ lớn độ dịch chuyển luôn nhỏ hơn hoặc bằng quãng đường đi được ($|\\vec{d}| \\le s$)' },
      { key: 'C', text: 'Độ lớn độ dịch chuyển luôn lớn hơn quãng đường đi được ($|\\vec{d}| > s$)' },
      { key: 'D', text: 'Độ dịch chuyển là đại lượng vô hướng luôn mang giá trị dương' }
    ],
    correct_answer: 'B',
    explanation: 'Quãng đường là chiều dài quỹ đạo (luôn $\\ge 0$). Độ dịch chuyển là vectơ nối điểm đầu và điểm cuối nên $|\\vec{d}| \\le s$, dấu "=" chỉ xảy ra khi vật chuyển động thẳng không đổi chiều.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-10-2',
    chapter_id: 'ch-10-1',
    lesson_id: 'les-10-1-2',
    grade: 10,
    question_type: 'multiple_choice',
    content: 'Một vật rơi tự do từ độ cao $h = 45\\text{ m}$ xuống đất tại nơi có gia tốc trọng trường $g = 10\\text{ m/s}^2$. Thời gian rơi đến khi chạm đất là:',
    options: [
      { key: 'A', text: '$t = 3{,}0\\text{ s}$' },
      { key: 'B', text: '$t = 4{,}5\\text{ s}$' },
      { key: 'C', text: '$t = 9{,}0\\text{ s}$' },
      { key: 'D', text: '$t = 2{,}0\\text{ s}$' }
    ],
    correct_answer: 'A',
    explanation: 'Áp dụng công thức rơi tự do: $h = \\frac{1}{2}gt^2 \\Rightarrow t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{2 \\times 45}{10}} = \\sqrt{9} = 3{,}0\\text{ s}$.',
    difficulty: 'medium',
    points: 10
  },
  {
    id: 'mcq-10-3',
    chapter_id: 'ch-10-2',
    lesson_id: 'les-10-2-1',
    grade: 10,
    question_type: 'multiple_choice',
    content: 'Theo định luật 3 Newton, lực và phản lực giữa hai vật tương tác có đặc điểm nào sau đây?',
    options: [
      { key: 'A', text: 'Cùng phương, cùng chiều và tác dụng lên cùng một vật' },
      { key: 'B', text: 'Cùng phương, ngược chiều, cùng độ lớn và tác dụng lên hai vật khác nhau (trực đối)' },
      { key: 'C', text: 'Cân bằng nhau và làm cho vật đứng yên' },
      { key: 'D', text: 'Xuất hiện không đồng thời: lực tác dụng sinh ra trước, phản lực sinh ra sau' }
    ],
    correct_answer: 'B',
    explanation: 'Lực và phản lực là cặp lực trực đối: cùng giá, ngược chiều, cùng độ lớn và đặt vào hai vật khác nhau nên không thể triệt tiêu hay cân bằng lẫn nhau.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-10-4',
    chapter_id: 'ch-10-3',
    lesson_id: 'les-10-3-1',
    grade: 10,
    question_type: 'multiple_choice',
    content: 'Một vật có khối lượng $m = 2\\text{ kg}$ đang chuyển động với vận tốc $v = 6\\text{ m/s}$. Động năng của vật là:',
    options: [
      { key: 'A', text: '$W_d = 36\\text{ J}$' },
      { key: 'B', text: '$W_d = 12\\text{ J}$' },
      { key: 'C', text: '$W_d = 72\\text{ J}$' },
      { key: 'D', text: '$W_d = 18\\text{ J}$' }
    ],
    correct_answer: 'A',
    explanation: 'Công thức tính động năng: $W_d = \\frac{1}{2}mv^2 = \\frac{1}{2} \\times 2 \\times 6^2 = 36\\text{ J}$.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-10-5',
    chapter_id: 'ch-10-3',
    lesson_id: 'les-10-3-1',
    grade: 10,
    question_type: 'multiple_choice',
    content: 'Công của lực tác dụng làm vật dịch chuyển quãng đường $s$ theo hướng hợp với hướng lực một góc $\\alpha$ được xác định bằng công thức:',
    options: [
      { key: 'A', text: '$A = F \\cdot s \\cdot \\cos\\alpha$' },
      { key: 'B', text: '$A = F \\cdot s \\cdot \\sin\\alpha$' },
      { key: 'C', text: '$A = \\frac{F \\cdot s}{\\cos\\alpha}$' },
      { key: 'D', text: '$A = F \\cdot s \\cdot \\tan\\alpha$' }
    ],
    correct_answer: 'A',
    explanation: 'Công cơ học là tích vô hướng: $A = \\vec{F} \\cdot \\vec{s} = F \\cdot s \\cdot \\cos\\alpha$. Khi $\\alpha < 90^\\circ$, công phát động ($A > 0$); khi $\\alpha > 90^\\circ$, công cản ($A < 0$).',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-10-6',
    chapter_id: 'ch-10-4',
    lesson_id: 'les-10-4-1',
    grade: 10,
    question_type: 'multiple_choice',
    content: 'Một quả bóng khối lượng $m = 0{,}5\\text{ kg}$ bay với vận tốc $v = 10\\text{ m/s}$. Độ lớn động lượng của quả bóng là:',
    options: [
      { key: 'A', text: '$p = 5\\text{ kg}\\cdot\\text{m/s}$' },
      { key: 'B', text: '$p = 50\\text{ kg}\\cdot\\text{m/s}$' },
      { key: 'C', text: '$p = 20\\text{ kg}\\cdot\\text{m/s}$' },
      { key: 'D', text: '$p = 2{,}5\\text{ kg}\\cdot\\text{m/s}$' }
    ],
    correct_answer: 'A',
    explanation: 'Động lượng: $p = m \\cdot v = 0{,}5 \\times 10 = 5\\text{ kg}\\cdot\\text{m/s}$ (hoặc $\\text{N}\\cdot\\text{s}$).',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-10-7',
    chapter_id: 'ch-10-5',
    lesson_id: 'les-10-5-1',
    grade: 10,
    question_type: 'multiple_choice',
    content: 'Một vật chuyển động tròn đều bán kính quỹ đạo $r = 0{,}5\\text{ m}$ với tốc độ dài $v = 2\\text{ m/s}$. Gia tốc hướng tâm của vật là:',
    options: [
      { key: 'A', text: '$a_{ht} = 8\\text{ m/s}^2$' },
      { key: 'B', text: '$a_{ht} = 4\\text{ m/s}^2$' },
      { key: 'C', text: '$a_{ht} = 2\\text{ m/s}^2$' },
      { key: 'D', text: '$a_{ht} = 1\\text{ m/s}^2$' }
    ],
    correct_answer: 'A',
    explanation: 'Gia tốc hướng tâm: $a_{ht} = \\frac{v^2}{r} = \\frac{2^2}{0{,}5} = 8\\text{ m/s}^2$.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-10-8',
    chapter_id: 'ch-10-5',
    lesson_id: 'les-10-5-1',
    grade: 10,
    question_type: 'multiple_choice',
    content: 'Theo định luật Hooke trong giới hạn đàn hồi, độ lớn lực đàn hồi của lò xo tỉ lệ thuận với:',
    options: [
      { key: 'A', text: 'Độ biến dạng của lò xo ($|\\Delta l|$)' },
      { key: 'B', text: 'Chiều dài tự nhiên của lò xo ($l_0$)' },
      { key: 'C', text: 'Khối lượng của vật treo ($m$)' },
      { key: 'D', text: 'Thời gian lò xo bị kéo dãn ($t$)' }
    ],
    correct_answer: 'A',
    explanation: 'Định luật Hooke: $F_{dh} = k|\\Delta l|$, trong đó $k$ là độ cứng và $|\\Delta l|$ là độ biến dạng.',
    difficulty: 'easy',
    points: 10
  },

  // ----------------------------------------------------------------------------
  // VẬT LÍ KHỐI 11 (SGK KẾT NỐI TRI THỨC)
  // ----------------------------------------------------------------------------
  {
    id: 'mcq-11-1',
    chapter_id: 'ch-11-1',
    lesson_id: 'les-11-1-1',
    grade: 11,
    question_type: 'multiple_choice',
    content: 'Một vật dao động điều hòa theo phương trình $x = 6\\cos(4\\pi t - \\frac{\\pi}{3})\\text{ cm}$. Vận tốc cực đại của vật trong quá trình dao động là:',
    options: [
      { key: 'A', text: '$v_{\\max} = 24\\pi\\text{ cm/s}$' },
      { key: 'B', text: '$v_{\\max} = 6\\pi\\text{ cm/s}$' },
      { key: 'C', text: '$v_{\\max} = 12\\pi\\text{ cm/s}$' },
      { key: 'D', text: '$v_{\\max} = 96\\pi^2\\text{ cm/s}$' }
    ],
    correct_answer: 'A',
    explanation: 'Vận tốc cực đại của dao động điều hòa: $v_{\\max} = \\omega A = 4\\pi \\times 6 = 24\\pi\\text{ cm/s}$.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-11-2',
    chapter_id: 'ch-11-2',
    lesson_id: 'les-11-2-1',
    grade: 11,
    question_type: 'multiple_choice',
    content: 'Một sóng cơ có chu kì $T = 0{,}02\\text{ s}$ lan truyền với tốc độ $v = 150\\text{ m/s}$. Bước sóng $\\lambda$ của sóng là:',
    options: [
      { key: 'A', text: '$\\lambda = 3{,}0\\text{ m}$' },
      { key: 'B', text: '$\\lambda = 7{,}5\\text{ m}$' },
      { key: 'C', text: '$\\lambda = 0{,}3\\text{ m}$' },
      { key: 'D', text: '$\\lambda = 30\\text{ m}$' }
    ],
    correct_answer: 'A',
    explanation: 'Áp dụng công thức bước sóng: $\\lambda = v \\cdot T = 150 \\times 0{,}02 = 3{,}0\\text{ m}$.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-11-3',
    chapter_id: 'ch-11-1',
    lesson_id: 'les-11-1-1',
    grade: 11,
    question_type: 'multiple_choice',
    content: 'Một con lắc đơn có chiều dài dây treo $l = 1\\text{ m}$ dao động tại nơi có gia tốc trọng trường $g = \\pi^2\\text{ m/s}^2$. Chu kì dao động của con lắc đơn là:',
    options: [
      { key: 'A', text: '$T = 2\\text{ s}$' },
      { key: 'B', text: '$T = 1\\text{ s}$' },
      { key: 'C', text: '$T = 4\\text{ s}$' },
      { key: 'D', text: '$T = 0{,}5\\text{ s}$' }
    ],
    correct_answer: 'A',
    explanation: 'Chu kì con lắc đơn: $T = 2\\pi\\sqrt{\\frac{l}{g}} = 2\\pi\\sqrt{\\frac{1}{\\pi^2}} = 2\\text{ s}$.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-11-4',
    chapter_id: 'ch-11-2',
    lesson_id: 'les-11-2-1',
    grade: 11,
    question_type: 'multiple_choice',
    content: 'Trong hiện tượng giao thoa sóng cơ trên mặt nước với 2 nguồn đồng pha, những điểm dao động với biên độ cực đại có hiệu đường đi thoả mãn:',
    options: [
      { key: 'A', text: '$d_2 - d_1 = k\\lambda \\quad (k \\in \\mathbb{Z})$' },
      { key: 'B', text: '$d_2 - d_1 = (k + 0{,}5)\\lambda \\quad (k \\in \\mathbb{Z})$' },
      { key: 'C', text: '$d_2 - d_1 = (2k + 1)\\frac{\\lambda}{4} \\quad (k \\in \\mathbb{Z})$' },
      { key: 'D', text: '$d_2 - d_1 = k\\frac{\\lambda}{2} \\quad (k \\in \\mathbb{Z})$' }
    ],
    correct_answer: 'A',
    explanation: 'Với 2 nguồn kết hợp cùng pha, điều kiện cực đại là hiệu khoảng cách bằng số nguyên lần bước sóng: $d_2 - d_1 = k\\lambda$.',
    difficulty: 'medium',
    points: 10
  },
  {
    id: 'mcq-11-5',
    chapter_id: 'ch-11-3',
    lesson_id: 'les-11-3-1',
    grade: 11,
    question_type: 'multiple_choice',
    content: 'Hai điện tích điểm $q_1 = 2 \\times 10^{-8}\\text{ C}$ và $q_2 = -2 \\times 10^{-8}\\text{ C}$ đặt cách nhau $r = 3\\text{ cm}$ trong chân không ($k = 9 \\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2$). Lực tương tác tĩnh điện giữa chúng là:',
    options: [
      { key: 'A', text: 'Lực hút có độ lớn $F = 4 \\times 10^{-3}\\text{ N}$' },
      { key: 'B', text: 'Lực đẩy có độ lớn $F = 4 \\times 10^{-3}\\text{ N}$' },
      { key: 'C', text: 'Lực hút có độ lớn $F = 1{,}2 \\times 10^{-2}\\text{ N}$' },
      { key: 'D', text: 'Lực đẩy có độ lớn $F = 1{,}2 \\times 10^{-2}\\text{ N}$' }
    ],
    correct_answer: 'A',
    explanation: 'Hai điện tích trái dấu nên hút nhau: $F = k\\frac{|q_1 q_2|}{r^2} = 9 \\times 10^9 \\frac{2\\cdot 10^{-8} \\times 2\\cdot 10^{-8}}{(0{,}03)^2} = 4 \\times 10^{-3}\\text{ N}$.',
    difficulty: 'medium',
    points: 10
  },
  {
    id: 'mcq-11-6',
    chapter_id: 'ch-11-4',
    lesson_id: 'les-11-4-1',
    grade: 11,
    question_type: 'multiple_choice',
    content: 'Một mạch điện kín gồm nguồn điện có suất điện động $\\mathcal{E} = 12\\text{ V}$, điện trở trong $r = 1\\,\\Omega$ và điện trở mạch ngoài $R = 5\\,\\Omega$. Cường độ dòng điện trong mạch là:',
    options: [
      { key: 'A', text: '$I = 2\\text{ A}$' },
      { key: 'B', text: '$I = 2{,}4\\text{ A}$' },
      { key: 'C', text: '$I = 12\\text{ A}$' },
      { key: 'D', text: '$I = 0{,}5\\text{ A}$' }
    ],
    correct_answer: 'A',
    explanation: 'Định luật Ohm cho toàn mạch: $I = \\frac{\\mathcal{E}}{R + r} = \\frac{12}{5 + 1} = 2\\text{ A}$.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-11-7',
    chapter_id: 'ch-11-5',
    lesson_id: 'les-11-5-1',
    grade: 11,
    question_type: 'multiple_choice',
    content: 'Một đoạn dây dẫn thẳng dài $L = 0{,}2\\text{ m}$ mang dòng điện $I = 5\\text{ A}$ đặt vuông góc với vectơ cảm ứng từ $B = 0{,}04\\text{ T}$. Lực từ tác dụng lên đoạn dây là:',
    options: [
      { key: 'A', text: '$F = 0{,}04\\text{ N}$' },
      { key: 'B', text: '$F = 0{,}4\\text{ N}$' },
      { key: 'C', text: '$F = 4\\text{ N}$' },
      { key: 'D', text: '$F = 0{,}08\\text{ N}$' }
    ],
    correct_answer: 'A',
    explanation: 'Lực từ Ampere: $F = I B L \\sin\\alpha = 5 \\times 0{,}04 \\times 0{,}2 \\times \\sin 90^\\circ = 0{,}04\\text{ N}$.',
    difficulty: 'easy',
    points: 10
  },

  // ----------------------------------------------------------------------------
  // VẬT LÍ KHỐI 12 (SGK KẾT NỐI TRI THỨC - CHƯƠNG TRÌNH MỚI 2025)
  // ----------------------------------------------------------------------------
  {
    id: 'mcq-12-1',
    chapter_id: 'ch-12-1',
    lesson_id: 'les-12-1-1',
    grade: 12,
    question_type: 'multiple_choice',
    content: 'Nhiệt độ sôi của nước ở áp suất tiêu chuẩn là $100^\\circ\\text{C}$. Trong thang nhiệt độ Kelvin, giá trị này tương ứng với:',
    options: [
      { key: 'A', text: '$373{,}15\\text{ K}$' },
      { key: 'B', text: '$273{,}15\\text{ K}$' },
      { key: 'C', text: '$173{,}15\\text{ K}$' },
      { key: 'D', text: '$0\\text{ K}$' }
    ],
    correct_answer: 'A',
    explanation: 'Công thức đổi nhiệt độ giữa thang Celsius và Kelvin: $T(K) = t(^\\circ\\text{C}) + 273{,}15 = 100 + 273{,}15 = 373{,}15\\text{ K}$.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-12-2',
    chapter_id: 'ch-12-2',
    lesson_id: 'les-12-2-1',
    grade: 12,
    question_type: 'multiple_choice',
    content: 'Một khối khí lí tưởng có thể tích $4\\text{ lít}$ ở áp suất $1\\text{ atm}$. Nén đẳng nhiệt khối khí đến thể tích $2\\text{ lít}$, áp suất của khối khí lúc này là:',
    options: [
      { key: 'A', text: '$p_2 = 2{,}0\\text{ atm}$' },
      { key: 'B', text: '$p_2 = 0{,}5\\text{ atm}$' },
      { key: 'C', text: '$p_2 = 4{,}0\\text{ atm}$' },
      { key: 'D', text: '$p_2 = 1{,}5\\text{ atm}$' }
    ],
    correct_answer: 'A',
    explanation: 'Theo định luật Boyle cho quá trình đẳng nhiệt: $p_1 V_1 = p_2 V_2 \\Rightarrow p_2 = \\frac{p_1 V_1}{V_2} = \\frac{1 \\times 4}{2} = 2{,}0\\text{ atm}$.',
    difficulty: 'medium',
    points: 10
  },
  {
    id: 'mcq-12-3',
    chapter_id: 'ch-12-4',
    lesson_id: 'les-12-4-1',
    grade: 12,
    question_type: 'multiple_choice',
    content: 'Đại lượng nào sau đây đặc trưng cho mức độ bền vững của một hạt nhân nguyên tử?',
    options: [
      { key: 'A', text: 'Năng lượng liên kết riêng ($\\varepsilon = E_{lk}/A$)' },
      { key: 'B', text: 'Năng lượng liên kết toàn phần ($E_{lk}$)' },
      { key: 'C', text: 'Độ hụt khối $\\Delta m$' },
      { key: 'D', text: 'Tổng số nucleon trong hạt nhân ($A$)' }
    ],
    correct_answer: 'A',
    explanation: 'Năng lượng liên kết riêng (năng lượng liên kết tính trên một nucleon) càng lớn thì hạt nhân càng bền vững. Hạt nhân có $50 < A < 80$ (như Sắt $^{56}\\text{Fe}$) bền vững nhất.',
    difficulty: 'medium',
    points: 10
  },
  {
    id: 'mcq-12-4',
    chapter_id: 'ch-12-1',
    lesson_id: 'les-12-1-1',
    grade: 12,
    question_type: 'multiple_choice',
    content: 'Nhiệt lượng cần cung cấp để làm nóng chảy hoàn toàn một khối nước đá $m = 2\\text{ kg}$ ở $0^\\circ\\text{C}$ (nhiệt nóng chảy riêng $\\lambda = 3{,}4 \\times 10^5\\text{ J/kg}$) là:',
    options: [
      { key: 'A', text: '$Q = 6{,}8 \\times 10^5\\text{ J}$' },
      { key: 'B', text: '$Q = 1{,}7 \\times 10^5\\text{ J}$' },
      { key: 'C', text: '$Q = 3{,}4 \\times 10^5\\text{ J}$' },
      { key: 'D', text: '$Q = 13{,}6 \\times 10^5\\text{ J}$' }
    ],
    correct_answer: 'A',
    explanation: 'Công thức tính nhiệt lượng nóng chảy: $Q = \\lambda \\cdot m = 3{,}4 \\times 10^5 \\times 2 = 6{,}8 \\times 10^5\\text{ J}$.',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'mcq-12-5',
    chapter_id: 'ch-12-4',
    lesson_id: 'les-12-4-1',
    grade: 12,
    question_type: 'multiple_choice',
    content: 'Chất phóng xạ Poloni $^{210}_{84}\\text{Po}$ có chu kì bán rã $T = 138\\text{ ngày}$. Sau $276\\text{ ngày}$, phần trăm số hạt Poloni còn lại là:',
    options: [
      { key: 'A', text: '$25\\%$' },
      { key: 'B', text: '$50\\%$' },
      { key: 'C', text: '$12{,}5\\%$' },
      { key: 'D', text: '$75\\%$' }
    ],
    correct_answer: 'A',
    explanation: 'Thời gian $t = 276\\text{ ngày} = 2T$. Số hạt còn lại: $N = N_0 \\cdot 2^{-\\frac{t}{T}} = N_0 \\cdot 2^{-2} = \\frac{1}{4}N_0 = 25\\%$.',
    difficulty: 'medium',
    points: 10
  },
  {
    id: 'mcq-12-6',
    chapter_id: 'ch-12-3',
    lesson_id: 'les-12-3-1',
    grade: 12,
    question_type: 'multiple_choice',
    content: 'Một ống dây có hệ số tự cảm $L = 0{,}1\\text{ H}$. Khi dòng điện qua ống dây biến thiên giảm đều từ $4\\text{ A}$ về $0\\text{ A}$ trong thời gian $\\Delta t = 0{,}05\\text{ s}$, suất điện động tự cảm xuất hiện trong ống dây có độ lớn là:',
    options: [
      { key: 'A', text: '$|e_{tc}| = 8\\text{ V}$' },
      { key: 'B', text: '$|e_{tc}| = 4\\text{ V}$' },
      { key: 'C', text: '$|e_{tc}| = 0{,}8\\text{ V}$' },
      { key: 'D', text: '$|e_{tc}| = 16\\text{ V}$' }
    ],
    correct_answer: 'A',
    explanation: 'Độ lớn suất điện động tự cảm: $|e_{tc}| = L|\\frac{\\Delta i}{\\Delta t}| = 0{,}1 \\times \\frac{4}{0{,}05} = 8\\text{ V}$.',
    difficulty: 'medium',
    points: 10
  }
];

// ==============================================================================
// 5. NGÂN HÀNG CÂU HỎI ĐÚNG / SAI (CẤU TRÚC ĐỀ THI TỐT NGHIỆP THPT MỚI 4 Ý a-b-c-d)
// ==============================================================================
export const TRUE_FALSE_QUESTIONS: TrueFalseQuestion[] = [
  // ----------------------------------------------------------------------------
  // VẬT LÍ KHỐI 10
  // ----------------------------------------------------------------------------
  {
    id: 'tfq-10-1',
    chapter_id: 'ch-10-1',
    lesson_id: 'les-10-1-2',
    grade: 10,
    question_type: 'true_false',
    context: 'Một xe ô tô đồ chơi chuyển động thẳng biến đổi đều trên đường ngang từ trạng thái nghỉ ($v_0 = 0$) với gia tốc $a = 2\\text{ m/s}^2$. Xét các phát biểu sau:',
    statements: [
      { key: 'a', text: 'Sau $3\\text{ giây}$, vận tốc của xe đạt giá trị $6\\text{ m/s}$.', is_correct: true, explanation: '$v = v_0 + at = 0 + 2 \\times 3 = 6\\text{ m/s}$.' },
      { key: 'b', text: 'Quãng đường xe đi được trong $3\\text{ giây}$ đầu tiên là $18\\text{ m}$.', is_correct: false, explanation: '$s = \\frac{1}{2}at^2 = \\frac{1}{2} \\times 2 \\times 3^2 = 9\\text{ m}$.' },
      { key: 'c', text: 'Vectơ gia tốc của xe luôn ngược chiều với vectơ vận tốc.', is_correct: false, explanation: 'Xe chuyển động nhanh dần đều ($v_0 = 0$) nên gia tốc $\\vec{a}$ cùng chiều với $\\vec{v}$.' },
      { key: 'd', text: 'Đồ thị vận tốc theo thời gian $v(t)$ là một đường thẳng dốc lên đi qua gốc toạ độ.', is_correct: true, explanation: 'Phương trình $v = 2t$ là hàm bậc nhất theo $t$ đi qua gốc toạ độ $O$.' }
    ],
    difficulty: 'medium',
    points: 15
  },
  {
    id: 'tfq-10-2',
    chapter_id: 'ch-10-3',
    lesson_id: 'les-10-3-1',
    grade: 10,
    question_type: 'true_false',
    context: 'Một vật có khối lượng $m = 1\\text{ kg}$ được ném thẳng đứng lên cao từ mặt đất với vận tốc ban đầu $v_0 = 10\\text{ m/s}$. Lấy $g = 10\\text{ m/s}^2$. Bỏ qua sức cản không khí.',
    statements: [
      { key: 'a', text: 'Cơ năng của vật tại vị trí ném là $W = 50\\text{ J}$.', is_correct: true, explanation: '$W = \\frac{1}{2}mv_0^2 = \\frac{1}{2} \\times 1 \\times 10^2 = 50\\text{ J}$.' },
      { key: 'b', text: 'Độ cao cực đại mà vật đạt được so với mặt đất là $h_{\\max} = 10\\text{ m}$.', is_correct: false, explanation: '$h_{\\max} = \\frac{v_0^2}{2g} = \\frac{100}{20} = 5\\text{ m}$.' },
      { key: 'c', text: 'Tại độ cao cực đại, động năng của vật bằng $0$ và thế năng đạt giá trị cực đại.', is_correct: true, explanation: 'Tại đỉnh, vận tốc $v = 0 \\Rightarrow W_d = 0, W_t = W = 50\\text{ J}$.' },
      { key: 'd', text: 'Khi vật rơi chạm đất, vận tốc có độ lớn bằng $10\\text{ m/s}$.', is_correct: true, explanation: 'Cơ năng bảo toàn nên khi chạm đất $v = v_0 = 10\\text{ m/s}$.' }
    ],
    difficulty: 'medium',
    points: 20
  },

  // ----------------------------------------------------------------------------
  // VẬT LÍ KHỐI 11
  // ----------------------------------------------------------------------------
  {
    id: 'tfq-11-1',
    chapter_id: 'ch-11-1',
    lesson_id: 'les-11-1-1',
    grade: 11,
    question_type: 'true_false',
    context: 'Một con lắc lò xo gồm vật nặng $m = 100\\text{ g}$ và lò xo có độ cứng $k = 100\\text{ N/m}$ dao động điều hòa theo phương ngang với biên độ $A = 4\\text{ cm}$. Bỏ qua mọi ma sát.',
    statements: [
      { key: 'a', text: 'Tần số góc của dao động là $\\omega = 10\\text{ rad/s}$.', is_correct: false, explanation: '$\\omega = \\sqrt{\\frac{k}{m}} = \\sqrt{\\frac{100}{0{,}1}} = \\sqrt{1000} \\approx 31{,}62\\text{ rad/s}$.' },
      { key: 'b', text: 'Cơ năng của con lắc lò xo được bảo toàn và có giá trị $W = 0{,}08\\text{ J}$.', is_correct: true, explanation: '$W = \\frac{1}{2}kA^2 = \\frac{1}{2} \\times 100 \\times (0{,}04)^2 = 0{,}08\\text{ J}$.' },
      { key: 'c', text: 'Khi vật đi qua vị trí cân bằng, lực kéo về tác dụng lên vật đạt độ lớn cực đại.', is_correct: false, explanation: 'Tại vị trí cân bằng $x = 0$, lực kéo về $F = -kx = 0$.' },
      { key: 'd', text: 'Gia tốc của vật đổi chiều mỗi khi vật đi qua vị trí cân bằng.', is_correct: true, explanation: 'Gia tốc $a = -\\omega^2 x$, luôn hướng về vị trí cân bằng nên đổi dấu khi qua $x = 0$.' }
    ],
    difficulty: 'hard',
    points: 20
  },
  {
    id: 'tfq-11-2',
    chapter_id: 'ch-11-2',
    lesson_id: 'les-11-2-1',
    grade: 11,
    question_type: 'true_false',
    context: 'Một sợi dây đàn hồi dài $L = 1{,}2\\text{ m}$ hai đầu cố định. Kích thích trên dây tạo sóng dừng với tần số $f = 50\\text{ Hz}$, quan sát thấy có $3\\text{ bụng sóng}$.',
    statements: [
      { key: 'a', text: 'Bước sóng của sóng truyền trên dây là $\\lambda = 0{,}8\\text{ m}$.', is_correct: true, explanation: '$L = k\\frac{\\lambda}{2} \\Rightarrow 1{,}2 = 3 \\times \\frac{\\lambda}{2} \\Rightarrow \\lambda = 0{,}8\\text{ m}$.' },
      { key: 'b', text: 'Tốc độ truyền sóng trên sợi dây là $v = 40\\text{ m/s}$.', is_correct: true, explanation: '$v = \\lambda \\cdot f = 0{,}8 \\times 50 = 40\\text{ m/s}$.' },
      { key: 'c', text: 'Trên sợi dây kể cả hai đầu cố định có tất cả $3\\text{ nút sóng}$.', is_correct: false, explanation: 'Số nút sóng $= k + 1 = 3 + 1 = 4\\text{ nút}$.' },
      { key: 'd', text: 'Khoảng cách giữa hai nút sóng liên tiếp là $0{,}8\\text{ m}$.', is_correct: false, explanation: 'Khoảng cách hai nút liên tiếp $= \\frac{\\lambda}{2} = 0{,}4\\text{ m}$.' }
    ],
    difficulty: 'medium',
    points: 20
  },

  // ----------------------------------------------------------------------------
  // VẬT LÍ KHỐI 12
  // ----------------------------------------------------------------------------
  {
    id: 'tfq-12-1',
    chapter_id: 'ch-12-1',
    lesson_id: 'les-12-1-1',
    grade: 12,
    question_type: 'true_false',
    context: 'Một khối khí lí tưởng nhận nhiệt lượng $Q = 200\\text{ J}$ từ nguồn nhiệt và thực hiện một công $A = 120\\text{ J}$ lên piston đẩy piston dịch chuyển.',
    statements: [
      { key: 'a', text: 'Theo quy ước dấu nhiệt động lực học, nhiệt lượng chất khí nhận vào có giá trị $Q > 0$.', is_correct: true, explanation: 'Khí nhận nhiệt lượng nên $Q = +200\\text{ J}$.' },
      { key: 'b', text: 'Chất khí thực hiện công làm piston dịch chuyển thì công quy ước là $A = +120\\text{ J}$.', is_correct: false, explanation: 'Khí thực hiện công nên công nhận vào là $A = -120\\text{ J}$.' },
      { key: 'c', text: 'Độ biến thiên nội năng của khối khí là $\\Delta U = 80\\text{ J}$.', is_correct: true, explanation: '$\\Delta U = Q + A = 200 + (-120) = +80\\text{ J}$.' },
      { key: 'd', text: 'Nhiệt độ của khối khí này bị giảm đi sau quá trình truyền nhiệt và sinh công.', is_correct: false, explanation: '$\\Delta U > 0$ chứng tỏ nội năng tăng, nhiệt độ của khối khí tăng lên.' }
    ],
    difficulty: 'medium',
    points: 20
  },
  {
    id: 'tfq-12-2',
    chapter_id: 'ch-12-4',
    lesson_id: 'les-12-4-1',
    grade: 12,
    question_type: 'true_false',
    context: 'Xét phản ứng nhiệt hạch: $^2_1\\text{H} + ^3_1\\text{H} \\rightarrow ^4_2\\text{He} + ^1_0\\text{n} + 17{,}6\\text{ MeV}$.',
    statements: [
      { key: 'a', text: 'Phản ứng trên là phản ứng toả năng lượng với năng lượng toả ra là $17{,}6\\text{ MeV}$.', is_correct: true, explanation: 'Năng lượng toả ra dương và bằng $17{,}6\\text{ MeV}$.' },
      { key: 'b', text: 'Tổng khối lượng nghỉ của các hạt trước phản ứng lớn hơn tổng khối lượng nghỉ sau phản ứng.', is_correct: true, explanation: 'Phản ứng toả năng lượng nên $\\Delta E = (m_{truoc} - m_{sau})c^2 > 0 \\Rightarrow m_{truoc} > m_{sau}$.' },
      { key: 'c', text: 'Hạt nhân Heli $^4_2\\text{He}$ có năng lượng liên kết riêng nhỏ hơn các hạt nhân Hydro ban đầu.', is_correct: false, explanation: 'Heli tạo thành bền vững hơn nhiều nên có năng lượng liên kết riêng lớn hơn.' },
      { key: 'd', text: 'Phản ứng nhiệt hạch này chỉ có thể xảy ra ở nhiệt độ cực cao (hàng chục triệu độ).', is_correct: true, explanation: 'Cần nhiệt độ cực cao để các hạt nhân vượt qua lực đẩy tĩnh điện Coulomb.' }
    ],
    difficulty: 'medium',
    points: 20
  }
];

// ==============================================================================
// 6. NGÂN HÀNG TRÒ CHƠI NỐI TỪ / GHÉP CẶP (PHYSICS MATCH MAKER)
// ==============================================================================
export const MATCHING_QUESTIONS: MatchingQuestion[] = [
  // Lớp 10
  {
    id: 'match-10-1',
    chapter_id: 'ch-10-3',
    lesson_id: 'les-10-3-1',
    grade: 10,
    question_type: 'matching',
    title: 'Ghép Đại lượng Vật lí và Đơn vị đo chuẩn SI (Vật lí 10)',
    description: 'Hãy nối mỗi đại lượng vật lí ở cột bên trái với đơn vị đo tương ứng trong hệ SI ở cột bên phải.',
    pairs: [
      { id: 'p1', left_text: 'Động lượng (p)', right_text: 'kg·m/s hoặc N·s' },
      { id: 'p2', left_text: 'Công cơ học (A)', right_text: 'Joule (J)' },
      { id: 'p3', left_text: 'Công suất (P)', right_text: 'Watt (W)' },
      { id: 'p4', left_text: 'Moment lực (M)', right_text: 'Newton·mét (N·m)' },
      { id: 'p5', left_text: 'Gia tốc (a)', right_text: 'm/s²' },
      { id: 'p6', left_text: 'Độ cứng lò xo (k)', right_text: 'N/m' }
    ],
    difficulty: 'easy',
    points: 20
  },

  // Lớp 11
  {
    id: 'match-11-1',
    chapter_id: 'ch-11-2',
    lesson_id: 'les-11-2-1',
    grade: 11,
    question_type: 'matching',
    title: 'Ghép Hiện tượng Sóng và Bản chất Vật lí (Vật lí 11)',
    description: 'Nối hiện tượng sóng tương ứng với đặc điểm bản chất cơ học của nó.',
    pairs: [
      { id: 'p7', left_text: 'Giao thoa sóng', right_text: 'Sự tổng hợp của hai sóng kết hợp tạo vân cực đại/cực tiểu' },
      { id: 'p8', left_text: 'Sóng dừng', right_text: 'Sự giao thoa giữa sóng tới và sóng phản xạ tạo nút và bụng' },
      { id: 'p9', left_text: 'Sóng ngang', right_text: 'Phương dao động vuông góc với phương truyền sóng' },
      { id: 'p10', left_text: 'Sóng dọc', right_text: 'Phương dao động trùng với phương truyền sóng' },
      { id: 'p11', left_text: 'Điện trường đều', right_text: 'Các đường sức điện song song, cùng chiều và cách đều nhau' },
      { id: 'p12', left_text: 'Suất điện động', right_text: 'Đại lượng đo bằng công của lực lạ làm dịch chuyển điện tích' }
    ],
    difficulty: 'medium',
    points: 20
  },

  // Lớp 12
  {
    id: 'match-12-1',
    chapter_id: 'ch-12-4',
    lesson_id: 'les-12-4-1',
    grade: 12,
    question_type: 'matching',
    title: 'Ghép Loại Tia Phóng Xạ & Bản Chất Hạt (Vật lí 12)',
    description: 'Nối các loại tia phóng xạ hạt nhân với cấu tạo hạt vật lí tương ứng.',
    pairs: [
      { id: 'p13', left_text: 'Tia Alpha ($\\alpha$)', right_text: 'Dòng hạt nhân Heli ($^4_2\\text{He}$)' },
      { id: 'p14', left_text: 'Tia Beta trừ ($\\beta^-$)', right_text: 'Dòng hạt electron ($^0_{-1}e$)' },
      { id: 'p15', left_text: 'Tia Beta cộng ($\\beta^+$)', right_text: 'Dòng hạt positron ($^0_{+1}e$)' },
      { id: 'p16', left_text: 'Tia Gamma ($\\gamma$)', right_text: 'Sóng điện từ có bước sóng cực ngắn (photon năng lượng cao)' },
      { id: 'p17', left_text: 'Quá trình đẳng nhiệt', right_text: 'Định luật Boyle: Áp suất tỉ lệ nghịch với thể tích ($pV = \\text{const}$)' },
      { id: 'p18', left_text: 'Nhiệt độ không tuyệt đối', right_text: '0 Kelvin (tương đương $-273{,}15^\\circ\\text{C}$)' }
    ],
    difficulty: 'medium',
    points: 25
  }
];
