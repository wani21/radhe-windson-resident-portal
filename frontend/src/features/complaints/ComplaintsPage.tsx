import { useState, useEffect, useCallback } from 'react';
import {
  Wrench, Plus, Search, Filter, CheckCircle2, AlertCircle, Loader2,
  AlertTriangle, Clock, User, ArrowRight, X, Edit2, MessageSquare,
  Check, UserCheck, ShieldAlert,
} from 'lucide-react';
import { complaintDemoService } from '../../services/complaintDemoService';
import {
  Complaint, ComplaintCategory, ComplaintPriority, ComplaintStatus
} from '../../types/complaint';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

export const ComplaintsPage = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [inspectingComplaint, setInspectingComplaint] = useState<Complaint | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('PLUMBING');
  const [priority, setPriority] = useState<ComplaintPriority>('MEDIUM');
  const [buildingName, setBuildingName] = useState('Wing A');
  const [flatNumber, setFlatNumber] = useState('');
  const [reportedBy, setReportedBy] = useState('');

  // Timeline note state
  const [noteText, setNoteText] = useState('');
  const [assigneeName, setAssigneeName] = useState('');
  const [resolutionText, setResolutionText] = useState('');

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await complaintDemoService.getAll({
        status: statusFilter !== 'ALL' ? (statusFilter as ComplaintStatus) : undefined,
        priority: priorityFilter !== 'ALL' ? (priorityFilter as ComplaintPriority) : undefined,
        category: categoryFilter !== 'ALL' ? (categoryFilter as ComplaintCategory) : undefined,
        search: searchQuery.trim() || undefined,
      });
      setComplaints(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, categoryFilter, searchQuery]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleCreateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !flatNumber.trim() || !reportedBy.trim()) {
      setModalError('Please fill in title, description, flat number, and reporter name.');
      return;
    }
    setIsSubmitting(true);
    setModalError(null);
    try {
      await complaintDemoService.create({
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        status: 'OPEN',
        buildingName,
        flatNumber: flatNumber.trim().toUpperCase(),
        reportedBy: reportedBy.trim(),
      });
      setShowCreateModal(false);
      setTitle('');
      setDescription('');
      setFlatNumber('');
      setReportedBy('');
      setSuccessMessage('Complaint ticket registered successfully.');
      await fetchComplaints();
    } catch (err: any) {
      setModalError(err.message || 'Failed to register complaint.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (newStatus: ComplaintStatus) => {
    if (!inspectingComplaint) return;
    try {
      const updated = await complaintDemoService.updateStatus(inspectingComplaint.id, newStatus);
      setInspectingComplaint(updated);
      setSuccessMessage(`Ticket status updated to ${newStatus}.`);
      await fetchComplaints();
    } catch (err: any) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleAssignStaff = async () => {
    if (!inspectingComplaint || !assigneeName.trim()) return;
    try {
      const updated = await complaintDemoService.assign(inspectingComplaint.id, assigneeName.trim());
      setInspectingComplaint(updated);
      setAssigneeName('');
      setSuccessMessage(`Assigned ticket to ${assigneeName.trim()}.`);
      await fetchComplaints();
    } catch (err: any) {
      setError(err.message || 'Failed to assign staff.');
    }
  };

  const handleAddInternalNote = async () => {
    if (!inspectingComplaint || !noteText.trim()) return;
    try {
      const updated = await complaintDemoService.addNote(inspectingComplaint.id, noteText.trim());
      setInspectingComplaint(updated);
      setNoteText('');
      setSuccessMessage('Internal note added to activity timeline.');
      await fetchComplaints();
    } catch (err: any) {
      setError(err.message || 'Failed to add note.');
    }
  };

  const handleResolveTicket = async () => {
    if (!inspectingComplaint || !resolutionText.trim()) return;
    try {
      const updated = await complaintDemoService.resolve(inspectingComplaint.id, resolutionText.trim());
      setInspectingComplaint(updated);
      setResolutionText('');
      setSuccessMessage('Complaint marked as RESOLVED with closing remarks.');
      await fetchComplaints();
    } catch (err: any) {
      setError(err.message || 'Failed to resolve complaint.');
    }
  };

  const getPriorityBadge = (p: ComplaintPriority) => {
    switch (p) {
      case 'CRITICAL':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'HIGH':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'MEDIUM':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getStatusBadge = (s: ComplaintStatus) => {
    switch (s) {
      case 'OPEN':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'ASSIGNED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'IN_PROGRESS':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'ON_HOLD':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'RESOLVED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'CLOSED':
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  // Metrics
  const totalTickets = complaints.length;
  const openTickets = complaints.filter((c) => c.status === 'OPEN').length;
  const inProgressTickets = complaints.filter((c) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED').length;
  const resolvedTickets = complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;
  const criticalTickets = complaints.filter((c) => c.priority === 'CRITICAL').length;

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Maintenance Grievances & Work Orders</h1>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              DEMO MODE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Log society civil, electrical, plumbing, and housekeeping issues with lifecycle resolution audit
          </p>
        </div>

        <button
          onClick={() => {
            setModalError(null);
            setShowCreateModal(true);
          }}
          className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Raise Complaint Ticket</span>
        </button>
      </div>

      <DemoModeBanner
        moduleName="Complaints & Maintenance Desk"
        storageInfo="Stores grievance tickets, technician assignments, and timeline notes in browser localStorage."
        onReset={() => {
          complaintDemoService.reset();
          fetchComplaints();
          setSuccessMessage('Complaint demo records reset to initial dataset.');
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

      {/* ─── Counters Strip ─── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-400">Total Logged</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalTickets}</p>
          <p className="text-[10px] text-slate-400 mt-0.5">All reported issues</p>
        </div>
        <div className="p-4 rounded-2xl bg-red-50/60 border border-red-200 shadow-sm">
          <p className="text-xs font-semibold text-red-700">Open Tickets</p>
          <p className="text-2xl font-bold text-red-800 mt-1">{openTickets}</p>
          <p className="text-[10px] text-red-600 mt-0.5">Pending triage</p>
        </div>
        <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 shadow-sm">
          <p className="text-xs font-semibold text-amber-700">In Progress / Assigned</p>
          <p className="text-2xl font-bold text-amber-800 mt-1">{inProgressTickets}</p>
          <p className="text-[10px] text-amber-600 mt-0.5">Technicians active</p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 shadow-sm">
          <p className="text-xs font-semibold text-emerald-700">Resolved / Closed</p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">{resolvedTickets}</p>
          <p className="text-[10px] text-emerald-600 mt-0.5">Completed works</p>
        </div>
        <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200 shadow-sm col-span-2 md:col-span-1">
          <p className="text-xs font-semibold text-orange-700">Critical Priority</p>
          <p className="text-2xl font-bold text-orange-800 mt-1">{criticalTickets}</p>
          <p className="text-[10px] text-orange-600 mt-0.5">High urgency</p>
        </div>
      </div>

      {/* ─── Search & Multi-Filter Bar ─── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-3 items-center justify-between">
        <div className="relative w-full lg:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search tickets by title, reporter, flat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Categories</option>
            <option value="PLUMBING">Plumbing</option>
            <option value="ELECTRICAL">Electrical</option>
            <option value="LIFT">Elevator / Lift</option>
            <option value="HOUSEKEEPING">Housekeeping</option>
            <option value="SECURITY">Security</option>
            <option value="PARKING">Parking</option>
            <option value="NOISE">Noise Disturbance</option>
            <option value="WATER_SUPPLY">Water Supply</option>
            <option value="OTHER">Other</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <span className="text-xs text-slate-400 font-mono ml-auto">
            {complaints.length} tickets
          </span>
        </div>
      </div>

      {/* ─── Complaints List Table ─── */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 text-accent-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Scanning ticket queue...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No active complaints found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            All society maintenance tickets are cleared or match your current filter.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="py-3 px-5">Ticket / Title</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">Location / Unit</th>
                  <th className="py-3 px-5">Reporter</th>
                  <th className="py-3 px-5">Priority</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {complaints.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setInspectingComplaint(c)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-5 max-w-[260px]">
                      <div className="font-bold text-slate-900 truncate">{c.title}</div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{c.description}</p>
                    </td>

                    <td className="py-3.5 px-5">
                      <span className="inline-block text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                        {c.category}
                      </span>
                    </td>

                    <td className="py-3.5 px-5">
                      <div className="font-mono font-bold text-slate-900">{c.flatNumber}</div>
                      <div className="text-[11px] text-slate-400">{c.buildingName}</div>
                    </td>

                    <td className="py-3.5 px-5 text-slate-700 font-medium">
                      {c.reportedBy}
                    </td>

                    <td className="py-3.5 px-5">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getPriorityBadge(c.priority)}`}>
                        {c.priority}
                      </span>
                    </td>

                    <td className="py-3.5 px-5">
                      <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(c.status)}`}>
                        {c.status.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => setInspectingComplaint(c)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-accent-700 hover:bg-slate-100 font-semibold text-xs flex items-center gap-1 ml-auto"
                      >
                        <span>Manage</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── Modal: Raise Complaint Ticket ─── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-dialog border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">Raise Society Maintenance Ticket</h3>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateComplaint} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Lift noise in Wing C, Pipe seepage in B-302"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Description *</label>
                <textarea
                  rows={3}
                  placeholder="Describe the nature of the issue, severity, and any observed hazards..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                    className="form-input text-xs"
                  >
                    <option value="PLUMBING">Plumbing</option>
                    <option value="ELECTRICAL">Electrical</option>
                    <option value="LIFT">Lift / Elevator</option>
                    <option value="HOUSEKEEPING">Housekeeping</option>
                    <option value="SECURITY">Security</option>
                    <option value="PARKING">Parking</option>
                    <option value="WATER_SUPPLY">Water Supply</option>
                    <option value="NOISE">Noise Disturbance</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority Level *</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                    className="form-input text-xs"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical (Immediate Hazard)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Building Wing *</label>
                  <select
                    value={buildingName}
                    onChange={(e) => setBuildingName(e.target.value)}
                    className="form-input text-xs"
                  >
                    <option value="Wing A">Wing A</option>
                    <option value="Wing B">Wing B</option>
                    <option value="Wing C">Wing C</option>
                    <option value="Wing D">Wing D</option>
                    <option value="Common Area">Common Society Area</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Flat / Location *</label>
                  <input
                    type="text"
                    placeholder="e.g. A-302 or Common Area"
                    value={flatNumber}
                    onChange={(e) => setFlatNumber(e.target.value.toUpperCase())}
                    className="form-input text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reported By *</label>
                <input
                  type="text"
                  placeholder="Resident or staff member name"
                  value={reportedBy}
                  onChange={(e) => setReportedBy(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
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
                  <span>Submit Ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Drawer: Complaint Lifecycle & Timeline ─── */}
      {inspectingComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-dialog border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getPriorityBadge(inspectingComplaint.priority)}`}>
                    {inspectingComplaint.priority}
                  </span>
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(inspectingComplaint.status)}`}>
                    {inspectingComplaint.status.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-mono text-slate-400">ID: {inspectingComplaint.id}</span>
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-1">
                  {inspectingComplaint.title}
                </h2>
              </div>
              <button
                onClick={() => setInspectingComplaint(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Overview Details */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                <p className="text-slate-700 leading-relaxed">{inspectingComplaint.description}</p>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/60 text-slate-500">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Location:</span>
                    <span className="font-bold text-slate-800">{inspectingComplaint.buildingName} • {inspectingComplaint.flatNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Reported By:</span>
                    <span className="font-bold text-slate-800">{inspectingComplaint.reportedBy}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Assigned Staff:</span>
                    <span className="font-bold text-slate-800">{inspectingComplaint.assignedTo || 'Unassigned'}</span>
                  </div>
                </div>
              </div>

              {/* Status Action Controls */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Update Ticket Lifecycle Status
                </h3>
                <div className="flex items-center gap-2 flex-wrap">
                  {(['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CLOSED'] as ComplaintStatus[]).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                        inspectingComplaint.status === st
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Assign Staff Panel */}
              <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Dispatch & Assign Technician / Vendor
                </h3>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Bharat Kumar (Plumbing AMC), Prakash Electricals"
                    value={assigneeName}
                    onChange={(e) => setAssigneeName(e.target.value)}
                    className="form-input text-xs"
                  />
                  <button
                    onClick={handleAssignStaff}
                    disabled={!assigneeName.trim()}
                    className="btn-secondary text-xs py-2 px-3.5 whitespace-nowrap"
                  >
                    Assign Staff
                  </button>
                </div>
              </div>

              {/* Resolution Notes (If resolving) */}
              {inspectingComplaint.status !== 'RESOLVED' && inspectingComplaint.status !== 'CLOSED' && (
                <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                  <h3 className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                    Final Resolution Remarks
                  </h3>
                  <textarea
                    rows={2}
                    placeholder="Enter closing notes (e.g. Pipe joint replaced, tested water pressure, resident signed off)..."
                    value={resolutionText}
                    onChange={(e) => setResolutionText(e.target.value)}
                    className="form-input text-xs bg-white"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handleResolveTicket}
                      disabled={!resolutionText.trim()}
                      className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm disabled:opacity-50"
                    >
                      Mark Ticket as Resolved
                    </button>
                  </div>
                </div>
              )}

              {/* Resolution Notes Display (If already resolved) */}
              {inspectingComplaint.resolutionNotes && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  <p className="font-bold mb-1">Resolution Summary:</p>
                  <p>{inspectingComplaint.resolutionNotes}</p>
                </div>
              )}

              {/* Activity Timeline */}
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                  Resolution Audit Trail & Timeline
                </h3>
                <div className="space-y-3">
                  {inspectingComplaint.activity.map((act) => (
                    <div key={act.id} className="flex items-start gap-3 text-xs">
                      <div className="w-2 h-2 rounded-full bg-accent-500 mt-1.5 flex-shrink-0" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">{act.action}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(act.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">By {act.by}</p>
                        {act.note && (
                          <p className="text-[11px] text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-200/50 mt-1">
                            {act.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Internal Note */}
                <div className="mt-4 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Add an internal progress note to timeline..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="form-input text-xs"
                  />
                  <button
                    onClick={handleAddInternalNote}
                    disabled={!noteText.trim()}
                    className="btn-secondary text-xs py-2 px-3.5 whitespace-nowrap"
                  >
                    Post Note
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between">
              <span className="text-xs text-slate-400">Society Facility Helpdesk</span>
              <button
                onClick={() => setInspectingComplaint(null)}
                className="btn-secondary text-xs py-1.5 px-4"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

