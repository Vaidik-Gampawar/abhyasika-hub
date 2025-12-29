import { useState, useEffect } from 'react';
import { Student, DashboardStats } from '@/types/student';
import { getStudents, getDashboardStats, deleteStudent, logout, exportData, importData } from '@/lib/storage';
import StatCard from './StatCard';
import StudentTable from './StudentTable';
import StudentForm from './StudentForm';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, 
  Users, 
  IndianRupee, 
  AlertTriangle, 
  Clock, 
  Plus, 
  LogOut,
  Download,
  Upload,
  Search,
  RefreshCw
} from 'lucide-react';
import { Input } from './ui/input';
import { toast } from 'sonner';

interface DashboardProps {
  onLogout: () => void;
}

const Dashboard = ({ onLogout }: DashboardProps) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalFeesCollected: 0,
    totalPendingBalance: 0,
    expiredCount: 0,
    pendingFeesCount: 0,
  });
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = () => {
    const studentData = getStudents();
    setStudents(studentData);
    setStats(getDashboardStats());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = () => {
    logout();
    onLogout();
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      deleteStudent(id);
      loadData();
      toast.success('Student deleted successfully');
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingStudent(null);
  };

  const handleFormSave = () => {
    loadData();
    toast.success(editingStudent ? 'Student updated successfully' : 'Student added successfully');
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abhyasika-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported successfully');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          if (importData(content)) {
            loadData();
            toast.success('Data imported successfully');
          } else {
            toast.error('Invalid file format');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.mobile.includes(searchQuery) ||
    student.seatNumber?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Abhyasika</h1>
                <p className="text-xs text-muted-foreground">Study Room Manager</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="ghost" size="sm" onClick={handleImport}>
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            icon={Users}
            variant="default"
          />
          <StatCard
            title="Fees Collected"
            value={formatCurrency(stats.totalFeesCollected)}
            icon={IndianRupee}
            variant="success"
          />
          <StatCard
            title="Pending Balance"
            value={formatCurrency(stats.totalPendingBalance)}
            icon={AlertTriangle}
            variant={stats.totalPendingBalance > 0 ? 'warning' : 'success'}
            subtitle={`${stats.pendingFeesCount} student${stats.pendingFeesCount !== 1 ? 's' : ''} with pending fees`}
          />
          <StatCard
            title="Expired Entries"
            value={stats.expiredCount}
            icon={Clock}
            variant={stats.expiredCount > 0 ? 'danger' : 'success'}
            subtitle="Crossed closing date"
          />
        </div>

        {/* Students Section */}
        <div className="space-y-4">
          {/* Actions Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Students</h2>
              <p className="text-sm text-muted-foreground">
                Manage all student entries and fees
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10"
                />
              </div>
              <Button variant="ghost" size="icon" onClick={loadData}>
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </div>
          </div>

          {/* Table */}
          <StudentTable
            students={filteredStudents}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </div>
      </main>

      {/* Form Modal */}
      {showForm && (
        <StudentForm
          student={editingStudent}
          onClose={handleFormClose}
          onSave={handleFormSave}
        />
      )}
    </div>
  );
};

export default Dashboard;
