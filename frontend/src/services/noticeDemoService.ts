import { Notice, NoticeCategory, NoticePriority, NoticeStatus } from '../types/notice';

const STORAGE_KEY = 'rw_notice_demo_data';

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
const daysLater = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();

const DEMO_NOTICES: Notice[] = [
  {
    id: 'not-001',
    title: 'Annual General Meeting (AGM) 2026 Scheduled',
    content: `All society members and owners are cordially invited to attend the Annual General Body Meeting (AGM) for the financial year 2025-2026.
Agenda items include:
1. Approval of audited financial statements for FY 2025-26.
2. Discussion on exterior repainting and waterproofing works for Wings A, B, C & D.
3. Review of security system upgradation and ANPR boom barrier integration.
4. Election of committee members for the upcoming two-year tenure.
High tea will be served following the meeting. Your presence is vital for quorum.`,
    category: 'IMPORTANT',
    priority: 'HIGH',
    status: 'PUBLISHED',
    publishedAt: daysAgo(2),
    expiresAt: daysLater(14),
    targetAudience: 'OWNERS',
    postedBy: 'Society Management Committee',
    viewCount: 142,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: 'not-002',
    title: 'Routine Water Tank Cleaning & Pipeline Maintenance Schedule',
    content: `Please note that the semi-annual overhead and underground water tank cleaning has been scheduled.
Schedule:
- Wing A & B: Tuesday, 9:00 AM to 2:00 PM
- Wing C & D: Wednesday, 9:00 AM to 2:00 PM

Water supply will remain suspended during these hours. Residents are requested to store adequate water beforehand for domestic use.`,
    category: 'MAINTENANCE',
    priority: 'HIGH',
    status: 'PUBLISHED',
    publishedAt: daysAgo(1),
    expiresAt: daysLater(3),
    targetAudience: 'ALL',
    postedBy: 'Maintenance Supervisor (Mahesh)',
    viewCount: 88,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: 'not-003',
    title: 'Diwali Cultural Celebration & Dandiya Night 2026',
    content: `The Cultural Committee of Radhe Windson is pleased to announce our Grand Diwali & Dandiya Utsav on the main clubhouse lawn.
Events include Rangoli competition, Kids Fancy Dress, Traditional Garba & Dandiya Raas, followed by a gala dinner buffet.
All residents and their guests are requested to register family headcount at the society office before the 20th.`,
    category: 'EVENTS',
    priority: 'NORMAL',
    status: 'PUBLISHED',
    publishedAt: daysAgo(5),
    expiresAt: daysLater(10),
    targetAudience: 'ALL',
    postedBy: 'Cultural Committee',
    viewCount: 210,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
  {
    id: 'not-004',
    title: 'Emergency Contact Drill & Fire Safety Inspection',
    content: `A mandatory fire drill and dry-riser pressure inspection will be conducted by Gandhinagar Fire & Emergency Services this Saturday between 10:30 AM and 12:00 PM.
Sirens will be tested for approximately 5 minutes. Residents do not need to panic. Evacuation pathways in all stairwells must be cleared of personal shoe racks and plants immediately.`,
    category: 'EMERGENCY',
    priority: 'URGENT',
    status: 'PUBLISHED',
    publishedAt: daysAgo(3),
    expiresAt: daysLater(4),
    targetAudience: 'ALL',
    postedBy: 'Society Security & Safety Office',
    viewCount: 175,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
  {
    id: 'not-005',
    title: 'Mandatory Visitor & Delivery Agent Vehicle Parking Guidelines',
    content: `Due to recent congestion around the entrance boulevard, delivery partners (Swiggy, Zomato, Amazon, Blinkit) are strictly barred from parking inside the podium road. Designated delivery bays are demarcated at Gate 1 and Gate 2.
Residents expecting deliveries are advised to notify delivery personnel accordingly.`,
    category: 'SECURITY',
    priority: 'NORMAL',
    status: 'PUBLISHED',
    publishedAt: daysAgo(7),
    expiresAt: daysLater(20),
    targetAudience: 'ALL',
    postedBy: 'Chief Security Officer',
    viewCount: 164,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(7),
  },
  {
    id: 'not-006',
    title: 'Clubhouse Gymnasium Equipment Upgrades — Feedback Invited',
    content: `The managing committee has drafted proposals for acquiring two new commercial treadmills and an elliptical cross-trainer. Resident fitness enthusiasts can submit recommendations or attend the review session on Thursday evening.`,
    category: 'GENERAL',
    priority: 'NORMAL',
    status: 'DRAFT',
    targetAudience: 'ALL',
    postedBy: 'Sports & Amenities Lead',
    viewCount: 0,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
];

function load(): Notice[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_NOTICES));
  return [...DEMO_NOTICES];
}

function save(data: Notice[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function genId(): string {
  return `not-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const noticeDemoService = {
  isDemoMode: true,

  async getAll(filters?: {
    category?: NoticeCategory;
    status?: NoticeStatus;
    search?: string;
  }): Promise<Notice[]> {
    let data = load();
    if (filters?.status) data = data.filter((n) => n.status === filters.status);
    if (filters?.category) data = data.filter((n) => n.category === filters.category);
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      data = data.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.postedBy.toLowerCase().includes(q)
      );
    }
    return data.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async getById(id: string): Promise<Notice | undefined> {
    return load().find((n) => n.id === id);
  },

  async create(data: Omit<Notice, 'id' | 'viewCount' | 'createdAt' | 'updatedAt'>): Promise<Notice> {
    const list = load();
    const newNotice: Notice = {
      ...data,
      id: genId(),
      viewCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    list.unshift(newNotice);
    save(list);
    return newNotice;
  },

  async update(id: string, data: Partial<Notice>): Promise<Notice> {
    const list = load();
    const idx = list.findIndex((n) => n.id === id);
    if (idx === -1) throw new Error('Notice not found');
    list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
    save(list);
    return list[idx];
  },

  async delete(id: string): Promise<void> {
    const list = load().filter((n) => n.id !== id);
    save(list);
  },

  async markPublished(id: string): Promise<Notice> {
    return this.update(id, {
      status: 'PUBLISHED',
      publishedAt: new Date().toISOString(),
    });
  },

  reset() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_NOTICES));
  },
};

