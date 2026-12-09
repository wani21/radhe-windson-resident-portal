import { useState, useEffect, useCallback } from 'react';
import {
  Landmark,
  Calendar,
  Check,
  X,
  IndianRupee,
  AlertTriangle,
  Megaphone,
  ShieldAlert,
  Wrench,
  CheckCircle2,
  ClipboardCheck,
  Users2,
  Briefcase,
  ArrowRight,
  Play,
} from 'lucide-react';
import { securityOpsService, CommitteeMeeting, CommitteeProposal, GateIncident } from '../../services/securityOpsService';
import { complaintDemoService } from '../../services/complaintDemoService';
import { maintenanceDemoService } from '../../services/maintenanceDemoService';
import { amenityDemoService } from '../../services/amenityDemoService';
import { noticeDemoService } from '../../services/noticeDemoService';
import { staffDemoService } from '../../services/staffDemoService';
import { communityService, ResidentFeedback } from '../../services/communityService';
import { Complaint } from '../../types/complaint';
import { AmenityBooking } from '../../types/amenity';
import { Notice } from '../../types/notice';
import { Staff } from '../../types/staff';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

interface DashboardNavProps {
  onNavigate: (navId: string) => void;
}

/* ═══════════════════════════════════════════════════════
   1. COMMITTEE MEMBER GOVERNANCE DASHBOARD
   ═══════════════════════════════════════════════════════ */
export const CommitteeDashboardPage = ({ onNavigate }: DashboardNavProps) => {
  const [proposals, setProposals] = useState<CommitteeProposal[]>([]);
  const [meetings, setMeetings] = useState<CommitteeMeeting[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [pendingBookings, setPendingBookings] = useState<AmenityBooking[]>([]);
  const [incidents, setIncidents] = useState<GateIncident[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [feedbacks, setFeedbacks] = useState<ResidentFeedback[]>([]);
  const [finStats, setFinStats] = useState({ totalBilled: 0, collected: 0, outstanding: 0, collectionRate: 0 });
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [p, m, c, bk, inc, nots, fbs, fs] = await Promise.all([
      securityOpsService.getProposals(),
      securityOpsService.getMeetings(),
      complaintDemoService.getAll(),
      amenityDemoService.getBookings({ status: 'PENDING' }),
      securityOpsService.getIncidents(),
      noticeDemoService.getAll({ status: 'PUBLISHED' }),
      communityService.getFeedback(undefined, true),
      maintenanceDemoService.getStats(),
    ]);
    setProposals(p);
    setMeetings(m);
    setComplaints(c);
    setPendingBookings(bk);
    setIncidents(inc.filter((i) => i.status !== 'RESOLVED'));
    setNotices(nots.slice(0, 3));
    setFeedbacks(fbs);
    setFinStats(fs);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="bg-navy-900 text-white p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
            <Landmark className="w-6 h-6 text-blue-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">Managing Committee Governance Desk</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30">
                GOVERNANCE
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Committee proposals, meeting agendas, financial health, approvals &amp; resident suggestions
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onNavigate('reports')} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold">
            Financial Reports
          </button>
          <button onClick={() => onNavigate('notices')} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold">
            Publish Notice
          </button>
        </div>
      </div>

      <DemoModeBanner
        moduleName="Committee Governance Workspace"
        storageInfo="Committee permissions allow governance review, approvals, and financial tracking without exposing Admin system configuration."
      />

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex justify-between">
          <span>{msg}</span>
          <button onClick={() => setMsg(null)} className="font-bold">✕</button>
        </div>
      )}

      {/* Governance KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Maintenance Collection</span>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{finStats.collectionRate}%</p>
          <p className="text-[11px] text-slate-400">₹{finStats.collected.toLocaleString('en-IN')} / ₹{finStats.totalBilled.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Pending Committee Votes</span>
          <p className="text-2xl font-bold text-blue-700 mt-1">{proposals.filter((p) => p.status === 'PENDING_VOTE').length}</p>
          <p className="text-[11px] text-slate-400">{pendingBookings.length} facility requests awaiting</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Open Society Complaints</span>
          <p className="text-2xl font-bold text-amber-600 mt-1">{complaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length}</p>
          <p className="text-[11px] text-slate-400">{complaints.filter((c) => c.priority === 'CRITICAL').length} critical priority</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Active Security Incidents</span>
          <p className="text-2xl font-bold text-rose-600 mt-1">{incidents.length}</p>
          <p className="text-[11px] text-slate-400">Gate &amp; perimeter alerts</p>
        </div>
      </div>

      {/* Proposals + Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Pending Committee Proposals &amp; Resolutions</h2>
          <div className="space-y-3">
            {proposals.map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">{p.category}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    p.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : p.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>{p.status.replace('_', ' ')}</span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{p.title}</h3>
                <p className="text-slate-600">{p.summary}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                  <span className="text-slate-500">
                    {p.estimatedCost ? `Est: ₹${p.estimatedCost.toLocaleString('en-IN')}` : 'Policy Item'} • Votes: {p.votesFor} For / {p.votesAgainst} Against
                  </span>
                  {p.status === 'PENDING_VOTE' && (
                    <div className="flex gap-1.5">
                      <button
                        onClick={async () => {
                          await securityOpsService.voteProposal(p.id, 'REJECT');
                          setMsg(`Voted Against proposal: ${p.title}`);
                          load();
                        }}
                        className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 font-bold"
                      >
                        Reject
                      </button>
                      <button
                        onClick={async () => {
                          await securityOpsService.voteProposal(p.id, 'APPROVE');
                          setMsg(`Approved proposal: ${p.title}`);
                          load();
                        }}
                        className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold"
                      >
                        Approve
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {/* Meetings & Minutes */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>Committee Meetings &amp; Minutes</span>
            </h2>
            {meetings.map((m) => (
              <div key={m.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <strong className="text-slate-900">{m.title}</strong>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    m.status === 'UPCOMING' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-700'
                  }`}>{m.status}</span>
                </div>
                <p className="text-slate-500">{m.date} • {m.time} • {m.venue}</p>
                <ul className="list-disc pl-4 text-slate-600">
                  {m.agenda.map((a, i) => <li key={i}>{a}</li>)}
                </ul>
                {m.minutesSummary && (
                  <p className="text-emerald-800 bg-emerald-50 p-2 rounded-lg mt-1">
                    <strong>Minutes:</strong> {m.minutesSummary}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Pending Facility Approvals + Resident Suggestions */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-900">Pending Facility Approvals &amp; Suggestions</h2>
              <button onClick={() => onNavigate('amenities')} className="text-xs font-semibold text-accent-700">Amenities →</button>
            </div>
            {pendingBookings.map((b) => (
              <div key={b.id} className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between text-xs">
                <div>
                  <strong>{b.amenityName}</strong> — {b.residentName} ({b.flatNumber})
                  <p className="text-slate-500">{b.date} • {b.startTime}–{b.endTime}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={async () => { await amenityDemoService.updateStatus(b.id, 'REJECTED'); load(); }} className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600"><X className="w-3.5 h-3.5" /></button>
                  <button onClick={async () => { await amenityDemoService.updateStatus(b.id, 'APPROVED'); load(); }} className="p-1.5 rounded-lg bg-emerald-600 text-white"><Check className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
            {feedbacks.slice(0, 2).map((f) => (
              <div key={f.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>Suggestion: {f.subject}</span>
                  <span className="text-[10px] text-slate-400">{f.flatNumber}</span>
                </div>
                <p className="text-slate-600 mt-0.5">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Notices + Open Complaints Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5"><Megaphone className="w-4 h-4 text-teal-600" /> Recently Published Notices</h3>
          {notices.map((n) => (
            <div key={n.id} className="p-2.5 rounded-lg bg-slate-50 flex justify-between">
              <span className="font-semibold text-slate-800">{n.title}</span>
              <span className="text-slate-400">{n.viewCount} views</span>
            </div>
          ))}
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5"><ShieldAlert className="w-4 h-4 text-rose-600" /> Active Gate &amp; Safety Incidents</h3>
          {incidents.map((inc) => (
            <div key={inc.id} className="p-2.5 rounded-lg bg-rose-50/50 border border-rose-100 flex justify-between">
              <span className="font-semibold text-slate-800">{inc.title}</span>
              <span className="text-rose-700 font-bold">{inc.severity}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   2. MAINTENANCE STAFF DEMO DASHBOARD
   ═══════════════════════════════════════════════════════ */
export const MaintenanceStaffDashboardPage = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [checklist, setChecklist] = useState([
    { id: 'chk-1', task: 'Inspect Booster Pump Pressure & Valves (Basement)', done: true },
    { id: 'chk-2', task: 'Verify DG Backup Fuel & Auto-Transfer Switch', done: false },
    { id: 'chk-3', task: 'Check Wing A–D Terrace Overhead Tank Float Valves', done: false },
    { id: 'chk-4', task: 'Test Common Corridor Emergency Lights', done: true },
  ]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const all = await complaintDemoService.getAll();
    setComplaints(all);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const activeWorkOrders = complaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED');
  const completedHistory = complaints.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED');

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="bg-slate-900 text-white p-6 rounded-3xl flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/20 border border-orange-400/30 flex items-center justify-center">
            <Wrench className="w-6 h-6 text-orange-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">Technician &amp; Maintenance Workbench</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/20 text-orange-300 border border-orange-400/30">
                DEMO-ONLY PERSONA
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Assigned work orders, asset service tasks, daily engineering checklist &amp; completion logs
            </p>
          </div>
        </div>
      </div>

      <DemoModeBanner
        moduleName="Maintenance Staff Demo Persona"
        storageInfo="Demonstrates technician task execution. Updating work order status here syncs back to the Resident's My Complaints portal."
      />

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">{msg}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Assigned Work Orders &amp; Service Requests ({activeWorkOrders.length})</h2>
          <div className="space-y-3">
            {activeWorkOrders.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-800 text-[10px] font-bold">{c.category}</span>
                    <span className="font-bold text-slate-900">{c.buildingName} • {c.flatNumber}</span>
                    <span className="text-slate-400">({c.status})</span>
                  </div>
                  <p className="font-bold text-slate-900 text-sm mt-1">{c.title}</p>
                  <p className="text-slate-600">{c.description}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {c.status !== 'IN_PROGRESS' && (
                    <button
                      onClick={async () => {
                        await complaintDemoService.updateStatus(c.id, 'IN_PROGRESS', 'Technician started work on site', 'Bharat Kumar (Staff)');
                        setMsg(`Started work on: ${c.title}`);
                        load();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold flex items-center gap-1"
                    >
                      <Play className="w-3 h-3" />
                      <span>Start Job</span>
                    </button>
                  )}
                  <button
                    onClick={async () => {
                      await complaintDemoService.resolve(c.id, 'Completed repair and tested operation on site.');
                      setMsg(`Marked resolved: ${c.title}. Resident notified.`);
                      load();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Complete Job</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-emerald-600" />
              <span>Daily Preventive Checklist</span>
            </h2>
            {checklist.map((item) => (
              <label key={item.id} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    setChecklist((prev) => prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))
                  }
                  className="mt-0.5"
                />
                <span className={item.done ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}>{item.task}</span>
              </label>
            ))}
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2 text-xs">
            <h3 className="text-sm font-bold text-slate-900">Recently Completed History ({completedHistory.length})</h3>
            {completedHistory.slice(0, 4).map((c) => (
              <div key={c.id} className="p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100">
                <p className="font-semibold text-slate-800">{c.title}</p>
                <p className="text-[11px] text-slate-500">{c.flatNumber} • Resolved</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   3. SOCIETY MANAGER DEMO DASHBOARD
   ═══════════════════════════════════════════════════════ */
export const SocietyManagerDashboardPage = ({ onNavigate }: DashboardNavProps) => {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [finStats, setFinStats] = useState({ totalBilled: 0, collected: 0, outstanding: 0, collectionRate: 0 });

  useEffect(() => {
    Promise.all([staffDemoService.getAll(), complaintDemoService.getAll(), maintenanceDemoService.getStats()]).then(
      ([st, cmp, fs]) => {
        setStaff(st);
        setComplaints(cmp);
        setFinStats(fs);
      }
    );
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="bg-navy-900 text-white p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-purple-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">Estate &amp; Society Manager Desk</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-400/30">
                DEMO-ONLY PERSONA
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Daily society operations, staff deployment, complaint SLAs, vendor contracts &amp; daily reporting
            </p>
          </div>
        </div>
        <button onClick={() => onNavigate('reports')} className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-xs font-bold flex items-center gap-1.5">
          <span>Daily Operational Reports</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <DemoModeBanner moduleName="Society Manager Operational Profile" storageInfo="Focused on daily staff allocation, vendor/AMC tracking, and SLA resolution." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Staff On Duty Today</span>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{staff.filter((s) => s.employmentStatus === 'ACTIVE').length} / {staff.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Pending Complaints</span>
          <p className="text-2xl font-bold text-amber-600 mt-1">{complaints.filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED').length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Collection Efficiency</span>
          <p className="text-2xl font-bold text-navy-900 mt-1">{finStats.collectionRate}%</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500">Active Vendor AMCs</span>
          <p className="text-2xl font-bold text-purple-700 mt-1">5 Contracts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2"><Users2 className="w-4 h-4 text-purple-600" /> Staff Shift Allocation</h2>
            <button onClick={() => onNavigate('staff')} className="text-xs font-semibold text-accent-700">Full Roster →</button>
          </div>
          {staff.slice(0, 5).map((s) => (
            <div key={s.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between text-xs">
              <div>
                <p className="font-bold text-slate-900">{s.fullName}</p>
                <p className="text-slate-500">{s.role} • {s.assignedBuilding || 'General'}</p>
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-700">{s.shift}</span>
            </div>
          ))}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2"><IndianRupee className="w-4 h-4 text-emerald-600" /> Vendor &amp; Asset AMC Overview</h2>
            <button onClick={() => onNavigate('complaints')} className="text-xs font-semibold text-accent-700">Work Orders →</button>
          </div>
          {[
            { vendor: 'Schindler India Elevators', service: 'Wing A–D Lift AMC', status: 'Inspection Scheduled (Wing C)' },
            { vendor: 'AquaPure Tank Cleaners', service: 'Overhead & UG Tank Sanitization', status: 'Due Next Week' },
            { vendor: 'Prakash Electricals', service: 'HT Transformer & DG Servicing', status: 'Active SLA' },
            { vendor: 'SecureTech CCTV Solutions', service: 'Gate 2 Camera Replacement', status: 'Quote Approved' },
          ].map((v, i) => (
            <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between text-xs">
              <div>
                <p className="font-bold text-slate-900">{v.vendor}</p>
                <p className="text-slate-500">{v.service}</p>
              </div>
              <span className="px-2 py-0.5 h-fit rounded bg-purple-50 text-purple-700 text-[10px] font-bold">{v.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
