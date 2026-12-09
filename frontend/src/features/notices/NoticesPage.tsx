import { useState, useEffect, useCallback } from 'react';
import {
  Megaphone, Plus, Search, Filter, CheckCircle2, AlertCircle, Loader2,
  Calendar, Eye, Trash2, Edit2, X, Send, AlertTriangle, ShieldAlert,
  ArrowRight, Users, BellRing,
} from 'lucide-react';
import { noticeDemoService } from '../../services/noticeDemoService';
import {
  Notice, NoticeCategory, NoticePriority, NoticeStatus
} from '../../types/notice';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

export const NoticesPage = () => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [inspectingNotice, setInspectingNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<NoticeCategory>('IMPORTANT');
  const [priority, setPriority] = useState<NoticePriority>('HIGH');
  const [targetAudience, setTargetAudience] = useState<'ALL' | 'OWNERS' | 'TENANTS' | 'SPECIFIC_BUILDING'>('ALL');
  const [targetBuilding, setTargetBuilding] = useState('Wing A');
  const [postedBy, setPostedBy] = useState('Society Management Committee');

  const fetchNotices = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await noticeDemoService.getAll({
        category: categoryFilter !== 'ALL' ? (categoryFilter as NoticeCategory) : undefined,
        status: statusFilter !== 'ALL' ? (statusFilter as NoticeStatus) : undefined,
        search: searchQuery.trim() || undefined,
      });
      setNotices(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load society notices.');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, statusFilter, searchQuery]);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setModalError('Please specify title and message body.');
      return;
    }
    setIsSubmitting(true);
    setModalError(null);
    try {
      await noticeDemoService.create({
        title: title.trim(),
        content: content.trim(),
        category,
        priority,
        status: 'PUBLISHED',
        publishedAt: new Date().toISOString(),
        targetAudience,
        targetBuilding: targetAudience === 'SPECIFIC_BUILDING' ? targetBuilding : undefined,
        postedBy: postedBy.trim() || 'Managing Committee',
      });
      setShowCreateModal(false);
      setTitle('');
      setContent('');
      setSuccessMessage('Notice broadcasted and published on resident portal.');
      await fetchNotices();
    } catch (err: any) {
      setModalError(err.message || 'Failed to create notice.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    if (!window.confirm('Delete this official announcement?')) return;
    try {
      await noticeDemoService.delete(id);
      setSuccessMessage('Notice removed from bulletin board.');
      if (inspectingNotice && inspectingNotice.id === id) {
        setInspectingNotice(null);
      }
      await fetchNotices();
    } catch (err: any) {
      setError(err.message || 'Failed to delete notice.');
    }
  };

  const getPriorityBadge = (p: NoticePriority) => {
    switch (p) {
      case 'URGENT':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'HIGH':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getCategoryBadge = (c: NoticeCategory) => {
    switch (c) {
      case 'EMERGENCY':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'IMPORTANT':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'MAINTENANCE':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'EVENTS':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'SECURITY':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Society Notices & Announcements</h1>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              DEMO MODE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Broadcast official circulars, AGM schedules, maintenance shutdowns, and emergency advisories
          </p>
        </div>

        <button
          onClick={() => {
            setModalError(null);
            setShowCreateModal(true);
          }}
          className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Publish Notice</span>
        </button>
      </div>

      <DemoModeBanner
        moduleName="Official Notice Board"
        storageInfo="Stores circulars, categories, view counters, and target audience tags in browser storage."
        onReset={() => {
          noticeDemoService.reset();
          fetchNotices();
          setSuccessMessage('Notice records restored to original circular dataset.');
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

      {/* ─── Search & Category Filters Bar ─── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search circular title, content, author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Categories</option>
            <option value="IMPORTANT">Important</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="EVENTS">Events & Celebrations</option>
            <option value="EMERGENCY">Emergency</option>
            <option value="SECURITY">Security Advisory</option>
            <option value="GENERAL">General</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <span className="text-xs text-slate-400 font-mono ml-auto">
            {notices.length} notices
          </span>
        </div>
      </div>

      {/* ─── Notice Cards Grid ─── */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 text-accent-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Loading bulletin board...</p>
        </div>
      ) : notices.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Megaphone className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No notices found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            No circulars match your current filter criteria.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {notices.map((n) => (
            <div
              key={n.id}
              onClick={() => setInspectingNotice(n)}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-card-hover hover:border-slate-300 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryBadge(n.category)}`}>
                    {n.category}
                  </span>
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getPriorityBadge(n.priority)}`}>
                    {n.priority}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 group-hover:text-accent-700 transition-colors leading-tight mb-2">
                  {n.title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed mb-4">
                  {n.content}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(n.createdAt).toLocaleDateString()}</span>
                </span>
                <span className="font-semibold text-accent-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  <span>Read Notice</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Modal: Create Notice ─── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-dialog border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">Publish Society Circular</h3>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateNotice} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Heading *</label>
                <input
                  type="text"
                  placeholder="e.g. Water Tank Cleaning Schedule, AGM Announcement"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                    className="form-input text-xs"
                  >
                    <option value="IMPORTANT">Important</option>
                    <option value="MAINTENANCE">Maintenance</option>
                    <option value="EVENTS">Events</option>
                    <option value="EMERGENCY">Emergency Advisory</option>
                    <option value="SECURITY">Security</option>
                    <option value="GENERAL">General</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority Level *</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as NoticePriority)}
                    className="form-input text-xs"
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High Priority</option>
                    <option value="URGENT">Urgent Action</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Content *</label>
                <textarea
                  rows={5}
                  placeholder="Draft the announcement details, schedules, guidelines, contact person..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Audience</label>
                  <select
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value as any)}
                    className="form-input text-xs"
                  >
                    <option value="ALL">All Residents & Owners</option>
                    <option value="OWNERS">Owners Only</option>
                    <option value="TENANTS">Tenants Only</option>
                    <option value="SPECIFIC_BUILDING">Specific Wing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Issuing Authority</label>
                  <input
                    type="text"
                    value={postedBy}
                    onChange={(e) => setPostedBy(e.target.value)}
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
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
                  <span>Publish Notice</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Modal: Detailed Notice Preview ─── */}
      {inspectingNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-dialog border border-slate-200 max-h-[85vh] overflow-hidden flex flex-col">
            <div className="flex items-start justify-between pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryBadge(inspectingNotice.category)}`}>
                    {inspectingNotice.category}
                  </span>
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getPriorityBadge(inspectingNotice.priority)}`}>
                    {inspectingNotice.priority}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900 leading-snug">
                  {inspectingNotice.title}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Issued by {inspectingNotice.postedBy} • {new Date(inspectingNotice.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button onClick={() => setInspectingNotice(null)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-5 space-y-4">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                {inspectingNotice.content}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100">
                <span>Target Group: {inspectingNotice.targetAudience}</span>
                <span>{inspectingNotice.viewCount} views logged</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => handleDeleteNotice(inspectingNotice.id)}
                className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Notice</span>
              </button>
              <button
                onClick={() => setInspectingNotice(null)}
                className="btn-primary text-xs py-1.5 px-4"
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

