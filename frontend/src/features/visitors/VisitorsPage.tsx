import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck, Plus, Search, CheckCircle2, AlertCircle, Loader2,
  X, LogIn, LogOut, Check, Trash2, RefreshCw, Phone, MapPin,
} from 'lucide-react';
import { visitorDemoService } from '../../services/visitorDemoService';
import { Visitor, VisitStatus } from '../../types/visitor';

export const VisitorsPage = () => {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Check-in form state
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [purposeOfVisit, setPurposeOfVisit] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [flatNumber, setFlatNumber] = useState('');
  const [visitingResident, setVisitingResident] = useState('');

  const fetchVisitors = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await visitorDemoService.getVisitors({
        status: statusFilter !== 'ALL' ? (statusFilter as VisitStatus) : undefined,
        search: searchQuery.trim() || undefined,
      });
      setVisitors(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load visitors.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !contactNumber.trim() || !purposeOfVisit.trim() || !visitingResident.trim()) {
      setModalError('Please fill all required fields.');
      return;
    }
    setIsActionLoading(true);
    setModalError(null);
    try {
      await visitorDemoService.checkIn({
        fullName: fullName.trim(),
        contactNumber: contactNumber.trim(),
        purposeOfVisit: purposeOfVisit.trim(),
        buildingName: buildingName.trim() || 'Main Gate',
        flatNumber: flatNumber.trim() || 'N/A',
        visitingResident: visitingResident.trim(),
      });
      setShowCheckInModal(false);
      setFullName(''); setContactNumber(''); setPurposeOfVisit('');
      setBuildingName(''); setFlatNumber(''); setVisitingResident('');
      setSuccessMessage(`Visitor ${fullName.trim()} checked in successfully.`);
      await fetchVisitors();
    } catch (err: any) {
      setModalError(err.message || 'Failed to check in visitor.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCheckOut = async (visitor: Visitor) => {
    try {
      await visitorDemoService.checkOut(visitor.id);
      setSuccessMessage(`Visitor ${visitor.fullName} checked out.`);
      await fetchVisitors();
    } catch (err: any) {
      setError(err.message || 'Failed to check out visitor.');
    }
  };

  const handleApprove = async (visitor: Visitor) => {
    try {
      await visitorDemoService.approveEntry(visitor.id);
      setSuccessMessage(`Entry approved for ${visitor.fullName}.`);
      await fetchVisitors();
    } catch (err: any) {
      setError(err.message || 'Failed to approve visitor.');
    }
  };

  const handleDelete = async (visitor: Visitor) => {
    if (!window.confirm(`Remove visitor record for ${visitor.fullName}?`)) return;
    try {
      await visitorDemoService.deleteVisitor(visitor.id);
      setSuccessMessage('Visitor record removed.');
      await fetchVisitors();
    } catch (err: any) {
      setError(err.message || 'Failed to remove visitor.');
    }
  };

  const handleResetDemo = () => {
    if (!window.confirm('Reset all demo visitor data to defaults?')) return;
    visitorDemoService.resetDemoData();
    setSuccessMessage('Demo visitor data reset to defaults.');
    fetchVisitors();
  };

  const getStatusBadge = (status: VisitStatus) => {
    switch (status) {
      case 'CHECKED_IN':
        return { label: 'Checked In', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'CHECKED_OUT':
        return { label: 'Checked Out', cls: 'bg-slate-50 text-slate-600 border-slate-200' };
      case 'PENDING_APPROVAL':
        return { label: 'Pending', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
  };

  const formatTime = (iso: string) => {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Visitor Management</h1>
            <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-600 border border-amber-200">DEMO MODE</span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Gate desk check-in/out workflow • Local demo data</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleResetDemo} title="Reset demo data" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors">
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
          <button onClick={() => { setModalError(null); setShowCheckInModal(true); }} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors">
            <Plus className="w-4 h-4" />
            Check In Visitor
          </button>
        </div>
      </div>

      {/* Feedback */}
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

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input type="text" placeholder="Search by name, phone, resident, flat..." value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="flex items-center gap-2">
          {['ALL', 'CHECKED_IN', 'PENDING_APPROVAL', 'CHECKED_OUT'].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                statusFilter === s ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}>
              {s === 'ALL' ? 'All' : s === 'CHECKED_IN' ? 'Active' : s === 'PENDING_APPROVAL' ? 'Pending' : 'Closed'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center">
          <Loader2 className="w-7 h-7 text-blue-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500">Loading visitors...</p>
        </div>
      ) : visitors.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center">
          <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No visitors found</h3>
          <p className="text-xs text-slate-500 mt-1">No visitor records match your filters.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="py-3 px-4">Visitor</th>
                  <th className="py-3 px-4">Purpose</th>
                  <th className="py-3 px-4">Visiting</th>
                  <th className="py-3 px-4">Check In</th>
                  <th className="py-3 px-4">Check Out</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {visitors.map((v) => {
                  const badge = getStatusBadge(v.status);
                  return (
                    <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{v.fullName}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Phone className="w-2.5 h-2.5" /> {v.contactNumber}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-[160px] truncate">{v.purposeOfVisit}</td>
                      <td className="py-3 px-4">
                        <div className="text-slate-700 font-medium">{v.visitingResident}</div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5" /> {v.buildingName} • {v.flatNumber}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-[11px]">{formatTime(v.checkInTime)}</td>
                      <td className="py-3 px-4 text-slate-500 text-[11px]">{v.checkOutTime ? formatTime(v.checkOutTime) : '—'}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.cls}`}>{badge.label}</span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {v.status === 'PENDING_APPROVAL' && (
                            <button onClick={() => handleApprove(v)} title="Approve entry" className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors">
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {v.status === 'CHECKED_IN' && (
                            <button onClick={() => handleCheckOut(v)} title="Check out" className="p-1.5 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition-colors">
                              <LogOut className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button onClick={() => handleDelete(v)} title="Remove record" className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* Check-in modal */}
      {showCheckInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <LogIn className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">Visitor Check-In</h3>
                <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-600 border border-amber-200">DEMO</span>
              </div>
              <button onClick={() => setShowCheckInModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCheckIn} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Visitor Name *</label>
                  <input type="text" placeholder="Full name" value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Number *</label>
                  <input type="text" placeholder="+91 98765 43210" value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose of Visit *</label>
                <select value={purposeOfVisit}
                  onChange={(e) => setPurposeOfVisit(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select purpose...</option>
                  <option value="Guest — Family Visit">Guest — Family Visit</option>
                  <option value="Delivery — Package">Delivery — Package</option>
                  <option value="Delivery — Food Delivery">Delivery — Food Delivery</option>
                  <option value="Service — Maintenance">Service — Maintenance</option>
                  <option value="Service — Medical Visit">Service — Medical Visit</option>
                  <option value="Service — Internet Installation">Service — Internet Installation</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Building / Wing</label>
                  <input type="text" placeholder="e.g. Wing A" value={buildingName}
                    onChange={(e) => setBuildingName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Flat Number</label>
                  <input type="text" placeholder="e.g. A-101" value={flatNumber}
                    onChange={(e) => setFlatNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Visiting Resident *</label>
                <input type="text" placeholder="Resident name" value={visitingResident}
                  onChange={(e) => setVisitingResident(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCheckInModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" disabled={isActionLoading}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm disabled:opacity-50 flex items-center gap-1.5">
                  {isActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Check In</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
