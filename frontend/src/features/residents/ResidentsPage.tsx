import { useState, useEffect, useCallback } from 'react';
import {
  Users, Plus, Search, CheckCircle2, AlertCircle, Loader2,
  Trash2, Edit2, X, UserX, ArrowRightLeft, Home, Mail, Phone,
  Eye, Calendar, ShieldCheck, UserCheck, Clock, MapPin,
} from 'lucide-react';
import { residentService } from '../../services/residentService';
import { societyService } from '../../services/societyService';
import { visitorDemoService } from '../../services/visitorDemoService';
import { Building, Flat } from '../../types/society';
import { Resident, ResidentCategory } from '../../types/resident';
import { Visitor } from '../../types/visitor';
import { useAuthStore } from '../../store/authStore';

export const ResidentsPage = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'SOCIETY_ADMIN';

  // Data states
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [allFlats, setAllFlats] = useState<Flat[]>([]);
  const [residents, setResidents] = useState<Resident[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  // Filter states
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ACTIVE');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // UI states
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Modal / Drawer states
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | null>(null);
  const [reassigningResident, setReassigningResident] = useState<Resident | null>(null);
  const [movingOutResident, setMovingOutResident] = useState<Resident | null>(null);
  const [inspectingResident, setInspectingResident] = useState<Resident | null>(null);
  const [inspectingHousehold, setInspectingHousehold] = useState<Resident[]>([]);
  const [inspectingVisitors, setInspectingVisitors] = useState<Visitor[]>([]);
  const [inspectLoading, setInspectLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Add form states
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newFlatId, setNewFlatId] = useState('');
  const [newCategory, setNewCategory] = useState<ResidentCategory>('OWNER');
  const [newIsOccupant, setNewIsOccupant] = useState(true);
  const [newRelationship, setNewRelationship] = useState('');

  // Edit form states
  const [editFullName, setEditFullName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCategory, setEditCategory] = useState<ResidentCategory>('OWNER');
  const [editIsOccupant, setEditIsOccupant] = useState(false);
  const [editRelationship, setEditRelationship] = useState('');

  // Reassign state
  const [reassignFlatId, setReassignFlatId] = useState('');

  // Fetch buildings and all flats
  const fetchBuildingsAndFlats = useCallback(async () => {
    try {
      const buildingData = await societyService.getBuildings();
      setBuildings(buildingData);

      const flatPromises = buildingData.map((b) =>
        societyService.getFlats({ buildingId: b._id, limit: 100 })
      );
      const flatResults = await Promise.all(flatPromises);
      setAllFlats(flatResults.flatMap((r) => r.flats));
    } catch (err: any) {
      console.error('Failed to fetch buildings/flats:', err);
    }
  }, []);

  // Fetch residents
  const fetchResidents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await residentService.getResidents({
        buildingId: selectedBuildingId || undefined,
        category: selectedCategory !== 'ALL' ? selectedCategory : undefined,
        residencyStatus: selectedStatus !== 'ALL' ? selectedStatus : undefined,
        search: searchQuery.trim() || undefined,
        page: currentPage,
        limit: 25,
      });
      setResidents(res.residents);
      setTotalPages(res.meta.totalPages);
      setTotalCount(res.meta.total);
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error?.message || 'Failed to load residents.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedBuildingId, selectedCategory, selectedStatus, searchQuery, currentPage]);

  useEffect(() => {
    fetchBuildingsAndFlats();
  }, [fetchBuildingsAndFlats]);

  useEffect(() => {
    fetchResidents();
  }, [fetchResidents]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleInspect = async (resident: Resident) => {
    setInspectingResident(resident);
    setInspectLoading(true);
    try {
      const flatId = typeof resident.flatId === 'object' ? resident.flatId?._id : resident.flatId;
      const flatNumber = typeof resident.flatId === 'object' ? resident.flatId?.flatNumber : '';

      const [household, visitors] = await Promise.all([
        flatId ? residentService.getResidentsByFlat(flatId).catch(() => []) : [],
        flatNumber ? visitorDemoService.getVisitors({ search: flatNumber }).catch(() => []) : [],
      ]);
      setInspectingHousehold(household.filter((h) => h._id !== resident._id));
      setInspectingVisitors(visitors);
    } catch (err) {
      console.error('Failed to load resident profile details:', err);
    } finally {
      setInspectLoading(false);
    }
  };

  // Handle Add Resident
  const handleAddResident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newFlatId) {
      setModalError('Full name and flat are required.');
      return;
    }
    setIsActionLoading(true);
    setModalError(null);
    try {
      await residentService.createResident({
        fullName: newFullName.trim(),
        email: newEmail.trim() || undefined,
        phone: newPhone.trim() || undefined,
        flatId: newFlatId,
        residentCategory: newCategory,
        isOccupant: newIsOccupant,
        relationshipToPrimaryResident: newRelationship.trim() || undefined,
      });
      setShowAddModal(false);
      setNewFullName('');
      setNewEmail('');
      setNewPhone('');
      setNewRelationship('');
      setNewIsOccupant(true);
      setNewCategory('OWNER');
      setSuccessMessage(`Resident ${newFullName.trim()} registered successfully.`);
      await fetchResidents();
    } catch (err: any) {
      setModalError(err.response?.data?.error?.message || 'Failed to create resident.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const openEditModal = (resident: Resident) => {
    setEditingResident(resident);
    setEditFullName(resident.fullName);
    setEditEmail(resident.email || '');
    setEditPhone(resident.phone || '');
    setEditCategory(resident.residentCategory);
    setEditIsOccupant(resident.isOccupant);
    setEditRelationship(resident.relationshipToPrimaryResident || '');
    setModalError(null);
  };

  const handleEditResident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResident || !editFullName.trim()) {
      setModalError('Full name is required.');
      return;
    }
    setIsActionLoading(true);
    setModalError(null);
    try {
      await residentService.updateResident(editingResident._id, {
        fullName: editFullName.trim(),
        email: editEmail.trim() || undefined,
        phone: editPhone.trim() || undefined,
        residentCategory: editCategory,
        isOccupant: editIsOccupant,
        relationshipToPrimaryResident: editRelationship.trim() || undefined,
      });
      setEditingResident(null);
      setSuccessMessage('Resident updated successfully.');
      await fetchResidents();
    } catch (err: any) {
      setModalError(err.response?.data?.error?.message || 'Failed to update resident.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleMoveOut = async () => {
    if (!movingOutResident) return;
    setIsActionLoading(true);
    setModalError(null);
    try {
      await residentService.moveOut(movingOutResident._id);
      setMovingOutResident(null);
      setSuccessMessage(`Resident ${movingOutResident.fullName} moved out. Flat occupancy updated.`);
      await fetchResidents();
    } catch (err: any) {
      setModalError(err.response?.data?.error?.message || 'Failed to move out resident.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleReassign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassigningResident || !reassignFlatId) {
      setModalError('Please select a target flat.');
      return;
    }
    setIsActionLoading(true);
    setModalError(null);
    try {
      await residentService.reassign(reassigningResident._id, reassignFlatId);
      setReassigningResident(null);
      setReassignFlatId('');
      setSuccessMessage(`Resident reassigned to new flat successfully.`);
      await fetchResidents();
    } catch (err: any) {
      setModalError(err.response?.data?.error?.message || 'Failed to reassign resident.');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDelete = async (resident: Resident) => {
    if (!window.confirm(`Permanently archive resident record for ${resident.fullName}?`)) {
      return;
    }
    try {
      await residentService.deleteResident(resident._id);
      setSuccessMessage(`Resident record archived.`);
      await fetchResidents();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error?.message || 'Failed to archive resident.');
    }
  };

  const getFlatInfo = (resident: Resident): { flatNumber: string; buildingName: string } => {
    const flat = typeof resident.flatId === 'object' ? resident.flatId : null;
    if (flat && typeof flat.buildingId === 'object') {
      return { flatNumber: flat.flatNumber, buildingName: flat.buildingId.name };
    }
    return { flatNumber: 'N/A', buildingName: 'N/A' };
  };

  const getCategoryBadge = (category: ResidentCategory) => {
    switch (category) {
      case 'OWNER':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'TENANT':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const availableFlats = selectedBuildingId
    ? allFlats.filter((f) => {
        const buildingId = typeof f.buildingId === 'object' ? f.buildingId._id : f.buildingId;
        return buildingId === selectedBuildingId;
      })
    : allFlats;

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Resident & Household Directory</h1>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Live Backend
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage society residents, household relationships, and unit tenancy lifecycles
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              setModalError(null);
              setShowAddModal(true);
            }}
            disabled={allFlats.length === 0}
            className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Resident</span>
          </button>
        )}
      </div>

      {/* Feedback alerts */}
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

      {/* ─── Filter Bar ─── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-3 items-center justify-between">
        <div className="relative w-full lg:w-72">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by resident name..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto">
          <select
            value={selectedBuildingId}
            onChange={(e) => {
              setSelectedBuildingId(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="">All Wings ({buildings.length})</option>
            {buildings.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Categories</option>
            <option value="OWNER">Owners</option>
            <option value="TENANT">Tenants</option>
            <option value="FAMILY_MEMBER">Family Members</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ACTIVE">Active Residents</option>
            <option value="INACTIVE">Moved Out (History)</option>
            <option value="ALL">All Records</option>
          </select>

          <span className="text-xs text-slate-400 font-mono ml-auto">
            {totalCount} {totalCount === 1 ? 'record' : 'records'}
          </span>
        </div>
      </div>

      {/* ─── Resident Roster Table ─── */}
      {isLoading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 text-accent-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Fetching residents from database...</p>
        </div>
      ) : residents.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No residents found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {allFlats.length === 0
              ? 'Register flats in the society before onboarding residents.'
              : 'No residents match your search or filter settings.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="py-3 px-5">Resident Name</th>
                  <th className="py-3 px-5">Flat / Wing</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">Occupant</th>
                  <th className="py-3 px-5">Residency Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {residents.map((resident) => {
                  const flatInfo = getFlatInfo(resident);
                  return (
                    <tr
                      key={resident._id}
                      onClick={() => handleInspect(resident)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {resident.fullName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{resident.fullName}</div>
                            {resident.phone && (
                              <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                                <Phone className="w-3 h-3" /> {resident.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-slate-600">
                        <div className="font-mono font-bold text-slate-900">{flatInfo.flatNumber}</div>
                        <div className="text-[11px] text-slate-400">{flatInfo.buildingName}</div>
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getCategoryBadge(
                            resident.residentCategory
                          )}`}
                        >
                          {resident.residentCategory.replace('_', ' ')}
                        </span>
                        {resident.relationshipToPrimaryResident && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {resident.relationshipToPrimaryResident}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        {resident.isOccupant ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Yes
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Non-occupant</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        {resident.residencyStatus === 'ACTIVE' ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" /> Moved Out
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div
                          className="flex items-center justify-end gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => handleInspect(resident)}
                            title="Inspect Resident Dossier"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-accent-700 hover:bg-slate-100 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                onClick={() => openEditModal(resident)}
                                title="Edit Resident"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              {resident.residencyStatus === 'ACTIVE' && (
                                <>
                                  <button
                                    onClick={() => setReassigningResident(resident)}
                                    title="Reassign to Another Flat"
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-slate-100 transition-colors"
                                  >
                                    <ArrowRightLeft className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setMovingOutResident(resident)}
                                    title="Move Out"
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-orange-600 hover:bg-slate-100 transition-colors"
                                  >
                                    <UserX className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => handleDelete(resident)}
                                title="Archive Record"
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
              <span>Page {currentPage} of {totalPages}</span>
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

      {/* ─── Modal: Resident Profile Drawer ─── */}
      {inspectingResident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-dialog border border-slate-200 max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-base">
                  {inspectingResident.fullName.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      {inspectingResident.fullName}
                    </h2>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryBadge(
                        inspectingResident.residentCategory
                      )}`}
                    >
                      {inspectingResident.residentCategory.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {getFlatInfo(inspectingResident).buildingName} • Flat {getFlatInfo(inspectingResident).flatNumber}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectingResident(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {inspectLoading ? (
                <div className="py-12 text-center">
                  <Loader2 className="w-7 h-7 text-accent-600 animate-spin mx-auto mb-2" />
                  <p className="text-xs text-slate-400">Loading household & history...</p>
                </div>
              ) : (
                <>
                  {/* Contact & Status Card */}
                  <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div>
                      <p className="text-[11px] text-slate-400 font-medium">Contact Phone</p>
                      <p className="text-xs font-bold text-slate-800 mt-0.5">
                        {inspectingResident.phone || 'Not recorded'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 font-medium">Email Address</p>
                      <p className="text-xs font-bold text-slate-800 mt-0.5">
                        {inspectingResident.email || 'Not recorded'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 font-medium">Move-in Date</p>
                      <p className="text-xs font-bold text-slate-800 mt-0.5">
                        {inspectingResident.moveInDate
                          ? new Date(inspectingResident.moveInDate).toLocaleDateString()
                          : new Date(inspectingResident.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400 font-medium">Residency Status</p>
                      <p className="text-xs font-bold text-emerald-700 mt-0.5">
                        {inspectingResident.residencyStatus}
                      </p>
                    </div>
                  </div>

                  {/* Other Household Members */}
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span>Other Household Members in Flat ({inspectingHousehold.length})</span>
                    </h3>

                    {inspectingHousehold.length === 0 ? (
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                        Sole registered occupant in this unit.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {inspectingHousehold.map((mem) => (
                          <div
                            key={mem._id}
                            className="p-3 rounded-xl border border-slate-200 flex items-center justify-between"
                          >
                            <div>
                              <p className="text-xs font-bold text-slate-900">{mem.fullName}</p>
                              <p className="text-[11px] text-slate-400">
                                {mem.relationshipToPrimaryResident || mem.residentCategory}
                              </p>
                            </div>
                            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                              {mem.residentCategory}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Gate Visitors Visiting This Resident */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Security Desk Logs for this Resident</span>
                      </h3>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        DEMO
                      </span>
                    </div>

                    {inspectingVisitors.length === 0 ? (
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                        No recent visitor check-ins logged for this resident.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {inspectingVisitors.map((v) => (
                          <div
                            key={v.id}
                            className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-bold text-slate-900">{v.fullName}</p>
                              <p className="text-[11px] text-slate-400">{v.purposeOfVisit}</p>
                            </div>
                            <span className="text-[10px] text-slate-400">
                              {new Date(v.checkInTime).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between">
              {isAdmin && inspectingResident.residencyStatus === 'ACTIVE' ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const res = inspectingResident;
                      setInspectingResident(null);
                      openEditModal(res);
                    }}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Edit Profile
                  </button>
                  <span className="text-slate-300">•</span>
                  <button
                    onClick={() => {
                      const res = inspectingResident;
                      setInspectingResident(null);
                      setMovingOutResident(res);
                    }}
                    className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                  >
                    Process Move-Out
                  </button>
                </div>
              ) : (
                <span className="text-xs text-slate-400">Society Resident Registry</span>
              )}
              <button
                onClick={() => setInspectingResident(null)}
                className="btn-secondary text-xs py-1.5 px-4"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal: Add Resident ─── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-dialog border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">Register New Resident</h3>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleAddResident} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Rajesh Patel"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="email@example.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    placeholder="9876543210"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Flat *</label>
                <select
                  value={newFlatId}
                  onChange={(e) => setNewFlatId(e.target.value)}
                  className="form-input text-xs"
                >
                  <option value="">Select a residential unit...</option>
                  {availableFlats.map((f) => {
                    const building = buildings.find((b) => {
                      const fbId = typeof f.buildingId === 'object' ? f.buildingId._id : f.buildingId;
                      return b._id === fbId;
                    });
                    return (
                      <option key={f._id} value={f._id}>
                        {building?.name} — {f.flatNumber} (Floor {f.floor})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ResidentCategory)}
                    className="form-input text-xs"
                  >
                    <option value="OWNER">Owner</option>
                    <option value="TENANT">Tenant</option>
                    <option value="FAMILY_MEMBER">Family Member</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Relationship</label>
                  <input
                    type="text"
                    placeholder="e.g. Spouse, Son"
                    value={newRelationship}
                    onChange={(e) => setNewRelationship(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newIsOccupant}
                  onChange={(e) => setNewIsOccupant(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-accent-600 focus:ring-accent-500"
                />
                <span className="text-xs text-slate-700">Currently occupies this flat (triggers occupancy update)</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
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
                  <span>Register Resident</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal: Edit Resident ─── */}
      {editingResident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">Edit Resident Record</h3>
              </div>
              <button onClick={() => setEditingResident(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleEditResident} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as ResidentCategory)}
                    className="form-input text-xs"
                  >
                    <option value="OWNER">Owner</option>
                    <option value="TENANT">Tenant</option>
                    <option value="FAMILY_MEMBER">Family Member</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Relationship</label>
                  <input
                    type="text"
                    value={editRelationship}
                    onChange={(e) => setEditRelationship(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={editIsOccupant}
                  onChange={(e) => setEditIsOccupant(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-accent-600 focus:ring-accent-500"
                />
                <span className="text-xs text-slate-700">Currently occupies this flat</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingResident(null)}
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
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal: Move Out Confirmation ─── */}
      {movingOutResident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold text-slate-900 text-sm">Confirm Move-Out</h3>
              </div>
              <button onClick={() => setMovingOutResident(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              End the active residency for <span className="font-bold text-slate-900">{movingOutResident.fullName}</span>?
              This sets their residency status to INACTIVE and recalculates the flat's occupancy state.
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setMovingOutResident(null)}
                disabled={isActionLoading}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleMoveOut}
                disabled={isActionLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-sm"
              >
                {isActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                Confirm Move-Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal: Reassign Flat ─── */}
      {reassigningResident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-amber-600" />
                <h3 className="font-bold text-slate-900 text-sm">Reassign Resident Unit</h3>
              </div>
              <button onClick={() => setReassigningResident(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Reassign <span className="font-bold text-slate-900">{reassigningResident.fullName}</span> to a different unit.
              Their previous residency will be archived and a new active residency created in the target flat.
            </p>

            <form onSubmit={handleReassign} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Flat Unit *</label>
                <select
                  value={reassignFlatId}
                  onChange={(e) => setReassignFlatId(e.target.value)}
                  className="form-input text-xs"
                >
                  <option value="">Select target flat...</option>
                  {allFlats.map((f) => {
                    const b = buildings.find((bld) => {
                      const fbId = typeof f.buildingId === 'object' ? f.buildingId._id : f.buildingId;
                      return bld._id === fbId;
                    });
                    return (
                      <option key={f._id} value={f._id}>
                        {b?.name} — {f.flatNumber} (Floor {f.floor})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReassigningResident(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isActionLoading}
                  className="btn-primary text-xs py-2 px-4"
                >
                  {isActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  Confirm Reassignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
