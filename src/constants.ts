import { Employee, Attendance, LeaveRequest, PayrollRecord, Candidate } from './types';

export const MOCK_EMPLOYEES: Employee[] = [
  {
    id: 'EMP001',
    name: 'Nguyễn Văn A',
    email: 'vana@company.com',
    role: 'Software Engineer',
    department: 'IT',
    status: 'Active',
    joinDate: '2023-01-15',
    salary: 25000000,
    avatar: 'https://picsum.photos/seed/emp1/100/100'
  },
  {
    id: 'EMP002',
    name: 'Trần Thị B',
    email: 'thib@company.com',
    role: 'HR Manager',
    department: 'Human Resources',
    status: 'Active',
    joinDate: '2022-05-20',
    salary: 30000000,
    avatar: 'https://picsum.photos/seed/emp2/100/100'
  },
  {
    id: 'EMP003',
    name: 'Lê Văn C',
    email: 'vanc@company.com',
    role: 'UI/UX Designer',
    department: 'Design',
    status: 'On Leave',
    joinDate: '2023-03-10',
    salary: 22000000,
    avatar: 'https://picsum.photos/seed/emp3/100/100'
  },
  {
    id: 'EMP004',
    name: 'Phạm Thị D',
    email: 'thid@company.com',
    role: 'Marketing Lead',
    department: 'Marketing',
    status: 'Active',
    joinDate: '2021-11-01',
    salary: 28000000,
    avatar: 'https://picsum.photos/seed/emp4/100/100'
  }
];

export const MOCK_ATTENDANCE: Attendance[] = [
  { id: 'ATT001', employeeId: 'EMP001', date: '2024-03-28', checkIn: '08:30', checkOut: '17:30', status: 'Present' },
  { id: 'ATT002', employeeId: 'EMP002', date: '2024-03-28', checkIn: '08:45', checkOut: '17:45', status: 'Present' },
  { id: 'ATT003', employeeId: 'EMP004', date: '2024-03-28', checkIn: '09:15', checkOut: '18:15', status: 'Late' }
];

export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'LR001',
    employeeId: 'EMP003',
    type: 'Annual',
    startDate: '2024-03-25',
    endDate: '2024-03-30',
    status: 'Approved',
    reason: 'Family vacation'
  },
  {
    id: 'LR002',
    employeeId: 'EMP001',
    type: 'Sick',
    startDate: '2024-04-05',
    endDate: '2024-04-06',
    status: 'Pending',
    reason: 'Medical checkup'
  }
];

export const MOCK_PAYROLL: PayrollRecord[] = [
  { id: 'PR001', employeeId: 'EMP001', month: 'March 2024', amount: 25000000, status: 'Paid' },
  { id: 'PR002', employeeId: 'EMP002', month: 'March 2024', amount: 30000000, status: 'Paid' },
  { id: 'PR003', employeeId: 'EMP003', month: 'March 2024', amount: 22000000, status: 'Pending' }
];

export const MOCK_CANDIDATES: Candidate[] = [
  { id: 'CAN001', name: 'Trần Văn X', email: 'vanx@gmail.com', position: 'Backend Developer', status: 'Interviewing', appliedDate: '2024-03-20' },
  { id: 'CAN002', name: 'Lê Thị Y', email: 'thiy@gmail.com', position: 'HR Specialist', status: 'Applied', appliedDate: '2024-03-25' },
];
