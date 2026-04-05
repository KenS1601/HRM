import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  LayoutDashboard, 
  Calendar, 
  Clock, 
  CreditCard, 
  Menu, 
  X, 
  ChevronRight,
  LogOut,
  Briefcase,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Employee, Attendance, LeaveRequest, PayrollRecord, Candidate } from './types';
import { cn } from './lib/utils';
import { employeeApi, attendanceApi, leaveApi, payrollApi, candidateApi } from './api';

// Components
import Dashboard from './components/Dashboard';
import EmployeeList from './components/EmployeeList';
import AttendanceManager from './components/AttendanceManager';
import LeaveManager from './components/LeaveManager';
import PayrollManager from './components/PayrollManager';
import RecruitmentManager from './components/RecruitmentManager';

type Tab = 'dashboard' | 'employees' | 'attendance' | 'leave' | 'payroll' | 'recruitment';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [serverOnline, setServerOnline] = useState(false);

  // State Management
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);

  // Fetch all data from API
  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      const [emps, att, leave, pay, cands] = await Promise.all([
        employeeApi.getAll(),
        attendanceApi.getAll(),
        leaveApi.getAll(),
        payrollApi.getAll(),
        candidateApi.getAll(),
      ]);
      setEmployees(Array.isArray(emps) ? emps : []);
      setAttendance(Array.isArray(att) ? att : []);
      setLeaveRequests(Array.isArray(leave) ? leave : []);
      setPayroll(Array.isArray(pay) ? pay : []);
      setCandidates(Array.isArray(cands) ? cands : []);
      setServerOnline(true);
    } catch (err) {
      console.error('Không thể kết nối server:', err);
      setServerOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // ─── Employee CRUD ────────────────────────────────────────
  const handleAddEmployee = async (emp: Employee) => {
    await employeeApi.create(emp);
    setEmployees(prev => [emp, ...prev]);
  };

  const handleUpdateEmployee = async (updatedEmp: Employee) => {
    await employeeApi.update(updatedEmp.id, updatedEmp);
    setEmployees(prev => prev.map(e => e.id === updatedEmp.id ? updatedEmp : e));
  };

  const handleDeleteEmployee = async (id: string) => {
    await employeeApi.delete(id);
    setEmployees(prev => prev.filter(e => e.id !== id));
  };

  // ─── Candidate CRUD ───────────────────────────────────────
  const handleAddCandidate = async (can: Candidate) => {
    await candidateApi.create(can);
    setCandidates(prev => [can, ...prev]);
  };

  const handleUpdateCandidate = async (updatedCan: Candidate) => {
    await candidateApi.update(updatedCan.id, updatedCan);
    setCandidates(prev => prev.map(c => c.id === updatedCan.id ? updatedCan : c));
  };

  const handleDeleteCandidate = async (id: string) => {
    await candidateApi.delete(id);
    setCandidates(prev => prev.filter(c => c.id !== id));
  };

  // ─── Attendance ───────────────────────────────────────────
  const handleCheckIn = async (empId: string) => {
    const result = await attendanceApi.checkIn(empId);
    if (result.id) {
      const newRecord: Attendance = {
        id: result.id,
        employeeId: empId,
        date: new Date().toISOString().split('T')[0],
        checkIn: result.checkIn,
        status: 'Present'
      };
      setAttendance(prev => [newRecord, ...prev]);
    }
  };

  const handleCheckOut = async (empId: string) => {
    const result = await attendanceApi.checkOut(empId);
    if (result.checkOut) {
      const today = new Date().toISOString().split('T')[0];
      setAttendance(prev => prev.map(a =>
        (a.employeeId === empId && a.date === today)
          ? { ...a, checkOut: result.checkOut }
          : a
      ));
    }
  };

  // ─── Leave ────────────────────────────────────────────────
  const handleUpdateLeaveStatus = async (id: string, status: 'Approved' | 'Rejected') => {
    await leaveApi.updateStatus(id, status);
    setLeaveRequests(prev => prev.map(req => req.id === id ? { ...req, status } : req));
    if (status === 'Approved') {
      const req = leaveRequests.find(r => r.id === id);
      if (req) {
        setEmployees(prev => prev.map(e => e.id === req.employeeId ? { ...e, status: 'On Leave' } : e));
      }
    }
  };

  // ─── Payroll ──────────────────────────────────────────────
  const handleUpdatePayrollStatus = async (id: string, status: 'Paid' | 'Pending') => {
    await payrollApi.updateStatus(id, status);
    setPayroll(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  };

  const sidebarItems = [
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'employees', label: 'Nhân viên', icon: Users },
    { id: 'attendance', label: 'Chấm công', icon: Clock },
    { id: 'leave', label: 'Nghỉ phép', icon: Calendar },
    { id: 'payroll', label: 'Lương bổng', icon: CreditCard },
    { id: 'recruitment', label: 'Tuyển dụng', icon: Briefcase },
  ];

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-blue-200">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div className="flex items-center gap-2 text-gray-500">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm font-medium">Đang tải dữ liệu...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-gray-900">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
        !isSidebarOpen && "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">HRM Pro</h1>
          </div>

          <nav className="flex-1 px-4 space-y-1 mt-4">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as Tab)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  activeTab === item.id 
                    ? "bg-blue-50 text-blue-600 shadow-sm" 
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 transition-colors",
                  activeTab === item.id ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600"
                )} />
                <span className="font-medium">{item.label}</span>
                {activeTab === item.id && (
                  <motion.div layoutId="active-pill" className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600" />
                )}
              </button>
            ))}
          </nav>

          <div className="p-4 mt-auto border-t border-gray-100">
            <div className="p-4 bg-gray-50 rounded-2xl flex items-center gap-3">
              <img src="https://i.pravatar.cc/100?img=68" alt="Admin" className="w-10 h-10 rounded-xl object-cover" referrerPolicy="no-referrer" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">Admin User</p>
                <p className="text-xs text-gray-500 truncate">admin@hrm.pro</p>
              </div>
              <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-40">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 text-gray-500 hover:bg-gray-50 rounded-lg lg:hidden"
          >
            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <div className="flex-1 flex justify-center lg:justify-start">
            <div className="hidden lg:flex items-center gap-2 text-sm text-gray-500">
              <span>Hệ thống</span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-900 font-medium capitalize">{activeTab}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Refresh button */}
            <button
              onClick={fetchAllData}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Tải lại dữ liệu"
            >
              <Loader2 className="w-4 h-4" />
            </button>
            <div className={cn(
              "hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold",
              serverOnline 
                ? "bg-green-50 text-green-700" 
                : "bg-red-50 text-red-700"
            )}>
              <div className={cn(
                "w-2 h-2 rounded-full",
                serverOnline ? "bg-green-500 animate-pulse" : "bg-red-500"
              )} />
              {serverOnline ? 'Server trực tuyến' : 'Mất kết nối server'}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'dashboard' && <Dashboard employees={employees} payroll={payroll} />}
                {activeTab === 'employees' && (
                  <EmployeeList 
                    employees={employees} 
                    onAdd={handleAddEmployee} 
                    onUpdate={handleUpdateEmployee} 
                    onDelete={handleDeleteEmployee} 
                  />
                )}
                {activeTab === 'attendance' && (
                  <AttendanceManager 
                    attendance={attendance} 
                    employees={employees} 
                    onCheckIn={handleCheckIn} 
                    onCheckOut={handleCheckOut} 
                  />
                )}
                {activeTab === 'leave' && (
                  <LeaveManager 
                    requests={leaveRequests} 
                    employees={employees} 
                    onUpdateStatus={handleUpdateLeaveStatus} 
                  />
                )}
                {activeTab === 'payroll' && (
                  <PayrollManager 
                    payroll={payroll} 
                    employees={employees} 
                    onUpdateStatus={handleUpdatePayrollStatus} 
                  />
                )}
                {activeTab === 'recruitment' && (
                  <RecruitmentManager 
                    candidates={candidates} 
                    onAdd={handleAddCandidate} 
                    onUpdate={handleUpdateCandidate} 
                    onDelete={handleDeleteCandidate} 
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
