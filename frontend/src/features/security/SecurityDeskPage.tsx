import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck, Plus, Search, CheckCircle2, AlertCircle, Loader2,
  X, LogIn, LogOut, Check, Phone, Car, QrCode, Clock, Ban,
  Camera, Package, ClipboardList, ShieldAlert, CheckSquare, FileWarning,
} from 'lucide-react';
import { visitorDemoService } from '../../services/visitorDemoService';
import { visitorCameraService } from '../../services/visitorCameraService';
import { deliveryService, DeliveryCategory, DeliveryPolicy, DeliveryRecord, DeliveryStatus } from '../../services/deliveryService';
import { securityOpsService, GateIncident, PatrolCheckpoint, ShiftHandover } from '../../services/securityOpsService';
import { domesticHelpService, DomesticHelpLog } from '../../services/domesticHelpService';
import { vehicleEntryService, VehicleEntry } from '../../services/vehicleEntryService';
import { residentService } from '../../services/residentService';
import { Visitor, VisitorCategory } from '../../types/visitor';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';
import { CameraCaptureModal } from '../../components/visitors/CameraCaptureModal';
import { VisitorPassModal } from '../../components/visitors/VisitorPassModal';

const FLAT_RESIDENT_MAP: Record<string, { building: string; resident: string }> = {
  'A-101': { building: 'Wing A', resident: 'Rajesh Patel' },
  'A-102': { building: 'Wing A', resident: 'Mahesh Desai' },
  'A-201': { building: 'Wing A', resident: 'Hema Iyer' },
  'A-302': { building: 'Wing A', resident: 'Ramesh Joshi' },
  'A-402': { building: 'Wing A', resident: 'Vikram Mehta' },
  'B-101': { building: 'Wing B', resident: 'Sunita Sharma' },
  'B-201': { building: 'Wing B', resident: 'Nikhil Desai' },
  'C-101': { building: 'Wing C', resident: 'Kavita Sharma' },
  'C-302': { building: 'Wing C', resident: 'Arun Chopra' },
  'D-101': { building: 'Wing D', resident: 'Dhiren Shah' },
  'D-401': { building: 'Wing D', resident: 'Rajan Mehta' },
};

type DeskSection = 'VISITORS' | 'DELIVERIES' | 'OPERATIONS';
type VisitorFilterTab = 'APPROVED' | 'PENDING' | 'EXPECTED' | 'INSIDE' | 'ALL';

export const SecurityDeskPage = ({ initialSection = 'VISITORS' }: { initialSection?: DeskSection }) => {
  const [section, setSection] = useState<DeskSection>(initialSection);
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [deliveryPolicy, setDeliveryPolicy] = useState<DeliveryPolicy>(deliveryService.getPolicy());
  const [handovers, setHandovers] = useState<ShiftHandover[]>([]);
  const [patrols, setPatrols] = useState<PatrolCheckpoint[]>([]);
  const [incidents, setIncidents] = useState<GateIncident[]>([]);
  const [domesticLogs, setDomesticLogs] = useState<DomesticHelpLog[]>([]);
  const [vehicles, setVehicles] = useState<VehicleEntry[]>([]);

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<VisitorFilterTab>('ALL');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraTarget, setCameraTarget] = useState<'VISITOR' | 'DELIVERY'>('VISITOR');
  const [selectedPass, setSelectedPass] = useState<Visitor | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingExpectedId, setEditingExpectedId] = useState<string | null>(null);

  // Visitor registration form state
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [category, setCategory] = useState<VisitorCategory>('GUEST');
  const [purposeOfVisit, setPurposeOfVisit] = useState('');
  const [buildingName, setBuildingName] = useState('Wing A');
  const [flatNumber, setFlatNumber] = useState('A-402');
  const [visitingResident, setVisitingResident] = useState('Vikram Mehta');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [accompanyingCount, setAccompanyingCount] = useState(0);
  const [gateName, setGateName] = useState('Main Gate 1');
  const [notes, setNotes] = useState('');
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [capturedSource, setCapturedSource] = useState<'CAMERA' | 'UPLOAD'>('CAMERA');
  const [modalError, setModalError] = useState<string | null>(null);

  // Delivery Modal state
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [delCompany, setDelCompany] = useState('Amazon');
  const [delPerson, setDelPerson] = useState('');
  const [delPhone, setDelPhone] = useState('');
  const [delCategory, setDelCategory] = useState<DeliveryCategory>('COURIER');
  const [delFlat, setDelFlat] = useState('A-402');
  const [delBuilding, setDelBuilding] = useState('Wing A');
  const [delResident, setDelResident] = useState('Vikram Mehta');
  const [delPackage, setDelPackage] = useState('');
  const [delPhotoUrl, setDelPhotoUrl] = useState<string | null>(null);

  // Shift handover / Incident modals
  const [showHandoverModal, setShowHandoverModal] = useState(false);
  const [hoOutgoing, setHoOutgoing] = useState('Rameshwar Singh (Morning)');
  const [hoIncoming, setHoIncoming] = useState('Suresh Jadeja (Afternoon)');
  const [hoPending, setHoPending] = useState('');
  const [hoIncidents, setHoIncidents] = useState('');
  const [hoEquipment, setHoEquipment] = useState('All intercoms & barriers operational');
  const [hoNotes, setHoNotes] = useState('');

  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incType, setIncType] = useState<GateIncident['type']>('UNAUTHORIZED_ACCESS');
  const [incTitle, setIncTitle] = useState('');
  const [incLocation, setIncLocation] = useState('Main Gate 1');
  const [incSeverity, setIncSeverity] = useState<GateIncident['severity']>('MEDIUM');
  const [incDesc, setIncDesc] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [visData, delData, hoData, patData, incData, domData, vehData] = await Promise.all([
        visitorDemoService.getVisitors({ search: searchQuery.trim() || undefined }),
        deliveryService.getAll(),
        securityOpsService.getHandovers(),
        securityOpsService.getPatrolCheckpoints(),
        securityOpsService.getIncidents(),
        domesticHelpService.getLogs(),
        vehicleEntryService.getAll(),
      ]);
      setVisitors(visData);
      setDeliveries(delData);
      setHandovers(hoData);
      setPatrols(patData);
      setIncidents(incData);
      setDomesticLogs(domData);
      setVehicles(vehData);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load security desk records.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchAll();
    const handler = () => fetchAll();
    window.addEventListener('rw:data-updated', handler);
    return () => window.removeEventListener('rw:data-updated', handler);
  }, [fetchAll]);

  useEffect(() => {
    if (successMessage) {
      const t = setTimeout(() => setSuccessMessage(null), 5000);
      return () => clearTimeout(t);
    }
  }, [successMessage]);

  const handleFlatLookup = async (val: string) => {
    const upper = val.toUpperCase();
    setFlatNumber(upper);
    const known = FLAT_RESIDENT_MAP[upper];
    if (known) {
      setBuildingName(known.building);
      setVisitingResident(known.resident);
      return;
    }
    try {
      const res = await residentService.getResidents({ search: upper, residencyStatus: 'ACTIVE', limit: 5 });
      const match = res.residents.find((r) => {
        const f = typeof r.flatId === 'object' ? r.flatId.flatNumber : '';
        return f.toUpperCase() === upper;
      });
      if (match) {
        setVisitingResident(match.fullName);
        if (typeof match.flatId === 'object' && typeof match.flatId.buildingId === 'object') {
          setBuildingName(match.flatId.buildingId.name);
        }
      }
    } catch {
      // keep user-entered value
    }
  };

  const openExpectedArrivalVerification = (v: Visitor) => {
    setEditingExpectedId(v.id);
    setFullName(v.fullName);
    setContactNumber(v.contactNumber);
    setCategory(v.category || 'GUEST');
    setPurposeOfVisit(v.purposeOfVisit);
    setBuildingName(v.buildingName);
    setFlatNumber(v.flatNumber);
    setVisitingResident(v.visitingResident);
    setVehicleNumber(v.vehicleNumber || '');
    setAccompanyingCount(v.accompanyingCount || 0);
    setGateName('Main Gate 1');
    setNotes('Expected visitor arrived at gate for photo verification.');
    setCapturedPhotoUrl(visitorCameraService.getPhotoDataUrl(v.photoId));
    setModalError(null);
    setShowRegisterModal(true);
  };

  const openNewWalkInRegistration = () => {
    setEditingExpectedId(null);
    setFullName('');
    setContactNumber('');
    setCategory('GUEST');
    setPurposeOfVisit('');
    setBuildingName('Wing A');
    setFlatNumber('A-402');
    setVisitingResident('Vikram Mehta');
    setVehicleNumber('');
    setAccompanyingCount(0);
    setGateName('Main Gate 1');
    setNotes('');
    setCapturedPhotoUrl(null);
    setModalError(null);
    setShowRegisterModal(true);
  };

  const handleVisitorRegistrationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !contactNumber.trim() || !flatNumber.trim() || !visitingResident.trim()) {
      setModalError('Visitor name, mobile number, flat number, and resident name are required.');
      return;
    }
    setIsSubmitting(true);
    setModalError(null);
    try {
      let photoId: string | null = null;
      if (capturedPhotoUrl) {
        const savedPhoto = visitorCameraService.savePhoto(capturedPhotoUrl, capturedSource);
        photoId = savedPhoto.id;
      }

      const created = await visitorDemoService.registerArrivalForApproval({
        existingVisitId: editingExpectedId || undefined,
        fullName: fullName.trim(),
        contactNumber: contactNumber.trim(),
        category,
        purposeOfVisit: purposeOfVisit.trim() || `${category} Visit`,
        buildingName,
        flatNumber: flatNumber.trim().toUpperCase(),
        visitingResident: visitingResident.trim(),
        accompanyingCount: Number(accompanyingCount),
        vehicleNumber: vehicleNumber.trim().toUpperCase() || undefined,
        photoId,
        gateName,
        notes: notes.trim() || undefined,
      });

      setShowRegisterModal(false);
      setActiveTab('PENDING');
      setSuccessMessage(
        `Entry approval request sent to ${created.visitingResident} (${created.flatNumber})${photoId ? ' with captured visitor photo' : ''}.`
      );
      await fetchAll();
    } catch (err: any) {
      setModalError(err.message || 'Failed to register visitor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGrantEntry = async (visitor: Visitor) => {
    try {
      const updated = await visitorDemoService.grantEntryCheckIn(visitor.id);
      setSuccessMessage(`Entry granted! ${updated.fullName} is now CHECKED IN (${updated.passNumber}).`);
      await fetchAll();
    } catch (err: any) {
      setErrorMessage(err.message || 'Cannot grant entry.');
    }
  };

  const handleCheckOut = async (visitor: Visitor) => {
    try {
      await visitorDemoService.checkOut(visitor.id);
      setSuccessMessage(`${visitor.fullName} checked out cleanly.`);
      await fetchAll();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to check out visitor.');
    }
  };

  const handleLogDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!delPerson.trim() || !delFlat.trim()) return;
    let photoId: string | null = null;
    if (delPhotoUrl) {
      photoId = visitorCameraService.savePhoto(delPhotoUrl, 'CAMERA').id;
    }
    await deliveryService.logDelivery({
      courierCompany: delCompany,
      deliveryPersonName: delPerson,
      phone: delPhone || '+91 98000 00000',
      category: delCategory,
      buildingName: delBuilding,
      flatNumber: delFlat,
      residentName: delResident,
      packageDescription: delPackage || 'Parcel Package',
      photoId,
      gateName: 'Main Gate 1',
    });
    setShowDeliveryModal(false);
    setDelPerson('');
    setDelPhone('');
    setDelPackage('');
    setDelPhotoUrl(null);
    setSuccessMessage(`Delivery from ${delCompany} logged for ${delFlat} and resident notified.`);
    await fetchAll();
  };

  const handleCreateHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    await securityOpsService.createHandover({
      outgoingGuard: hoOutgoing,
      incomingGuard: hoIncoming,
      shiftLabel: `Shift Handover — ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      pendingVisitorIssues: hoPending || 'None',
      unresolvedIncidents: hoIncidents || 'None',
      equipmentIssues: hoEquipment,
      handoverNotes: hoNotes || 'Routine shift change.',
    });
    setShowHandoverModal(false);
    setHoPending('');
    setHoIncidents('');
    setHoNotes('');
    setSuccessMessage('Shift handover recorded for incoming guard acknowledgement.');
    await fetchAll();
  };

  const handleReportIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incTitle.trim()) return;
    await securityOpsService.reportIncident({
      type: incType,
      title: incTitle.trim(),
      description: incDesc.trim() || incTitle.trim(),
      location: incLocation,
      severity: incSeverity,
      reportedBy: 'Gate Security Desk',
    });
    setShowIncidentModal(false);
    setIncTitle('');
    setIncDesc('');
    setSuccessMessage('Security incident logged and alerted to Admin & Committee.');
    await fetchAll();
  };

  // Filtered counts
  const approvedVisitors = visitors.filter((v) => v.status === 'APPROVED');
  const pendingVisitors = visitors.filter((v) => v.status === 'PENDING_APPROVAL');
  const expectedVisitors = visitors.filter((v) => v.status === 'EXPECTED');
  const insideVisitors = visitors.filter((v) => v.status === 'CHECKED_IN');

  const displayedVisitors = visitors.filter((v) => {
    if (activeTab === 'APPROVED') return v.status === 'APPROVED';
    if (activeTab === 'PENDING') return v.status === 'PENDING_APPROVAL';
    if (activeTab === 'EXPECTED') return v.status === 'EXPECTED';
    if (activeTab === 'INSIDE') return v.status === 'CHECKED_IN';
    return v.status !== 'CANCELLED';
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Gate Security Desk &amp; Camera Verification
            </h1>
            <p className="text-xs text-slate-500">
              Main Gate 1 &amp; Gate 2 • Photo capture, resident approval, deliveries, shift handover &amp; patrols
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowIncidentModal(true)}
            className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold flex items-center gap-1.5"
          >
            <FileWarning className="w-4 h-4" />
            <span>Report Incident</span>
          </button>
          <button
            onClick={() => setShowDeliveryModal(true)}
            className="btn-secondary text-xs py-2 px-3.5 flex items-center gap-1.5 font-semibold"
          >
            <Package className="w-4 h-4 text-indigo-600" />
            <span>Log Delivery</span>
          </button>
          <button
            onClick={openNewWalkInRegistration}
            className="btn-primary text-xs py-2.5 px-4 shadow-sm flex items-center gap-2 font-bold"
          >
            <Camera className="w-4 h-4" />
            <span>Register Visitor + Photo</span>
          </button>
        </div>
      </div>

      <DemoModeBanner
        moduleName="Security Gate & Camera Verification"
        storageInfo="Synchronized locally with Resident Portal ('My Visitors'). Visitor photos are stored locally in browser (no facial recognition)."
        onReset={() => {
          visitorDemoService.resetDemoData();
          visitorCameraService.resetPhotos();
          deliveryService.reset();
          fetchAll();
          setSuccessMessage('Security Desk demo records reset.');
        }}
      />

      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between text-xs text-red-800">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Section Switcher */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit shadow-sm">
        <button
          onClick={() => setSection('VISITORS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
            section === 'VISITORS' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Visitor Gate &amp; Passes ({visitors.filter((v) => v.status !== 'CANCELLED').length})</span>
        </button>
        <button
          onClick={() => setSection('DELIVERIES')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
            section === 'DELIVERIES' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Delivery Personnel ({deliveries.filter((d) => d.status === 'PENDING_DECISION').length} pending)</span>
        </button>
        <button
          onClick={() => setSection('OPERATIONS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
            section === 'OPERATIONS' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          <span>Handover, Patrols &amp; Register</span>
        </button>
      </div>

      {/* ══════════════ SECTION 1: VISITOR GATE ══════════════ */}
      {section === 'VISITORS' && (
        <div className="space-y-4">
          {/* Status Counters */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { key: 'APPROVED' as const, label: 'Resident Approved', count: approvedVisitors.length, sub: 'Ready for Gate Pass', cls: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
              { key: 'PENDING' as const, label: 'Awaiting Resident', count: pendingVisitors.length, sub: 'Photo sent to app', cls: 'border-amber-300 bg-amber-50 text-amber-800' },
              { key: 'EXPECTED' as const, label: 'Pre-Approved Expected', count: expectedVisitors.length, sub: 'Verify on arrival', cls: 'border-blue-300 bg-blue-50 text-blue-800' },
              { key: 'INSIDE' as const, label: 'Currently Inside', count: insideVisitors.length, sub: 'Active on campus', cls: 'border-teal-300 bg-teal-50 text-teal-800' },
              { key: 'ALL' as const, label: 'All Gate Logs', count: visitors.filter((v) => v.status !== 'CANCELLED').length, sub: 'Today entries & exits', cls: 'border-slate-300 bg-slate-100 text-slate-800' },
            ].map((card) => (
              <button
                key={card.key}
                onClick={() => setActiveTab(card.key)}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  activeTab === card.key ? `${card.cls} shadow-sm ring-1 ring-inset` : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="text-[11px] font-bold block">{card.label}</span>
                <p className="text-2xl font-bold text-slate-900 mt-1">{card.count}</p>
                <span className="text-[10px] text-slate-500">{card.sub}</span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by name, phone, reference (VIS-...), flat, plate..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
            </div>
            <div className="text-xs text-slate-500">
              Showing <span className="font-bold text-slate-900">{displayedVisitors.length}</span> records
            </div>
          </div>

          {/* Visitor Cards */}
          {loading ? (
            <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center">
              <Loader2 className="w-7 h-7 text-accent-600 animate-spin mx-auto" />
            </div>
          ) : displayedVisitors.length === 0 ? (
            <div className="bg-white p-14 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
              No visitor records matching this filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedVisitors.map((v) => {
                const photoUrl = visitorCameraService.getPhotoDataUrl(v.photoId);
                return (
                  <div
                    key={v.id}
                    className={`p-4 rounded-2xl border bg-white shadow-sm flex flex-col justify-between transition-all ${
                      v.status === 'APPROVED'
                        ? 'border-emerald-400 ring-1 ring-emerald-300'
                        : v.status === 'PENDING_APPROVAL'
                        ? 'border-amber-300 ring-1 ring-amber-200'
                        : v.status === 'REJECTED'
                        ? 'border-red-300 bg-red-50/30'
                        : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            v.status === 'APPROVED'
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : v.status === 'CHECKED_IN'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : v.status === 'PENDING_APPROVAL'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : v.status === 'EXPECTED'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : v.status === 'REJECTED'
                              ? 'bg-red-100 text-red-800 border-red-300'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {v.status === 'APPROVED' ? 'RESIDENT APPROVED' : v.status.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {v.visitReference || v.passNumber}
                        </span>
                      </div>

                      {/* Photo + Name */}
                      <div className="flex items-center gap-3">
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt={v.fullName}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center flex-shrink-0 border border-slate-200">
                            <Camera className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-slate-900 truncate">{v.fullName}</h3>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                            <Phone className="w-3 h-3" />
                            <span className="font-mono">{v.contactNumber}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Flat:</span>
                          <span className="font-bold text-slate-900 font-mono">
                            {v.buildingName} • {v.flatNumber}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Host:</span>
                          <span className="font-semibold text-slate-700">{v.visitingResident}</span>
                        </div>
                        {v.vehicleNumber && (
                          <div className="flex justify-between">
                            <span className="text-slate-400 flex items-center gap-1"><Car className="w-3 h-3" /> Plate:</span>
                            <span className="font-mono font-bold text-slate-800">{v.vehicleNumber}</span>
                          </div>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-600 mt-2 truncate">
                        <span className="font-semibold">Purpose:</span> {v.purposeOfVisit}
                      </p>

                      {v.status === 'REJECTED' && (
                        <div className="mt-2 p-2 rounded-lg bg-red-100 text-red-800 text-[11px] font-semibold flex items-center gap-1.5">
                          <Ban className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>Entry Blocked: {v.rejectedReason || 'Rejected by resident'}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedPass(v)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center gap-1 text-[11px] font-semibold"
                      >
                        <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Pass</span>
                      </button>

                      <div className="flex items-center gap-1.5 ml-auto">
                        {v.status === 'EXPECTED' && (
                          <button
                            onClick={() => openExpectedArrivalVerification(v)}
                            className="px-3 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm flex items-center gap-1.5"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>Arrived + Photo</span>
                          </button>
                        )}

                        {v.status === 'PENDING_APPROVAL' && (
                          <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>Waiting Resident</span>
                          </span>
                        )}

                        {v.status === 'APPROVED' && (
                          <button
                            onClick={() => handleGrantEntry(v)}
                            className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm flex items-center gap-1.5"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>Grant Entry (Check In)</span>
                          </button>
                        )}

                        {v.status === 'CHECKED_IN' && (
                          <button
                            onClick={() => handleCheckOut(v)}
                            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-orange-50 hover:text-orange-700 border border-slate-200 rounded-xl flex items-center gap-1.5"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Check Out</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ══════════════ SECTION 2: DELIVERIES ══════════════ */}
      {section === 'DELIVERIES' && (
        <div className="space-y-4">
          {/* Society Delivery Policy Card */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Gate Delivery Policy Controls</h3>
              <p className="text-xs text-slate-500">Enforce verification rules for couriers and food delivery partners</p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              <label className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deliveryPolicy.requirePhotoForCouriers}
                  onChange={(e) => {
                    const updated = deliveryService.updatePolicy({ ...deliveryPolicy, requirePhotoForCouriers: e.target.checked });
                    setDeliveryPolicy(updated);
                  }}
                />
                <span className="font-medium text-slate-700">Require Gate Photo</span>
              </label>
              <label className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deliveryPolicy.allowReceptionDropWithoutApproval}
                  onChange={(e) => {
                    const updated = deliveryService.updatePolicy({ ...deliveryPolicy, allowReceptionDropWithoutApproval: e.target.checked });
                    setDeliveryPolicy(updated);
                  }}
                />
                <span className="font-medium text-slate-700">Allow Reception Drop-off</span>
              </label>
            </div>
          </div>

          {/* Delivery Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {deliveries.map((del) => (
              <div key={del.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{del.courierCompany}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                        {del.category.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {del.deliveryPersonName} • <span className="font-mono">{del.phone}</span>
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      del.status === 'DELIVERED_DIRECT'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : del.status === 'LEFT_AT_RECEPTION'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : del.status === 'PENDING_DECISION'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {del.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 text-xs flex justify-between">
                  <span>Destination: <strong>{del.buildingName} • {del.flatNumber}</strong> ({del.residentName})</span>
                  <span className="text-slate-500">{del.packageDescription}</span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400 mr-auto">Record Handover:</span>
                  {(['DELIVERED_DIRECT', 'LEFT_AT_RECEPTION', 'RESIDENT_UNAVAILABLE', 'REJECTED'] as DeliveryStatus[]).map((st) => (
                    <button
                      key={st}
                      onClick={async () => {
                        await deliveryService.updateOutcome(del.id, st);
                        setSuccessMessage(`Delivery updated to ${st.replace(/_/g, ' ')}`);
                        fetchAll();
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-colors ${
                        del.status === st
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {st === 'DELIVERED_DIRECT'
                        ? 'Direct'
                        : st === 'LEFT_AT_RECEPTION'
                        ? 'At Reception'
                        : st === 'RESIDENT_UNAVAILABLE'
                        ? 'Unavailable'
                        : 'Rejected'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════ SECTION 3: HANDOVER, PATROLS & REGISTER ══════════════ */}
      {section === 'OPERATIONS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Shift Handover */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Shift Handover Log</h3>
                <p className="text-xs text-slate-500">Outgoing notes &amp; incoming guard acknowledgement</p>
              </div>
              <button
                onClick={() => setShowHandoverModal(true)}
                className="btn-primary text-xs py-1.5 px-3"
              >
                + Record Handover
              </button>
            </div>
            <div className="space-y-3">
              {handovers.map((h) => (
                <div key={h.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{h.shiftLabel}</span>
                    {h.acknowledged ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Acknowledged by {h.acknowledgedBy}
                      </span>
                    ) : (
                      <button
                        onClick={async () => {
                          await securityOpsService.acknowledgeHandover(h.id, h.incomingGuard);
                          setSuccessMessage('Shift handover acknowledged.');
                          fetchAll();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-700"
                      >
                        Acknowledge Handover
                      </button>
                    )}
                  </div>
                  <p className="text-slate-600"><strong>From:</strong> {h.outgoingGuard} → <strong>To:</strong> {h.incomingGuard}</p>
                  <p className="text-slate-600"><strong>Pending Visitors:</strong> {h.pendingVisitorIssues}</p>
                  <p className="text-slate-600"><strong>Notes:</strong> {h.handoverNotes}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Patrol Checklist */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Security Patrol Checklist (Demo)</h3>
                <p className="text-xs text-slate-500">Scheduled physical rounds across society zones</p>
              </div>
              <CheckSquare className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="space-y-2.5">
              {patrols.map((pt) => (
                <div key={pt.id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{pt.zoneName}</div>
                    <div className="text-[11px] text-slate-500">{pt.floorOrLocation} • {pt.observations}</div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      onClick={async () => {
                        await securityOpsService.updatePatrolCheckpoint(pt.id, 'COMPLETED', 'Checked OK during round', 'On-Duty Guard');
                        setSuccessMessage(`${pt.zoneName} marked completed.`);
                        fetchAll();
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                        pt.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-700 hover:bg-emerald-600 hover:text-white'
                      }`}
                    >
                      {pt.status === 'COMPLETED' ? 'Completed ✓' : 'Mark OK'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gate Incidents */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Gate Incident &amp; Alert Log</h3>
                <p className="text-xs text-slate-500">Unauthorized entry attempts, parking disputes &amp; equipment alerts</p>
              </div>
              <button onClick={() => setShowIncidentModal(true)} className="btn-secondary text-xs py-1.5 px-3">
                + Log Incident
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {incidents.map((inc) => (
                <div key={inc.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                      <span className="font-bold text-slate-900">{inc.title}</span>
                    </div>
                    <p className="text-slate-600">{inc.description}</p>
                    <p className="text-[11px] text-slate-400">
                      {inc.location} • Severity: <strong>{inc.severity}</strong> • Status: <strong>{inc.status}</strong>
                    </p>
                  </div>
                  {inc.status !== 'RESOLVED' && (
                    <button
                      onClick={async () => {
                        await securityOpsService.resolveIncident(inc.id);
                        fetchAll();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold flex-shrink-0"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Unified Daily Security Register */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 lg:col-span-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Daily Security Register (Unified Gate Activity)</h3>
              <p className="text-xs text-slate-500">
                Combined register across visitor entries/exits, deliveries, domestic staff, vehicle gates &amp; incidents
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Stream</th>
                    <th className="py-2.5 px-3">Person / Vehicle</th>
                    <th className="py-2.5 px-3">Unit / Location</th>
                    <th className="py-2.5 px-3">Event &amp; Status</th>
                    <th className="py-2.5 px-3">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    ...visitors.slice(0, 5).map((v) => ({
                      id: `reg-v-${v.id}`,
                      stream: 'VISITOR',
                      subject: `${v.fullName} (${v.passNumber || 'Gate'})`,
                      unit: `${v.buildingName} • ${v.flatNumber}`,
                      detail: v.status.replace('_', ' '),
                      time: v.checkOutTime || v.checkInTime,
                    })),
                    ...deliveries.slice(0, 4).map((d) => ({
                      id: `reg-d-${d.id}`,
                      stream: 'DELIVERY',
                      subject: `${d.courierCompany} — ${d.deliveryPersonName}`,
                      unit: `${d.buildingName} • ${d.flatNumber}`,
                      detail: d.status.replace(/_/g, ' '),
                      time: d.completedAt || d.arrivedAt,
                    })),
                    ...domesticLogs.slice(0, 3).map((dl) => ({
                      id: `reg-dh-${dl.id}`,
                      stream: 'DOMESTIC',
                      subject: dl.helperName,
                      unit: dl.flatNumber,
                      detail: dl.exitTime ? 'Departed' : 'Inside Premises',
                      time: dl.exitTime || dl.entryTime,
                    })),
                    ...vehicles.slice(0, 3).map((vh) => ({
                      id: `reg-veh-${vh.id}`,
                      stream: 'VEHICLE',
                      subject: `${vh.vehicleNumber} (${vh.ownerType})`,
                      unit: `${vh.flatNumber} • ${vh.parkingSlot}`,
                      detail: vh.status,
                      time: vh.exitTime || vh.entryTime,
                    })),
                  ]
                    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
                    .slice(0, 12)
                    .map((row) => (
                      <tr key={row.id}>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">{row.stream}</span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{row.subject}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">{row.unit}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-700">{row.detail}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-500">{new Date(row.time).toLocaleString()}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal: Register Visitor + Camera Verification ─── */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-dialog border border-slate-200 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {editingExpectedId ? 'Verify Expected Visitor Arrival' : 'Visitor Entry & Camera Registration'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Capture photograph &amp; send real-time approval request to resident
                  </p>
                </div>
              </div>
              <button onClick={() => setShowRegisterModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleVisitorRegistrationSubmit} className="space-y-4">
              {/* Camera Photo Section */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {capturedPhotoUrl ? (
                    <img
                      src={capturedPhotoUrl}
                      alt="Captured visitor"
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500 shadow-sm"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-white border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                      <Camera className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {capturedPhotoUrl ? 'Visitor Photo Attached ✓' : 'Visitor Photograph (Camera)'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {capturedPhotoUrl
                        ? 'Will be displayed in Resident approval notification'
                        : 'Click Capture Photo to open device camera or upload image'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCameraTarget('VISITOR');
                    setShowCameraModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold flex items-center gap-1.5 flex-shrink-0"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{capturedPhotoUrl ? 'Retake' : 'Capture Photo'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Visitor Full Name *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rohan Mehta"
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                  <input
                    type="text"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="form-input text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Building *</label>
                  <select value={buildingName} onChange={(e) => setBuildingName(e.target.value)} className="form-input text-xs">
                    <option value="Wing A">Wing A</option>
                    <option value="Wing B">Wing B</option>
                    <option value="Wing C">Wing C</option>
                    <option value="Wing D">Wing D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Flat No *</label>
                  <input
                    type="text"
                    value={flatNumber}
                    onChange={(e) => handleFlatLookup(e.target.value)}
                    placeholder="A-402"
                    className="form-input text-xs font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Resident Identified *</label>
                  <input
                    type="text"
                    value={visitingResident}
                    onChange={(e) => setVisitingResident(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as VisitorCategory)} className="form-input text-xs">
                    <option value="GUEST">Guest</option>
                    <option value="FOOD_DELIVERY">Food Delivery</option>
                    <option value="COURIER">Courier</option>
                    <option value="CAB_DRIVER">Cab Driver</option>
                    <option value="MAINTENANCE_TECHNICIAN">Technician</option>
                    <option value="HOUSEKEEPING">Housekeeping</option>
                    <option value="DOMESTIC_HELP">Domestic Help</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Accompanying</label>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    value={accompanyingCount}
                    onChange={(e) => setAccompanyingCount(Number(e.target.value))}
                    className="form-input text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Number</label>
                  <input
                    type="text"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                    placeholder="GJ-01-XX-1234"
                    className="form-input text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose of Visit *</label>
                  <input
                    type="text"
                    value={purposeOfVisit}
                    onChange={(e) => setPurposeOfVisit(e.target.value)}
                    placeholder="Family visit / parcel / inspection"
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Gate Desk</label>
                  <select value={gateName} onChange={(e) => setGateName(e.target.value)} className="form-input text-xs">
                    <option value="Main Gate 1">Main Gate 1</option>
                    <option value="Main Gate 2">Main Gate 2 (Rear)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Entry Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional security observation or ID checked..."
                  className="form-input text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowRegisterModal(false)} className="btn-secondary text-xs py-2 px-4">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="btn-primary text-xs py-2.5 px-5 font-bold flex items-center gap-1.5">
                  {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Send Request to Resident</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delivery Modal */}
      {showDeliveryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm">Log Delivery / Courier Arrival</h3>
              <button onClick={() => setShowDeliveryModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleLogDelivery} className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-semibold text-slate-700">{delPhotoUrl ? 'Photo Attached ✓' : 'Delivery Person Photo'}</span>
                <button
                  type="button"
                  onClick={() => { setCameraTarget('DELIVERY'); setShowCameraModal(true); }}
                  className="px-3 py-1.5 rounded-lg bg-navy-900 text-white font-bold flex items-center gap-1"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{delPhotoUrl ? 'Retake' : 'Capture'}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Company *</label>
                  <input value={delCompany} onChange={(e) => setDelCompany(e.target.value)} className="form-input text-xs" placeholder="Amazon / Swiggy" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Category *</label>
                  <select value={delCategory} onChange={(e) => setDelCategory(e.target.value as DeliveryCategory)} className="form-input text-xs">
                    <option value="COURIER">Courier</option>
                    <option value="FOOD_DELIVERY">Food Delivery</option>
                    <option value="GROCERY">Grocery</option>
                    <option value="MEDICINE">Medicine</option>
                    <option value="LAUNDRY">Laundry</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Delivery Person *</label>
                  <input value={delPerson} onChange={(e) => setDelPerson(e.target.value)} className="form-input text-xs" placeholder="Agent Name" required />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Mobile</label>
                  <input value={delPhone} onChange={(e) => setDelPhone(e.target.value)} className="form-input text-xs font-mono" placeholder="+91 98..." />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Wing</label>
                  <select value={delBuilding} onChange={(e) => setDelBuilding(e.target.value)} className="form-input text-xs">
                    <option value="Wing A">Wing A</option>
                    <option value="Wing B">Wing B</option>
                    <option value="Wing C">Wing C</option>
                    <option value="Wing D">Wing D</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Flat *</label>
                  <input value={delFlat} onChange={(e) => {
                    const u = e.target.value.toUpperCase();
                    setDelFlat(u);
                    if (FLAT_RESIDENT_MAP[u]) setDelResident(FLAT_RESIDENT_MAP[u].resident);
                  }} className="form-input text-xs font-mono uppercase" required />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Resident</label>
                  <input value={delResident} onChange={(e) => setDelResident(e.target.value)} className="form-input text-xs" />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Package Description</label>
                <input value={delPackage} onChange={(e) => setDelPackage(e.target.value)} className="form-input text-xs" placeholder="1 Box / 2 Food Bags" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowDeliveryModal(false)} className="btn-secondary py-2 px-4">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-4 font-bold">Notify Resident</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Handover Modal */}
      {showHandoverModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm">Record Shift Handover</h3>
              <button onClick={() => setShowHandoverModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateHandover} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Outgoing Guard</label>
                <input value={hoOutgoing} onChange={(e) => setHoOutgoing(e.target.value)} className="form-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Incoming Guard</label>
                <input value={hoIncoming} onChange={(e) => setHoIncoming(e.target.value)} className="form-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Pending Visitor Issues</label>
                <input value={hoPending} onChange={(e) => setHoPending(e.target.value)} className="form-input text-xs" placeholder="Any pending gate clearances" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Unresolved Incidents</label>
                <input value={hoIncidents} onChange={(e) => setHoIncidents(e.target.value)} className="form-input text-xs" placeholder="Any active incidents" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Equipment Status</label>
                <input value={hoEquipment} onChange={(e) => setHoEquipment(e.target.value)} className="form-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Instructions / Notes</label>
                <textarea rows={2} value={hoNotes} onChange={(e) => setHoNotes(e.target.value)} className="form-input text-xs" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowHandoverModal(false)} className="btn-secondary py-2 px-4">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-4 font-bold">Save Handover</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Incident Modal */}
      {showIncidentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-sm">Report Gate Security Incident</h3>
              <button onClick={() => setShowIncidentModal(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleReportIncident} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Incident Type</label>
                  <select value={incType} onChange={(e) => setIncType(e.target.value as GateIncident['type'])} className="form-input text-xs">
                    <option value="UNAUTHORIZED_ACCESS">Unauthorized Access</option>
                    <option value="SUSPICIOUS_ACTIVITY">Suspicious Activity</option>
                    <option value="PARKING_DISPUTE">Parking Dispute</option>
                    <option value="PROPERTY_DAMAGE">Property Damage</option>
                    <option value="VISITOR_MISCONDUCT">Visitor Misconduct</option>
                    <option value="EMERGENCY">Emergency</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Severity</label>
                  <select value={incSeverity} onChange={(e) => setIncSeverity(e.target.value as GateIncident['severity'])} className="form-input text-xs">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Incident Title *</label>
                <input value={incTitle} onChange={(e) => setIncTitle(e.target.value)} className="form-input text-xs" placeholder="Brief summary" required />
              </div>
              <div>
                <label className="block font-semibold mb-1">Location</label>
                <input value={incLocation} onChange={(e) => setIncLocation(e.target.value)} className="form-input text-xs" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Details</label>
                <textarea rows={3} value={incDesc} onChange={(e) => setIncDesc(e.target.value)} className="form-input text-xs" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowIncidentModal(false)} className="btn-secondary py-2 px-4">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-4 font-bold bg-rose-600 hover:bg-rose-700">Submit Incident</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Camera Modal */}
      <CameraCaptureModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        initialPhotoUrl={cameraTarget === 'VISITOR' ? capturedPhotoUrl : delPhotoUrl}
        onConfirm={(dataUrl, source) => {
          if (cameraTarget === 'VISITOR') {
            setCapturedPhotoUrl(dataUrl);
            setCapturedSource(source);
          } else {
            setDelPhotoUrl(dataUrl);
          }
        }}
      />

      {/* Gate Pass Preview Modal */}
      <VisitorPassModal
        visitor={selectedPass}
        onClose={() => setSelectedPass(null)}
        onCheckIn={handleGrantEntry}
      />
    </div>
  );
};
