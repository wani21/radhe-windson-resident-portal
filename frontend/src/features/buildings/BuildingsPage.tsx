import { useState, useEffect, useCallback } from 'react';
import {
  Building2, Plus, Search, CheckCircle2, AlertCircle, Loader2,
  Edit2, X,
} from 'lucide-react';
import { societyService } from '../../services/societyService';
import { Building, Flat } from '../../types/society';

export const BuildingsPage = () => {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [allFlats, setAllFlats] = useState<Flat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [totalFloors, setTotalFloors] = useState(10);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const buildingData = await societyService.getBuildings();
      setBuildings(buildingData);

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

  const openEdit = (b: Building) => {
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
    return {
      total: bFlats.length,
      occupied: bFlats.filter((f) => f.occupancyStatus === 'OCCUPIED' || f.occupancyStatus === 'TENANTED').length,
      vacant: bFlats.filter((f) => f.occupancyStatus === 'VACANT').length,
    };
  };

  const filteredBuildings = buildings.filter((b) =>
    b.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Buildings & Wings</h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage society towers, wings, and floor configurations</p>
        </div>
        <button onClick={openAdd} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors">
          <Plus className="w-4 h-4" />
          Add Building
        </button>
      </div>

      {/* Feedback */}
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

      {/* Search */}
      <div className="relative w-full sm:w-72">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4" />
        </div>
        <input type="text" placeholder="Search buildings..." value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {/* Building cards */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
        </div>
      ) : filteredBuildings.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No buildings found</h3>
          <p className="text-xs text-slate-500 mt-1">
            {buildings.length === 0 ? 'Add your first building to get started.' : 'No buildings match your search.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBuildings.map((b) => {
            const stats = getBuildingStats(b._id);
            const occupancyRate = stats.total > 0 ? Math.round((stats.occupied / stats.total) * 100) : 0;
            return (
              <div key={b._id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{b.name}</h3>
                      <p className="text-[11px] text-slate-400">{b.totalFloors} floors configured</p>
                    </div>
                  </div>
                  <button onClick={() => openEdit(b)} title="Edit building"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="text-center py-2 rounded-lg bg-slate-50">
                    <p className="text-lg font-bold text-slate-800 leading-none">{stats.total}</p>
                    <p className="text-[10px] text-slate-400 mt-1">Total Flats</p>
                  </div>
                  <div className="text-center py-2 rounded-lg bg-emerald-50">
                    <p className="text-lg font-bold text-emerald-700 leading-none">{stats.occupied}</p>
                    <p className="text-[10px] text-emerald-600 mt-1">Occupied</p>
                  </div>
                  <div className="text-center py-2 rounded-lg bg-amber-50">
                    <p className="text-lg font-bold text-amber-700 leading-none">{stats.vacant}</p>
                    <p className="text-[10px] text-amber-600 mt-1">Vacant</p>
                  </div>
                </div>

                {/* Occupancy bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">Occupancy Rate</span>
                    <span className="font-semibold text-slate-600">{occupancyRate}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all" style={{ width: `${occupancyRate}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-sm">{editingBuilding ? 'Edit Building' : 'Add Building'}</h3>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Wing / Tower Name</label>
                <input type="text" placeholder="e.g. Wing A, Tower 1" value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Floors</label>
                <input type="number" min="1" max="100" value={totalFloors}
                  onChange={(e) => setTotalFloors(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <p className="text-[11px] text-slate-400 mt-1">Reducing below existing flat floors will be rejected.</p>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
                <button type="submit" disabled={isActionLoading}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm disabled:opacity-50 flex items-center gap-1.5">
                  {isActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingBuilding ? 'Update' : 'Save'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
