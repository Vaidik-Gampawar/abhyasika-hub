import { Student } from '@/types/student';
import { isExpired, hasPendingFees } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Edit2, Trash2, AlertTriangle, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface StudentTableProps {
  students: Student[];
  onEdit: (student: Student) => void;
  onDelete: (id: string) => void;
}

const StudentTable = ({ students, onEdit, onDelete }: StudentTableProps) => {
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
            {students.map((student, index) => {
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
  );
};

export default StudentTable;
