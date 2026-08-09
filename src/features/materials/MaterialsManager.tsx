import React, { useState } from 'react';
import { GradeLevel, LearningMaterial, UserProfile } from '../../types';
import { MATERIALS_DATA, LESSONS_DATA } from '../../data/physicsCurriculumData';
import { dbService } from '../../lib/supabase';
import { sound } from '../../utils/audio';
import { Sparkles, FileText, Video, ExternalLink, Plus, CheckCircle, X, School, Search } from 'lucide-react';

interface MaterialsManagerProps {
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  currentUser: UserProfile | null;
}

export const MaterialsManager: React.FC<MaterialsManagerProps> = ({
  selectedGrade,
  setSelectedGrade,
  currentUser
}) => {
  const [materials, setMaterials] = useState<LearningMaterial[]>(() => {
    const custom = dbService.getUploadedMaterials();
    return [...MATERIALS_DATA, ...custom];
  });

  const [activeTab, setActiveTab] = useState<'all' | 'phet' | 'pdf' | 'video'>('all');
  const [selectedPhetUrl, setSelectedPhetUrl] = useState<string | null>(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Form Upload
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newType, setNewType] = useState<'pdf' | 'phet' | 'video'>('phet');
  const [newUrl, setNewUrl] = useState('');
  const [newLessonId, setNewLessonId] = useState(LESSONS_DATA[0]?.id || 'les-10-1-1');

  // Lọc học liệu theo khối lớp và loại
  const filteredMaterials = materials.filter(m => {
    const matchGrade = m.grade === selectedGrade;
    const matchType = activeTab === 'all' || m.material_type === activeTab;
    const matchSearch = !searchKeyword || m.title.toLowerCase().includes(searchKeyword.toLowerCase());
    return matchGrade && matchType && matchSearch;
  });

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;

    const created = dbService.addMaterial({
      lesson_id: newLessonId,
      grade: selectedGrade,
      title: newTitle,
      description: newDesc || 'Học liệu bổ trợ môn Vật lí KNTT',
      material_type: newType,
      url: newUrl,
      author_name: currentUser?.full_name || 'Giáo viên Vật Lí',
      file_name: newType === 'pdf' ? `${newTitle}.pdf` : undefined
    });

    setMaterials(prev => [created, ...prev]);
    setShowUploadModal(false);
    setNewTitle('');
    setNewUrl('');
    setNewDesc('');
    sound.playVictory();
  };

  return (
    <div className="space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0F172A] border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold font-display uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" /> Kho Học Liệu Số & Thí Nghiệm Ảo PhET
          </div>
          <h2 className="text-2xl font-black text-white font-display">
            Tài Liệu & Mô Phỏng Vật Lí Khối {selectedGrade}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Tích hợp thí nghiệm ảo trực quan, infographic tóm tắt và bài tập tự luyện
          </p>
        </div>

        {/* Nút Tải Lên (Dành cho Giáo viên & Admin) */}
        {(currentUser?.role === 'teacher' || currentUser?.role === 'admin') && (
          <button
            onClick={() => {
              setShowUploadModal(true);
              sound.playClick();
            }}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 flex items-center gap-2 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" /> Tải Lên Học Liệu Mới
          </button>
        )}
      </div>

      {/* Modal Xem Thí Nghiệm Ảo PhET trực tiếp (Nhúng iFrame) */}
      {selectedPhetUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-5xl h-[80vh] rounded-3xl bg-[#0F172A] border border-cyan-500/40 shadow-2xl flex flex-col overflow-hidden">
            
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Thí Nghiệm Mô Phỏng Vật Lí Trực Tuyến</h3>
              </div>
              <button
                onClick={() => setSelectedPhetUrl(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 bg-black">
              <iframe
                src={selectedPhetUrl}
                title="PhET Physics Simulation"
                className="w-full h-full border-0"
                allowFullScreen
              />
            </div>

          </div>
        </div>
      )}

      {/* Bộ Lọc & Tìm Kiếm */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Tab Lọc Loại Học Liệu */}
        <div className="flex items-center p-1.5 rounded-2xl bg-slate-900 border border-slate-800 w-full sm:w-auto">
          {[
            { id: 'all', label: 'Tất Cả Học Liệu' },
            { id: 'phet', label: 'Thí Nghiệm PhET' },
            { id: 'pdf', label: 'Tài Liệu PDF' },
            { id: 'video', label: 'Video Bài Giảng' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                sound.playClick();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Ô Tìm Kiếm */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Tìm kiếm tài liệu..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white text-xs outline-none focus:border-cyan-500"
          />
        </div>

      </div>

      {/* Grid Danh Sách Học Liệu */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMaterials.map((item) => {
          const isPhet = item.material_type === 'phet';
          const isPdf = item.material_type === 'pdf';

          return (
            <div
              key={item.id}
              className="p-6 rounded-3xl bg-[#0F172A] border border-slate-800 hover:border-cyan-500/40 shadow-xl transition-all duration-300 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                      isPhet
                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                        : isPdf
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}
                  >
                    {isPhet ? 'THÍ NGHIỆM ẢO PHET' : isPdf ? 'TÀI LIỆU PDF' : 'VIDEO BÀI GIẢNG'}
                  </span>

                  <span className="text-[11px] text-slate-500 font-medium">
                    {item.created_at}
                  </span>
                </div>

                <h3 className="text-base font-bold text-white leading-snug">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium truncate max-w-[140px]">
                  Tác giả: {item.author_name || 'Tổ Vật Lí'}
                </span>

                {isPhet ? (
                  <button
                    onClick={() => {
                      setSelectedPhetUrl(item.url);
                      sound.playClick();
                    }}
                    className="px-4 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500 text-cyan-400 hover:text-white border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Chạy Mô Phỏng
                  </button>
                ) : (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Mở Tài Liệu
                  </a>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Modal Upload Học Liệu Mới */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-lg p-6 sm:p-8 rounded-3xl bg-[#0F172A] border border-slate-700 shadow-2xl">
            
            <button
              onClick={() => setShowUploadModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-black text-white font-display mb-1">
              Tải Lên Học Liệu & Thí Nghiệm Mới
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Học liệu sẽ được gắn trực tiếp vào bài học Khối {selectedGrade} cho học sinh ôn tập
            </p>

            <form onSubmit={handleUpload} className="space-y-4">
              
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Tiêu đề học liệu</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Infographic Định Luật Bảo Toàn Cơ Năng"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Loại học liệu</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
                  >
                    <option value="phet">Thí nghiệm ảo PhET</option>
                    <option value="pdf">Tài liệu PDF / Word</option>
                    <option value="video">Video Bài Giảng</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">Gắn vào bài học</label>
                  <select
                    value={newLessonId}
                    onChange={(e) => setNewLessonId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
                  >
                    {LESSONS_DATA.filter(l => l.grade === selectedGrade).map(l => (
                      <option key={l.id} value={l.id}>
                        Bài {l.lesson_number}: {l.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Đường dẫn URL / Link tài liệu</label>
                <input
                  type="url"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://phet.colorado.edu/... hoặc link Drive / PDF"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Mô tả tóm tắt</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Ghi chú hướng dẫn học sinh thực hiện thí nghiệm ảo..."
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 transition-all mt-2"
              >
                Lưu Học Liệu Vào Hệ Thống
              </button>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
