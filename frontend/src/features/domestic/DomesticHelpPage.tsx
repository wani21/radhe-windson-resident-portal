import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Plus,
  Search,
  Camera,
  CheckCircle2,
  AlertTriangle,
  LogIn,
  LogOut,
  PauseCircle,
  Ban,
  Clock,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useDemoRoleStore } from '../../store/demoRoleStore';
import {
  domesticHelpService,
  DomesticHelpCategory,
  DomesticHelpLog,
  DomesticHelper,
} from '../../services/domesticHelpService';
import { visitorCameraService } from '../../services/visitorCameraService';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';
import { CameraCaptureModal } from '../../components/visitors/CameraCaptureModal';

export const DomesticHelpPage = () => {
  const { user } = useAuthStore();
  const { getEffectiveRole, residentContext } = useDemoRoleStore();
  const effectiveRole = getEffectiveRole(user?.role);
  const isResident = effectiveRole === 'RESIDENT';

  const [helpers, setHelpers] = useState<DomesticHelper[]>([]);
  const [logs, setLogs] = useState<DomesticHelpLog[]>([]);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'WORKERS' | 'LOGS'>('WORKERS');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Registration modal
  const [showAdd, setShowAdd] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<DomesticHelpCategory>('MAID');
  const [flatNumber, setFlatNumber] = useState(residentContext.flatNumber);
  const [buildingName, setBuildingName] = useState(residentContext.buildingName);
  const [shiftTime, setShiftTime] = useState('08:00 AM – 11:00 AM');
  const [validUntil, setValidUntil] = useState(
    new Date(Date.now() + 86400000 * 180).toISOString().split('T')[0]
  );
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [hList, lList] = await Promise.all([
      domesticHelpService.getAll({
        flatNumber: isResident ? residentContext.flatNumber : undefined,
        search: search.trim() || undefined,
      }),
      domesticHelpService.getLogs(isResident ? residentContext.flatNumber : undefined),
    ]);
    setHelpers(hList);
    setLogs(lList);
  }, [isResident, residentContext.flatNumber, search]);

  useEffect(() => {
    load();
    const h = () => load();
    window.addEventListener('rw:data-updated', h);
    return () => window.removeEventListener('rw:data-updated', h);
  }, [load]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    let photoId: string | null = null;
    if (photoUrl) {
      photoId = visitorCameraService.savePhoto(photoUrl, 'CAMERA').id;
    }
    await domesticHelpService.register({
      fullName: fullName.trim(),
      phone: phone.trim(),
      category,
      buildingName: isResident ? residentContext.buildingName : buildingName,
      flatNumber: isResident ? residentContext.flatNumber : flatNumber,
      residentName: isResident ? residentContext.fullName : 'Society Office',
      photoId,
      validFrom: new Date().toISOString().split('T')[0],
      validUntil,
      shiftTime,
    });
    setShowAdd(false);
    setFullName('');
    setPhone('');
    setPhotoUrl(null);
    setMsg('Domestic worker registered and gate pass generated.');
    load();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {isResident
              ? `My Household Domestic Help (${residentContext.flatNumber})`
              : 'Domestic Help & Regular Service Staff Verification'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Human-operated photo &amp; validity verification for maids, cooks, drivers, caretakers &amp; tutors (no facial recognition)
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="btn-primary text-xs py-2.5 px-4 flex items-center gap-1.5 font-bold"
        >
          <Plus className="w-4 h-4" />
          <span>Register Domestic Staff</span>
        </button>
      </div>

      <DemoModeBanner
        moduleName="Domestic Staff Registry"
        storageInfo="Worker profiles, suspensions, expirations, and arrival/departure gate logs stay synced between Residents and Security."
      />

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex justify-between">
          <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" />{msg}</span>
          <button onClick={() => setMsg(null)} className="font-bold">✕</button>
        </div>
      )}
      {err && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex justify-between">
          <span className="flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" />{err}</span>
          <button onClick={() => setErr(null)} className="font-bold">✕</button>
        </div>
      )}

      {/* Search & Tabs */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search worker name, pass code (DH-...), phone, flat..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setTab('WORKERS')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${tab === 'WORKERS' ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            Registered Staff ({helpers.length})
          </button>
          <button
            onClick={() => setTab('LOGS')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${tab === 'LOGS' ? 'bg-navy-900 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            Entry / Exit Logs ({logs.length})
          </button>
        </div>
      </div>

      {tab === 'WORKERS' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {helpers.map((h) => {
            const pUrl = visitorCameraService.getPhotoDataUrl(h.photoId);
            const expired = domesticHelpService.isExpired(h);
            return (
              <div
                key={h.id}
                className={`bg-white p-4 rounded-2xl border shadow-sm space-y-3 ${
                  expired || h.status !== 'ACTIVE' ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
                    {h.category.replace('_', ' ')}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    expired
                      ? 'bg-rose-100 text-rose-800'
                      : h.status === 'ACTIVE'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {expired ? 'EXPIRED PASS' : h.status}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {pUrl ? (
                    <img src={pUrl} alt={h.fullName} className="w-14 h-14 rounded-2xl object-cover border" />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                      <Users className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{h.fullName}</h3>
                    <p className="text-xs text-slate-500 font-mono">{h.phone} • Pass {h.passCode}</p>
                    <p className="text-[11px] font-semibold text-navy-900 mt-0.5">
                      {h.buildingName} • {h.flatNumber}
                    </p>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl flex justify-between">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {h.shiftTime}</span>
                  <span>Valid till: <strong>{h.validUntil}</strong></span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                  {!isResident && (
                    h.currentlyInside ? (
                      <button
                        onClick={async () => {
                          await domesticHelpService.recordDeparture(h.id);
                          setMsg(`${h.fullName} departure recorded.`);
                          load();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-orange-50 text-slate-700 font-bold flex items-center gap-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Mark Exit</span>
                      </button>
                    ) : (
                      <button
                        onClick={async () => {
                          setErr(null);
                          try {
                            await domesticHelpService.recordArrival(h.id);
                            setMsg(`${h.fullName} arrival verified & resident notified.`);
                            load();
                          } catch (e: any) {
                            setErr(e.message);
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Mark Arrival</span>
                      </button>
                    )
                  )}

                  {isResident && (
                    <div className="flex gap-1.5 ml-auto">
                      {h.status === 'ACTIVE' ? (
                        <button
                          onClick={async () => { await domesticHelpService.updateStatus(h.id, 'SUSPENDED'); load(); }}
                          className="px-2.5 py-1 rounded-lg border border-amber-200 text-amber-700 font-semibold flex items-center gap-1"
                        >
                          <PauseCircle className="w-3.5 h-3.5" />
                          <span>Suspend</span>
                        </button>
                      ) : h.status === 'SUSPENDED' ? (
                        <button
                          onClick={async () => { await domesticHelpService.updateStatus(h.id, 'ACTIVE'); load(); }}
                          className="px-2.5 py-1 rounded-lg border border-emerald-200 text-emerald-700 font-semibold"
                        >
                          Reactivate
                        </button>
                      ) : null}
                      {h.status !== 'INACTIVE' && (
                        <button
                          onClick={async () => { await domesticHelpService.updateStatus(h.id, 'INACTIVE'); load(); }}
                          className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 font-semibold flex items-center gap-1"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Deactivate</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Worker</th>
                <th className="py-3 px-4">Flat</th>
                <th className="py-3 px-4">Gate</th>
                <th className="py-3 px-4">Arrival</th>
                <th className="py-3 px-4">Departure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 px-4 font-bold text-slate-900">{l.helperName}</td>
                  <td className="py-3 px-4 font-mono">{l.flatNumber}</td>
                  <td className="py-3 px-4">{l.gateName}</td>
                  <td className="py-3 px-4 font-mono">{new Date(l.entryTime).toLocaleString()}</td>
                  <td className="py-3 px-4 font-mono">{l.exitTime ? new Date(l.exitTime).toLocaleTimeString() : 'Still Inside'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Register Regular Domestic Staff</h3>
              <button onClick={() => setShowAdd(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span>{photoUrl ? 'Worker Photo Attached ✓' : 'Worker Photograph'}</span>
                <button type="button" onClick={() => setShowCamera(true)} className="px-3 py-1.5 rounded-lg bg-navy-900 text-white font-bold flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{photoUrl ? 'Retake' : 'Capture / Upload'}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Full Name *</label>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="form-input text-xs" required />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Mobile *</label>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} className="form-input text-xs font-mono" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Service Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as DomesticHelpCategory)} className="form-input text-xs">
                    <option value="MAID">Maid / Housekeeping</option>
                    <option value="COOK">Cook</option>
                    <option value="DRIVER">Driver</option>
                    <option value="CARETAKER">Caretaker / Nanny</option>
                    <option value="TUTOR">Home Tutor</option>
                    <option value="REGULAR_TECHNICIAN">Regular Technician</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Pass Valid Until</label>
                  <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="form-input text-xs" />
                </div>
              </div>
              {!isResident && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Wing</label>
                    <select value={buildingName} onChange={(e) => setBuildingName(e.target.value)} className="form-input text-xs">
                      <option value="Wing A">Wing A</option>
                      <option value="Wing B">Wing B</option>
                      <option value="Wing C">Wing C</option>
                      <option value="Wing D">Wing D</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Flat Number</label>
                    <input value={flatNumber} onChange={(e) => setFlatNumber(e.target.value.toUpperCase())} className="form-input text-xs font-mono" />
                  </div>
                </div>
              )}
              <div>
                <label className="block font-semibold mb-1">Work Shift Timing</label>
                <input value={shiftTime} onChange={(e) => setShiftTime(e.target.value)} className="form-input text-xs" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary py-2 px-4">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-5 font-bold">Issue Pass</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CameraCaptureModal
        isOpen={showCamera}
        onClose={() => setShowCamera(false)}
        title="Capture Domestic Staff Photo"
        onConfirm={(url) => setPhotoUrl(url)}
      />
    </div>
  );
};
