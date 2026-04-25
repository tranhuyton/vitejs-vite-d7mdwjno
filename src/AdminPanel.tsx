import React, { useState, useEffect } from 'react';
// Gọi chiếc chìa khóa Supabase chúng ta vừa tạo
import { supabase } from './supabase';

export default function AdminPanel({ onBack }: { onBack: () => void }) {
  const [dbTests, setDbTests] = useState<any[]>([]);
  const [jsonInput, setJsonInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Vừa vào trang Admin là tự động tải danh sách đề từ Supabase
  useEffect(() => {
    fetchTestsFromCloud();
  }, []);

  const fetchTestsFromCloud = async () => {
    const { data, error } = await supabase.from('mock_tests').select('*').order('created_at', { ascending: false });
    if (data) setDbTests(data);
    if (error) console.error("Lỗi tải data:", error);
  };

  // Hàm Bắn đề thi lên Đám mây
  const handlePublish = async () => {
    try {
      const newTest = JSON.parse(jsonInput);
      if (!newTest.testId || !newTest.title) {
        alert("Lỗi: Dữ liệu bị thiếu 'testId' hoặc 'title'!");
        return;
      }
      
      setIsLoading(true);
      
      // Lệnh Insert (Thêm mới) của Supabase
      const { error } = await supabase.from('mock_tests').insert([{
        test_id: newTest.testId,
        title: newTest.title,
        type: newTest.type || 'paper',
        test_data: newTest // Lưu nguyên cục JSON vào Database
      }]);

      if (error) {
        alert("Lỗi khi tải lên Đám mây: " + error.message);
      } else {
        alert("🚀 Đã xuất bản lên Máy chủ Đám mây thành công!");
        setJsonInput('');
        fetchTestsFromCloud(); // Tải lại danh sách
      }
    } catch (e) {
      alert("Lỗi cấu trúc JSON! Vui lòng kiểm tra lại.");
    } finally {
      setIsLoading(false);
    }
  };

  // Xóa đề thi khỏi Supabase
  const handleDelete = async (id: string) => {
    if(window.confirm("Xóa vĩnh viễn đề thi này khỏi Máy chủ?")) {
      await supabase.from('mock_tests').delete().eq('id', id);
      fetchTestsFromCloud();
    }
  };

  const templateSample = `{
  "testId": "cloud_test_001",
  "title": "Mock Test: Đề thi tải từ Đám Mây",
  "type": "paper",
  "timeLimit": "20:00 phút",
  "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  "partName": "Part 1:",
  "instructions": [
    "Đề thi này được tải trực tiếp từ máy chủ Đám Mây của Supabase."
  ],
  "totalQuestions": 2,
  "questions": [
    {
      "id": 1,
      "text": "Đề thi này được lưu ở đâu?",
      "options": ["A. LocalStorage", "B. Supabase Cloud", "C. Trong file code", "D. Không biết"],
      "correctAnswer": "B. Supabase Cloud",
      "explanation": "Dữ liệu được lấy từ máy chủ Supabase ở Singapore."
    },
    {
      "id": 2,
      "text": "Việt Nam có bao nhiêu tỉnh thành?",
      "options": ["A. 61", "B. 62", "C. 63", "D. 64"],
      "correctAnswer": "C. 63",
      "explanation": "Kiến thức địa lý cơ bản."
    }
  ]
}`;

  return (
    <div className="min-h-screen bg-slate-900 p-8 font-sans text-slate-200">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <span className="text-emerald-400">☁️</span> Hệ thống Quản trị (Cloud CMS)
          </h1>
          <button onClick={onBack} className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded text-sm font-bold text-white transition">
            ⬅ Thoát về Trang chủ
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
            <h2 className="text-lg font-bold text-blue-400 mb-2">1. Upload đề thi mới</h2>
            <p className="text-sm text-slate-400 mb-4">Dán mã JSON đề thi vào đây để đẩy lên Server:</p>
            
            <textarea 
              className="w-full h-64 bg-slate-950 border border-slate-700 rounded p-4 text-emerald-400 font-mono text-sm focus:outline-none focus:border-blue-500"
              placeholder="Dán cấu trúc JSON..."
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
            />
            
            <button onClick={() => setJsonInput(templateSample)} className="text-sm text-blue-400 hover:text-blue-300 underline mt-2 mb-4 block">
              + Tải Code mẫu vào ô trên
            </button>

            <button 
              onClick={handlePublish} 
              disabled={isLoading}
              className={`w-full text-white font-bold py-3 rounded transition ${isLoading ? 'bg-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500'}`}
            >
              {isLoading ? "⏳ Đang tải lên Đám mây..." : "🚀 XUẤT BẢN LÊN CLOUD"}
            </button>
          </div>

          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-emerald-400">2. Máy chủ Supabase</h2>
              <span className="text-xs bg-emerald-900 text-emerald-300 px-2 py-1 rounded border border-emerald-700">Đã kết nối</span>
            </div>
            
            <div className="space-y-3 h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {dbTests.length === 0 ? (
                <div className="text-slate-500 italic text-center py-10 border border-dashed border-slate-700 rounded">Kho Máy chủ trống.</div>
              ) : (
                dbTests.map((test) => (
                  <div key={test.id} className="bg-slate-900 border border-slate-700 p-4 rounded flex justify-between items-center hover:border-slate-500 transition">
                    <div>
                      <h3 className="font-bold text-white text-sm">{test.title}</h3>
                      <p className="text-xs text-slate-400 mt-1">ID: {test.test_id}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleDelete(test.id)} className="bg-red-900/30 hover:bg-red-900 text-red-400 text-xs px-2 py-1.5 rounded border border-red-800 transition">Xóa</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}