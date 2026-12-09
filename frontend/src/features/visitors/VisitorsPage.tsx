import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck, Plus, Search, CheckCircle2, AlertCircle, Loader2,
  X, LogIn, LogOut, Check, Trash2, RefreshCw, Phone, MapPin,
  Car, QrCode, Ban, Eye, Download, Printer, Camera,
} from 'lucide-react';
import { visitorDemoService } from '../../services/visitorDemoService';
import { visitorCameraService } from '../../services/visitorCameraService';
import { Visitor, VisitStatus, VisitorCategory } from '../../types/visitor';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';
import { CameraCaptureModal } from '../../components/visitors/CameraCaptureModal';
import { VisitorPassModal } from '../../components/visitors/VisitorPassModal';

export const VisitorsPage = () => {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [inspectingVisitor, setInspectingVisitor] = useState<Visitor | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Check-in form state
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [category, setCategory] = useState<VisitorCategory>('GUEST');
  const [purposeOfVisit, setPurposeOfVisit] = useState('');
  const [buildingName, setBuildingName] = useState('Wing A');
  const [flatNumber, setFlatNumber] = useState('');
  const [visitingResident, setVisitingResident] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [accompanyingCount, setAccompanyingCount] = useState(0);

  const fetchVisitors = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await visitorDemoService.getVisitors({
        status: statusFilter !== 'ALL' ? (statusFilter as VisitStatus) : undefined,
        category: categoryFilter !== 'ALL' ? (categoryFilter as VisitorCategory) : undefined,
        search: searchQuery.trim() || undefined,
      });
      setVisitors(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load visitors.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, categoryFilter, searchQuery]);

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
      let photoId: string | null = null;
      if (capturedPhotoUrl) {
        photoId = visitorCameraService.savePhoto(capturedPhotoUrl, 'CAMERA').id;
      }
      const newV = await visitorDemoService.checkIn({
        fullName: fullName.trim(),
        contactNumber: contactNumber.trim(),
        category,
        purposeOfVisit: purposeOfVisit.trim(),
        buildingName: buildingName.trim() || 'Wing A',
        flatNumber: flatNumber.trim().toUpperCase() || 'A-101',
        visitingResident: visitingResident.trim(),
        vehicleNumber: vehicleNumber.trim().toUpperCase() || undefined,
        accompanyingCount: Number(accompanyingCount),
        photoId,
      });
      setShowCheckInModal(false);
      setCapturedPhotoUrl(null);
      setFullName('');
      setContactNumber('');
      setPurposeOfVisit('');
      setVehicleNumber('');
      setFlatNumber('');
      setVisitingResident('');
      setSuccessMessage(`Visitor pass generated (${newV.passNumber}) for ${fullName.trim()}.`);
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
      if (inspectingVisitor && inspectingVisitor.id === visitor.id) {
        setInspectingVisitor({ ...inspectingVisitor, status: 'CHECKED_OUT', checkOutTime: new Date().toISOString() });
      }
      await fetchVisitors();
    } catch (err: any) {
      setError(err.message || 'Failed to check out visitor.');
    }
  };

  const handleApprove = async (visitor: Visitor) => {
    try {
      await visitorDemoService.approveEntry(visitor.id);
      setSuccessMessage(`Entry cleared for ${visitor.fullName}.`);
      if (inspectingVisitor && inspectingVisitor.id === visitor.id) {
        setInspectingVisitor({ ...inspectingVisitor, status: 'CHECKED_IN' });
      }
      await fetchVisitors();
    } catch (err: any) {
      setError(err.message || 'Failed to approve visitor.');
    }
  };

  const handleReject = async (visitor: Visitor) => {
    try {
      await visitorDemoService.rejectEntry(visitor.id);
      setSuccessMessage(`Entry rejected for ${visitor.fullName}.`);
      if (inspectingVisitor && inspectingVisitor.id === visitor.id) {
        setInspectingVisitor({ ...inspectingVisitor, status: 'REJECTED' });
      }
      await fetchVisitors();
    } catch (err: any) {
      setError(err.message || 'Failed to reject visitor.');
    }
  };

  const handleDelete = async (visitor: Visitor) => {
    if (!window.confirm(`Remove visitor record for ${visitor.fullName}?`)) return;
    try {
      await visitorDemoService.deleteVisitor(visitor.id);
      setSuccessMessage('Visitor record removed.');
      if (inspectingVisitor && inspectingVisitor.id === visitor.id) {
        setInspectingVisitor(null);
      }
      await fetchVisitors();
    } catch (err: any) {
      setError(err.message || 'Failed to remove visitor.');
    }
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Pass Number,Full Name,Contact Number,Category,Building,Flat,Visiting Resident,Vehicle Number,Status,Check In,Check Out\n' +
      visitors
        .map(
          (v) =>
            `"${v.passNumber || ''}","${v.fullName}","${v.contactNumber}","${v.category || 'OTHER'}","${v.buildingName}","${v.flatNumber}","${v.visitingResident}","${v.vehicleNumber || 'None'}","${v.status}","${v.checkInTime}","${v.checkOutTime || ''}"`
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Visitor_Gate_Log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: VisitStatus) => {
    switch (status) {
      case 'CHECKED_IN':
        return { label: 'Inside Premises', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'CHECKED_OUT':
        return { label: 'Checked Out', cls: 'bg-slate-50 text-slate-600 border-slate-200' };
      case 'PENDING_APPROVAL':
        return { label: 'Pending Approval', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'EXPECTED':
        return { label: 'Expected Today', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'REJECTED':
        return { label: 'Rejected', cls: 'bg-red-50 text-red-700 border-red-200' };
      default:
        return { label: status, cls: 'bg-slate-50 text-slate-600 border-slate-200' };
    }
  };

  const formatTime = (iso: string) => {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Visitor Management & Logbook</h1>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              DEMO MODE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Gate desk entry/exit tracking, visitor verification, and visitor pass archives
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
            title="Download CSV report"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => {
              setModalError(null);
              setShowCheckInModal(true);
            }}
            className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Check In Visitor</span>
          </button>
        </div>
      </div>

      <DemoModeBanner
        moduleName="Visitor Management Ledger"
        storageInfo="Stores gate check-ins, visitor passes, and timestamps in browser localStorage."
        onReset={() => {
          visitorDemoService.resetDemoData();
          fetchVisitors();
          setSuccessMessage('Visitor data reset to original demo records.');
        }}
      />

      {/* Feedback Messages */}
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

      {/* ─── Search & Filters ─── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search visitor, phone, plate, resident..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Categories</option>
            <option value="GUEST">Guests</option>
            <option value="DELIVERY">Delivery</option>
            <option value="SERVICE">Service</option>
            <option value="CAB">Cab</option>
            <option value="OTHER">Other</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="CHECKED_IN">Inside Society</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="EXPECTED">Expected</option>
            <option value="CHECKED_OUT">Checked Out</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <span className="text-xs text-slate-400 font-mono ml-auto">
            {visitors.length} records
          </span>
        </div>
      </div>

      {/* ─── Visitor Directory Table ─── */}
      {isLoading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 text-accent-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Scanning visitor registry...</p>
        </div>
      ) : visitors.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No visitor records</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            No gate access records matched your current query.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="py-3 px-5">Visitor / Pass</th>
                  <th className="py-3 px-5">Category & Purpose</th>
                  <th className="py-3 px-5">Host Resident & Unit</th>
                  <th className="py-3 px-5">Check In</th>
                  <th className="py-3 px-5">Check Out</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Gate Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {visitors.map((v) => {
                  const badge = getStatusBadge(v.status);
                  const photoUrl = visitorCameraService.getPhotoDataUrl(v.photoId);
                  return (
                    <tr
                      key={v.id}
                      onClick={() => setInspectingVisitor(v)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          {photoUrl ? (
                            <img src={photoUrl} alt={v.fullName} className="w-9 h-9 rounded-lg object-cover border border-slate-200 flex-shrink-0" />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center flex-shrink-0">
                              <Camera className="w-4 h-4" />
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-slate-900">{v.fullName}</div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                              <Phone className="w-3 h-3 text-slate-400" />
                              <span>{v.contactNumber}</span>
                              {v.passNumber && (
                                <span className="font-mono text-slate-400 font-semibold">
                                  • {v.passNumber}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        <div className="text-slate-800 font-medium truncate max-w-[200px]">
                          {v.purposeOfVisit}
                        </div>
                        {v.category && (
                          <span className="inline-block text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded mt-0.5">
                            {v.category}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-5">
                        <div className="text-slate-800 font-semibold">{v.visitingResident}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {v.buildingName} • {v.flatNumber}
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-slate-600 font-mono text-[11px]">
                        {formatTime(v.checkInTime)}
                      </td>

                      <td className="py-3.5 px-5 text-slate-500 font-mono text-[11px]">
                        {v.checkOutTime ? formatTime(v.checkOutTime) : '—'}
                      </td>

                      <td className="py-3.5 px-5">
                        <span className={`inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 text-right">
                        <div
                          className="flex items-center justify-end gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => setInspectingVisitor(v)}
                            title="Inspect Visitor Pass & Details"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-accent-700 hover:bg-slate-100"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {v.status === 'PENDING_APPROVAL' && (
                            <>
                              <button
                                onClick={() => handleApprove(v)}
                                title="Approve Entry"
                                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleReject(v)}
                                title="Reject Entry"
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                              >
                                <Ban className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          {v.status === 'CHECKED_IN' && (
                            <button
                              onClick={() => handleCheckOut(v)}
                              title="Check Out of Premises"
                              className="p-1.5 rounded-lg text-orange-600 hover:bg-orange-50"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(v)}
                            title="Archive Record"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-slate-100"
                          >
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

      {/* ─── Modal: Check-In Visitor ─── */}
      {showCheckInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-dialog border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <LogIn className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">Visitor Check-In & Gate Pass Registration</h3>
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

            <form onSubmit={handleCheckIn} className="space-y-3.5">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="flex items-center gap-2.5">
                  {capturedPhotoUrl ? (
                    <img src={capturedPhotoUrl} alt="Captured" className="w-10 h-10 rounded-lg object-cover border" />
                  ) : (
                    <Camera className="w-5 h-5 text-slate-400" />
                  )}
                  <span className="font-semibold text-slate-700">
                    {capturedPhotoUrl ? 'Visitor Photo Attached ✓' : 'Optional Camera Photograph'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCameraModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-navy-900 text-white font-bold flex items-center gap-1"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{capturedPhotoUrl ? 'Retake' : 'Open Camera'}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Visitor Full Name *</label>
                  <input
                    type="text"
                    placeholder="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone *</label>
                  <input
                    type="text"
                    placeholder="+91 98765 43210"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Visitor Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as VisitorCategory)}
                    className="form-input text-xs"
                  >
                    <option value="GUEST">Guest / Family</option>
                    <option value="DELIVERY">Delivery</option>
                    <option value="SERVICE">Service & Repair</option>
                    <option value="CAB">Cab</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Plate Number</label>
                  <input
                    type="text"
                    placeholder="e.g. GJ-01-AB-1234"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                    className="form-input text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose of Visit *</label>
                <input
                  type="text"
                  placeholder="e.g. Delivery, Guest visit, Electrical maintenance"
                  value={purposeOfVisit}
                  onChange={(e) => setPurposeOfVisit(e.target.value)}
                  className="form-input text-xs"
                />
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
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Flat Number *</label>
                  <input
                    type="text"
                    placeholder="e.g. A-101"
                    value={flatNumber}
                    onChange={(e) => setFlatNumber(e.target.value.toUpperCase())}
                    className="form-input text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Resident Being Visited *</label>
                  <input
                    type="text"
                    placeholder="Host resident name"
                    value={visitingResident}
                    onChange={(e) => setVisitingResident(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Accompanying Count</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={accompanyingCount}
                    onChange={(e) => setAccompanyingCount(Number(e.target.value))}
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCheckInModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isActionLoading}
                  className="btn-primary text-xs py-2 px-5"
                >
                  {isActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  <span>Generate Pass & Check In</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <VisitorPassModal visitor={inspectingVisitor} onClose={() => setInspectingVisitor(null)} />

      <CameraCaptureModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        initialPhotoUrl={capturedPhotoUrl}
        onConfirm={(url) => setCapturedPhotoUrl(url)}
      />
    </div>
  );
};
