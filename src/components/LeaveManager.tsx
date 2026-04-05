import React from 'react';
import { Calendar, Plus, CheckCircle2, X, Clock } from 'lucide-react';
import { LeaveRequest, Employee } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface LeaveManagerProps {
  requests: LeaveRequest[];
  employees: Employee[];
  onUpdateStatus: (id: string, status: 'Approved' | 'Rejected') => void;
}

export default function LeaveManager({ requests, employees, onUpdateStatus }: LeaveManagerProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Quản lý nghỉ phép</h2>
        <button className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg shadow-blue-200">
          <Plus className="w-4 h-4" />
          Tạo đơn mới
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {requests.map(req => {
          const emp = employees.find(e => e.id === req.employeeId);
          return (
            <motion.div 
              layout
              key={req.id} 
              className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img src={emp?.avatar} alt={emp?.name} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" referrerPolicy="no-referrer" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-gray-900">{emp?.name}</p>
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] rounded-full font-medium">{req.type}</span>
                  </div>
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                    <Calendar className="w-3 h-3" />
                    {req.startDate} đến {req.endDate}
                  </p>
                  <p className="text-xs text-gray-400 mt-1 italic">"{req.reason}"</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  req.status === 'Approved' ? "bg-green-100 text-green-700" : 
                  req.status === 'Rejected' ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"
                )}>
                  {req.status}
                </span>
                {req.status === 'Pending' && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onUpdateStatus(req.id, 'Approved')}
                      className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => onUpdateStatus(req.id, 'Rejected')}
                      className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
