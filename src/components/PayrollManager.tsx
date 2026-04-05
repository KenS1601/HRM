import React from 'react';
import { CreditCard, Download, CheckCircle2, Clock } from 'lucide-react';
import { PayrollRecord, Employee } from '../types';
import { cn, formatCurrency } from '../lib/utils';

interface PayrollManagerProps {
  payroll: PayrollRecord[];
  employees: Employee[];
  onUpdateStatus: (id: string, status: 'Paid' | 'Pending') => void;
}

export default function PayrollManager({ payroll, employees, onUpdateStatus }: PayrollManagerProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Bảng lương tháng này</h2>
        <button className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors shadow-lg shadow-purple-200 flex items-center gap-2">
          <Download className="w-4 h-4" />
          Xuất báo cáo
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-semibold">Nhân viên</th>
                <th className="px-6 py-4 font-semibold">Tháng</th>
                <th className="px-6 py-4 font-semibold">Lương cơ bản</th>
                <th className="px-6 py-4 font-semibold">Trạng thái</th>
                <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {payroll.map((record) => {
                const emp = employees.find(e => e.id === record.employeeId);
                return (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={emp?.avatar} alt={emp?.name} className="w-8 h-8 rounded-full object-cover" referrerPolicy="no-referrer" />
                        <span className="font-medium text-gray-900">{emp?.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{record.month}</td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{formatCurrency(record.amount)}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => onUpdateStatus(record.id, record.status === 'Paid' ? 'Pending' : 'Paid')}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium transition-colors",
                          record.status === 'Paid' ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-orange-100 text-orange-700 hover:bg-orange-200"
                        )}
                      >
                        {record.status}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">Chi tiết</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
