import { useState, useEffect, useCallback } from 'react';
import {
  Building2, Layers, Users, ShieldCheck, UserCheck, UserX,
  ArrowRight, Plus, AlertCircle, Loader2, Activity,
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, Tooltip, Legend, CartesianGrid,
} from 'recharts';
import { societyService } from '../../services/societyService';
import { residentService } from '../../services/residentService';
import { visitorDemoService } from '../../services/visitorDemoService';
import { Building, Flat } from '../../types/society';
import { Resident } from '../../types/resident';
import { Visitor, VisitorStats } from '../../types/visitor';

interface DashboardData {
  buildings: Building[];
  flats: Flat[];
  residents: Resident[];
  visitors: Visitor[];
  visitorStats: VisitorStats;
}

export const DashboardPage = ({ onNavigate }: { onNavigate: (nav: string) => void }) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [buildings, flatsRes, residentsRes, visitors, visitorStats] = await Promise.all([
        societyService.getBuildings(),
        societyService.getFlats({ limit: 100 }),
        residentService.getResidents({ residencyStatus: 'ACTIVE', limit: 100 }),
        visitorDemoService.getVisitors(),
        visitorDemoService.getStats(),
      ]);

      setData({
        buildings,
        flats: flatsRes.flats,
        residents: residentsRes.residents,
        visitors,
        visitorStats,
      });
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-sm text-red-700">
        <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (!data) return null;

  const occupiedFlats = data.flats.filter((f) => f.occupancyStatus === 'OCCUPIED').length;
  const tenantedFlats = data.flats.filter((f) => f.occupancyStatus === 'TENANTED').length;
  const vacantFlats = data.flats.filter((f) => f.occupancyStatus === 'VACANT').length;
  const occupiedTotal = occupiedFlats + tenantedFlats;

  // Chart data
  const occupancyData = [
    { name: 'Occupied', value: occupiedFlats, color: '#10b981' },
    { name: 'Tenanted', value: tenantedFlats, color: '#3b82f6' },
    { name: 'Vacant', value: vacantFlats, color: '#f59e0b' },
  ];

  const buildingOccupancy = data.buildings.map((b) => {
    const bFlats = data.flats.filter((f) => {
      const fbId = typeof f.buildingId === 'object' ? f.buildingId._id : f.buildingId;
      return fbId === b._id;
    });
    return {
      name: b.name,
      Occupied: bFlats.filter((f) => f.occupancyStatus === 'OCCUPIED' || f.occupancyStatus === 'TENANTED').length,
      Vacant: bFlats.filter((f) => f.occupancyStatus === 'VACANT').length,
    };
  });

  const residentDist = [
    { name: 'Owners', value: data.residents.filter((r) => r.residentCategory === 'OWNER').length, color: '#8b5cf6' },
    { name: 'Tenants', value: data.residents.filter((r) => r.residentCategory === 'TENANT').length, color: '#3b82f6' },
    { name: 'Family', value: data.residents.filter((r) => r.residentCategory === 'FAMILY_MEMBER').length, color: '#10b981' },
  ];

  const recentResidents = [...data.residents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const recentVisitors = [...data.visitors]
    .sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime())
    .slice(0, 5);

  const stats = [
    { label: 'Buildings', value: data.buildings.length, icon: Building2, color: 'bg-purple-50 text-purple-600' },
    { label: 'Total Flats', value: data.flats.length, icon: Layers, color: 'bg-blue-50 text-blue-600' },
    { label: 'Occupied', value: occupiedTotal, icon: UserCheck, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Vacant', value: vacantFlats, icon: UserX, color: 'bg-amber-50 text-amber-600' },
    { label: 'Residents', value: data.residents.length, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Active Visitors', value: data.visitorStats.checkedIn, icon: ShieldCheck, color: 'bg-rose-50 text-rose-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">Society operations overview at a glance</p>
        </div>
        <button
          onClick={fetchDashboard}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          <Activity className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center mb-2`}>
                <Icon className="w-4 h-4" />
              </div>
              <p className="text-2xl font-bold text-slate-900 leading-none">{s.value}</p>
              <p className="text-[11px] font-medium text-slate-500 mt-1">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Occupancy pie */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Flat Occupancy</h3>
          <p className="text-[11px] text-slate-400 mb-3">Distribution across all wings</p>
          {data.flats.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-xs text-slate-400">No flats registered</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={occupancyData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                  {occupancyData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Building-wise occupancy bar */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Building-wise Occupancy</h3>
          <p className="text-[11px] text-slate-400 mb-3">Occupied vs vacant per wing</p>
          {buildingOccupancy.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-xs text-slate-400">No buildings registered</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={buildingOccupancy}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Occupied" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Vacant" stackId="a" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Second charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Resident distribution */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-1">Resident Distribution</h3>
          <p className="text-[11px] text-slate-400 mb-3">By category</p>
          {data.residents.length === 0 ? (
            <div className="h-[180px] flex items-center justify-center text-xs text-slate-400">No residents registered</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={residentDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} innerRadius={35}>
                  {residentDist.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent residents */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Residents</h3>
              <p className="text-[11px] text-slate-400">Latest additions</p>
            </div>
            <button onClick={() => onNavigate('residents')} className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {recentResidents.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No residents yet</p>
            ) : (
              recentResidents.map((r) => (
                <div key={r._id} className="flex items-center gap-2.5 py-1.5">
                  <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                    {r.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{r.fullName}</p>
                    <p className="text-[10px] text-slate-400">{r.residentCategory.replace('_', ' ')}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent visitors */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Visitors</h3>
              <p className="text-[11px] text-slate-400">
                Gate activity <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-600 border border-amber-200 ml-1">DEMO</span>
              </p>
            </div>
            <button onClick={() => onNavigate('visitors')} className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {recentVisitors.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No visitors yet</p>
            ) : (
              recentVisitors.map((v) => (
                <div key={v.id} className="flex items-center gap-2.5 py-1.5">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    v.status === 'CHECKED_IN' ? 'bg-emerald-500' :
                    v.status === 'PENDING_APPROVAL' ? 'bg-amber-500' : 'bg-slate-300'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{v.fullName}</p>
                    <p className="text-[10px] text-slate-400 truncate">{v.purposeOfVisit}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 flex-shrink-0">
                    {new Date(v.checkInTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button onClick={() => onNavigate('residents')} className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all text-left">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center"><Plus className="w-4 h-4" /></div>
            <div>
              <p className="text-xs font-bold text-slate-800">Add Resident</p>
              <p className="text-[10px] text-slate-400">Register new</p>
            </div>
          </button>
          <button onClick={() => onNavigate('buildings')} className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all text-left">
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center"><Plus className="w-4 h-4" /></div>
            <div>
              <p className="text-xs font-bold text-slate-800">Add Building</p>
              <p className="text-[10px] text-slate-400">New wing/tower</p>
            </div>
          </button>
          <button onClick={() => onNavigate('flats')} className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all text-left">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center"><Plus className="w-4 h-4" /></div>
            <div>
              <p className="text-xs font-bold text-slate-800">Add Flat</p>
              <p className="text-[10px] text-slate-400">Register unit</p>
            </div>
          </button>
          <button onClick={() => onNavigate('visitors')} className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all text-left">
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center"><Plus className="w-4 h-4" /></div>
            <div>
              <p className="text-xs font-bold text-slate-800">Register Visitor</p>
              <p className="text-[10px] text-slate-400">Gate check-in</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
