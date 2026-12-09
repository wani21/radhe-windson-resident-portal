import { useState, useEffect, useCallback } from 'react';
import { Car, Plus, Search, AlertTriangle, LogOut, X } from 'lucide-react';
import {
  vehicleEntryService,
  VehicleEntry,
  VehicleOwnerType,
  VehicleType,
} from '../../services/vehicleEntryService';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

export const VehiclesPage = () => {
  const [vehicles, setVehicles] = useState<VehicleEntry[]>([]);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('CAR');
  const [modelName, setModelName] = useState('');
  const [ownerType, setOwnerType] = useState<VehicleOwnerType>('VISITOR');
  const [driverName, setDriverName] = useState('');
  const [buildingName, setBuildingName] = useState('Wing A');
  const [flatNumber, setFlatNumber] = useState('');
  const [parkingSlot, setParkingSlot] = useState('Visitor G-01');

  const load = useCallback(async () => {
    const data = await vehicleEntryService.getAll({
      ownerType: filterType !== 'ALL' ? (filterType as VehicleOwnerType) : undefined,
      search: search.trim() || undefined,
    });
    setVehicles(data);
  }, [filterType, search]);

  useEffect(() => {
    load();
  }, [load]);

  const inside = vehicles.filter((v) => v.status === 'INSIDE');
  const unregistered = inside.filter((v) => v.flaggedUnregistered);

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) return;
    await vehicleEntryService.logEntry({
      vehicleNumber,
      vehicleType,
      modelName: modelName || 'Four Wheeler',
      ownerType,
      driverName: driverName || 'Driver',
      buildingName,
      flatNumber: flatNumber || 'Visitor Bay',
      parkingSlot,
    });
    setShowAdd(false);
    setVehicleNumber('');
    setModelName('');
    setDriverName('');
    load();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Vehicle Entry &amp; Parking Gate Control</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manual vehicle number entry, resident &amp; visitor bay allocations, and unregistered vehicle alerts
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary text-xs py-2.5 px-4 flex items-center gap-1.5 font-bold">
          <Plus className="w-4 h-4" />
          <span>Log Vehicle Entry</span>
        </button>
      </div>

      <DemoModeBanner
        moduleName="Vehicle Gate Register"
        storageInfo="Manual gate plate logging and parking allocation tracking (no automated ANPR claim)."
      />

      {/* Gate Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Inside Now</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{inside.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Resident Vehicles</span>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{inside.filter((v) => v.ownerType === 'RESIDENT').length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Visitor Vehicles</span>
          <p className="text-2xl font-bold text-blue-600 mt-1">{inside.filter((v) => v.ownerType === 'VISITOR').length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Delivery Fleet</span>
          <p className="text-2xl font-bold text-indigo-600 mt-1">{inside.filter((v) => v.ownerType === 'DELIVERY').length}</p>
        </div>
        <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200 shadow-sm">
          <span className="text-xs text-rose-700 font-semibold flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Unregistered
          </span>
          <p className="text-2xl font-bold text-rose-700 mt-1">{unregistered.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search plate number, flat, driver, slot..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono"
          />
        </div>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
          <option value="ALL">All Vehicle Categories</option>
          <option value="RESIDENT">Resident Register</option>
          <option value="VISITOR">Visitor Vehicles</option>
          <option value="DELIVERY">Delivery Vehicles</option>
          <option value="UNREGISTERED">Unregistered Alerts</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
            <tr>
              <th className="py-3 px-4">Plate Number</th>
              <th className="py-3 px-4">Category &amp; Model</th>
              <th className="py-3 px-4">Driver / Owner</th>
              <th className="py-3 px-4">Flat &amp; Slot</th>
              <th className="py-3 px-4">Entry / Exit</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehicles.map((v) => (
              <tr key={v.id} className={v.flaggedUnregistered && v.status === 'INSIDE' ? 'bg-rose-50/40' : ''}>
                <td className="py-3.5 px-4 font-mono font-bold text-slate-900 flex items-center gap-2">
                  <Car className="w-4 h-4 text-slate-400" />
                  <span>{v.vehicleNumber}</span>
                </td>
                <td className="py-3.5 px-4">
                  <span className="font-bold text-slate-800">{v.ownerType}</span>
                  <div className="text-[11px] text-slate-500">{v.modelName} ({v.vehicleType})</div>
                </td>
                <td className="py-3.5 px-4 font-semibold text-slate-700">{v.driverName}</td>
                <td className="py-3.5 px-4">
                  <div className="font-mono font-bold">{v.flatNumber}</div>
                  <div className="text-[11px] text-slate-500">{v.parkingSlot}</div>
                </td>
                <td className="py-3.5 px-4 font-mono text-[11px]">
                  <div>In: {new Date(v.entryTime).toLocaleTimeString()}</div>
                  {v.exitTime && <div>Out: {new Date(v.exitTime).toLocaleTimeString()}</div>}
                </td>
                <td className="py-3.5 px-4">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    v.flaggedUnregistered && v.status === 'INSIDE'
                      ? 'bg-rose-100 text-rose-800'
                      : v.status === 'INSIDE'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {v.flaggedUnregistered && v.status === 'INSIDE' ? 'UNREGISTERED ALERT' : v.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right">
                  {v.status === 'INSIDE' && (
                    <button
                      onClick={async () => { await vehicleEntryService.logExit(v.id); load(); }}
                      className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-orange-50 text-slate-700 font-semibold inline-flex items-center gap-1"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>Log Exit</span>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Manual Vehicle Entry Registration</h3>
              <button onClick={() => setShowAdd(false)}><X className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleLog} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Vehicle Number *</label>
                  <input value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())} className="form-input text-xs font-mono uppercase" placeholder="GJ-01-XX-1234" required />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Owner Classification</label>
                  <select value={ownerType} onChange={(e) => setOwnerType(e.target.value as VehicleOwnerType)} className="form-input text-xs">
                    <option value="RESIDENT">Resident</option>
                    <option value="VISITOR">Visitor</option>
                    <option value="DELIVERY">Delivery</option>
                    <option value="UNREGISTERED">Unregistered (Flag Alert)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Vehicle Type</label>
                  <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value as VehicleType)} className="form-input text-xs">
                    <option value="CAR">Car</option>
                    <option value="SUV">SUV</option>
                    <option value="TWO_WHEELER">Two-Wheeler</option>
                    <option value="DELIVERY_VAN">Delivery Van</option>
                    <option value="COMMERCIAL">Commercial</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Make / Color</label>
                  <input value={modelName} onChange={(e) => setModelName(e.target.value)} className="form-input text-xs" placeholder="Silver Sedan" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Driver</label>
                  <input value={driverName} onChange={(e) => setDriverName(e.target.value)} className="form-input text-xs" />
                </div>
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
                  <label className="block font-semibold mb-1">Flat</label>
                  <input value={flatNumber} onChange={(e) => setFlatNumber(e.target.value.toUpperCase())} className="form-input text-xs font-mono" placeholder="A-402" />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Assigned Parking Slot</label>
                <input value={parkingSlot} onChange={(e) => setParkingSlot(e.target.value)} className="form-input text-xs" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary py-2 px-4">Cancel</button>
                <button type="submit" className="btn-primary py-2 px-5 font-bold">Record Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
