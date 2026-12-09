import { useState, useEffect, useCallback } from 'react';
import {
  Building2, Layers, Users, ShieldCheck, UserCheck, UserX,
  ArrowRight, Plus, AlertCircle, Loader2, RefreshCw, Calendar,
  TrendingUp, AlertTriangle, IndianRupee, Clock, CheckCircle2,
  CalendarDays, Megaphone, FileText, ChevronRight, Activity,
  Download, Eye, UserPlus, DoorOpen, ShieldAlert,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, Tooltip, Legend, CartesianGrid, AreaChart, Area,
} from 'recharts';
import { societyService } from '../../services/societyService';
import { residentService } from '../../services/residentService';
import { visitorDemoService } from '../../services/visitorDemoService';
import { complaintDemoService } from '../../services/complaintDemoService';
import { maintenanceDemoService } from '../../services/maintenanceDemoService';
import { amenityDemoService } from '../../services/amenityDemoService';
import { Building, Flat } from '../../types/society';
import { Resident } from '../../types/resident';
import { Visitor, VisitorStats } from '../../types/visitor';
import { Complaint } from '../../types/complaint';
import { MaintenanceBill } from '../../types/maintenance';
import { AmenityBooking } from '../../types/amenity';
import { useAuthStore } from '../../store/authStore';

interface DashboardProps {
  onNavigate: (navId: string) => void;
}

export const DashboardPage = ({ onNavigate }: DashboardProps) => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Live Backend Data
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [residents, setResidents] = useState<Resident[]>([]);

  // Demo Services Data
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [visitorStats, setVisitorStats] = useState<VisitorStats>({
    totalToday: 0,
    checkedIn: 0,
    checkedOut: 0,
    pendingApproval: 0,
  });
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [complaintStats, setComplaintStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    critical: 0,
  });
  const [maintenanceStats, setMaintenanceStats] = useState({
    totalBilled: 0,
    collected: 0,
    outstanding: 0,
    overdueBills: 0,
    collectionRate: 0,
  });
  const [monthlyCollection, setMonthlyCollection] = useState<{ month: string; billed: number; collected: number }[]>([]);
  const [pendingBookings, setPendingBookings] = useState<AmenityBooking[]>([]);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        bldgsData,
        flatsData,
        resData,
        visList,
        visSt,
        compList,
        compSt,
        maintSt,
        maintChart,
        amenityBkgs,
      ] = await Promise.all([
        societyService.getBuildings().catch(() => []),
        societyService.getFlats({ limit: 100 }).catch(() => ({ flats: [], meta: { page: 1, limit: 100, total: 0, totalPages: 1 } })),
        residentService.getResidents({ residencyStatus: 'ACTIVE', limit: 100 }).catch(() => ({ residents: [], meta: { page: 1, limit: 100, total: 0, totalPages: 1 } })),
        visitorDemoService.getVisitors().catch(() => []),
        visitorDemoService.getStats().catch(() => ({ totalToday: 0, checkedIn: 0, checkedOut: 0, pendingApproval: 0 })),
        complaintDemoService.getAll().catch(() => []),
        complaintDemoService.getStats().catch(() => ({ total: 0, open: 0, inProgress: 0, resolved: 0, critical: 0, onHold: 0 })),
        maintenanceDemoService.getStats().catch(() => ({ totalBilled: 0, collected: 0, outstanding: 0, overdueBills: 0, paidBills: 0, issuedBills: 0, collectionRate: 0, totalBills: 0 })),
        maintenanceDemoService.getMonthlyCollectionChart().catch(() => []),
        amenityDemoService.getBookings({ status: 'PENDING' }).catch(() => []),
      ]);

      setBuildings(bldgsData);
      setFlats(flatsData.flats);
      setResidents(resData.residents);
      setVisitors(visList);
      setVisitorStats(visSt);
      setComplaints(compList);
      setComplaintStats(compSt);
      setMaintenanceStats(maintSt);
      setMonthlyCollection(maintChart);
      setPendingBookings(amenityBkgs);
    } catch (err: any) {
      setError(err?.message || 'Failed to load control center metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const occupiedFlats = flats.filter((f) => f.occupancyStatus === 'OCCUPIED').length;
  const tenantedFlats = flats.filter((f) => f.occupancyStatus === 'TENANTED').length;
  const vacantFlats = flats.filter((f) => f.occupancyStatus === 'VACANT').length;
  const totalOccupied = occupiedFlats + tenantedFlats;
  const overallOccupancyRate = flats.length > 0 ? Math.round((totalOccupied / flats.length) * 100) : 0;

  // Chart 1: Flat Occupancy Distribution
  const occupancyPieData = [
    { name: 'Owner Occupied', value: occupiedFlats, color: '#06c48d' },
    { name: 'Tenanted', value: tenantedFlats, color: '#3b82f6' },
    { name: 'Vacant', value: vacantFlats, color: '#f59e0b' },
  ].filter((d) => d.value > 0);

  // Chart 2: Building-wise Occupancy
  const buildingBarData = buildings.map((b) => {
    const bFlats = flats.filter((f) => {
      const fbId = typeof f.buildingId === 'object' ? f.buildingId._id : f.buildingId;
      return fbId === b._id;
    });
    const occ = bFlats.filter((f) => f.occupancyStatus === 'OCCUPIED' || f.occupancyStatus === 'TENANTED').length;
    const vac = bFlats.filter((f) => f.occupancyStatus === 'VACANT').length;
    return {
      name: b.name,
      Occupied: occ,
      Vacant: vac,
      Total: bFlats.length,
    };
  });

  // Chart 3: Complaints by Status
  const complaintChartData = [
    { name: 'Open', count: complaintStats.open, color: '#ef4444' },
    { name: 'In Progress', count: complaintStats.inProgress, color: '#f59e0b' },
    { name: 'Resolved', count: complaintStats.resolved, color: '#10b981' },
  ];

  // Today date formatted
  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Recent combined activities
  const recentVisitors = [...visitors].slice(0, 4);
  const pendingApprovals = visitors.filter((v) => v.status === 'PENDING_APPROVAL');
  const criticalComplaints = complaints.filter((c) => c.priority === 'CRITICAL' || c.priority === 'HIGH').slice(0, 3);

  const exportSummaryReport = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Metric,Value,Data Source\n' +
      `Total Buildings,${buildings.length},Live Backend (MongoDB)\n` +
      `Total Flats,${flats.length},Live Backend (MongoDB)\n` +
      `Occupied Flats,${totalOccupied},Live Backend (MongoDB)\n` +
      `Vacant Flats,${vacantFlats},Live Backend (MongoDB)\n` +
      `Total Residents,${residents.length},Live Backend (MongoDB)\n` +
      `Active Visitors,${visitorStats.checkedIn},Demo Service (LocalStorage)\n` +
      `Pending Complaints,${complaintStats.open + complaintStats.inProgress},Demo Service (LocalStorage)\n` +
      `Maintenance Outstanding,₹${maintenanceStats.outstanding},Demo Service (LocalStorage)\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Radhe_Windson_Executive_Summary_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <Loader2 className="w-8 h-8 text-accent-600 animate-spin" />
        <p className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
          Aggregating society metrics across modules...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ─── Header & Greeting ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Good morning, {user?.fullName || 'Administrator'}
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-accent-50 text-accent-700 border border-accent-200">
              Live Control Center
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{todayFormatted}</span>
            <span>•</span>
            <span>Here's what's happening at Radhe Windson today.</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportSummaryReport}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
            title="Export CSV Summary"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Report</span>
          </button>
          <button
            onClick={fetchAllData}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
            title="Refresh metrics"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ─── 8 Essential KPI Cards ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {/* Buildings (Real) */}
        <div
          onClick={() => onNavigate('buildings')}
          className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-accent-500 cursor-pointer transition-all hover:-translate-y-0.5 group"
        >
          <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center mb-2">
            <Building2 className="w-3.5 h-3.5" />
          </div>
          <p className="text-xl font-bold text-slate-900 leading-none">{buildings.length}</p>
          <p className="text-[11px] font-medium text-slate-500 mt-1">Total Wings</p>
          <span className="inline-block text-[9px] font-semibold text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded mt-1.5">
            Live DB
          </span>
        </div>

        {/* Total Flats (Real) */}
        <div
          onClick={() => onNavigate('flats')}
          className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-accent-500 cursor-pointer transition-all hover:-translate-y-0.5 group"
        >
          <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mb-2">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <p className="text-xl font-bold text-slate-900 leading-none">{flats.length}</p>
          <p className="text-[11px] font-medium text-slate-500 mt-1">Total Flats</p>
          <span className="inline-block text-[9px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.2 rounded mt-1.5">
            Live DB
          </span>
        </div>

        {/* Occupied Flats (Real) */}
        <div
          onClick={() => onNavigate('flats')}
          className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-accent-500 cursor-pointer transition-all hover:-translate-y-0.5 group"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-2">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
          <p className="text-xl font-bold text-emerald-700 leading-none">{totalOccupied}</p>
          <p className="text-[11px] font-medium text-slate-500 mt-1">Occupied</p>
          <span className="inline-block text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded mt-1.5">
            {overallOccupancyRate}% rate
          </span>
        </div>

        {/* Vacant Flats (Real) */}
        <div
          onClick={() => onNavigate('flats')}
          className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-accent-500 cursor-pointer transition-all hover:-translate-y-0.5 group"
        >
          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mb-2">
            <UserX className="w-3.5 h-3.5" />
          </div>
          <p className="text-xl font-bold text-amber-700 leading-none">{vacantFlats}</p>
          <p className="text-[11px] font-medium text-slate-500 mt-1">Vacant</p>
          <span className="inline-block text-[9px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded mt-1.5">
            Live DB
          </span>
        </div>

        {/* Total Residents (Real) */}
        <div
          onClick={() => onNavigate('residents')}
          className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-accent-500 cursor-pointer transition-all hover:-translate-y-0.5 group"
        >
          <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center mb-2">
            <Users className="w-3.5 h-3.5" />
          </div>
          <p className="text-xl font-bold text-indigo-700 leading-none">{residents.length}</p>
          <p className="text-[11px] font-medium text-slate-500 mt-1">Residents</p>
          <span className="inline-block text-[9px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 py-0.2 rounded mt-1.5">
            Live DB
          </span>
        </div>

        {/* Active Visitors (Demo) */}
        <div
          onClick={() => onNavigate('visitors')}
          className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-accent-500 cursor-pointer transition-all hover:-translate-y-0.5 group"
        >
          <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
          </div>
          <p className="text-xl font-bold text-rose-700 leading-none">{visitorStats.checkedIn}</p>
          <p className="text-[11px] font-medium text-slate-500 mt-1">Active Visitors</p>
          <span className="inline-block text-[9px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded mt-1.5">
            DEMO
          </span>
        </div>

        {/* Pending Complaints (Demo) */}
        <div
          onClick={() => onNavigate('complaints')}
          className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-accent-500 cursor-pointer transition-all hover:-translate-y-0.5 group"
        >
          <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-700 flex items-center justify-center mb-2">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
          <p className="text-xl font-bold text-orange-700 leading-none">
            {complaintStats.open + complaintStats.inProgress}
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-1">Open Issues</p>
          <span className="inline-block text-[9px] font-semibold text-orange-700 bg-orange-50 px-1.5 py-0.2 rounded mt-1.5">
            {complaintStats.critical} Critical
          </span>
        </div>

        {/* Outstanding Maintenance (Demo) */}
        <div
          onClick={() => onNavigate('maintenance')}
          className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:border-accent-500 cursor-pointer transition-all hover:-translate-y-0.5 group"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mb-2">
            <IndianRupee className="w-3.5 h-3.5" />
          </div>
          <p className="text-base font-bold text-slate-900 leading-none">
            ₹{(maintenanceStats.outstanding / 1000).toFixed(1)}k
          </p>
          <p className="text-[11px] font-medium text-slate-500 mt-1">Dues Pending</p>
          <span className="inline-block text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded mt-1.5">
            {maintenanceStats.collectionRate}% Col.
          </span>
        </div>
      </div>

      {/* ─── Operations & Urgent Pending Actions Strip ─── */}
      {(pendingApprovals.length > 0 || pendingBookings.length > 0 || criticalComplaints.length > 0) && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-700" />
              <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                Immediate Society Operational Tasks Requiring Clearance
              </h3>
            </div>
            <span className="text-[10px] font-semibold text-amber-700">
              {pendingApprovals.length + pendingBookings.length + criticalComplaints.length} pending items
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Pending Visitor Clearance */}
            {pendingApprovals.length > 0 && (
              <div className="bg-white p-3 rounded-xl border border-amber-200/80 shadow-sm flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">
                    {pendingApprovals.length} Gate Visitor{pendingApprovals.length > 1 ? 's' : ''} Awaiting Approval
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {pendingApprovals[0].fullName} ({pendingApprovals[0].flatNumber})
                  </p>
                </div>
                <button
                  onClick={() => onNavigate('security')}
                  className="px-2.5 py-1 text-[11px] font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg whitespace-nowrap ml-2"
                >
                  Review Gate
                </button>
              </div>
            )}

            {/* Critical Complaint */}
            {criticalComplaints.length > 0 && (
              <div className="bg-white p-3 rounded-xl border border-amber-200/80 shadow-sm flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-rose-700">
                    High Priority: {criticalComplaints[0].title}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {criticalComplaints[0].buildingName} • Reported by {criticalComplaints[0].reportedBy}
                  </p>
                </div>
                <button
                  onClick={() => onNavigate('complaints')}
                  className="px-2.5 py-1 text-[11px] font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg whitespace-nowrap ml-2"
                >
                  Assign Staff
                </button>
              </div>
            )}

            {/* Pending Amenity Booking */}
            {pendingBookings.length > 0 && (
              <div className="bg-white p-3 rounded-xl border border-amber-200/80 shadow-sm flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-blue-700">
                    Facility Booking: {pendingBookings[0].amenityName}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {pendingBookings[0].residentName} ({pendingBookings[0].date})
                  </p>
                </div>
                <button
                  onClick={() => onNavigate('amenities')}
                  className="px-2.5 py-1 text-[11px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap ml-2"
                >
                  Approve Slot
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Analytics Charts Row ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Flat Occupancy Distribution (Live DB) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-slate-900">Flat Occupancy Breakdown</h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Live Data
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mb-2">Across all residential towers</p>
          </div>

          {flats.length === 0 ? (
            <div className="h-[210px] flex items-center justify-center text-xs text-slate-400">
              No flats registered yet
            </div>
          ) : (
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={occupancyPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={45}
                    paddingAngle={4}
                  >
                    {occupancyPieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #e2e8f0',
                      fontSize: 12,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Overall Occupancy Rate</span>
            <span className="font-bold text-slate-900">{overallOccupancyRate}%</span>
          </div>
        </div>

        {/* Building-wise Occupancy (Live DB) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-slate-900">Building-wise Occupancy Status</h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Live Data
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mb-2">Unit occupancy per wing</p>
          </div>

          {buildingBarData.length === 0 ? (
            <div className="h-[210px] flex items-center justify-center text-xs text-slate-400">
              No buildings registered
            </div>
          ) : (
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={buildingBarData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #e2e8f0',
                      fontSize: 12,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                  <Bar dataKey="Occupied" stackId="a" fill="#06c48d" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="Vacant" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Total Wings Active</span>
            <span className="font-bold text-slate-900">{buildings.length} Wings</span>
          </div>
        </div>
      </div>

      {/* ─── Financial & Operational Analytics Row (Clearly Labeled Demo) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Monthly Maintenance Trend (Demo Data) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Maintenance Billing vs Collection</h3>
              <p className="text-[11px] text-slate-400">Past 6 months collection velocity</p>
            </div>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              DEMO DATA
            </span>
          </div>

          <div className="h-[210px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyCollection}>
                <defs>
                  <linearGradient id="colorBilled" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06c48d" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06c48d" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis
                  tick={{ fontSize: 11 }}
                  stroke="#94a3b8"
                  tickFormatter={(v) => `₹${v / 1000}k`}
                />
                <Tooltip
                  formatter={(val: any) => `₹${Number(val).toLocaleString('en-IN')}`}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area
                  type="monotone"
                  dataKey="billed"
                  name="Billed Amount"
                  stroke="#3b82f6"
                  fillOpacity={1}
                  fill="url(#colorBilled)"
                />
                <Area
                  type="monotone"
                  dataKey="collected"
                  name="Collected Amount"
                  stroke="#06c48d"
                  fillOpacity={1}
                  fill="url(#colorCollected)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Complaints Status Distribution */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-slate-900">Maintenance & Grievances</h3>
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                DEMO DATA
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mb-2">Resolution status breakdown</p>
          </div>

          <div className="space-y-3 my-auto">
            {complaintChartData.map((item) => (
              <div key={item.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{item.name}</span>
                  <span className="font-bold text-slate-900">{item.count} tickets</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${complaintStats.total > 0 ? (item.count / complaintStats.total) * 100 : 0}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Total Registered Issues</span>
            <span className="font-bold text-slate-900">{complaintStats.total}</span>
          </div>
        </div>
      </div>

      {/* ─── Building Cards Overview ─── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Society Wings & Tower Profiles</h3>
            <p className="text-[11px] text-slate-400">Wing status and unit occupancy ratios</p>
          </div>
          <button
            onClick={() => onNavigate('buildings')}
            className="text-xs font-semibold text-accent-700 hover:text-accent-800 flex items-center gap-1"
          >
            <span>Manage All Wings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {buildings.map((b) => {
            const bFlats = flats.filter((f) => {
              const fbId = typeof f.buildingId === 'object' ? f.buildingId._id : f.buildingId;
              return fbId === b._id;
            });
            const occ = bFlats.filter((f) => f.occupancyStatus === 'OCCUPIED' || f.occupancyStatus === 'TENANTED').length;
            const vac = bFlats.filter((f) => f.occupancyStatus === 'VACANT').length;
            const rate = bFlats.length > 0 ? Math.round((occ / bFlats.length) * 100) : 0;

            return (
              <div
                key={b._id}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{b.name}</h4>
                      <p className="text-[10px] text-slate-400">{b.totalFloors} configured floors</p>
                    </div>
                  </div>
                  <button
                    onClick={() => onNavigate('flats')}
                    className="p-1 rounded-lg text-slate-400 hover:text-accent-600 hover:bg-slate-100"
                    title="View flats in wing"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 py-2 px-1 rounded-xl bg-slate-50 text-center mb-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{bFlats.length}</p>
                    <p className="text-[9px] text-slate-400">Total</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-emerald-700">{occ}</p>
                    <p className="text-[9px] text-emerald-600">Occupied</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-amber-700">{vac}</p>
                    <p className="text-[9px] text-amber-600">Vacant</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">Occupancy</span>
                    <span className="font-semibold text-slate-700">{rate}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent-500 transition-all duration-500"
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Operational Logs: Recent Gate Visitors & Recent Residents ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Visitors */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-slate-900">Recent Gate Visitors</h3>
                <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                  DEMO
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Live security entry logs</p>
            </div>
            <button
              onClick={() => onNavigate('visitors')}
              className="text-xs font-semibold text-accent-700 hover:text-accent-800 flex items-center gap-1"
            >
              <span>Security Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentVisitors.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No visitor records today</p>
            ) : (
              recentVisitors.map((v) => (
                <div key={v.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        v.status === 'CHECKED_IN'
                          ? 'bg-emerald-500'
                          : v.status === 'PENDING_APPROVAL'
                          ? 'bg-amber-500'
                          : 'bg-slate-300'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{v.fullName}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {v.purposeOfVisit} • To {v.visitingResident} ({v.flatNumber})
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span
                      className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        v.status === 'CHECKED_IN'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : v.status === 'PENDING_APPROVAL'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {v.status === 'CHECKED_IN'
                        ? 'Inside'
                        : v.status === 'PENDING_APPROVAL'
                        ? 'Pending'
                        : 'Exited'}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {new Date(v.checkInTime).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Registered Residents (Live DB) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-slate-900">Resident Directory Snapshot</h3>
                <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  Live DB
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Recently registered households</p>
            </div>
            <button
              onClick={() => onNavigate('residents')}
              className="text-xs font-semibold text-accent-700 hover:text-accent-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {residents.slice(0, 4).map((r) => {
              const flatInfo = typeof r.flatId === 'object' ? r.flatId.flatNumber : 'Flat';
              return (
                <div key={r._id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-[11px] flex items-center justify-center flex-shrink-0">
                      {r.fullName.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">{r.fullName}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {r.residentCategory} • Unit {flatInfo}
                      </p>
                    </div>
                  </div>
                  <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200">
                    Active
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── Quick Actions Grid ─── */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-slate-900">Administrative Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            onClick={() => onNavigate('visitors')}
            className="flex flex-col items-start p-3 rounded-xl border border-slate-200 hover:border-accent-500 hover:bg-accent-50/20 transition-all text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-800">Register Visitor</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Gate check-in pass</p>
          </button>

          <button
            onClick={() => onNavigate('residents')}
            className="flex flex-col items-start p-3 rounded-xl border border-slate-200 hover:border-accent-500 hover:bg-accent-50/20 transition-all text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
              <UserPlus className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-800">Add Resident</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Household member</p>
          </button>

          <button
            onClick={() => onNavigate('flats')}
            className="flex flex-col items-start p-3 rounded-xl border border-slate-200 hover:border-accent-500 hover:bg-accent-50/20 transition-all text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
              <Layers className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-800">Register Flat</p>
            <p className="text-[10px] text-slate-400 mt-0.5">New residential unit</p>
          </button>

          <button
            onClick={() => onNavigate('notices')}
            className="flex flex-col items-start p-3 rounded-xl border border-slate-200 hover:border-accent-500 hover:bg-accent-50/20 transition-all text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
              <Megaphone className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-800">Publish Notice</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Society announcement</p>
          </button>

          <button
            onClick={() => onNavigate('complaints')}
            className="flex flex-col items-start p-3 rounded-xl border border-slate-200 hover:border-accent-500 hover:bg-accent-50/20 transition-all text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-800">Raise Complaint</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Service maintenance</p>
          </button>

          <button
            onClick={() => onNavigate('maintenance')}
            className="flex flex-col items-start p-3 rounded-xl border border-slate-200 hover:border-accent-500 hover:bg-accent-50/20 transition-all text-left group"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
              <IndianRupee className="w-4 h-4" />
            </div>
            <p className="text-xs font-bold text-slate-800">Generate Bill</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Monthly maintenance</p>
          </button>
        </div>
      </div>
    </div>
  );
};
