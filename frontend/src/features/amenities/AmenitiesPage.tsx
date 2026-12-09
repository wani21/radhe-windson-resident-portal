import { useState, useEffect, useCallback } from 'react';
import {
  CalendarDays, Plus, Search, CheckCircle2, AlertCircle, Loader2,
  Users, Clock, MapPin, IndianRupee, Check, X, ShieldAlert,
  ArrowRight, Ban, Calendar, CheckCheck,
} from 'lucide-react';
import { amenityDemoService } from '../../services/amenityDemoService';
import {
  Amenity, AmenityBooking, BookingStatus
} from '../../types/amenity';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

export const AmenitiesPage = () => {
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [bookings, setBookings] = useState<AmenityBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'FACILITIES' | 'BOOKINGS'>('FACILITIES');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('ALL');

  // Modals
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedAmenityForBooking, setSelectedAmenityForBooking] = useState<Amenity | null>(null);
  const [inspectingAmenity, setInspectingAmenity] = useState<Amenity | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Booking Form states
  const [amenityId, setAmenityId] = useState('');
  const [residentName, setResidentName] = useState('');
  const [buildingName, setBuildingName] = useState('Wing A');
  const [flatNumber, setFlatNumber] = useState('');
  const [bookingDate, setBookingDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState('10:00 AM');
  const [endTime, setEndTime] = useState('02:00 PM');
  const [purpose, setPurpose] = useState('');
  const [attendees, setAttendees] = useState<number>(20);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [amenityList, bookingList] = await Promise.all([
        amenityDemoService.getAmenities(),
        amenityDemoService.getBookings({
          status: bookingStatusFilter !== 'ALL' ? (bookingStatusFilter as BookingStatus) : undefined,
        }),
      ]);
      setAmenities(amenityList);
      setBookings(bookingList);
      if (amenityList.length > 0 && !amenityId) {
        setAmenityId(amenityList[0].id);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load amenities and bookings.');
    } finally {
      setLoading(false);
    }
  }, [bookingStatusFilter, amenityId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleOpenBooking = (amenity: Amenity) => {
    setSelectedAmenityForBooking(amenity);
    setAmenityId(amenity.id);
    setModalError(null);
    setShowBookingModal(true);
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!residentName.trim() || !flatNumber.trim() || !purpose.trim()) {
      setModalError('Please specify resident name, flat number, and purpose of booking.');
      return;
    }
    const amenity = amenities.find((a) => a.id === amenityId);
    if (!amenity) return;

    setIsSubmitting(true);
    setModalError(null);
    try {
      await amenityDemoService.createBooking({
        amenityId: amenity.id,
        amenityName: amenity.name,
        residentName: residentName.trim(),
        flatNumber: flatNumber.trim().toUpperCase(),
        buildingName,
        date: bookingDate,
        startTime,
        endTime,
        purpose: purpose.trim(),
        attendees: Number(attendees),
        depositPaid: amenity.depositAmount > 0,
      });
      setShowBookingModal(false);
      setResidentName('');
      setFlatNumber('');
      setPurpose('');
      setSuccessMessage(`Reservation request for ${amenity.name} logged. Awaiting committee confirmation.`);
      await fetchData();
    } catch (err: any) {
      setModalError(err.message || 'Conflict detected. Slot not available.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveBooking = async (id: string) => {
    try {
      await amenityDemoService.updateStatus(id, 'APPROVED');
      setSuccessMessage('Facility booking APPROVED.');
      await fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to approve booking.');
    }
  };

  const handleRejectBooking = async (id: string) => {
    const reason = window.prompt('Specify reason for rejection:');
    if (reason === null) return;
    try {
      await amenityDemoService.updateStatus(id, 'REJECTED', reason || 'Slot conflict or maintenance');
      setSuccessMessage('Facility booking REJECTED.');
      await fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to reject booking.');
    }
  };

  const getStatusBadge = (s: BookingStatus) => {
    switch (s) {
      case 'APPROVED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'PENDING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'REJECTED':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'CANCELLED':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'COMPLETED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Society Amenities & Facility Bookings</h1>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              DEMO MODE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Clubhouse, swimming pool, sports court reservations, capacity control, and conflict resolution
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              if (amenities.length > 0) handleOpenBooking(amenities[0]);
            }}
            className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Book Facility</span>
          </button>
        </div>
      </div>

      <DemoModeBanner
        moduleName="Amenities & Facility Scheduler"
        storageInfo="Stores facility reservations and enforces zero double-booking overlap checks in browser storage."
        onReset={() => {
          amenityDemoService.reset();
          fetchData();
          setSuccessMessage('Amenity reservation data restored to defaults.');
        }}
      />

      {/* Feedback Alerts */}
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

      {/* ─── Navigation Tabs ─── */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-1">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('FACILITIES')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors ${
              activeTab === 'FACILITIES'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Society Facilities Directory ({amenities.length})
          </button>
          <button
            onClick={() => setActiveTab('BOOKINGS')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 ${
              activeTab === 'BOOKINGS'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>Reservations & Schedule ({bookings.length})</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                {pendingCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'BOOKINGS' && (
          <select
            value={bookingStatusFilter}
            onChange={(e) => setBookingStatusFilter(e.target.value)}
            className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Reservation Statuses</option>
            <option value="PENDING">Pending Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        )}
      </div>

      {/* ─── Tab 1: Facilities Cards ─── */}
      {activeTab === 'FACILITIES' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {amenities.map((a) => (
            <div
              key={a.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-card-hover hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border mb-1.5 ${
                        a.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {a.status}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">{a.name}</h3>
                  </div>
                </div>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                  {a.description}
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-slate-50 border border-slate-200/60 mb-4">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Capacity:</span>
                    <span className="font-bold text-slate-800">{a.capacity} persons</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Timings:</span>
                    <span className="font-semibold text-slate-800 truncate">{a.timings}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Max Slot:</span>
                    <span className="font-semibold text-slate-800">{a.bookingSlotHours} hrs</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Security Deposit:</span>
                    <span className="font-bold text-slate-800 font-mono">
                      {a.depositAmount > 0 ? `₹${a.depositAmount.toLocaleString('en-IN')}` : 'Free'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => setInspectingAmenity(a)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  View Rules & SOP
                </button>
                <button
                  onClick={() => handleOpenBooking(a)}
                  disabled={a.status !== 'ACTIVE'}
                  className="btn-primary text-xs py-1.5 px-3.5 disabled:opacity-50"
                >
                  Book Slot
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ─── Tab 2: Reservations Ledger ─── */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="py-3 px-5">Facility</th>
                  <th className="py-3 px-5">Resident / Unit</th>
                  <th className="py-3 px-5">Reserved Date</th>
                  <th className="py-3 px-5">Slot Time</th>
                  <th className="py-3 px-5">Purpose</th>
                  <th className="py-3 px-5">Attendees</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Committee Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900">{b.amenityName}</td>
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-slate-800">{b.residentName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{b.buildingName} • {b.flatNumber}</div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-700 font-mono font-medium">
                      {new Date(b.date).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-mono text-[11px]">
                      {b.startTime} – {b.endTime}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 max-w-[180px] truncate">{b.purpose}</td>
                    <td className="py-3.5 px-5 font-mono">{b.attendees} guests</td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(b.status)}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {b.status === 'PENDING' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleRejectBooking(b.id)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            title="Reject Booking"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleApproveBooking(b.id)}
                            className="px-3 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                          >
                            Approve
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── Modal: Book Facility Slot ─── */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-dialog border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">Reserve Society Facility</h3>
              </div>
              <button onClick={() => setShowBookingModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateBooking} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Facility *</label>
                <select
                  value={amenityId}
                  onChange={(e) => setAmenityId(e.target.value)}
                  className="form-input text-xs"
                >
                  {amenities.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} (Max {a.capacity} persons)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Resident Full Name *</label>
                  <input
                    type="text"
                    placeholder="Booking resident"
                    value={residentName}
                    onChange={(e) => setResidentName(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Flat Number *</label>
                  <input
                    type="text"
                    placeholder="e.g. B-201"
                    value={flatNumber}
                    onChange={(e) => setFlatNumber(e.target.value.toUpperCase())}
                    className="form-input text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reservation Date *</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="form-input text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time *</label>
                  <select
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="form-input text-xs font-mono"
                  >
                    <option value="06:00 AM">06:00 AM</option>
                    <option value="08:00 AM">08:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                    <option value="08:00 PM">08:00 PM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">End Time *</label>
                  <select
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="form-input text-xs font-mono"
                  >
                    <option value="08:00 AM">08:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                    <option value="10:00 PM">10:00 PM</option>
                    <option value="11:00 PM">11:00 PM</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Attendees</label>
                  <input
                    type="number"
                    min="1"
                    max="150"
                    value={attendees}
                    onChange={(e) => setAttendees(Number(e.target.value))}
                    className="form-input text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Purpose of Event *</label>
                  <input
                    type="text"
                    placeholder="e.g. Birthday, Anniversary, Committee Meet"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary text-xs py-2 px-5"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  <span>Submit Reservation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal: Inspect Facility Rules & SOP ─── */}
      {inspectingAmenity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm">{inspectingAmenity.name} Guidelines</h3>
              <button onClick={() => setInspectingAmenity(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-4 space-y-3">
              <p className="text-xs text-slate-600">{inspectingAmenity.description}</p>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <p className="font-bold text-slate-900 mb-1">Operational Rules & Regulations:</p>
                {inspectingAmenity.rules.map((r, i) => (
                  <div key={i} className="flex items-start gap-2 text-slate-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-1.5 flex-shrink-0" />
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => setInspectingAmenity(null)}
              className="btn-primary text-xs py-2 w-full"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

