import { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Camera,
  UserCheck,
  Clock,
  LogIn,
  Package,
  Car,
  Users,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
} from 'lucide-react';
import { visitorDemoService } from '../../services/visitorDemoService';
import { deliveryService, DeliveryRecord } from '../../services/deliveryService';
import { domesticHelpService, DomesticHelper } from '../../services/domesticHelpService';
import { vehicleEntryService, VehicleEntry } from '../../services/vehicleEntryService';
import { securityOpsService, GateIncident } from '../../services/securityOpsService';
import { Visitor } from '../../types/visitor';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

interface SecurityDashboardProps {
  onNavigate: (navId: string) => void;
}

export const SecurityDashboardPage = ({ onNavigate }: SecurityDashboardProps) => {
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [helpers, setHelpers] = useState<DomesticHelper[]>([]);
  const [vehicles, setVehicles] = useState<VehicleEntry[]>([]);
  const [incidents, setIncidents] = useState<GateIncident[]>([]);

  const loadData = useCallback(async () => {
    const [v, d, h, veh, inc] = await Promise.all([
      visitorDemoService.getVisitors(),
      deliveryService.getAll(),
      domesticHelpService.getAll(),
      vehicleEntryService.getAll(),
      securityOpsService.getIncidents(),
    ]);
    setVisitors(v);
    setDeliveries(d);
    setHelpers(h);
    setVehicles(veh);
    setIncidents(inc);
  }, []);

  useEffect(() => {
    loadData();
    const handler = () => loadData();
    window.addEventListener('rw:data-updated', handler);
    return () => window.removeEventListener('rw:data-updated', handler);
  }, [loadData]);

  const approvedCount = visitors.filter((v) => v.status === 'APPROVED').length;
  const pendingCount = visitors.filter((v) => v.status === 'PENDING_APPROVAL').length;
  const expectedCount = visitors.filter((v) => v.status === 'EXPECTED').length;
  const insideCount = visitors.filter((v) => v.status === 'CHECKED_IN').length;
  const pendingDeliveries = deliveries.filter((d) => d.status === 'PENDING_DECISION').length;
  const helpersInside = helpers.filter((h) => h.currentlyInside).length;
  const vehiclesInside = vehicles.filter((v) => v.status === 'INSIDE').length;
  const unregisteredAlerts = vehicles.filter((v) => v.flaggedUnregistered && v.status === 'INSIDE').length;
  const openIncidents = incidents.filter((i) => i.status !== 'RESOLVED').length;

  return (
    <div className="space-y-6">
      {/* Gate Terminal Header */}
      <div className="bg-navy-900 text-white p-6 rounded-3xl shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-lg">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">Main Gate Security Command</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                SHIFT ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Fast-action tablet &amp; desktop gate console • Camera verification, vehicle control &amp; shift handover
            </p>
          </div>
        </div>

        {/* Large Gate Action Buttons */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => onNavigate('security')}
            className="px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 shadow-md transition-transform active:scale-95"
          >
            <Camera className="w-4 h-4" />
            <span>Register Visitor + Camera</span>
          </button>
          <button
            onClick={() => onNavigate('vehicles')}
            className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-2 border border-white/15"
          >
            <Car className="w-4 h-4 text-amber-400" />
            <span>Log Vehicle</span>
          </button>
          <button
            onClick={() => onNavigate('domestic-help')}
            className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-2 border border-white/15"
          >
            <Users className="w-4 h-4 text-teal-400" />
            <span>Domestic Staff Check</span>
          </button>
        </div>
      </div>

      <DemoModeBanner
        moduleName="Gate Security Operations Center"
        storageInfo="Synced live with Resident Portal. Use Demo Role Switcher in the top bar to switch to Resident and approve/reject gate requests."
      />

      {/* Gate Operational KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigate('security')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 text-left transition-all shadow-sm"
        >
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-emerald-50 px-2 py-0.5 rounded-full">READY</span>
          </div>
          <p className="text-3xl font-bold text-slate-900">{approvedCount}</p>
          <p className="text-xs font-semibold text-slate-700 mt-0.5">Approved for Entry</p>
          <p className="text-[11px] text-slate-400">Awaiting gate check-in</p>
        </button>

        <button
          onClick={() => onNavigate('security')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-amber-300 text-left transition-all shadow-sm"
        >
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <Clock className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-amber-50 px-2 py-0.5 rounded-full">WAITING</span>
          </div>
          <p className="text-3xl font-bold text-amber-700">{pendingCount}</p>
          <p className="text-xs font-semibold text-slate-700 mt-0.5">Pending Resident Approvals</p>
          <p className="text-[11px] text-slate-400">{expectedCount} pre-approved expected</p>
        </button>

        <button
          onClick={() => onNavigate('security')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-teal-300 text-left transition-all shadow-sm"
        >
          <div className="flex items-center justify-between text-teal-600 mb-2">
            <UserCheck className="w-5 h-5" />
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <p className="text-3xl font-bold text-slate-900">{insideCount + helpersInside}</p>
          <p className="text-xs font-semibold text-slate-700 mt-0.5">Total Persons Inside</p>
          <p className="text-[11px] text-slate-400">{insideCount} visitors • {helpersInside} domestic staff</p>
        </button>

        <button
          onClick={() => onNavigate('vehicles')}
          className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 text-left transition-all shadow-sm"
        >
          <div className="flex items-center justify-between text-rose-600 mb-2">
            <ShieldAlert className="w-5 h-5" />
            {(unregisteredAlerts > 0 || openIncidents > 0) && (
              <span className="text-[10px] font-bold bg-rose-50 px-2 py-0.5 rounded-full">ALERT</span>
            )}
          </div>
          <p className="text-3xl font-bold text-slate-900">{vehiclesInside}</p>
          <p className="text-xs font-semibold text-slate-700 mt-0.5">Vehicles Currently Inside</p>
          <p className="text-[11px] text-rose-600 font-medium">
            {unregisteredAlerts} unregistered • {openIncidents} open incidents
          </p>
        </button>
      </div>

      {/* Live Gate Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expected & Approved Visitors Queue */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <LogIn className="w-4 h-4 text-emerald-600" />
              <span>Gate Action Queue (Approved &amp; Expected)</span>
            </h2>
            <button onClick={() => onNavigate('security')} className="text-xs font-semibold text-accent-700 flex items-center gap-1">
              <span>Open Security Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {visitors
              .filter((v) => v.status === 'APPROVED' || v.status === 'EXPECTED' || v.status === 'PENDING_APPROVAL')
              .slice(0, 5)
              .map((v) => (
                <div key={v.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{v.fullName}</div>
                    <div className="text-[11px] text-slate-500">
                      {v.buildingName} • {v.flatNumber} ({v.visitingResident}) — {v.purposeOfVisit}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      v.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : v.status === 'EXPECTED'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {v.status.replace('_', ' ')}
                    </span>
                    <button
                      onClick={() => onNavigate('security')}
                      className="px-2.5 py-1 rounded-lg bg-navy-900 text-white text-[10px] font-bold"
                    >
                      Handle
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Deliveries & Service Desk Snapshot */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-indigo-600" />
              <span>Deliveries &amp; Gate Operations ({pendingDeliveries} pending)</span>
            </h2>
            <button onClick={() => onNavigate('security')} className="text-xs font-semibold text-accent-700 flex items-center gap-1">
              <span>Manage Deliveries</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {deliveries.slice(0, 4).map((d) => (
              <div key={d.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{d.courierCompany} — {d.flatNumber}</div>
                  <div className="text-[11px] text-slate-500">{d.deliveryPersonName} • {d.packageDescription}</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  d.status === 'PENDING_DECISION'
                    ? 'bg-amber-100 text-amber-800'
                    : d.status === 'DELIVERED_DIRECT'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {d.status.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500 flex items-center gap-1.5">
              <ClipboardCheck className="w-4 h-4 text-emerald-600" />
              Shift handover &amp; patrol checkpoints ready
            </span>
            <button onClick={() => onNavigate('security')} className="font-bold text-navy-900 hover:underline">
              Open Ops Tab →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
