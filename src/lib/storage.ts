import { Student, DashboardStats } from '@/types/student';

const STUDENTS_KEY = 'abhyasika_students';
const AUTH_KEY = 'abhyasika_auth';
const ADMIN_PASSWORD = 'SSAPA';

// Authentication
export const login = (password: string): boolean => {
  if (password === ADMIN_PASSWORD) {
    localStorage.setItem(AUTH_KEY, 'true');
    return true;
  }
  return false;
};

export const logout = (): void => {
  localStorage.removeItem(AUTH_KEY);
};

export const isAuthenticated = (): boolean => {
  return localStorage.getItem(AUTH_KEY) === 'true';
};

// Student CRUD Operations
export const getStudents = (): Student[] => {
  try {
    const data = localStorage.getItem(STUDENTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveStudents = (students: Student[]): void => {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
};

export const addStudent = (studentData: Omit<Student, 'id' | 'balance' | 'closingDate' | 'createdAt' | 'updatedAt'>): Student => {
  const students = getStudents();
  
  const balance = studentData.totalFees - studentData.paidFees;
  const entryDate = new Date(studentData.entryDate);
  const closingDate = new Date(entryDate);
  closingDate.setMonth(closingDate.getMonth() + studentData.monthsJoined);
  
  const newStudent: Student = {
    ...studentData,
    id: generateId(),
    balance,
    closingDate: closingDate.toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  students.push(newStudent);
  saveStudents(students);
  return newStudent;
};

export const updateStudent = (id: string, updates: Partial<Omit<Student, 'id' | 'createdAt'>>): Student | null => {
  const students = getStudents();
  const index = students.findIndex(s => s.id === id);
  
  if (index === -1) return null;
  
  const student = students[index];
  const updatedStudent = { ...student, ...updates, updatedAt: new Date().toISOString() };
  
  // Recalculate balance if fees changed
  if (updates.totalFees !== undefined || updates.paidFees !== undefined) {
    updatedStudent.balance = updatedStudent.totalFees - updatedStudent.paidFees;
  }
  
  // Recalculate closing date if entry date or months changed
  if (updates.entryDate !== undefined || updates.monthsJoined !== undefined) {
    const entryDate = new Date(updatedStudent.entryDate);
    const closingDate = new Date(entryDate);
    closingDate.setMonth(closingDate.getMonth() + updatedStudent.monthsJoined);
    updatedStudent.closingDate = closingDate.toISOString().split('T')[0];
  }
  
  students[index] = updatedStudent;
  saveStudents(students);
  return updatedStudent;
};

export const deleteStudent = (id: string): boolean => {
  const students = getStudents();
  const filtered = students.filter(s => s.id !== id);
  
  if (filtered.length === students.length) return false;
  
  saveStudents(filtered);
  return true;
};

export const getStudentById = (id: string): Student | null => {
  const students = getStudents();
  return students.find(s => s.id === id) || null;
};

// Dashboard Stats
export const getDashboardStats = (): DashboardStats => {
  const students = getStudents();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const totalStudents = students.length;
  const totalFeesCollected = students.reduce((sum, s) => sum + s.paidFees, 0);
  const totalPendingBalance = students.reduce((sum, s) => sum + s.balance, 0);
  
  const expiredCount = students.filter(s => {
    const closingDate = new Date(s.closingDate);
    closingDate.setHours(0, 0, 0, 0);
    return closingDate < today;
  }).length;
  
  const pendingFeesCount = students.filter(s => s.balance > 0).length;
  
  return {
    totalStudents,
    totalFeesCollected,
    totalPendingBalance,
    expiredCount,
    pendingFeesCount,
  };
};

// Export/Import
export const exportData = (): string => {
  const students = getStudents();
  return JSON.stringify(students, null, 2);
};

export const importData = (jsonString: string): boolean => {
  try {
    const students = JSON.parse(jsonString);
    if (!Array.isArray(students)) return false;
    saveStudents(students);
    return true;
  } catch {
    return false;
  }
};

// Utility
const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Check student status
export const isExpired = (student: Student): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const closingDate = new Date(student.closingDate);
  closingDate.setHours(0, 0, 0, 0);
  return closingDate < today;
};

export const hasPendingFees = (student: Student): boolean => {
  return student.balance > 0;
};
