export interface Student {
  id: string;
  name: string;
  mobile: string;
  seatNumber?: string;
  entryDate: string;
  monthsJoined: number;
  totalFees: number;
  paidFees: number;
  balance: number;
  closingDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalFeesCollected: number;
  totalPendingBalance: number;
  expiredCount: number;
  pendingFeesCount: number;
}
