// API service - kết nối với backend server

const BASE_URL = '/api';

// ─── Employees ───────────────────────────────────────────────
export const employeeApi = {
  getAll: () => fetch(`${BASE_URL}/employees`).then(r => r.json()),
  create: (data: any) => fetch(`${BASE_URL}/employees`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(r => r.json()),
  update: (id: string, data: any) => fetch(`${BASE_URL}/employees/${id}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(r => r.json()),
  delete: (id: string) => fetch(`${BASE_URL}/employees/${id}`, { method: 'DELETE' }).then(r => r.json()),
};

// ─── Attendance ──────────────────────────────────────────────
export const attendanceApi = {
  getAll: () => fetch(`${BASE_URL}/attendance`).then(r => r.json()),
  checkIn: (employeeId: string) => fetch(`${BASE_URL}/attendance/checkin`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employeeId })
  }).then(r => r.json()),
  checkOut: (employeeId: string) => fetch(`${BASE_URL}/attendance/checkout/${employeeId}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }
  }).then(r => r.json()),
};

// ─── Leave ───────────────────────────────────────────────────
export const leaveApi = {
  getAll: () => fetch(`${BASE_URL}/leave`).then(r => r.json()),
  create: (data: any) => fetch(`${BASE_URL}/leave`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(r => r.json()),
  updateStatus: (id: string, status: string) => fetch(`${BASE_URL}/leave/${id}/status`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status })
  }).then(r => r.json()),
  delete: (id: string) => fetch(`${BASE_URL}/leave/${id}`, { method: 'DELETE' }).then(r => r.json()),
};

// ─── Payroll ─────────────────────────────────────────────────
export const payrollApi = {
  getAll: () => fetch(`${BASE_URL}/payroll`).then(r => r.json()),
  create: (data: any) => fetch(`${BASE_URL}/payroll`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(r => r.json()),
  updateStatus: (id: string, status: string) => fetch(`${BASE_URL}/payroll/${id}/status`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status })
  }).then(r => r.json()),
  delete: (id: string) => fetch(`${BASE_URL}/payroll/${id}`, { method: 'DELETE' }).then(r => r.json()),
};

// ─── Candidates ──────────────────────────────────────────────
export const candidateApi = {
  getAll: () => fetch(`${BASE_URL}/candidates`).then(r => r.json()),
  create: (data: any) => fetch(`${BASE_URL}/candidates`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(r => r.json()),
  update: (id: string, data: any) => fetch(`${BASE_URL}/candidates/${id}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  }).then(r => r.json()),
  delete: (id: string) => fetch(`${BASE_URL}/candidates/${id}`, { method: 'DELETE' }).then(r => r.json()),
};
