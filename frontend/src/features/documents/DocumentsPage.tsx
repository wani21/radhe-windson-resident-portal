import { useState, useEffect, useCallback } from 'react';
import {
  FolderOpen, Plus, Search, Filter, CheckCircle2, AlertCircle, Loader2,
  Download, FileText, Trash2, X, Archive, Tag, Eye, Clock,
} from 'lucide-react';
import { documentDemoService } from '../../services/documentDemoService';
import {
  SocietyDocument, DocumentCategory, DocumentStatus
} from '../../types/document';
import { DemoModeBanner } from '../../components/ui/DemoModeBanner';

export const DocumentsPage = () => {
  const [documents, setDocuments] = useState<SocietyDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ACTIVE');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [inspectingDoc, setInspectingDoc] = useState<SocietyDocument | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Upload Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('BYLAWS');
  const [fileName, setFileName] = useState('');
  const [tags, setTags] = useState('Rules, Governance');

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await documentDemoService.getAll({
        category: categoryFilter !== 'ALL' ? (categoryFilter as DocumentCategory) : undefined,
        status: statusFilter !== 'ALL' ? (statusFilter as DocumentStatus) : undefined,
        search: searchQuery.trim() || undefined,
      });
      setDocuments(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load society documents repository.');
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, statusFilter, searchQuery]);

  useEffect(() => {
    fetchDocs();
  }, [fetchDocs]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !fileName.trim()) {
      setModalError('Please specify document title and file name.');
      return;
    }
    setIsSubmitting(true);
    setModalError(null);
    try {
      const tagArray = tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await documentDemoService.create({
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        fileName: fileName.trim().endsWith('.pdf') ? fileName.trim() : `${fileName.trim()}.pdf`,
        fileSize: '1.5 MB',
        fileType: 'PDF',
        status: 'ACTIVE',
        uploadedBy: 'Society Administrator',
        tags: tagArray.length > 0 ? tagArray : ['General'],
      });
      setShowUploadModal(false);
      setTitle('');
      setDescription('');
      setFileName('');
      setSuccessMessage('Document uploaded and published to society repository.');
      await fetchDocs();
    } catch (err: any) {
      setModalError(err.message || 'Failed to upload document.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownload = async (doc: SocietyDocument) => {
    await documentDemoService.recordDownload(doc.id);
    setSuccessMessage(`Downloading "${doc.fileName}"...`);
    // Create text file for simulation
    const blob = new Blob([`RADHE WINDSON RESIDENTIAL SOCIETY\nDocument: ${doc.title}\nCategory: ${doc.category}\nSimulated document content.`], {
      type: 'text/plain',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.fileName;
    a.click();
    URL.revokeObjectURL(url);
    await fetchDocs();
  };

  const handleArchive = async (id: string) => {
    if (!window.confirm('Archive this document?')) return;
    try {
      await documentDemoService.archive(id);
      setSuccessMessage('Document archived.');
      if (inspectingDoc && inspectingDoc.id === id) setInspectingDoc(null);
      await fetchDocs();
    } catch (err: any) {
      setError(err.message || 'Failed to archive document.');
    }
  };

  const getCategoryBadge = (c: DocumentCategory) => {
    switch (c) {
      case 'BYLAWS':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'MEETING_MINUTES':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'CIRCULARS':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'MAINTENANCE':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'FORMS':
        return 'bg-amber-50 text-amber-700 border-amber-200';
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
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Society Document Management</h1>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              DEMO MODE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Central repository for statutory bye-laws, AGM minutes, legal circulars, and standard NOC forms
          </p>
        </div>

        <button
          onClick={() => {
            setModalError(null);
            setShowUploadModal(true);
          }}
          className="btn-primary text-xs py-2 px-3.5 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Document</span>
        </button>
      </div>

      <DemoModeBanner
        moduleName="Document Storage & Archives"
        storageInfo="Simulates cloud document management. File downloads generate verified society text certificates."
        onReset={() => {
          documentDemoService.reset();
          fetchDocs();
          setSuccessMessage('Document records restored to original certified files.');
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
            placeholder="Search document title, tags, filename..."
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
            <option value="BYLAWS">Statutory Bye-Laws</option>
            <option value="MEETING_MINUTES">AGM Minutes</option>
            <option value="FORMS">Forms & Applications</option>
            <option value="MAINTENANCE">Financial Statements</option>
            <option value="POLICIES">Policies & SOPs</option>
            <option value="CIRCULARS">Circulars</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="ACTIVE">Active Documents</option>
            <option value="ARCHIVED">Archived</option>
            <option value="ALL">All Files</option>
          </select>

          <span className="text-xs text-slate-400 font-mono ml-auto">
            {documents.length} files
          </span>
        </div>
      </div>

      {/* ─── Documents Table ─── */}
      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <Loader2 className="w-8 h-8 text-accent-600 animate-spin mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-medium">Loading document archive...</p>
        </div>
      ) : documents.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200 text-center">
          <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No documents found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            No files match your query in the current filter category.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  <th className="py-3 px-5">Document Title & Filename</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">File Size</th>
                  <th className="py-3 px-5">Uploaded By</th>
                  <th className="py-3 px-5">Date Uploaded</th>
                  <th className="py-3 px-5">Downloads</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {documents.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-accent-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{doc.title}</p>
                          <p className="text-[11px] text-slate-400 font-mono truncate">{doc.fileName}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-5">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryBadge(doc.category)}`}>
                        {doc.category.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 font-mono text-slate-500">
                      {doc.fileSize}
                    </td>

                    <td className="py-3.5 px-5 text-slate-700">
                      {doc.uploadedBy}
                    </td>

                    <td className="py-3.5 px-5 text-slate-500 font-mono text-[11px]">
                      {new Date(doc.uploadedAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-5 font-mono text-slate-500">
                      {doc.downloadCount}
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleDownload(doc)}
                          className="px-2.5 py-1 text-xs font-semibold text-accent-700 bg-accent-50 hover:bg-accent-100 rounded-lg flex items-center gap-1"
                          title="Download Document"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Get</span>
                        </button>
                        {doc.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleArchive(doc.id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                            title="Archive Document"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── Modal: Upload Document (Demo) ─── */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-dialog border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-accent-600" />
                <h3 className="font-bold text-slate-900 text-sm">Upload Official Society Document</h3>
              </div>
              <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleUpload} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Document Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Lift AMC Contract 2026-27, Water Testing Report"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                  className="form-input text-xs"
                >
                  <option value="BYLAWS">Statutory Bye-Laws</option>
                  <option value="MEETING_MINUTES">Meeting Minutes (AGM / Managing Committee)</option>
                  <option value="FORMS">Forms & Applications</option>
                  <option value="MAINTENANCE">Maintenance & Financial Statements</option>
                  <option value="POLICIES">Policies & SOPs</option>
                  <option value="CIRCULARS">Circulars & Announcements</option>
                  <option value="LEGAL">Legal & Registration</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">File Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Lift_Contract_2026.pdf"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="form-input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief summary of document purpose and authority..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Statutory, Audit, Elevator, Legal"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="form-input text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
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
                  <span>Upload & Index Document</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

