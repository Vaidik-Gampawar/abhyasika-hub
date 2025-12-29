import { useState, useMemo } from 'react';
import { Student } from '@/types/student';
import { isExpired, hasPendingFees } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Edit2, Trash2, AlertTriangle, Clock, ArrowUpDown, Calendar, Filter } from 'lucide-react';
import { format } from 'date-fns';

type SortOption = 'default' | 'month-asc' | 'month-desc' | 'pending-first' | 'closing-date';
type StatusFilter = 'all' | 'pending' | 'paid';

const MONTHS = [
  { value: 'all', label: 'All Months' },
  { value: '0', label: 'January' },
  { value: '1', label: 'February' },
  { value: '2', label: 'March' },
  { value: '3', label: 'April' },
  { value: '4', label: 'May' },
  { value: '5', label: 'June' },
  { value: '6', label: 'July' },
  { value: '7', label: 'August' },
  { value: '8', label: 'September' },
  { value: '9', label: 'October' },
  { value: '10', label: 'November' },
  { value: '11', label: 'December' },
];

interface StudentTableProps {
  students: Student[];
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
}

const StudentTable = ({ students, onEdit, onDelete }: StudentTableProps) => {
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const filteredAndSortedStudents = useMemo(() => {
    let result = [...students];

    // Step 1: Filter by month first
    if (selectedMonth !== 'all') {
      const monthIndex = parseInt(selectedMonth);
      result = result.filter(student => {
        const entryMonth = new Date(student.entryDate).getMonth();
        return entryMonth === monthIndex;
      });
    }

    // Step 2: Filter by status within selected month
    if (statusFilter === 'pending') {
      result = result.filter(student => student.balance > 0);
    } else if (statusFilter === 'paid') {
      result = result.filter(student => student.balance === 0);
    }

    // Step 3: Apply sorting
    switch (sortOption) {
      case 'month-asc':
        return result.sort((a, b) => {
          const monthA = new Date(a.entryDate).getMonth();
          const monthB = new Date(b.entryDate).getMonth();
          return monthA - monthB;
        });

      case 'month-desc':
        return result.sort((a, b) => {
          const monthA = new Date(a.entryDate).getMonth();
          const monthB = new Date(b.entryDate).getMonth();
          return monthB - monthA;
        });

      case 'pending-first':
        return result.sort((a, b) => {
          if (a.balance > 0 && b.balance === 0) return -1;
          if (a.balance === 0 && b.balance > 0) return 1;
          return b.balance - a.balance;
        });

      case 'closing-date':
        return result.sort((a, b) => {
          return new Date(a.closingDate).getTime() - new Date(b.closingDate).getTime();
        });

      default:
        return result;
    }
  }, [students, sortOption, selectedMonth, statusFilter]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (student: Student) => {
    const expired = isExpired(student);
    const pending = hasPendingFees(student);

    if (expired && pending) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive">
          <AlertTriangle className="w-3 h-3" />
          Expired & Pending
        </span>
      );
    }
    if (expired) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-warning/10 text-warning">
          <Clock className="w-3 h-3" />
          Expired
        </span>
      );
    }
    if (pending) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-warning/10 text-warning">
          <AlertTriangle className="w-3 h-3" />
          Pending Fees
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-success/10 text-success">
        Active
      </span>
    );
  };

  // Get stats for selected month
  const monthStats = useMemo(() => {
    if (selectedMonth === 'all') return null;
    
    const monthIndex = parseInt(selectedMonth);
    const monthStudents = students.filter(s => new Date(s.entryDate).getMonth() === monthIndex);
    const pendingCount = monthStudents.filter(s => s.balance > 0).length;
    const paidCount = monthStudents.filter(s => s.balance === 0).length;
    
    return { total: monthStudents.length, pending: pendingCount, paid: paidCount };
  }, [students, selectedMonth]);

  if (students.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border p-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No Students Yet</h3>
        <p className="text-muted-foreground">Add your first student to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter & Sort Controls */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          {/* Month Filter */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>Month:</span>
            </div>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-[160px] bg-background">
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {MONTHS.map(month => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Status Filter - Only show when month is selected */}
          {selectedMonth !== 'all' && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Filter className="w-4 h-4" />
                <span>Status:</span>
              </div>
              <div className="flex gap-1">
                <Button
                  variant={statusFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('all')}
                >
                  All ({monthStats?.total || 0})
                </Button>
                <Button
                  variant={statusFilter === 'pending' ? 'destructive' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('pending')}
                  className={statusFilter === 'pending' ? '' : 'text-destructive border-destructive/50 hover:bg-destructive/10'}
                >
                  Pending ({monthStats?.pending || 0})
                </Button>
                <Button
                  variant={statusFilter === 'paid' ? 'success' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter('paid')}
                  className={statusFilter === 'paid' ? '' : 'text-success border-success/50 hover:bg-success/10'}
                >
                  Paid ({monthStats?.paid || 0})
                </Button>
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="hidden lg:block w-px h-8 bg-border" />

          {/* Sort Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <ArrowUpDown className="w-4 h-4" />
              <span>Sort:</span>
            </div>
            <Select value={sortOption} onValueChange={(value: SortOption) => setSortOption(value)}>
              <SelectTrigger className="w-[180px] bg-background">
                <SelectValue placeholder="Select sorting" />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="default">Default Order</SelectItem>
                <SelectItem value="month-asc">Month (Jan → Dec)</SelectItem>
                <SelectItem value="month-desc">Month (Dec → Jan)</SelectItem>
                <SelectItem value="pending-first">Pending Fees First</SelectItem>
                <SelectItem value="closing-date">Closing Date (Nearest)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Month Summary */}
        {selectedMonth !== 'all' && monthStats && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-medium text-foreground">{filteredAndSortedStudents.length}</span> student{filteredAndSortedStudents.length !== 1 ? 's' : ''} for{' '}
              <span className="font-medium text-foreground">{MONTHS.find(m => m.value === selectedMonth)?.label}</span>
              {statusFilter !== 'all' && (
                <> with <span className={`font-medium ${statusFilter === 'pending' ? 'text-destructive' : 'text-success'}`}>
                  {statusFilter === 'pending' ? 'pending fees' : 'fully paid'}
                </span></>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Table */}
      {filteredAndSortedStudents.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
            <Calendar className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No Students Found</h3>
          <p className="text-muted-foreground">
            {selectedMonth !== 'all' 
              ? `No ${statusFilter !== 'all' ? (statusFilter === 'pending' ? 'pending' : 'paid') : ''} students found for ${MONTHS.find(m => m.value === selectedMonth)?.label}.`
              : 'No students match the current filters.'}
          </p>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Student</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Contact</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Seat</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-foreground">Duration</th>
                  <th className="text-right py-4 px-4 text-sm font-semibold text-foreground">Fees</th>
                  <th className="text-right py-4 px-4 text-sm font-semibold text-foreground">Paid</th>
                  <th className="text-right py-4 px-4 text-sm font-semibold text-foreground">Balance</th>
                  <th className="text-center py-4 px-4 text-sm font-semibold text-foreground">Status</th>
                  <th className="text-center py-4 px-4 text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedStudents.map((student, index) => {
                  const expired = isExpired(student);
                  const pending = hasPendingFees(student);
                  const rowClass = expired || pending 
                    ? 'bg-destructive/5 hover:bg-destructive/10' 
                    : 'hover:bg-muted/50';

                  return (
                    <tr 
                      key={student.id} 
                      className={`border-b border-border transition-colors ${rowClass}`}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-medium text-foreground">{student.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Joined: {format(new Date(student.entryDate), 'dd MMM yyyy')}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-foreground">{student.mobile}</td>
                      <td className="py-4 px-4 text-sm text-foreground">{student.seatNumber || '-'}</td>
                      <td className="py-4 px-4">
                        <div className="text-sm">
                          <p className="text-foreground">{student.monthsJoined} month{student.monthsJoined > 1 ? 's' : ''}</p>
                          <p className="text-xs text-muted-foreground">
                            Ends: {format(new Date(student.closingDate), 'dd MMM yyyy')}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-foreground text-right font-medium">
                        {formatCurrency(student.totalFees)}
                      </td>
                      <td className="py-4 px-4 text-sm text-success text-right font-medium">
                        {formatCurrency(student.paidFees)}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className={`text-sm font-bold ${student.balance > 0 ? 'text-destructive' : 'text-success'}`}>
                          {formatCurrency(student.balance)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        {getStatusBadge(student)}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEdit(student)}
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onDelete(student.id)}
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentTable;
