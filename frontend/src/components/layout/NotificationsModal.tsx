import { useState, useEffect, useCallback } from 'react';
import { Bell, CheckCheck, X, ShieldAlert, ArrowRight, ShieldCheck, Wrench, IndianRupee, Calendar, Megaphone, PackageCheck, Vote } from 'lucide-react';
import { notificationDemoService } from '../../services/notificationDemoService';
import { SocietyNotification, NotificationType } from '../../types/notification';
import { useAuthStore } from '../../store/authStore';
import { useDemoRoleStore } from '../../store/demoRoleStore';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (navId: string) => void;
}

export const NotificationsModal = ({ isOpen, onClose, onNavigate }: NotificationsModalProps) => {
  const { user } = useAuthStore();
  const { getEffectiveRole, residentContext } = useDemoRoleStore();
  const effectiveRole = getEffectiveRole(user?.role);

  const [notifications, setNotifications] = useState<SocietyNotification[]>([]);
  const [loading, setLoading] = useState(false);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const data = await notificationDemoService.getAll(effectiveRole, residentContext.flatNumber);
      setNotifications(data);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [effectiveRole, residentContext.flatNumber]);

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen, loadNotifications]);

  const handleMarkAllRead = async () => {
    await notificationDemoService.markAllAsRead(effectiveRole, residentContext.flatNumber);
    await loadNotifications();
  };

  const handleItemClick = async (notif: SocietyNotification) => {
    if (!notif.read) {
      await notificationDemoService.markAsRead(notif.id);
    }
    if (notif.navTarget) {
      let target = notif.navTarget;
      // Map role-specific navigation destinations intelligently
      if (effectiveRole === 'RESIDENT') {
        if (target === 'visitors' || target === 'security') target = 'my-visitors';
        if (target === 'complaints') target = 'my-complaints';
        if (target === 'maintenance') target = 'my-bills';
        if (target === 'amenities') target = 'my-bookings';
        if (target === 'notices') target = 'my-society';
      }
      onNavigate(target);
      onClose();
    }
  };

  if (!isOpen) return null;

  const getTypeIcon = (type: NotificationType) => {
    switch (type) {
      case 'VISITOR':
        return <ShieldCheck className="w-4 h-4 text-emerald-600" />;
      case 'DELIVERY':
        return <PackageCheck className="w-4 h-4 text-indigo-600" />;
      case 'COMPLAINT':
        return <Wrench className="w-4 h-4 text-rose-600" />;
      case 'MAINTENANCE':
        return <IndianRupee className="w-4 h-4 text-amber-600" />;
      case 'AMENITY':
        return <Calendar className="w-4 h-4 text-blue-600" />;
      case 'POLL':
        return <Vote className="w-4 h-4 text-purple-600" />;
      case 'NOTICE':
        return <Megaphone className="w-4 h-4 text-teal-600" />;
      default:
        return <ShieldAlert className="w-4 h-4 text-slate-600" />;
    }
  };

  const formatRelativeTime = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-16 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-dialog border border-slate-200 w-full max-w-md overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent-50 text-accent-700 flex items-center justify-center font-bold">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Society Alerts & Notifications</h3>
              <p className="text-[11px] text-slate-500">
                {unreadCount > 0 ? `${unreadCount} unread society alerts` : 'All caught up'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="p-1.5 rounded-lg text-slate-500 hover:text-accent-600 hover:bg-slate-100 transition-colors"
                title="Mark all as read"
              >
                <CheckCheck className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Loading alerts...</div>
          ) : notifications.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">No notifications to display.</div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleItemClick(notif)}
                className={`p-4 flex items-start gap-3.5 hover:bg-slate-50/80 cursor-pointer transition-colors ${
                  !notif.read ? 'bg-accent-50/20' : ''
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  {getTypeIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-bold truncate ${!notif.read ? 'text-slate-900' : 'text-slate-700'}`}>
                      {notif.title}
                    </p>
                    <span className="text-[10px] text-slate-400 whitespace-nowrap">
                      {formatRelativeTime(notif.timestamp)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{notif.message}</p>
                </div>
                {!notif.read && (
                  <span className="w-2 h-2 rounded-full bg-accent-500 flex-shrink-0 mt-2" />
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-200 bg-slate-50 text-center">
          <button
            onClick={() => {
              onNavigate('notices');
              onClose();
            }}
            className="text-xs font-semibold text-accent-700 hover:text-accent-800 flex items-center justify-center gap-1.5"
          >
            <span>View Society Notice Board</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

