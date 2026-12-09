import { DocumentCategory, DocumentStatus, SocietyDocument } from '../types/document';

const STORAGE_KEY = 'rw_document_demo_data';

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();

const DEMO_DOCUMENTS: SocietyDocument[] = [
  {
    id: 'doc-001',
    title: 'Radhe Windson Bye-Laws & Code of Conduct (Registered 2024)',
    description: 'Statutory bye-laws registered under Gujarat Co-operative Societies Act governing rights, obligations, and maintenance levies.',
    category: 'BYLAWS',
    fileName: 'Radhe_Windson_Registered_ByeLaws_2024.pdf',
    fileSize: '3.4 MB',
    fileType: 'PDF',
    status: 'ACTIVE',
    uploadedBy: 'Society Secretary',
    uploadedAt: daysAgo(120),
    updatedAt: daysAgo(120),
    downloadCount: 382,
    tags: ['Statutory', 'Legal', 'Rules', 'Governance'],
  },
  {
    id: 'doc-002',
    title: 'Minutes of Meeting — AGM 2025 (Signed)',
    description: 'Signed formal minutes of the Annual General Meeting held on 15th October 2025 approving financial budgets and external vendor contracts.',
    category: 'MEETING_MINUTES',
    fileName: 'AGM_Minutes_Signed_Oct_2025.pdf',
    fileSize: '1.8 MB',
    fileType: 'PDF',
    status: 'ACTIVE',
    uploadedBy: 'Society Chairman',
    uploadedAt: daysAgo(45),
    updatedAt: daysAgo(45),
    downloadCount: 147,
    tags: ['AGM', 'Minutes', 'Accounts', 'Resolutions'],
  },
  {
    id: 'doc-003',
    title: 'Standard Renovation & Interior Work Guidelines and NOC Application',
    description: 'Required application form, structural checklist, and security deposit terms before commencing any civil or carpentry renovations.',
    category: 'FORMS',
    fileName: 'Flat_Renovation_NOC_Application_v2.pdf',
    fileSize: '450 KB',
    fileType: 'PDF',
    status: 'ACTIVE',
    uploadedBy: 'Technical Committee',
    uploadedAt: daysAgo(90),
    updatedAt: daysAgo(15),
    downloadCount: 89,
    tags: ['Renovation', 'NOC', 'Form', 'Guidelines'],
  },
  {
    id: 'doc-004',
    title: 'Audited Annual Balance Sheet & Income-Expenditure FY 2024-25',
    description: 'Chartered Accountant certified balance sheet, audit remarks, and reserve fund deposit certificates.',
    category: 'MAINTENANCE',
    fileName: 'Audited_Balance_Sheet_FY24_25.pdf',
    fileSize: '2.9 MB',
    fileType: 'PDF',
    status: 'ACTIVE',
    uploadedBy: 'Treasurer (Mukesh Pandya)',
    uploadedAt: daysAgo(60),
    updatedAt: daysAgo(60),
    downloadCount: 220,
    tags: ['Financials', 'Audit', 'Balance Sheet', 'Taxes'],
  },
  {
    id: 'doc-005',
    title: 'Tenant Verification & Police Verification Intimation Format',
    description: 'Standard checklist, tenant undertaking, and local police verification proforma required prior to tenant move-in.',
    category: 'POLICIES',
    fileName: 'Tenant_Police_Verification_Format.pdf',
    fileSize: '620 KB',
    fileType: 'PDF',
    status: 'ACTIVE',
    uploadedBy: 'Society Security & Safety Office',
    uploadedAt: daysAgo(30),
    updatedAt: daysAgo(30),
    downloadCount: 310,
    tags: ['Tenancy', 'Police Verification', 'Security', 'Onboarding'],
  },
  {
    id: 'doc-006',
    title: 'Clubhouse & Swimming Pool Safety Protocol Circular',
    description: 'Operational hours, guest pass fees, coaching restrictions, and hygiene rules for wet recreation zones.',
    category: 'CIRCULARS',
    fileName: 'Clubhouse_Safety_Regulations_2026.pdf',
    fileSize: '310 KB',
    fileType: 'PDF',
    status: 'ACTIVE',
    uploadedBy: 'Sports & Amenities Lead',
    uploadedAt: daysAgo(18),
    updatedAt: daysAgo(18),
    downloadCount: 95,
    tags: ['Amenities', 'Safety', 'Clubhouse', 'Pool'],
  },
  {
    id: 'doc-007',
    title: 'EV Charging Station Installation Guidelines & Power Load Allocation',
    description: 'Detailed SOP for residents wishing to install designated Level-2 AC chargers in basement parking bays.',
    category: 'POLICIES',
    fileName: 'EV_Charger_Installation_SOP.pdf',
    fileSize: '1.2 MB',
    fileType: 'PDF',
    status: 'ACTIVE',
    uploadedBy: 'Technical Committee',
    uploadedAt: daysAgo(10),
    updatedAt: daysAgo(10),
    downloadCount: 64,
    tags: ['EV', 'Parking', 'Electrical', 'Green Energy'],
  },
];

function load(): SocietyDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_DOCUMENTS));
  return [...DEMO_DOCUMENTS];
}

function save(data: SocietyDocument[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function genId(): string {
  return `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const documentDemoService = {
  isDemoMode: true,

  async getAll(filters?: {
    category?: DocumentCategory;
    status?: DocumentStatus;
    search?: string;
  }): Promise<SocietyDocument[]> {
    let data = load();
    if (filters?.status) data = data.filter((d) => d.status === filters.status);
    if (filters?.category) data = data.filter((d) => d.category === filters.category);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.fileName.toLowerCase().includes(q) ||
          (d.description && d.description.toLowerCase().includes(q)) ||
          d.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return data.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  },

  async create(data: Omit<SocietyDocument, 'id' | 'downloadCount' | 'uploadedAt' | 'updatedAt'>): Promise<SocietyDocument> {
    const list = load();
    const newDoc: SocietyDocument = {
      ...data,
      id: genId(),
      downloadCount: 0,
      uploadedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(newDoc);
    save(list);
    return newDoc;
  },

  async archive(id: string): Promise<SocietyDocument> {
    const list = load();
    const idx = list.findIndex((d) => d.id === id);
    if (idx === -1) throw new Error('Document not found');
    list[idx].status = 'ARCHIVED';
    list[idx].updatedAt = new Date().toISOString();
    save(list);
    return list[idx];
  },

  async recordDownload(id: string): Promise<void> {
    const list = load();
    const idx = list.findIndex((d) => d.id === id);
    if (idx !== -1) {
      list[idx].downloadCount += 1;
      save(list);
    }
  },

  async delete(id: string): Promise<void> {
    const list = load().filter((d) => d.id !== id);
    save(list);
  },

  reset() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_DOCUMENTS));
  },
};

