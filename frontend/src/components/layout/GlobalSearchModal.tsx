import { useState, useEffect } from 'react';
import { Search, X, Building2, Layers, Users, ShieldCheck, AlertTriangle, Megaphone, ArrowRight } from 'lucide-react';
import { societyService } from '../../services/societyService';
import { residentService } from '../../services/residentService';
import { visitorDemoService } from '../../services/visitorDemoService';
import { complaintDemoService } from '../../services/complaintDemoService';
import { noticeDemoService } from '../../services/noticeDemoService';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (navId: string) => void;
}

interface SearchResultItem {
  id: string;
  category: 'Building' | 'Flat' | 'Resident' | 'Visitor' | 'Complaint' | 'Notice';
  title: string;
  subtitle: string;
  navTarget: string;
}

export const GlobalSearchModal = ({ isOpen, onClose, onNavigate }: GlobalSearchModalProps) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setResults([]);
      return;
    }

    const performSearch = async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      setLoading(true);
      const q = query.toLowerCase().trim();
      const combined: SearchResultItem[] = [];

      try {
        const [buildings, flatsRes, residentsRes, visitors, complaints, notices] = await Promise.all([
          societyService.getBuildings().catch(() => []),
          societyService.getFlats({ search: q, limit: 10 }).catch(() => ({ flats: [] })),
          residentService.getResidents({ search: q, limit: 10 }).catch(() => ({ residents: [] })),
          visitorDemoService.getVisitors({ search: q }).catch(() => []),
          complaintDemoService.getAll({ search: q }).catch(() => []),
          noticeDemoService.getAll({ search: q }).catch(() => []),
        ]);

        // Filter buildings
        buildings
          .filter((b) => b.name.toLowerCase().includes(q))
          .forEach((b) => {
            combined.push({
              id: b._id,
              category: 'Building',
              title: b.name,
              subtitle: `${b.totalFloors} Floors configured`,
              navTarget: 'buildings',
            });
          });

        // Flats
        flatsRes.flats.forEach((f) => {
          const bName = typeof f.buildingId === 'object' ? f.buildingId.name : 'Building';
          combined.push({
            id: f._id,
            category: 'Flat',
            title: `Flat ${f.flatNumber}`,
            subtitle: `${bName} • Floor ${f.floor} • ${f.occupancyStatus}`,
            navTarget: 'flats',
          });
        });

        // Residents
        residentsRes.residents.forEach((r) => {
          const flatNum = typeof r.flatId === 'object' ? r.flatId.flatNumber : 'Flat';
          combined.push({
            id: r._id,
            category: 'Resident',
            title: r.fullName,
            subtitle: `${r.residentCategory} • ${flatNum} • ${r.phone || 'No phone'}`,
            navTarget: 'residents',
          });
        });

        // Visitors
        visitors.forEach((v) => {
          combined.push({
            id: v.id,
            category: 'Visitor',
            title: v.fullName,
            subtitle: `${v.purposeOfVisit} • Visiting ${v.visitingResident} (${v.flatNumber})`,
            navTarget: 'visitors',
          });
        });

        // Complaints
        complaints.forEach((c) => {
          combined.push({
            id: c.id,
            category: 'Complaint',
            title: c.title,
            subtitle: `${c.priority} Priority • ${c.status} • ${c.buildingName} ${c.flatNumber}`,
            navTarget: 'complaints',
          });
        });

        // Notices
        notices.forEach((n) => {
          combined.push({
            id: n.id,
            category: 'Notice',
            title: n.title,
            subtitle: `${n.category} • Posted by ${n.postedBy}`,
            navTarget: 'notices',
          });
        });

        setResults(combined);
      } catch (err) {
        console.error('Global search error:', err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(performSearch, 200);
    return () => clearTimeout(timer);
  }, [query, isOpen]);

  if (!isOpen) return null;

  const getCategoryIcon = (category: SearchResultItem['category']) => {
    switch (category) {
      case 'Building':
        return <Building2 className="w-4 h-4 text-purple-600" />;
      case 'Flat':
        return <Layers className="w-4 h-4 text-blue-600" />;
      case 'Resident':
        return <Users className="w-4 h-4 text-emerald-600" />;
      case 'Visitor':
        return <ShieldCheck className="w-4 h-4 text-amber-600" />;
      case 'Complaint':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'Notice':
        return <Megaphone className="w-4 h-4 text-teal-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-dialog border border-slate-200 max-w-2xl w-full overflow-hidden flex flex-col max-h-[75vh]">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 bg-slate-50/50">
          <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search buildings, flats, residents, visitors, complaints, notices..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-100 border border-slate-200 rounded">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto p-3">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400 font-medium">
              Searching database & records...
            </div>
          ) : query && results.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 font-medium">
              No matching records found for "{query}".
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Found {results.length} results
              </div>
              {results.map((item) => (
                <button
                  key={`${item.category}-${item.id}`}
                  onClick={() => {
                    onNavigate(item.navTarget);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-100 text-left transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 group-hover:bg-white group-hover:shadow-sm">
                    {getCategoryIcon(item.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">{item.title}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                </button>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-400">
              <p className="font-semibold text-slate-600 mb-1">Unified Society Search</p>
              <p>Type keywords to search across Wings, Flats, Residents, Security Gate logs, Complaints, and Official Circulars.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50/80 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Search spans live MongoDB + active society records</span>
          <button onClick={onClose} className="hover:text-slate-600 font-medium">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

