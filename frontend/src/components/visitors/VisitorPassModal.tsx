import {
  QrCode,
  Printer,
  X,
  CheckCircle2,
  Clock,
  MapPin,
  UserCheck,
  ShieldCheck,
  LogIn,
} from 'lucide-react';
import { Visitor } from '../../types/visitor';
import { visitorCameraService } from '../../services/visitorCameraService';

interface VisitorPassModalProps {
  visitor: Visitor | null;
  onClose: () => void;
  onCheckIn?: (visitor: Visitor) => void;
}

export const VisitorPassModal = ({ visitor, onClose, onCheckIn }: VisitorPassModalProps) => {
  if (!visitor) return null;

  const photoUrl = visitorCameraService.getPhotoDataUrl(visitor.photoId);
  const canGrantEntry =
    visitor.status === 'APPROVED' || visitor.status === 'EXPECTED';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-dialog border border-slate-200 animate-scale-in">
        {/* Top Banner */}
        <div className="p-5 bg-navy-900 text-white relative">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                  Radhe Windson Gate Pass
                </span>
              </div>
              <h3 className="text-lg font-bold mt-0.5 font-mono">
                {visitor.passNumber || visitor.visitReference || 'PASS-DEMO'}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                visitor.status === 'APPROVED' || visitor.status === 'CHECKED_IN'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : visitor.status === 'REJECTED'
                  ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              {visitor.status.replace('_', ' ')}
            </span>
            {visitor.visitReference && (
              <span className="text-[10px] font-mono text-white/60">
                Ref: {visitor.visitReference}
              </span>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Photo + Identity */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={visitor.fullName}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 flex-shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center font-bold text-lg border border-slate-200 flex-shrink-0">
                {visitor.fullName
                  .split(' ')
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join('')}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold text-slate-900 truncate">{visitor.fullName}</p>
              <p className="text-xs text-slate-500 font-mono">{visitor.contactNumber}</p>
              <p className="text-[11px] text-emerald-700 font-semibold mt-0.5 truncate">
                {visitor.purposeOfVisit}
              </p>
            </div>
          </div>

          {/* Visit Details */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Destination
              </span>
              <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-slate-400" />
                {visitor.buildingName} • {visitor.flatNumber}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Host Resident
              </span>
              <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5 truncate">
                <UserCheck className="w-3 h-3 text-slate-400" />
                {visitor.visitingResident}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Entry Date
              </span>
              <span className="font-mono font-semibold text-slate-700 mt-0.5 block">
                {new Date(visitor.checkInTime || Date.now()).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Expected Duration
              </span>
              <span className="font-semibold text-slate-700 flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3 text-slate-400" />
                {visitor.expectedDuration || '2 Hours'}
              </span>
            </div>
          </div>

          {/* Simulated QR Visual */}
          <div className="flex flex-col items-center justify-center p-3.5 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70">
            <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-sm">
              <QrCode className="w-20 h-20 text-slate-900" />
            </div>
            <span className="mt-2 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold uppercase tracking-wider">
              Demo Pass — Simulated QR Verification
            </span>
            <p className="text-[10px] text-slate-400 mt-1 text-center">
              {visitor.approvedBy
                ? `Approved by ${visitor.approvedBy}`
                : 'Present pass ID at Main Gate 1 / 2'}
            </p>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary flex-1 text-xs py-2.5 flex items-center justify-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Pass</span>
            </button>

            {canGrantEntry && onCheckIn ? (
              <button
                type="button"
                onClick={() => {
                  onCheckIn(visitor);
                  onClose();
                }}
                className="btn-primary flex-1 text-xs py-2.5 flex items-center justify-center gap-1.5 font-bold"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Grant Entry</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="btn-primary flex-1 text-xs py-2.5 flex items-center justify-center gap-1.5 font-bold"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Done</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
