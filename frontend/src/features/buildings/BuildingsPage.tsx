import { useState, useEffect, useCallback } from 'react';
import {
  Building2, Plus, Search, CheckCircle2, AlertCircle, Loader2,
  Edit2, X, LayoutGrid, Table as TableIcon, Layers, Users,
  ArrowRight, Eye, Calendar, TrendingUp, UserCheck, UserX,
  Filter, Shield,
} from 'lucide-react';
import { societyService } from '../../services/societyService';
import { residentService } from '../../services/residentService';
import { Building, Flat } from '../../types/society';
import { Resident } from '../../types/resident';

export const BuildingsPage = () => {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [allFlats, setAllFlats] = useState<Flat[]>([]);
  const [allResidents, setAllResidents] = useState<Resident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card');

  // Add / Edit Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Detail View Drawer / Modal state
  const [selectedBuildingDetail, setSelectedBuildingDetail] = useState<Building | null>(null);
  const [activeFloorFilter, setActiveFloorFilter] = useState<number | 'ALL'>('ALL');

  const [name, setName] = useState('');
  const [totalFloors, setTotalFloors] = useState(10);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [buildingData, resData] = await Promise.all([
        societyService.getBuildings(),
        residentService.getResidents({ limit: 100 }).catch(() => ({ residents: [] })),
      ]);
      setBuildings(buildingData);
      setAllResidents(resData.residents);

      const flatPromises = buildingData.map((b) =>
        societyService.getFlats({ buildingId: b._id, limit: 100 })
      );
      const flatResults = await Promise.all(flatPromises);
      setAllFlats(flatResults.flatMap((r) => r.flats));
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load buildings.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const openAdd = () => {
    setEditingBuilding(null);
    setName('');
    setTotalFloors(10);
    setModalError(null);
    setShowModal(true);
  };

  const openEdit = (b: Building, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditingBuilding(b);
    setName(b.name);
    setTotalFloors(b.totalFloors);
    setModalError(null);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setModalError('Building name is required.');
      return;
    }
    setIsActionLoading(true);
    setModalError(null);
    try {
      if (editingBuilding) {
        await societyService.updateBuilding(editingBuilding._id, {
          name: name.trim(),
          totalFloors: Number(totalFloors),
        });
        setSuccessMessage('Building updated successfully.');
      } else {
        await societyService.createBuilding({
          name: name.trim(),
          totalFloors: Number(totalFloors),
        });
        setSuccessMessage('Building added successfully.');
      }
      setShowModal(false);
      await fetchData();
    } catch (err: any) {
      setModalError(err.response?.data?.error?.message || 'Operation failed.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const getBuildingStats = (buildingId: string) => {
    const bFlats = allFlats.filter((f) => {
      const fbId = typeof f.buildingId === 'object' ? f.buildingId._id : f.buildingId;
      return fbId === buildingId;
    });
    const occupied = bFlats.filter((f) => f.occupancyStatus === 'OCCUPIED').length;
    const tenanted = bFlats.filter((f) => f.occupancyStatus === 'TENANTED').length;
    const vacant = bFlats.filter((f) => f.occupancyStatus === 'VACANT').length;
    const totalOccupied = occupied + tenanted;
    const total = bFlats.length;
    const occupancyRate = total > 0 ? Math.round((totalOccupied / total) * 100) : 0;

    return {
      total,
      occupied,
      tenanted,
      vacant,
      totalOccupied,
      occupancyRate,
      flats: bFlats,
    };
  };

  const filteredBuildings = buildings.filter((b) =>
    b.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // When inspecting a building detail:
  const detailStats = selectedBuildingDetail ? getBuildingStats(selectedBuildingDetail._id) : null;
  const detailFlats = detailStats
    ? activeFloorFilter === 'ALL'
      ? detailStats.flats
      : detailStats.flats.filter((f) => f.floor === activeFloorFilter)
    : [];

  const detailResidents = selectedBuildingDetail
    ? allResidents.filter((r) => {
        if (typeof r.flatId === 'object' && r.flatId !== null) {
          const bId = typeof r.flatId.buildingId === 'object' ? r.flatId.buildingId._id : r.flatId.buildingId;
          return bId === selectedBuildingDetail._id;
        }
        return false;
      })
    : [];

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Buildings & Wings Directory</h1>
            <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
              Live Backend
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage society towers, architectural floors, and residential wing occupancy
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={openAdd}
            className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Building / Wing</span>
          </button>
        </div>
      </div>

      {/* Feedback messages */}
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

      {/* ─── Controls Bar: Search & View Toggle ─── */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search towers (e.g. Wing A, Tower 1)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-medium">
            {filteredBuildings.length} {filteredBuildings.length === 1 ? 'Wing' : 'Wings'}
          </span>

          <div className="flex items-center border border-slate-200 rounded-xl p-0.5 bg-slate-50">
            <button
              onClick={() => setViewMode('card')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                viewMode === 'card' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Card View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
              title="Table View"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── Building Cards View ─── */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-accent-600 animate-spin" />
        </div>
      ) : filteredBuildings.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No Wings Configured</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {buildings.length === 0
              ? 'Add your first building or wing to configure the residential society hierarchy.'
              : 'No buildings match your current search query.'}
          </p>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBuildings.map((b) => {
            const stats = getBuildingStats(b._id);
            return (
              <div
                key={b._id}
                onClick={() => {
                  setSelectedBuildingDetail(b);
                  setActiveFloorFilter('ALL');
                }}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-card-hover hover:border-slate-300 cursor-pointer transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-accent-700 transition-colors">
                          {b.name}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {b.totalFloors} Floors configured
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => openEdit(b, e)}
                        title="Edit building specification"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-accent-600 hover:bg-slate-100 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* 4-cell stats matrix */}
                  <div className="grid grid-cols-4 gap-2 my-4">
                    <div className="text-center py-2 px-1 rounded-xl bg-slate-50">
                      <p className="text-base font-bold text-slate-800 leading-none">{stats.total}</p>
                      <p className="text-[9px] text-slate-400 mt-1">Total</p>
                    </div>
                    <div className="text-center py-2 px-1 rounded-xl bg-emerald-50">
                      <p className="text-base font-bold text-emerald-700 leading-none">{stats.occupied}</p>
                      <p className="text-[9px] text-emerald-600 mt-1">Owners</p>
                    </div>
                    <div className="text-center py-2 px-1 rounded-xl bg-blue-50">
                      <p className="text-base font-bold text-blue-700 leading-none">{stats.tenanted}</p>
                      <p className="text-[9px] text-blue-600 mt-1">Tenanted</p>
                    </div>
                    <div className="text-center py-2 px-1 rounded-xl bg-amber-50">
                      <p className="text-base font-bold text-amber-700 leading-none">{stats.vacant}</p>
                      <p className="text-[9px] text-amber-600 mt-1">Vacant</p>
                    </div>
                  </div>

                  {/* Occupancy progress bar */}
                  <div className="space-y-1.5 mb-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-medium">Occupancy Ratio</span>
                      <span className="font-bold text-slate-800">{stats.occupancyRate}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent-500 transition-all duration-500"
                        style={{ width: `${stats.occupancyRate}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="text-[11px] text-slate-400">
                    Updated {new Date(b.updatedAt).toLocaleDateString()}
                  </span>
                  <span className="font-semibold text-accent-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>Inspect Wing</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ─── Building Table View ─── */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="py-3 px-5">Wing Identifier</th>
                  <th className="py-3 px-5">Floors</th>
                  <th className="py-3 px-5">Total Units</th>
                  <th className="py-3 px-5">Occupied</th>
                  <th className="py-3 px-5">Tenanted</th>
                  <th className="py-3 px-5">Vacant</th>
                  <th className="py-3 px-5">Occupancy %</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredBuildings.map((b) => {
                  const stats = getBuildingStats(b._id);
                  return (
                    <tr
                      key={b._id}
                      onClick={() => {
                        setSelectedBuildingDetail(b);
                        setActiveFloorFilter('ALL');
                      }}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-5 font-bold text-slate-900 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-purple-600" />
                        <span>{b.name}</span>
                      </td>
                      <td className="py-3.5 px-5 font-mono text-slate-600">{b.totalFloors} floors</td>
                      <td className="py-3.5 px-5 font-bold text-slate-800">{stats.total}</td>
                      <td className="py-3.5 px-5 text-emerald-700 font-semibold">{stats.occupied}</td>
                      <td className="py-3.5 px-5 text-blue-700 font-semibold">{stats.tenanted}</td>
                      <td className="py-3.5 px-5 text-amber-700 font-semibold">{stats.vacant}</td>
                      <td className="py-3.5 px-5">
                        <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {stats.occupancyRate}%
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => {
                              setSelectedBuildingDetail(b);
                              setActiveFloorFilter('ALL');
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-accent-700 hover:bg-slate-100"
                            title="View details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => openEdit(b, e)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100"
                            title="Edit building"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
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

      {/* ─── Modal: Building Add / Edit ─── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  {editingBuilding ? `Edit ${editingBuilding.name}` : 'Add Building / Wing'}
                </h3>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Wing / Tower Identifier *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Wing A, Tower 1, West Wing"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Total Configured Floors *
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={totalFloors}
                  onChange={(e) => setTotalFloors(Number(e.target.value))}
                  className="form-input text-xs font-mono"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Enforces floor range validation when adding flats to this building.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
                  <span>{editingBuilding ? 'Update Wing' : 'Save Wing'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Detailed Wing Inspection Drawer / Modal ─── */}
      {selectedBuildingDetail && detailStats && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-dialog border border-slate-200 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {selectedBuildingDetail.name} — Comprehensive Wing Dossier
                    </h2>
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                      Live Specs
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedBuildingDetail.totalFloors} Floors • {detailStats.total} Units Registered • {detailStats.occupancyRate}% Occupied
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedBuildingDetail(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Stats Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <p className="text-xs text-slate-400 font-medium">Total Flats</p>
                  <p className="text-xl font-bold text-slate-900 mt-0.5">{detailStats.total}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                  <p className="text-xs text-emerald-700 font-medium">Owner Occupied</p>
                  <p className="text-xl font-bold text-emerald-800 mt-0.5">{detailStats.occupied}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-center">
                  <p className="text-xs text-blue-700 font-medium">Tenanted</p>
                  <p className="text-xl font-bold text-blue-800 mt-0.5">{detailStats.tenanted}</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-center">
                  <p className="text-xs text-amber-700 font-medium">Vacant Units</p>
                  <p className="text-xl font-bold text-amber-800 mt-0.5">{detailStats.vacant}</p>
                </div>
              </div>

              {/* Floor-wise inspection selector */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <span>Floor Level Inspection Matrix</span>
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    Click floor to inspect flats on that level
                  </span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
                  <button
                    onClick={() => setActiveFloorFilter('ALL')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                      activeFloorFilter === 'ALL'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    All Floors ({detailStats.total})
                  </button>
                  {Array.from({ length: selectedBuildingDetail.totalFloors }).map((_, i) => {
                    const floorNum = i + 1;
                    const countOnFloor = detailStats.flats.filter((f) => f.floor === floorNum).length;
                    return (
                      <button
                        key={floorNum}
                        onClick={() => setActiveFloorFilter(floorNum)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                          activeFloorFilter === floorNum
                            ? 'bg-purple-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Floor {floorNum} ({countOnFloor})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visual Flat Map for Selected Floor */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-2.5">
                  {activeFloorFilter === 'ALL'
                    ? 'All Residential Units in Wing'
                    : `Floor ${activeFloorFilter} Visual Unit Layout`}
                </h4>

                {detailFlats.length === 0 ? (
                  <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                    No flats currently configured on this floor level.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {detailFlats.map((flat) => {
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
                          className={`p-3 rounded-xl border text-center transition-all ${
                            isOcc
                              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                              : isTen
                              ? 'bg-blue-50/70 border-blue-200 text-blue-900'
                              : 'bg-amber-50/70 border-amber-200 text-amber-900'
                          }`}
                        >
                          <p className="font-mono font-bold text-sm">{flat.flatNumber}</p>
                          <p className="text-[10px] uppercase font-bold mt-0.5 opacity-75">
                            {flat.occupancyStatus}
                          </p>
                          <p className="text-[9px] mt-1 text-slate-500">
                            {occupants.length} {occupants.length === 1 ? 'Occupant' : 'Occupants'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Wing Residents Roster */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>Registered Households in {selectedBuildingDetail.name} ({detailResidents.length})</span>
                  </h4>
                </div>

                {detailResidents.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                    No resident records assigned to this wing yet.
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/80 text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                          <th className="py-2.5 px-4">Resident</th>
                          <th className="py-2.5 px-4">Flat</th>
                          <th className="py-2.5 px-4">Category</th>
                          <th className="py-2.5 px-4">Contact</th>
                          <th className="py-2.5 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {detailResidents.slice(0, 8).map((res) => {
                          const flatNum = typeof res.flatId === 'object' ? res.flatId.flatNumber : 'N/A';
                          return (
                            <tr key={res._id} className="hover:bg-slate-50/60">
                              <td className="py-2.5 px-4 font-bold text-slate-900">{res.fullName}</td>
                              <td className="py-2.5 px-4 font-mono font-semibold">{flatNum}</td>
                              <td className="py-2.5 px-4">
                                <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                  {res.residentCategory}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-slate-500">{res.phone || res.email || '—'}</td>
                              <td className="py-2.5 px-4">
                                <span className="inline-block text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                  {res.residencyStatus}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Data synchronized with MongoDB Society Cluster
              </span>
              <button
                onClick={() => setSelectedBuildingDetail(null)}
                className="btn-secondary text-xs py-1.5 px-4"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
