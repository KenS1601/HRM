import React, { useState } from 'react';
import { Search, Briefcase, Plus, Trash2, Edit2, X, Mail } from 'lucide-react';
import { Candidate } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface RecruitmentManagerProps {
  candidates: Candidate[];
  onAdd: (can: Candidate) => void;
  onUpdate: (can: Candidate) => void;
  onDelete: (id: string) => void;
}

export default function RecruitmentManager({ candidates, onAdd, onUpdate, onDelete }: RecruitmentManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);

  const filteredCandidates = candidates.filter(can => 
    can.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    can.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const canData: any = {
      id: editingCandidate?.id || `CAN${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
      name: formData.get('name'),
      email: formData.get('email'),
      position: formData.get('position'),
      status: formData.get('status'),
      appliedDate: editingCandidate?.appliedDate || new Date().toISOString().split('T')[0]
    };

    if (editingCandidate) {
      onUpdate(canData);
    } else {
      onAdd(canData);
    }
    setIsModalOpen(false);
    setEditingCandidate(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Quản lý tuyển dụng</h2>
        <button 
          onClick={() => { setEditingCandidate(null); setIsModalOpen(true); }}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-200"
        >
          <Plus className="w-4 h-4" />
          Thêm ứng viên
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCandidates.map(can => (
          <motion.div 
            layout
            key={can.id}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <Briefcase className="w-6 h-6 text-indigo-600" />
                </div>
                <span className={cn(
                  "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  can.status === 'Offered' ? "bg-green-100 text-green-700" :
                  can.status === 'Interviewing' ? "bg-blue-100 text-blue-700" :
                  can.status === 'Rejected' ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"
                )}>
                  {can.status}
                </span>
              </div>
              <h3 className="font-bold text-lg text-gray-900">{can.name}</h3>
              <p className="text-sm text-gray-600 mb-2">{can.position}</p>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Mail className="w-3 h-3" />
                {can.email}
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center">
              <span className="text-[10px] text-gray-400">Ngày ứng tuyển: {can.appliedDate}</span>
              <div className="flex gap-2">
                <button 
                  onClick={() => { setEditingCandidate(can); setIsModalOpen(true); }}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onDelete(can.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-xl font-bold">{editingCandidate ? 'Sửa ứng viên' : 'Thêm ứng viên mới'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Họ tên</label>
                  <input name="name" defaultValue={editingCandidate?.name} required className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Email</label>
                  <input name="email" type="email" defaultValue={editingCandidate?.email} required className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Vị trí</label>
                  <input name="position" defaultValue={editingCandidate?.position} required className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700">Trạng thái</label>
                  <select name="status" defaultValue={editingCandidate?.status || 'Applied'} className="w-full px-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-indigo-500">
                    <option>Applied</option>
                    <option>Interviewing</option>
                    <option>Offered</option>
                    <option>Rejected</option>
                  </select>
                </div>
                <button type="submit" className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">
                  {editingCandidate ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
