import React from 'react';
import { Clock, CheckCircle2 } from 'lucide-react';
import { Attendance, Employee } from '../types';
import { cn } from '../lib/utils';

interface AttendanceManagerProps {
  attendance: Attendance[];
  employees: Employee[];
  onCheckIn: (empId: string) => void;
  onCheckOut: (empId: string) => void;
}

export default function AttendanceManager({ attendance, employees, onCheckIn, onCheckOut }: AttendanceManagerProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Chấm công hôm nay</h2>
        <div className="text-sm text-gray-500 font-medium">
          {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map(emp => {
          const record = attendance.find(a => a.employeeId === emp.id && a.date === new Date().toISOString().split('T')[0]);
          return (
            <div key={emp.id} className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-3">
                <img src={emp.avatar} alt={emp.name} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" referrerPolicy="no-referrer" />
                <div>
                  <p className="font-bold text-gray-900">{emp.name}</p>
                  <p className="text-xs text-gray-500">{emp.department}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                <div className="space-y-1">
                  <p className="text-[10px] text-gray-400 uppercase font-bold">Trạng thái</p>
                  {record ? (
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                      record.status === 'Present' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                    )}>
                      {record.status}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Chưa check-in</span>
                  )}
                </div>
                <div className="flex gap-2">
                  {!record ? (
                    <button 
                      onClick={() => onCheckIn(emp.id)}
                      className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Check In
                    </button>
                  ) : !record.checkOut ? (
                    <button 
                      onClick={() => onCheckOut(emp.id)}
                      className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Check Out
                    </button>
                  ) : (
                    <div className="text-right">
                      <p className="text-xs font-bold text-gray-900">{record.checkIn} - {record.checkOut}</p>
                      <p className="text-[10px] text-green-600 font-bold">Hoàn thành</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
