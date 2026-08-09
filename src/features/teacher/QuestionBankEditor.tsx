import React, { useState } from 'react';
import { GradeLevel, QuestionType, MultipleChoiceQuestion, UserProfile } from '../../types';
import { LESSONS_DATA, MULTIPLE_CHOICE_QUESTIONS, TRUE_FALSE_QUESTIONS, MATCHING_QUESTIONS } from '../../data/physicsCurriculumData';
import { Formula, PhysicsText } from '../../components/common/Formula';
import { sound } from '../../utils/audio';
import { SUPER_ADMIN_EMAIL, isSuperAdmin } from '../../lib/supabase';
import { ShieldCheck, Plus, CheckCircle2, BookOpen, Layers, Save, Trash2, ShieldAlert, Lock } from 'lucide-react';

interface QuestionBankEditorProps {
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  currentUser: UserProfile | null;
}

export const QuestionBankEditor: React.FC<QuestionBankEditorProps> = ({
  selectedGrade,
  setSelectedGrade,
  currentUser
}) => {
  const isUserAdmin = isSuperAdmin(currentUser?.email);
  const isUserTeacher = currentUser?.role === 'teacher';
  const hasAccess = isUserAdmin || isUserTeacher;

  const [activeType, setActiveType] = useState<QuestionType>('multiple_choice');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    LESSONS_DATA.find(l => l.grade === selectedGrade)?.id || LESSONS_DATA[0].id
  );

  // Form soạn câu hỏi Trắc nghiệm
  const [content, setContent] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctKey, setCorrectKey] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [explanation, setExplanation] = useState('');
  const [points, setPoints] = useState(10);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  // Danh sách câu hỏi hiển thị
  const [customList, setCustomList] = useState<MultipleChoiceQuestion[]>(MULTIPLE_CHOICE_QUESTIONS);
  const [successNotice, setSuccessNotice] = useState('');

  const gradeLessons = LESSONS_DATA.filter(l => l.grade === selectedGrade);

  // MÀN HÌNH BẢO VỆ PHÂN QUYỀN NẾU KHÔNG PHẢI ADMIN HOẶC GIÁO VIÊN
  if (!hasAccess) {
    return (
      <div className="max-w-2xl mx-auto p-8 rounded-3xl bg-[#0F172A] border border-rose-500/40 text-center space-y-6 shadow-2xl animate-in zoom-in-95">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-400 mb-2">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-white font-display">
          Khu Vực Giới Hạn Quản Trị Viên
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
          Chỉ tài khoản Quản trị viên <strong className="text-rose-400">thuyquynhthptnh@gmail.com</strong> hoặc Giáo viên được cấp phép mới có quyền soạn đề và chỉnh sửa ngân hàng câu hỏi.
        </p>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400 flex items-center justify-center gap-2">
          <Lock className="w-4 h-4 text-amber-400" />
          Đang đăng nhập với email: <span className="font-mono text-cyan-300 font-bold">{currentUser?.email || 'Khách vãng lai'}</span>
        </div>
      </div>
    );
  }

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content || !optA || !optB || !optC || !optD) {
      alert('Vui lòng điền đầy đủ câu hỏi và 4 đáp án A, B, C, D.');
      return;
    }

    const newQuestion: MultipleChoiceQuestion = {
      id: 'mcq-custom-' + Date.now(),
      lesson_id: selectedLessonId,
      question_type: 'multiple_choice',
      content,
      options: [
        { key: 'A', text: optA },
        { key: 'B', text: optB },
        { key: 'C', text: optC },
        { key: 'D', text: optD },
      ],
      correct_answer: correctKey,
      explanation: explanation || 'Lời giải chi tiết do Giáo viên cung cấp.',
      difficulty,
      points
    };

    setCustomList(prev => [newQuestion, ...prev]);
    sound.playVictory();
    setSuccessNotice('✅ Đã lưu thành công câu hỏi mới vào Ngân hàng dữ liệu!');

    // Reset Form
    setContent('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setExplanation('');

    setTimeout(() => setSuccessNotice(''), 3000);
  };

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0F172A] border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold font-display uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4 text-rose-400" />
            {isUserAdmin ? 'Khu Vực Quản Trị Hệ Thống Độc Quyền (Cô Triệu Thúy Quỳnh)' : 'Phân Hệ Dành Cho Giáo Viên Bộ Môn'}
          </div>
          <h2 className="text-2xl font-black text-white font-display">
            Ngân Hàng Câu Hỏi & Soạn Đề Vật Lí THPT
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Soạn câu hỏi 3 dạng (Trắc nghiệm, Đúng/Sai chuẩn THPT mới, Nối từ), hỗ trợ viết công thức LaTeX/KaTeX
          </p>
        </div>

        {/* Nút Chọn Khối */}
        <div className="flex items-center p-1.5 rounded-2xl bg-slate-900 border border-slate-800 shrink-0">
          {([10, 11, 12] as GradeLevel[]).map((g) => (
            <button
              key={g}
              onClick={() => {
                setSelectedGrade(g);
                const firstLes = LESSONS_DATA.find(l => l.grade === g);
                if (firstLes) setSelectedLessonId(firstLes.id);
                sound.playClick();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedGrade === g
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Khối {g}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs Chọn Loại Câu Hỏi Muốn Soạn */}
      <div className="flex items-center p-1.5 rounded-2xl bg-slate-900 border border-slate-800 w-full sm:w-auto">
        {[
          { id: 'multiple_choice', label: '1. Trắc Nghiệm 4 Đáp Án' },
          { id: 'true_false', label: '2. Đúng / Sai (Cấu Trúc Mới)' },
          { id: 'matching', label: '3. Nối Từ / Ghép Cặp' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveType(tab.id as any);
              sound.playClick();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeType === tab.id
                ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Form Soạn Thảo Câu Hỏi Trực Quan */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-lg font-black text-white font-display flex items-center gap-2">
            <Plus className="w-5 h-5 text-cyan-400" />
            Soạn Câu Hỏi Mới (Vật Lí Khối {selectedGrade})
          </h3>
          <span className="text-xs text-slate-400">Hỗ trợ gõ công thức: $E = mc^2$, $v = v_0 + at$</span>
        </div>

        {successNotice && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
            {successNotice}
          </div>
        )}

        <form onSubmit={handleSaveQuestion} className="space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Gắn vào bài học</label>
              <select
                value={selectedLessonId}
                onChange={(e) => setSelectedLessonId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
              >
                {gradeLessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    Bài {l.lesson_number}: {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Mức độ nhận thức</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
              >
                <option value="easy">Nhận biết (Dễ - 10đ)</option>
                <option value="medium">Thông hiểu / Vận dụng (Vừa - 15đ)</option>
                <option value="hard">Vận dụng cao (Khó - 20đ)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Điểm số khi đúng</label>
              <input
                type="number"
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Nội dung câu hỏi */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Nội dung câu hỏi (Dùng dấu $...$ để viết công thức KaTeX)
            </label>
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="e.g. Một vật dao động điều hòa theo phương trình $x = 5\\cos(2\\pi t + \\frac{\\pi}{3})\\text{ cm}$. Pha ban đầu của dao động là:"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
            />
          </div>

          {/* 4 Lựa chọn A, B, C, D */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-cyan-400 mb-1.5">Đáp án A</label>
              <input
                type="text"
                required
                value={optA}
                onChange={(e) => setOptA(e.target.value)}
                placeholder="e.g. $\\varphi = \\frac{\\pi}{3}\\text{ rad}$"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-cyan-400 mb-1.5">Đáp án B</label>
              <input
                type="text"
                required
                value={optB}
                onChange={(e) => setOptB(e.target.value)}
                placeholder="e.g. $\\varphi = -\\frac{\\pi}{3}\\text{ rad}$"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-cyan-400 mb-1.5">Đáp án C</label>
              <input
                type="text"
                required
                value={optC}
                onChange={(e) => setOptC(e.target.value)}
                placeholder="e.g. $\\varphi = 2\\pi\\text{ rad}$"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-cyan-400 mb-1.5">Đáp án D</label>
              <input
                type="text"
                required
                value={optD}
                onChange={(e) => setOptD(e.target.value)}
                placeholder="e.g. $\\varphi = 0\\text{ rad}$"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Chọn đáp án đúng */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Đáp án đúng chính xác</label>
            <div className="grid grid-cols-4 gap-2">
              {(['A', 'B', 'C', 'D'] as const).map((k) => (
                <button
                  type="button"
                  key={k}
                  onClick={() => setCorrectKey(k)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    correctKey === k
                      ? 'bg-emerald-500 text-white border-emerald-400 shadow-md'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  Đáp Án {k}
                </button>
              ))}
            </div>
          </div>

          {/* Lời giải chi tiết */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Lời giải chi tiết & Phương pháp</label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Giải thích tại sao đáp án đó là đúng kèm công thức..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
            />
          </div>

          {/* Nút Lưu */}
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" /> Lưu Câu Hỏi Vào Ngân Hàng Đề
          </button>

        </form>
      </div>

      {/* Danh Sách Các Câu Hỏi Hiện Có Trong Ngân Hàng */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-white font-display">
          Danh Sách Câu Hỏi Trắc Nghiệm Đang Kích Hoạt ({customList.length} câu)
        </h3>

        <div className="space-y-3">
          {customList.map((q, idx) => (
            <div
              key={q.id}
              className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 hover:border-slate-700"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400">
                  Câu #{idx + 1} • {q.points} điểm ({q.difficulty})
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                  Đáp án: {q.correct_answer}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 font-medium">
                <PhysicsText text={q.content} />
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
