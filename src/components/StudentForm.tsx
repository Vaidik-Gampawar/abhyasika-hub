import { useState, useEffect } from 'react';
import { Student } from '@/types/student';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { addStudent, updateStudent } from '@/lib/storage';
import { X, User, Phone, Hash, Calendar, Clock, IndianRupee, FileText } from 'lucide-react';
import { format, addMonths } from 'date-fns';

interface StudentFormProps {
  student?: Student | null;
  onClose: () => void;
  onSave: () => void;
}

const StudentForm = ({ student, onClose, onSave }: StudentFormProps) => {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    seatNumber: '',
    entryDate: format(new Date(), 'yyyy-MM-dd'),
    monthsJoined: 1,
    totalFees: 0,
    paidFees: 0,
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name,
        mobile: student.mobile,
        seatNumber: student.seatNumber || '',
        entryDate: student.entryDate,
        monthsJoined: student.monthsJoined,
        totalFees: student.totalFees,
        paidFees: student.paidFees,
        notes: student.notes || '',
      });
    }
  }, [student]);

  const balance = formData.totalFees - formData.paidFees;
  const closingDate = addMonths(new Date(formData.entryDate), formData.monthsJoined);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.mobile.trim()) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobile.trim())) {
      newErrors.mobile = 'Enter valid 10-digit mobile number';
    }
    if (!formData.entryDate) {
      newErrors.entryDate = 'Entry date is required';
    }
    if (formData.monthsJoined < 1) {
      newErrors.monthsJoined = 'Minimum 1 month required';
    }
    if (formData.totalFees < 0) {
      newErrors.totalFees = 'Fees cannot be negative';
    }
    if (formData.paidFees < 0) {
      newErrors.paidFees = 'Paid amount cannot be negative';
    }
    if (formData.paidFees > formData.totalFees) {
      newErrors.paidFees = 'Paid cannot exceed total fees';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const studentData = {
      name: formData.name.trim(),
      mobile: formData.mobile.trim(),
      seatNumber: formData.seatNumber.trim() || undefined,
      entryDate: formData.entryDate,
      monthsJoined: formData.monthsJoined,
      totalFees: formData.totalFees,
      paidFees: formData.paidFees,
      notes: formData.notes.trim() || undefined,
    };

    if (student) {
      updateStudent(student.id, studentData);
    } else {
      addStudent(studentData);
    }

    onSave();
    onClose();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-card rounded-2xl shadow-elevated w-full max-w-2xl max-h-[90vh] overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {student ? 'Edit Student' : 'Add New Student'}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {student ? 'Update student information' : 'Enter student details below'}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Name */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-2">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Enter student name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="pl-12"
                />
              </div>
              {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
            </div>

            {/* Mobile */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Mobile Number *
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="10-digit number"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  className="pl-12"
                />
              </div>
              {errors.mobile && <p className="text-sm text-destructive mt-1">{errors.mobile}</p>}
            </div>

            {/* Seat Number */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Seat Number
              </label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Optional"
                  value={formData.seatNumber}
                  onChange={(e) => setFormData({ ...formData, seatNumber: e.target.value })}
                  className="pl-12"
                />
              </div>
            </div>

            {/* Entry Date */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Date of Entry *
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="date"
                  value={formData.entryDate}
                  onChange={(e) => setFormData({ ...formData, entryDate: e.target.value })}
                  className="pl-12"
                />
              </div>
              {errors.entryDate && <p className="text-sm text-destructive mt-1">{errors.entryDate}</p>}
            </div>

            {/* Months Joined */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Number of Months *
              </label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="number"
                  min="1"
                  value={formData.monthsJoined}
                  onChange={(e) => setFormData({ ...formData, monthsJoined: parseInt(e.target.value) || 1 })}
                  className="pl-12"
                />
              </div>
              {errors.monthsJoined && <p className="text-sm text-destructive mt-1">{errors.monthsJoined}</p>}
            </div>

            {/* Total Fees */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Total Fees (₹) *
              </label>
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="number"
                  min="0"
                  value={formData.totalFees}
                  onChange={(e) => setFormData({ ...formData, totalFees: parseInt(e.target.value) || 0 })}
                  className="pl-12"
                />
              </div>
              {errors.totalFees && <p className="text-sm text-destructive mt-1">{errors.totalFees}</p>}
            </div>

            {/* Paid Fees */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Fees Paid (₹)
              </label>
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="number"
                  min="0"
                  value={formData.paidFees}
                  onChange={(e) => setFormData({ ...formData, paidFees: parseInt(e.target.value) || 0 })}
                  className="pl-12"
                />
              </div>
              {errors.paidFees && <p className="text-sm text-destructive mt-1">{errors.paidFees}</p>}
            </div>

            {/* Notes */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-2">
                Notes
              </label>
              <div className="relative">
                <FileText className="absolute left-4 top-3 w-5 h-5 text-muted-foreground" />
                <textarea
                  placeholder="Any additional notes..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="flex min-h-[80px] w-full rounded-lg border-2 border-input bg-background px-4 py-2 pl-12 text-sm transition-all duration-200 placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Calculated Values */}
          <div className="mt-6 p-4 rounded-xl bg-muted/50 border border-border">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Balance Amount</p>
                <p className={`text-2xl font-bold ${balance > 0 ? 'text-destructive' : 'text-success'}`}>
                  {formatCurrency(balance)}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Closing Date</p>
                <p className="text-2xl font-bold text-foreground">
                  {format(closingDate, 'dd MMM yyyy')}
                </p>
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-border bg-muted/30">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {student ? 'Update Student' : 'Add Student'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StudentForm;
