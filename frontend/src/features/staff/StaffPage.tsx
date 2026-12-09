import { useState, useEffect, useCallback } from 'react';
import {
  Users2, Plus, Search, Filter, CheckCircle2, AlertCircle, Loader2,
  Phone, Mail, MapPin, Clock, Edit2, Trash2, X, Shield, ArrowRight,
  UserCheck, UserX,
} from 'lucide-react';
import { staffDemoService } from '../../services/staffDemoService';
import {
  Staff, StaffRole, EmploymentStatus, ShiftType
} from '../../types/staff';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

export const StaffPage = () => {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [inspectingStaff, setInspectingStaff] = useState<Staff | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form states
  const [fullName, setFullName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [role, setRole] = useState<StaffRole>('SECURITY');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [assignedBuilding, setAssignedBuilding] = useState('Main Gate 1');
  const [shift, setShift] = useState<ShiftType>('MORNING');
  const [shiftTime, setShiftTime] = useState('06:00 AM – 02:00 PM');
  const [monthlySalary, setMonthlySalary] = useState<number>(18000);
  const [emergencyContact, setEmergencyContact] = useState('');

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await staffDemoService.getAll({
        role: roleFilter !== 'ALL' ? (roleFilter as StaffRole) : undefined,
        status: statusFilter !== 'ALL' ? (statusFilter as EmploymentStatus) : undefined,
        search: searchQuery.trim() || undefined,
      });
      setStaffList(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load staff records.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter, searchQuery]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const openAddModal = () => {
    setEditingStaff(null);
    setFullName('');
    setEmployeeId(`RW-STF-${Math.floor(10 + Math.random() * 90)}`);
    setRole('SECURITY');
    setPhone('');
    setEmail('');
    setAssignedBuilding('Main Gate 1');
    setShift('MORNING');
    setShiftTime('06:00 AM – 02:00 PM');
    setMonthlySalary(18000);
    setEmergencyContact('');
    setModalError(null);
    setShowAddModal(true);
  };

  const openEditModal = (staff: Staff, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingStaff(staff);
    setFullName(staff.fullName);
    setEmployeeId(staff.employeeId);
    setRole(staff.role);
    setPhone(staff.phone);
    setEmail(staff.email || '');
    setAssignedBuilding(staff.assignedBuilding || '');
    setShift(staff.shift);
    setShiftTime(staff.shiftTime);
    setMonthlySalary(staff.monthlySalary);
    setEmergencyContact(staff.emergencyContact || '');
    setModalError(null);
    setShowAddModal(true);
  };

  const handleSubmitStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) {
      setModalError('Full name and contact phone number are required.');
      return;
    }
    setIsSubmitting(true);
    setModalError(null);
    try {
      if (editingStaff) {
        await staffDemoService.update(editingStaff.id, {
          fullName: fullName.trim(),
          role,
          phone: phone.trim(),
          email: email.trim() || undefined,
          assignedBuilding: assignedBuilding.trim(),
          shift,
          shiftTime,
          monthlySalary: Number(monthlySalary),
          emergencyContact: emergencyContact.trim() || undefined,
        });
        setSuccessMessage(`Staff record updated for ${fullName.trim()}.`);
      } else {
        await staffDemoService.create({
          fullName: fullName.trim(),
          employeeId: employeeId.trim() || `RW-${Date.now().toString(36).toUpperCase()}`,
          role,
          phone: phone.trim(),
          email: email.trim() || undefined,
          assignedBuilding: assignedBuilding.trim(),
          shift,
          shiftTime,
          monthlySalary: Number(monthlySalary),
          employmentStatus: 'ACTIVE',
          joiningDate: new Date().toISOString().split('T')[0],
          emergencyContact: emergencyContact.trim() || undefined,
        });
        setSuccessMessage(`New staff member ${fullName.trim()} registered.`);
      }
      setShowAddModal(false);
      await fetchStaff();
    } catch (err: any) {
      setModalError(err.message || 'Operation failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (staff: Staff, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const newStatus: EmploymentStatus = staff.employmentStatus === 'ACTIVE' ? 'ON_LEAVE' : 'ACTIVE';
    try {
      await staffDemoService.updateStatus(staff.id, newStatus);
      setSuccessMessage(`Status for ${staff.fullName} set to ${newStatus}.`);
      if (inspectingStaff && inspectingStaff.id === staff.id) {
        setInspectingStaff({ ...inspectingStaff, employmentStatus: newStatus });
      }
      await fetchStaff();
    } catch (err: any) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleDeleteStaff = async (id: string, name: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Archive staff member record for ${name}?`)) return;
    try {
      await staffDemoService.delete(id);
      setSuccessMessage(`Staff record for ${name} removed.`);
      if (inspectingStaff && inspectingStaff.id === id) setInspectingStaff(null);
      await fetchStaff();
    } catch (err: any) {
      setError(err.message || 'Failed to delete staff member.');
    }
  };

  const getRoleBadge = (r: StaffRole) => {
    switch (r) {
      case 'SECURITY':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'SOCIETY_MANAGER':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'ELECTRICIAN':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'PLUMBER':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'HOUSEKEEPING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'GARDENING':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Society Staff & Security Workforce</h1>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              DEMO MODE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Security guards, technical technicians, housekeeping supervisors, shifts, and post allocations
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard Staff Member</span>
        </button>
      </div>

      <DemoModeBanner
        moduleName="Staff Personnel Directory"
        storageInfo="Stores security shifts, roles, emergency contacts, and compensation in browser storage."
        onReset={() => {
          staffDemoService.reset();
          fetchStaff();
          setSuccessMessage('Staff database reset to default society personnel roster.');
        }}
      />

      {/* Feedback Alerts */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ─── Search & Filters Bar ─── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search staff name, ID, phone, post..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Roles ({staffList.length})</option>
            <option value="SECURITY">Security Force</option>
            <option value="HOUSEKEEPING">Housekeeping</option>
            <option value="ELECTRICIAN">Electrician</option>
            <option value="PLUMBER">Plumber</option>
            <option value="GARDENING">Gardening</option>
            <option value="SOCIETY_MANAGER">Society Manager</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active On Duty</option>
            <option value="ON_LEAVE">On Leave</option>
          </select>

          <span className="text-xs text-slate-400 font-mono ml-auto">
            {staffList.length} staff
          </span>
        </div>
      </div>

      {/* ─── Staff Cards Grid ─── */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 text-accent-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Scanning personnel registry...</p>
        </div>
      ) : staffList.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Users2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No staff records found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            No personnel match your current filter query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {staffList.map((s) => (
            <div
              key={s.id}
              onClick={() => setInspectingStaff(s)}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-card-hover hover:border-slate-300 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-800 font-bold text-sm flex items-center justify-center">
                      {s.fullName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-accent-700 transition-colors">
                        {s.fullName}
                      </h3>
                      <p className="text-[11px] font-mono text-slate-400">{s.employeeId}</p>
                    </div>
                  </div>

                  <span
                    className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRoleBadge(
                      s.role
                    )}`}
                  >
                    {s.role.replace('_', ' ')}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs p-3 rounded-xl bg-slate-50 border border-slate-200/60 my-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Assigned Post:</span>
                    <span className="font-bold text-slate-800 truncate">{s.assignedBuilding}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Duty Shift:</span>
                    <span className="font-semibold text-slate-700">{s.shift} ({s.shiftTime})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Direct Phone:</span>
                    <span className="font-mono font-semibold text-slate-800">{s.phone}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                    s.employmentStatus === 'ACTIVE' ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      s.employmentStatus === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                    }`}
                  />
                  {s.employmentStatus.replace('_', ' ')}
                </span>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={(e) => openEditModal(s, e)}
                    className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100"
                    title="Edit Staff Member"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleToggleStatus(s, e)}
                    className="p-1 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-slate-100"
                    title={s.employmentStatus === 'ACTIVE' ? 'Mark On Leave' : 'Mark Active'}
                  >
                    {s.employmentStatus === 'ACTIVE' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={(e) => handleDeleteStaff(s.id, s.fullName, e)}
                    className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-slate-100"
                    title="Archive Staff Member"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Modal: Add / Edit Staff ─── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-dialog border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users2 className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {editingStaff ? `Edit Staff: ${editingStaff.fullName}` : 'Onboard Society Staff Member'}
                </h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitStaff} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    placeholder="Staff member name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Employee ID</label>
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                    className="form-input text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role & Department *</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as StaffRole)}
                    className="form-input text-xs"
                  >
                    <option value="SECURITY">Gate Security</option>
                    <option value="HOUSEKEEPING">Housekeeping Supervisor</option>
                    <option value="ELECTRICIAN">Electrician</option>
                    <option value="PLUMBER">Plumber</option>
                    <option value="GARDENING">Gardener</option>
                    <option value="MAINTENANCE_STAFF">General Maintenance</option>
                    <option value="SOCIETY_MANAGER">Society Manager</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone *</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Post / Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Main Gate 1, Wing A, Substation"
                    value={assignedBuilding}
                    onChange={(e) => setAssignedBuilding(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Duty Shift *</label>
                  <select
                    value={shift}
                    onChange={(e) => setShift(e.target.value as ShiftType)}
                    className="form-input text-xs"
                  >
                    <option value="MORNING">Morning (06:00 AM – 02:00 PM)</option>
                    <option value="AFTERNOON">Afternoon (02:00 PM – 10:00 PM)</option>
                    <option value="NIGHT">Night (10:00 PM – 06:00 AM)</option>
                    <option value="FLEXIBLE">General Daytime (09:00 AM – 06:00 PM)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Salary (₹)</label>
                  <input
                    type="number"
                    min="5000"
                    value={monthlySalary}
                    onChange={(e) => setMonthlySalary(Number(e.target.value))}
                    className="form-input text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Emergency Contact</label>
                  <input
                    type="text"
                    placeholder="+91 98765 00000 (Spouse/Brother)"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary text-xs py-2 px-5"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  <span>{editingStaff ? 'Update Staff Member' : 'Complete Onboarding'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal: Staff Dossier ─── */}
      {inspectingStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm">Personnel Profile Dossier</h3>
              <button onClick={() => setInspectingStaff(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center">
                  {inspectingStaff.fullName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">{inspectingStaff.fullName}</h4>
                  <p className="text-xs font-mono text-slate-500">{inspectingStaff.employeeId}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-400">Role:</span>
                  <span className="font-bold text-slate-800">{inspectingStaff.role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Post Assignment:</span>
                  <span className="font-semibold text-slate-800">{inspectingStaff.assignedBuilding}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Shift Timings:</span>
                  <span className="font-semibold text-slate-800">{inspectingStaff.shiftTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Phone:</span>
                  <span className="font-mono font-bold text-slate-800">{inspectingStaff.phone}</span>
                </div>
                {inspectingStaff.emergencyContact && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Emergency Phone:</span>
                    <span className="font-mono text-slate-700">{inspectingStaff.emergencyContact}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400">Monthly Compensation:</span>
                  <span className="font-mono font-bold text-slate-900">₹{inspectingStaff.monthlySalary.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Date of Joining:</span>
                  <span className="font-mono text-slate-700">{inspectingStaff.joiningDate}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setInspectingStaff(null)}
              className="btn-primary text-xs py-2 w-full"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

