import { useState, useEffect, useCallback } from 'react';
import {
  Building2, Plus, Search, Filter, CheckCircle2, AlertCircle, Loader2,
  Trash2, Edit2, Layers, X, LayoutGrid, Table as TableIcon, Users,
  Eye, UserPlus, ShieldCheck, Home, Phone, Mail, Clock, ArrowRight,
} from 'lucide-react';
import { societyService } from '../../services/societyService';
import { residentService } from '../../services/residentService';
import { visitorDemoService } from '../../services/visitorDemoService';
import { Building, Flat, OccupancyStatus } from '../../types/society';
import { Resident } from '../../types/resident';
import { Visitor } from '../../types/visitor';
import { useAuthStore } from '../../store/authStore';

export const FlatsPage = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'SOCIETY_ADMIN';

  // Data states
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [allResidents, setAllResidents] = useState<Resident[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter states
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');
  const [selectedFloor, setSelectedFloor] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('table');

  // UI / Modal states
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [showAddFlatModal, setShowAddFlatModal] = useState(false);
  const [editingFlat, setEditingFlat] = useState<Flat | null>(null);
  const [inspectingFlat, setInspectingFlat] = useState<Flat | null>(null);
  const [flatHousehold, setFlatHousehold] = useState<Resident[]>([]);
  const [flatVisitors, setFlatVisitors] = useState<Visitor[]>([]);
  const [drawerLoading, setDrawerLoading] = useState(false);

  // Add Flat Form states
  const [newFlatBuildingId, setNewFlatBuildingId] = useState('');
  const [newFlatNumber, setNewFlatNumber] = useState('');
  const [newFlatFloor, setNewFlatFloor] = useState<number>(1);
  const [newFlatStatus, setNewFlatStatus] = useState<OccupancyStatus>('VACANT');

  const [modalError, setModalError] = useState<string | null>(null);

  // Fetch buildings
  const fetchBuildings = useCallback(async () => {
    try {
      const data = await societyService.getBuildings();
      setBuildings(data);
      if (data.length > 0 && !newFlatBuildingId) {
        setNewFlatBuildingId(data[0]._id);
      }
    } catch (err: any) {
      console.error('Failed to fetch buildings:', err);
    }
  }, [newFlatBuildingId]);

  // Fetch flats & residents
  const fetchFlats = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [resData, residentsData] = await Promise.all([
        societyService.getFlats({
          buildingId: selectedBuildingId || undefined,
          floor: selectedFloor !== 'ALL' ? Number(selectedFloor) : undefined,
          occupancyStatus: selectedStatus !== 'ALL' ? selectedStatus : undefined,
          search: searchQuery.trim() || undefined,
          page: currentPage,
          limit: 24,
        }),
        residentService.getResidents({ limit: 100 }).catch(() => ({ residents: [] })),
      ]);
      setFlats(resData.flats);
      setTotalPages(resData.meta.totalPages);
      setTotalCount(resData.meta.total);
      setAllResidents(residentsData.residents);
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error?.message || 'Failed to load flats.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedBuildingId, selectedFloor, selectedStatus, searchQuery, currentPage]);

  useEffect(() => {
    fetchBuildings();
  }, [fetchBuildings]);

  useEffect(() => {
    fetchFlats();
  }, [fetchFlats]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Inspect flat drawer handler
  const handleInspectFlat = async (flat: Flat) => {
    setInspectingFlat(flat);
    setDrawerLoading(true);
    try {
      const [household, visitors] = await Promise.all([
        residentService.getResidentsByFlat(flat._id).catch(() => []),
        visitorDemoService.getVisitors({ search: flat.flatNumber }).catch(() => []),
      ]);
      setFlatHousehold(household);
      setFlatVisitors(visitors);
    } catch (err) {
      console.error('Failed to fetch flat details:', err);
    } finally {
      setDrawerLoading(false);
    }
  };

  // Handle Add Flat
  const handleAddFlat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlatBuildingId || !newFlatNumber.trim()) {
      setModalError('Please specify building and flat number.');
      return;
    }

    const selectedBuilding = buildings.find((b) => b._id === newFlatBuildingId);
    if (selectedBuilding && newFlatFloor > selectedBuilding.totalFloors) {
      setModalError(
        `Floor ${newFlatFloor} exceeds ${selectedBuilding.name}'s max floors (${selectedBuilding.totalFloors}).`
      );
      return;
    }

    setIsActionLoading(true);
    setModalError(null);
    try {
      await societyService.createFlat({
        buildingId: newFlatBuildingId,
        flatNumber: newFlatNumber.trim().toUpperCase(),
        floor: Number(newFlatFloor),
        occupancyStatus: newFlatStatus,
      });
      setShowAddFlatModal(false);
      setNewFlatNumber('');
      setSuccessMessage(`Flat ${newFlatNumber.trim().toUpperCase()} registered successfully.`);
      await fetchFlats();
    } catch (err: any) {
      setModalError(err.response?.data?.error?.message || 'Failed to create flat.');
    } finally {
      setIsActionLoading(false);
    }
  };

  // Handle Update Flat Occupancy
  const handleUpdateFlatStatus = async (flat: Flat, newStatus: OccupancyStatus) => {
    try {
      await societyService.updateFlat(flat._id, { occupancyStatus: newStatus });
      setSuccessMessage(`Flat ${flat.flatNumber} status changed to ${newStatus}.`);
      setEditingFlat(null);
      if (inspectingFlat && inspectingFlat._id === flat._id) {
        setInspectingFlat({ ...inspectingFlat, occupancyStatus: newStatus });
      }
      await fetchFlats();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error?.message || 'Failed to update flat.');
    }
  };

  // Handle Delete Flat
  const handleDeleteFlat = async (flat: Flat) => {
    if (!window.confirm(`Are you sure you want to archive Flat ${flat.flatNumber}?`)) {
      return;
    }
    try {
      await societyService.deleteFlat(flat._id);
      setSuccessMessage(`Flat ${flat.flatNumber} archived.`);
      if (inspectingFlat && inspectingFlat._id === flat._id) {
        setInspectingFlat(null);
      }
      await fetchFlats();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error?.message || 'Failed to archive flat.');
    }
  };

  const getOccupancyBadge = (status: OccupancyStatus) => {
    switch (status) {
      case 'OCCUPIED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'TENANTED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  const selectedBuildingObj = buildings.find((b) => b._id === selectedBuildingId);
  const maxFloorsForFilter = selectedBuildingObj ? selectedBuildingObj.totalFloors : 15;

  return (
    <div className="space-y-6">
      {/* ─── Top Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Residential Flats Directory
            </h1>
            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
              Compound Unique Index
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage residential units, floor assignments, and operational occupancy states
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              setModalError(null);
              setShowAddFlatModal(true);
            }}
            disabled={buildings.length === 0}
            className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Register Flat Unit</span>
          </button>
        )}
      </div>

      {/* Feedback Messages */}
      {successMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* ─── Search & Multi-Filter Controls Bar ─── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-3 items-center justify-between">
        <div className="relative w-full lg:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search flat number (e.g. 101, A-102)..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto">
          {/* Wing Selector */}
          <select
            value={selectedBuildingId}
            onChange={(e) => {
              setSelectedBuildingId(e.target.value);
              setSelectedFloor('ALL');
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="">All Wings ({buildings.length})</option>
            {buildings.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name} ({b.totalFloors} fl)
              </option>
            ))}
          </select>

          {/* Floor Selector */}
          <select
            value={selectedFloor}
            onChange={(e) => {
              setSelectedFloor(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Floors</option>
            {Array.from({ length: maxFloorsForFilter }).map((_, i) => (
              <option key={i + 1} value={i + 1}>
                Floor {i + 1}
              </option>
            ))}
          </select>

          {/* Occupancy Selector */}
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="OCCUPIED">Occupied (Owner)</option>
            <option value="TENANTED">Tenanted</option>
            <option value="VACANT">Vacant</option>
          </select>

          {/* View Toggle */}
          <div className="flex items-center border border-slate-200 rounded-xl p-0.5 bg-slate-50 ml-auto">
            <button
              onClick={() => setViewMode('card')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                viewMode === 'card' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Card Grid"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Data Table"
            >
              <TableIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ─── Flats Content (Cards or Table) ─── */}
      {isLoading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 text-accent-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Loading residential units...</p>
        </div>
      ) : flats.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No flats found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {buildings.length === 0
              ? 'Start by creating your first Wing/Tower from the Buildings module.'
              : 'No residential units match your current filter settings.'}
          </p>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {flats.map((flat) => {
            const buildingObj = typeof flat.buildingId === 'object' ? flat.buildingId : null;
            const occupants = allResidents.filter(
              (r) =>
                (typeof r.flatId === 'object' && r.flatId?._id === flat._id) ||
                r.flatId === flat._id
            );
            const isOcc = flat.occupancyStatus === 'OCCUPIED';
            const isTen = flat.occupancyStatus === 'TENANTED';

            return (
              <div
                key={flat._id}
                onClick={() => handleInspectFlat(flat)}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-card-hover hover:border-slate-300 cursor-pointer transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <span className="font-mono font-bold text-base text-slate-900 group-hover:text-accent-700 transition-colors">
                      {flat.flatNumber}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      Fl {flat.floor}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mb-3">
                    {buildingObj?.name || 'Wing'}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <span
                    className={`inline-block w-full text-center text-[10px] font-bold px-2 py-0.5 rounded-lg border ${getOccupancyBadge(
                      flat.occupancyStatus
                    )}`}
                  >
                    {flat.occupancyStatus}
                  </span>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>{occupants.length}</span>
                    </span>
                    <span className="font-semibold text-accent-700 group-hover:translate-x-0.5 transition-transform">
                      Inspect →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="py-3 px-5">Flat Number</th>
                  <th className="py-3 px-5">Wing / Tower</th>
                  <th className="py-3 px-5">Floor</th>
                  <th className="py-3 px-5">Occupants</th>
                  <th className="py-3 px-5">Occupancy Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {flats.map((flat) => {
                  const buildingObj = typeof flat.buildingId === 'object' ? flat.buildingId : null;
                  const occupants = allResidents.filter(
                    (r) =>
                      (typeof r.flatId === 'object' && r.flatId?._id === flat._id) ||
                      r.flatId === flat._id
                  );

                  return (
                    <tr
                      key={flat._id}
                      onClick={() => handleInspectFlat(flat)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-5 font-bold text-slate-900 font-mono">
                        {flat.flatNumber}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 font-medium">
                        {buildingObj?.name || 'N/A'}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 font-mono">
                        Floor {flat.floor}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>{occupants.length} resident{occupants.length !== 1 ? 's' : ''}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getOccupancyBadge(
                            flat.occupancyStatus
                          )}`}
                        >
                          {flat.occupancyStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div
                          className="flex items-center justify-end gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => handleInspectFlat(flat)}
                            title="Inspect Flat & Household"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-accent-700 hover:bg-slate-100 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => setEditingFlat(flat)}
                                title="Change Occupancy Status"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteFlat(flat)}
                                title="Archive Flat"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-slate-100 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
              <span>
                Page {currentPage} of {totalPages} ({totalCount} total units)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Modal: Register Flat ─── */}
      {showAddFlatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">Register Residential Flat Unit</h3>
              </div>
              <button
                onClick={() => setShowAddFlatModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleAddFlat} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Wing / Tower *
                </label>
                <select
                  value={newFlatBuildingId}
                  onChange={(e) => setNewFlatBuildingId(e.target.value)}
                  className="form-input text-xs"
                >
                  {buildings.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name} (Max {b.totalFloors} floors)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Flat Number / Unit ID *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 101, A-204"
                  value={newFlatNumber}
                  onChange={(e) => setNewFlatNumber(e.target.value.toUpperCase())}
                  className="form-input text-xs uppercase font-mono"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Unique constraint enforced per building wing.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Floor Level *</label>
                <input
                  type="number"
                  min="0"
                  value={newFlatFloor}
                  onChange={(e) => setNewFlatFloor(Number(e.target.value))}
                  className="form-input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Initial Occupancy Status
                </label>
                <select
                  value={newFlatStatus}
                  onChange={(e) => setNewFlatStatus(e.target.value as OccupancyStatus)}
                  className="form-input text-xs"
                >
                  <option value="VACANT">Vacant</option>
                  <option value="OCCUPIED">Occupied (Owner)</option>
                  <option value="TENANTED">Tenanted</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddFlatModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isActionLoading}
                  className="btn-primary text-xs py-2 px-4"
                >
                  {isActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Flat</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal: Edit Flat Occupancy ─── */}
      {editingFlat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-sm">
                Change Occupancy: Unit {editingFlat.flatNumber}
              </h3>
              <button onClick={() => setEditingFlat(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Select the new operational occupancy status for this flat:
            </p>

            <div className="space-y-2">
              {(['VACANT', 'OCCUPIED', 'TENANTED'] as OccupancyStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => handleUpdateFlatStatus(editingFlat, status)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border text-left transition-colors ${
                    editingFlat.occupancyStatus === status
                      ? 'border-accent-600 bg-accent-50 text-accent-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{status}</span>
                  {editingFlat.occupancyStatus === status && (
                    <CheckCircle2 className="w-4 h-4 text-accent-600" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── Detailed Flat Dossier Drawer ─── */}
      {inspectingFlat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-dialog border border-slate-200 max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col">
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <Home className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      Unit Dossier — Flat {inspectingFlat.flatNumber}
                    </h2>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getOccupancyBadge(
                        inspectingFlat.occupancyStatus
                      )}`}
                    >
                      {inspectingFlat.occupancyStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {typeof inspectingFlat.buildingId === 'object' ? inspectingFlat.buildingId.name : 'Wing'} • Floor {inspectingFlat.floor}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectingFlat(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {drawerLoading ? (
                <div className="py-12 text-center">
                  <Loader2 className="w-7 h-7 text-accent-600 animate-spin mx-auto mb-2" />
                  <p className="text-xs text-slate-400">Loading household & gate logs...</p>
                </div>
              ) : (
                <>
                  {/* Household Members */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-indigo-600" />
                        <span>Registered Household Residents ({flatHousehold.length})</span>
                      </h3>
                    </div>

                    {flatHousehold.length === 0 ? (
                      <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                        No residents currently assigned to this unit.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {flatHousehold.map((member) => (
                          <div
                            key={member._id}
                            className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">
                                {member.fullName.charAt(0)}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-900">{member.fullName}</p>
                                <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-0.5">
                                  {member.phone && (
                                    <span className="flex items-center gap-1">
                                      <Phone className="w-3 h-3" /> {member.phone}
                                    </span>
                                  )}
                                  {member.email && (
                                    <span className="flex items-center gap-1">
                                      <Mail className="w-3 h-3" /> {member.email}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                {member.residentCategory}
                              </span>
                              {member.isOccupant && (
                                <p className="text-[9px] text-emerald-600 font-medium mt-0.5">
                                  Primary Occupant
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Visitor Activity for Flat */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Security Desk Visitor Logs for this Unit</span>
                      </h3>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        DEMO
                      </span>
                    </div>

                    {flatVisitors.length === 0 ? (
                      <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                        No gate visitor records logged for Flat {inspectingFlat.flatNumber}.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {flatVisitors.map((v) => (
                          <div
                            key={v.id}
                            className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between"
                          >
                            <div>
                              <p className="text-xs font-bold text-slate-900">{v.fullName}</p>
                              <p className="text-[11px] text-slate-400">{v.purposeOfVisit}</p>
                            </div>
                            <div className="text-right">
                              <span
                                className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                  v.status === 'CHECKED_IN'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {v.status}
                              </span>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                {new Date(v.checkInTime).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between">
              {isAdmin ? (
                <button
                  onClick={() => setEditingFlat(inspectingFlat)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Change Occupancy State
                </button>
              ) : (
                <span className="text-xs text-slate-400">Protected Society Ledger</span>
              )}
              <button
                onClick={() => setInspectingFlat(null)}
                className="btn-secondary text-xs py-1.5 px-4"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
