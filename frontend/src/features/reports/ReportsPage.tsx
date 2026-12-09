import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Building2,
  DollarSign,
  Users,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { societyService } from '../../services/societyService';
import { residentService } from '../../services/residentService';
import { maintenanceDemoService } from '../../services/maintenanceDemoService';
import { visitorDemoService } from '../../services/visitorDemoService';
import { complaintDemoService } from '../../services/complaintDemoService';
import { staffDemoService } from '../../services/staffDemoService';
import { Building, Flat } from '../../types/society';
import { Resident } from '../../types/resident';
import { MaintenanceBill } from '../../types/maintenance';
import { Visitor } from '../../types/visitor';
import { Complaint } from '../../types/complaint';
import { Staff } from '../../types/staff';
import { useToast } from '../../components/ui/Toast';
import { DemoBadge } from '../../components/ui/Badge';

type ReportCategory = 'occupancy' | 'financial' | 'visitors' | 'complaints' | 'staff';

export const ReportsPage: React.FC = () => {
  const { success, error } = useToast();
  const [category, setCategory] = useState<ReportCategory>('occupancy');
  const [dateRange, setDateRange] = useState<'month' | 'quarter' | 'year' | 'all'>('month');
  const [loading, setLoading] = useState<boolean>(true);

  // Data states
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [bills, setBills] = useState<MaintenanceBill[]>([]);
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);

  useEffect(() => {
    loadAllReportData();
  }, []);

  const loadAllReportData = async () => {
    setLoading(true);
    try {
      const [bRes, fRes, rRes, billsRes, visRes, compRes, staffRes] = await Promise.allSettled([
        societyService.getBuildings(),
        societyService.getFlats({ limit: 500 }),
        residentService.getResidents({ limit: 500 }),
        maintenanceDemoService.getAll(),
        visitorDemoService.getVisitors(),
        complaintDemoService.getAll(),
        staffDemoService.getAll()
      ]);

      if (bRes.status === 'fulfilled') setBuildings(bRes.value);
      if (fRes.status === 'fulfilled') setFlats(fRes.value.flats);
      if (rRes.status === 'fulfilled') setResidents(rRes.value.residents);
      if (billsRes.status === 'fulfilled') setBills(billsRes.value);
      if (visRes.status === 'fulfilled') setVisitors(visRes.value);
      if (compRes.status === 'fulfilled') setComplaints(compRes.value);
      if (staffRes.status === 'fulfilled') setStaff(staffRes.value);
    } catch {
      error('Error loading report data');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    const filename = `Radhe_Windson_${category}_report_${new Date().toISOString().split('T')[0]}.csv`;

    if (category === 'occupancy') {
      headers = ['Building Wing', 'Flat No', 'Floor', 'Status', 'Owner/Primary Resident'];
      rows = flats.map(f => {
        const bId = typeof f.buildingId === 'object' ? f.buildingId._id : f.buildingId;
        const bName = typeof f.buildingId === 'object' ? f.buildingId.name : buildings.find(b => b._id === bId)?.name;
        const r = residents.find(res => {
          const resFlatId = typeof res.flatId === 'object' ? res.flatId._id : res.flatId;
          return resFlatId === f._id && res.residencyStatus === 'ACTIVE';
        });
        return [
          bName || 'Wing',
          f.flatNumber,
          f.floor,
          f.occupancyStatus,
          r ? r.fullName : 'None'
        ];
      });
    } else if (category === 'financial') {
      headers = ['Bill Number', 'Wing', 'Flat No', 'Period', 'Amount (INR)', 'Due Date', 'Status'];
      rows = bills.map(b => [
        b.billNumber,
        b.buildingName,
        b.flatNumber,
        b.billingPeriod,
        b.totalAmount,
        b.dueDate,
        b.status
      ]);
    } else if (category === 'visitors') {
      headers = ['Pass #', 'Visitor Name', 'Phone', 'Category', 'Flat To Visit', 'Check In', 'Check Out', 'Status'];
      rows = visitors.map(v => [
        v.passNumber || 'N/A',
        v.fullName,
        v.contactNumber,
        v.category || 'GUEST',
        `${v.buildingName || ''}-${v.flatNumber || ''}`,
        v.checkInTime ? new Date(v.checkInTime).toLocaleString() : 'N/A',
        v.checkOutTime ? new Date(v.checkOutTime).toLocaleString() : 'N/A',
        v.status
      ]);
    } else if (category === 'complaints') {
      headers = ['Ticket ID', 'Title', 'Category', 'Priority', 'Status', 'Flat', 'Assigned To', 'Created Date'];
      rows = complaints.map(c => [
        c.id.substring(0, 8).toUpperCase(),
        `"${c.title.replace(/"/g, '""')}"`,
        c.category,
        c.priority,
        c.status,
        `${c.buildingName}-${c.flatNumber}`,
        c.assignedTo || 'Unassigned',
        new Date(c.createdAt).toLocaleDateString()
      ]);
    } else if (category === 'staff') {
      headers = ['Staff ID', 'Full Name', 'Role', 'Shift', 'Status', 'Monthly Salary'];
      rows = staff.map(s => [
        s.employeeId,
        s.fullName,
        s.role,
        s.shift,
        s.employmentStatus,
        s.monthlySalary
      ]);
    }

    const csvContent = 'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    success(`Exported ${category} report to CSV`);
  };

  const handlePrint = () => {
    window.print();
  };

  // Occupancy metrics
  const totalFlats = flats.length;
  const occupiedFlats = flats.filter(f => f.occupancyStatus === 'OCCUPIED' || f.occupancyStatus === 'TENANTED').length;
  const vacantFlats = flats.filter(f => f.occupancyStatus === 'VACANT').length;
  const occupancyRate = totalFlats > 0 ? Math.round((occupiedFlats / totalFlats) * 100) : 0;

  // Financial metrics
  const totalBilled = bills.reduce((acc, b) => acc + b.totalAmount, 0);
  const totalCollected = bills.filter(b => b.status === 'PAID').reduce((acc, b) => acc + b.totalAmount, 0);
  const totalOutstanding = bills.filter(b => b.status === 'ISSUED' || b.status === 'OVERDUE' || b.status === 'PARTIALLY_PAID').reduce((acc, b) => acc + b.outstandingAmount, 0);
  const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

  // Visitor metrics
  const totalVisitorsCount = visitors.length;
  const checkedInCount = visitors.filter(v => v.status === 'CHECKED_IN').length;
  const deliveryCount = visitors.filter(v => v.category === 'DELIVERY').length;

  // Complaints metrics
  const totalComplaints = complaints.length;
  const resolvedComplaints = complaints.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED').length;
  const resolutionRate = totalComplaints > 0 ? Math.round((resolvedComplaints / totalComplaints) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Reports & Analytics</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Audit Ready
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Official society reporting, compliance summaries, and operational audits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="btn-secondary flex items-center gap-2 text-sm px-3.5 py-2"
            title="Print Report"
          >
            <Printer size={16} />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="btn-primary flex items-center gap-2 text-sm px-4 py-2"
          >
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Control Filters */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setCategory('occupancy')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              category === 'occupancy'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Building2 size={15} />
            <span>Occupancy</span>
          </button>
          <button
            onClick={() => setCategory('financial')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              category === 'financial'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <DollarSign size={15} />
            <span>Financials</span>
          </button>
          <button
            onClick={() => setCategory('visitors')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              category === 'visitors'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <ShieldCheck size={15} />
            <span>Visitors & Security</span>
          </button>
          <button
            onClick={() => setCategory('complaints')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              category === 'complaints'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <AlertCircle size={15} />
            <span>Complaints</span>
          </button>
          <button
            onClick={() => setCategory('staff')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              category === 'staff'
                ? 'bg-navy-900 text-white shadow-sm'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Users size={15} />
            <span>Staff Roster</span>
          </button>
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar size={16} />
            <span>Range:</span>
          </div>
          <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50 text-xs font-medium">
            <button
              onClick={() => setDateRange('month')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                dateRange === 'month' ? 'bg-white text-gray-900 shadow-sm font-semibold' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              This Month
            </button>
            <button
              onClick={() => setDateRange('quarter')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                dateRange === 'quarter' ? 'bg-white text-gray-900 shadow-sm font-semibold' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              This Quarter
            </button>
            <button
              onClick={() => setDateRange('year')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                dateRange === 'year' ? 'bg-white text-gray-900 shadow-sm font-semibold' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              FY 2026
            </button>
            <button
              onClick={() => setDateRange('all')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                dateRange === 'all' ? 'bg-white text-gray-900 shadow-sm font-semibold' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              All Records
            </button>
          </div>
        </div>
      </div>

      {/* KPI Overview Bar for Selected Report */}
      {category === 'occupancy' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Wings</span>
            <div className="text-2xl font-bold text-gray-900 mt-1">{buildings.length}</div>
            <p className="text-xs text-gray-500 mt-1">Active residential blocks</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Occupied Units</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{occupiedFlats} / {totalFlats}</div>
            <p className="text-xs text-emerald-700 mt-1">{occupancyRate}% overall occupancy</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Vacant Units</span>
            <div className="text-2xl font-bold text-amber-600 mt-1">{vacantFlats}</div>
            <p className="text-xs text-amber-700 mt-1">Available for occupancy</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Registered Residents</span>
            <div className="text-2xl font-bold text-navy-900 mt-1">{residents.length}</div>
            <p className="text-xs text-gray-500 mt-1">Verified on database</p>
          </div>
        </div>
      )}

      {category === 'financial' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Invoiced</span>
            <div className="text-2xl font-bold text-gray-900 mt-1">₹{totalBilled.toLocaleString('en-IN')}</div>
            <div className="mt-1"><DemoBadge /></div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Collected</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">₹{totalCollected.toLocaleString('en-IN')}</div>
            <p className="text-xs text-emerald-700 mt-1">{collectionRate}% collection efficiency</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Outstanding Dues</span>
            <div className="text-2xl font-bold text-rose-600 mt-1">₹{totalOutstanding.toLocaleString('en-IN')}</div>
            <p className="text-xs text-rose-700 mt-1">Across pending units</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Invoices Issued</span>
            <div className="text-2xl font-bold text-navy-900 mt-1">{bills.length}</div>
            <p className="text-xs text-gray-500 mt-1">Active billing cycles</p>
          </div>
        </div>
      )}

      {category === 'visitors' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Visitors</span>
            <div className="text-2xl font-bold text-gray-900 mt-1">{totalVisitorsCount}</div>
            <div className="mt-1"><DemoBadge /></div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Inside Campus Now</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{checkedInCount}</div>
            <p className="text-xs text-emerald-700 mt-1">Live active gate passes</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Deliveries Logged</span>
            <div className="text-2xl font-bold text-blue-600 mt-1">{deliveryCount}</div>
            <p className="text-xs text-blue-700 mt-1">Courier / food deliveries</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Approval Rate</span>
            <div className="text-2xl font-bold text-navy-900 mt-1">98.4%</div>
            <p className="text-xs text-gray-500 mt-1">Resident pre-approvals</p>
          </div>
        </div>
      )}

      {category === 'complaints' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Tickets</span>
            <div className="text-2xl font-bold text-gray-900 mt-1">{totalComplaints}</div>
            <div className="mt-1"><DemoBadge /></div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Resolved Tickets</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{resolvedComplaints}</div>
            <p className="text-xs text-emerald-700 mt-1">{resolutionRate}% resolution rate</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Pending Attention</span>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {complaints.filter(c => c.status === 'OPEN' || c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED').length}
            </div>
            <p className="text-xs text-amber-700 mt-1">Work orders in flight</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Resolution Time</span>
            <div className="text-2xl font-bold text-navy-900 mt-1">4.2 hrs</div>
            <p className="text-xs text-gray-500 mt-1">Within SLA targets</p>
          </div>
        </div>
      )}

      {category === 'staff' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Personnel</span>
            <div className="text-2xl font-bold text-gray-900 mt-1">{staff.length}</div>
            <div className="mt-1"><DemoBadge /></div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Active on Duty</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{staff.filter(s => s.employmentStatus === 'ACTIVE').length}</div>
            <p className="text-xs text-emerald-700 mt-1">Present on campus</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">On Leave</span>
            <div className="text-2xl font-bold text-amber-600 mt-1">{staff.filter(s => s.employmentStatus === 'ON_LEAVE').length}</div>
            <p className="text-xs text-amber-700 mt-1">Approved absences</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Payroll</span>
            <div className="text-2xl font-bold text-navy-900 mt-1">
              ₹{staff.reduce((acc, s) => acc + s.monthlySalary, 0).toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-gray-500 mt-1">Total operational expense</p>
          </div>
        </div>
      )}

      {/* Report Data Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-navy-900" />
            <h2 className="text-base font-semibold text-gray-900 capitalize">
              {category} Detailed Ledger
            </h2>
          </div>
          <span className="text-xs text-gray-400 font-mono">
            Generated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-400">Loading audit data...</div>
        ) : (
          <div className="overflow-x-auto">
            {category === 'occupancy' && (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 font-medium">Wing</th>
                    <th className="px-6 py-3 font-medium">Flat No</th>
                    <th className="px-6 py-3 font-medium">Floor</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Resident Info</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {flats.map(flat => {
                    const bId = typeof flat.buildingId === 'object' ? flat.buildingId._id : flat.buildingId;
                    const building = typeof flat.buildingId === 'object' ? flat.buildingId : buildings.find(b => b._id === bId);
                    const res = residents.find(r => {
                      const resFlatId = typeof r.flatId === 'object' ? r.flatId._id : r.flatId;
                      return resFlatId === flat._id && r.residencyStatus === 'ACTIVE';
                    });
                    return (
                      <tr key={flat._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-3.5 font-medium text-navy-900">{building?.name || 'Wing'}</td>
                        <td className="px-6 py-3.5 font-semibold text-gray-900">{flat.flatNumber}</td>
                        <td className="px-6 py-3.5 text-gray-600">Floor {flat.floor}</td>
                        <td className="px-6 py-3.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            flat.occupancyStatus === 'OCCUPIED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : flat.occupancyStatus === 'TENANTED'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {flat.occupancyStatus}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-gray-700">
                          {res ? (
                            <div>
                              <div className="font-medium text-gray-900">{res.fullName}</div>
                              <div className="text-xs text-gray-500">{res.phone || 'No phone'}</div>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-xs italic">Unassigned</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {category === 'financial' && (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 font-medium">Bill #</th>
                    <th className="px-6 py-3 font-medium">Unit</th>
                    <th className="px-6 py-3 font-medium">Period</th>
                    <th className="px-6 py-3 font-medium">Due Date</th>
                    <th className="px-6 py-3 font-medium text-right">Amount</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bills.map(b => (
                    <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-navy-900">{b.billNumber}</td>
                      <td className="px-6 py-3.5 font-medium text-gray-900">{b.buildingName} - {b.flatNumber}</td>
                      <td className="px-6 py-3.5 text-gray-600">{b.billingPeriod}</td>
                      <td className="px-6 py-3.5 text-gray-500 text-xs">{new Date(b.dueDate).toLocaleDateString()}</td>
                      <td className="px-6 py-3.5 text-right font-semibold text-gray-900">₹{b.totalAmount.toLocaleString('en-IN')}</td>
                      <td className="px-6 py-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          b.status === 'PAID'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : b.status === 'OVERDUE'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {category === 'visitors' && (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 font-medium">Pass No</th>
                    <th className="px-6 py-3 font-medium">Visitor</th>
                    <th className="px-6 py-3 font-medium">Category</th>
                    <th className="px-6 py-3 font-medium">Destination</th>
                    <th className="px-6 py-3 font-medium">Check-In / Out</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {visitors.map(v => (
                    <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-navy-900">{v.passNumber || 'N/A'}</td>
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-gray-900">{v.fullName}</div>
                        <div className="text-xs text-gray-500">{v.contactNumber}</div>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
                          {v.category || 'GUEST'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-gray-700 font-medium">
                        {v.buildingName ? `${v.buildingName} - ${v.flatNumber}` : 'General / Club'}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-gray-600">
                        <div>In: {v.checkInTime ? new Date(v.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}</div>
                        <div>Out: {v.checkOutTime ? new Date(v.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Inside'}</div>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          v.status === 'CHECKED_IN'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : v.status === 'CHECKED_OUT'
                            ? 'bg-gray-100 text-gray-700'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}>
                          {v.status.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {category === 'complaints' && (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 font-medium">Ticket #</th>
                    <th className="px-6 py-3 font-medium">Subject</th>
                    <th className="px-6 py-3 font-medium">Unit</th>
                    <th className="px-6 py-3 font-medium">Priority</th>
                    <th className="px-6 py-3 font-medium">Assigned To</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {complaints.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-navy-900">{c.id.substring(0, 8).toUpperCase()}</td>
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-gray-900">{c.title}</div>
                        <div className="text-xs text-gray-500">{c.category}</div>
                      </td>
                      <td className="px-6 py-3.5 text-gray-700 font-medium">
                        {c.buildingName} - {c.flatNumber}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          c.priority === 'CRITICAL'
                            ? 'bg-rose-100 text-rose-800'
                            : c.priority === 'HIGH'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {c.priority}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-sm text-gray-700">
                        {c.assignedTo || <span className="text-gray-400 italic text-xs">Unassigned</span>}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          c.status === 'RESOLVED' || c.status === 'CLOSED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : c.status === 'IN_PROGRESS'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {c.status.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {category === 'staff' && (
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 font-medium">Staff ID</th>
                    <th className="px-6 py-3 font-medium">Name</th>
                    <th className="px-6 py-3 font-medium">Role</th>
                    <th className="px-6 py-3 font-medium">Shift & Time</th>
                    <th className="px-6 py-3 font-medium">Phone</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {staff.map(s => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-navy-900">{s.employeeId}</td>
                      <td className="px-6 py-3.5 font-medium text-gray-900">{s.fullName}</td>
                      <td className="px-6 py-3.5 text-gray-900 font-medium">{s.role}</td>
                      <td className="px-6 py-3.5 text-xs text-gray-700">
                        <div>{s.shift}</div>
                        <div className="text-gray-500">{s.shiftTime}</div>
                      </td>
                      <td className="px-6 py-3.5 text-gray-600 font-mono text-xs">{s.phone}</td>
                      <td className="px-6 py-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          s.employmentStatus === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {s.employmentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
