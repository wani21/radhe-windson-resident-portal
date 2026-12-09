import { notificationDemoService } from './notificationDemoService';

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface CommunityPoll {
  id: string;
  question: string;
  description: string;
  allowMultiple: boolean;
  opensAt: string;
  closesAt: string;
  createdBy: string;
  options: PollOption[];
  votedUsers: string[]; // track role/flat ID to prevent duplicate votes
  status: 'OPEN' | 'CLOSED';
}

export interface CommunityEvent {
  id: string;
  title: string;
  category: 'MEETING' | 'FESTIVAL' | 'MAINTENANCE' | 'CULTURAL' | 'SPORTS';
  date: string;
  time: string;
  location: string;
  description: string;
  rsvpList: string[]; // flat numbers
}

export type LostFoundStatus = 'REPORTED' | 'CLAIM_REQUESTED' | 'VERIFIED' | 'RETURNED' | 'CLOSED';

export interface LostFoundItem {
  id: string;
  kind: 'LOST' | 'FOUND';
  itemName: string;
  description: string;
  location: string;
  date: string;
  contactMethod: string;
  reportedBy: string;
  status: LostFoundStatus;
  claimedBy?: string;
}

export interface DirectoryListing {
  id: string;
  title: string;
  category: 'SKILL_SHARE' | 'RECOMMENDATION' | 'ACTIVITY' | 'LOCAL_SERVICE';
  description: string;
  postedByName: string;
  flatNumber: string;
  showContactPublicly: boolean;
  contactInfo?: string;
  reportedCount: number;
  createdAt: string;
}

export interface ResidentFeedback {
  id: string;
  category: 'FACILITY' | 'SECURITY' | 'FINANCE' | 'GENERAL';
  subject: string;
  description: string;
  submittedBy: string;
  flatNumber: string;
  isPrivate: boolean;
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'RESOLVED';
  committeeResponse?: string;
  createdAt: string;
}

const POLLS_KEY = 'rw_community_polls_v1';
const EVENTS_KEY = 'rw_community_events_v1';
const LOST_FOUND_KEY = 'rw_community_lostfound_v1';
const DIR_KEY = 'rw_community_directory_v1';
const FEEDBACK_KEY = 'rw_resident_feedback_v1';

const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000).toISOString().split('T')[0];

const DEMO_POLLS: CommunityPoll[] = [
  {
    id: 'poll-1',
    question: 'Preferred Weekend Clubhouse Closing Time?',
    description: 'Committee proposes extending weekend Clubhouse & Terrace timings by 1 hour.',
    allowMultiple: false,
    opensAt: daysFromNow(-3),
    closesAt: daysFromNow(4),
    createdBy: 'Managing Committee',
    options: [
      { id: 'opt-1', label: 'Keep current 10:30 PM cutoff', votes: 14 },
      { id: 'opt-2', label: 'Extend to 11:30 PM on Fri & Sat', votes: 32 },
      { id: 'opt-3', label: 'Extend to 11:00 PM all week', votes: 11 },
    ],
    votedUsers: ['A-101', 'B-201'],
    status: 'OPEN',
  },
  {
    id: 'poll-2',
    question: 'Diwali Cultural Night Preferred Activities (Multi-Choice)',
    description: 'Help the cultural team prioritize arrangements for the society celebration.',
    allowMultiple: true,
    opensAt: daysFromNow(-5),
    closesAt: daysFromNow(7),
    createdBy: 'Cultural Committee',
    options: [
      { id: 'opt-a', label: 'Community Dinner & Catering', votes: 48 },
      { id: 'opt-b', label: 'Kids Talent & Fancy Dress', votes: 29 },
      { id: 'opt-c', label: 'Live Acoustic Music', votes: 34 },
    ],
    votedUsers: ['A-101'],
    status: 'OPEN',
  },
];

const DEMO_EVENTS: CommunityEvent[] = [
  {
    id: 'evt-1',
    title: 'Annual General Meeting (AGM) 2026',
    category: 'MEETING',
    date: daysFromNow(5),
    time: '10:30 AM – 01:00 PM',
    location: 'Clubhouse Main Hall',
    description: 'Annual financial review, repainting tender vote, and committee elections.',
    rsvpList: ['A-101', 'A-402', 'B-201'],
  },
  {
    id: 'evt-2',
    title: 'Winter Weekend Badminton Tournament',
    category: 'SPORTS',
    date: daysFromNow(9),
    time: '06:30 AM – 11:00 AM',
    location: 'North Block Sports Court',
    description: 'Open singles and doubles fixtures for residents across all wings.',
    rsvpList: ['A-402', 'C-201'],
  },
  {
    id: 'evt-3',
    title: 'Overhead Tank Maintenance Shutdown (Wing A & B)',
    category: 'MAINTENANCE',
    date: daysFromNow(2),
    time: '09:00 AM – 02:00 PM',
    location: 'Wing A & Wing B',
    description: 'Scheduled semi-annual chlorination and tank scrubbing.',
    rsvpList: [],
  },
  {
    id: 'evt-4',
    title: 'Family Movie Under the Stars',
    category: 'CULTURAL',
    date: daysFromNow(12),
    time: '07:30 PM – 10:00 PM',
    location: 'Central Amphitheatre Lawn',
    description: 'Bring mats/chairs! Popcorn counter provided by cultural committee.',
    rsvpList: ['A-101', 'D-101'],
  },
];

const DEMO_LOST_FOUND: LostFoundItem[] = [
  {
    id: 'lf-1',
    kind: 'FOUND',
    itemName: 'Honda Car Key Fob with Leather Tag',
    description: 'Found near Wing A lift lobby on ground floor at 08:30 AM.',
    location: 'Wing A Lobby',
    date: daysFromNow(-1),
    contactMethod: 'Security Desk Gate 1 (Intercom 1000)',
    reportedBy: 'Rameshwar Singh (Security)',
    status: 'REPORTED',
  },
  {
    id: 'lf-2',
    kind: 'LOST',
    itemName: 'Child Blue Yonex Badminton Racket',
    description: 'Left on bench beside Sports Court after evening coaching.',
    location: 'Sports Court',
    date: daysFromNow(-2),
    contactMethod: 'Security Reception / Flat B-201',
    reportedBy: 'Nikhil Desai',
    status: 'CLAIM_REQUESTED',
    claimedBy: 'Verified by Gate 1',
  },
];

const DEMO_DIRECTORY: DirectoryListing[] = [
  {
    id: 'dir-1',
    title: 'Weekend Chess & Math Coaching for Kids',
    category: 'SKILL_SHARE',
    description: 'Organizing friendly Sunday morning chess sessions in the Clubhouse reading lounge for kids aged 8-14.',
    postedByName: 'Hema Iyer',
    flatNumber: 'A-201',
    showContactPublicly: false,
    reportedCount: 0,
    createdAt: daysFromNow(-4),
  },
  {
    id: 'dir-2',
    title: 'Verified Pediatrician Recommendation Nearby',
    category: 'RECOMMENDATION',
    description: 'Dr. Shah Child Care Clinic on Science City Road is open Sundays 10 AM – 1 PM for emergencies.',
    postedByName: 'Sunita Sharma',
    flatNumber: 'B-101',
    showContactPublicly: true,
    contactInfo: 'Clinic Desk: 079-4001-2233',
    reportedCount: 0,
    createdAt: daysFromNow(-7),
  },
];

const DEMO_FEEDBACK: ResidentFeedback[] = [
  {
    id: 'fb-1',
    category: 'FACILITY',
    subject: 'Add shaded benches near Kids Play Area',
    description: 'Afternoon sun gets strong around 4 PM; two pergola benches would help parents and grandparents.',
    submittedBy: 'Vikram Mehta',
    flatNumber: 'A-402',
    isPrivate: true,
    status: 'UNDER_REVIEW',
    committeeResponse: 'Added to upcoming Monthly Committee Meeting agenda under minor capex.',
    createdAt: daysFromNow(-6),
  },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return fallback;
}

function saveJson<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('rw:data-updated'));
}

export const communityService = {
  isDemoMode: true,

  // Polls
  async getPolls(): Promise<CommunityPoll[]> {
    return loadJson<CommunityPoll[]>(POLLS_KEY, DEMO_POLLS);
  },

  async createPoll(input: {
    question: string;
    description: string;
    allowMultiple: boolean;
    closesAt: string;
    options: string[];
    createdBy: string;
  }): Promise<CommunityPoll> {
    const list = loadJson<CommunityPoll[]>(POLLS_KEY, DEMO_POLLS);
    const created: CommunityPoll = {
      id: `poll-${Date.now().toString(36)}`,
      question: input.question,
      description: input.description,
      allowMultiple: input.allowMultiple,
      opensAt: new Date().toISOString().split('T')[0],
      closesAt: input.closesAt,
      createdBy: input.createdBy,
      options: input.options.map((label, idx) => ({ id: `opt-${Date.now()}-${idx}`, label, votes: 0 })),
      votedUsers: [],
      status: 'OPEN',
    };
    list.unshift(created);
    saveJson(POLLS_KEY, list);
    return created;
  },

  async votePoll(pollId: string, optionIds: string[], voterKey: string): Promise<CommunityPoll> {
    const list = loadJson<CommunityPoll[]>(POLLS_KEY, DEMO_POLLS);
    const idx = list.findIndex((p) => p.id === pollId);
    if (idx === -1) throw new Error('Poll not found');
    const poll = list[idx];
    if (poll.status !== 'OPEN') throw new Error('Voting is closed for this poll.');
    if (poll.votedUsers.includes(voterKey)) throw new Error('You have already voted in this poll.');

    poll.options = poll.options.map((o) =>
      optionIds.includes(o.id) ? { ...o, votes: o.votes + 1 } : o
    );
    poll.votedUsers.push(voterKey);
    saveJson(POLLS_KEY, list);
    return poll;
  },

  // Events
  async getEvents(): Promise<CommunityEvent[]> {
    return loadJson<CommunityEvent[]>(EVENTS_KEY, DEMO_EVENTS);
  },

  async toggleRsvp(eventId: string, flatNumber: string): Promise<CommunityEvent> {
    const list = loadJson<CommunityEvent[]>(EVENTS_KEY, DEMO_EVENTS);
    const idx = list.findIndex((e) => e.id === eventId);
    if (idx === -1) throw new Error('Event not found');
    const ev = list[idx];
    if (ev.rsvpList.includes(flatNumber)) {
      ev.rsvpList = ev.rsvpList.filter((f) => f !== flatNumber);
    } else {
      ev.rsvpList.push(flatNumber);
    }
    saveJson(EVENTS_KEY, list);
    return ev;
  },

  // Lost & Found
  async getLostFound(): Promise<LostFoundItem[]> {
    return loadJson<LostFoundItem[]>(LOST_FOUND_KEY, DEMO_LOST_FOUND);
  },

  async createLostFound(data: Omit<LostFoundItem, 'id' | 'status'>): Promise<LostFoundItem> {
    const list = loadJson<LostFoundItem[]>(LOST_FOUND_KEY, DEMO_LOST_FOUND);
    const created: LostFoundItem = {
      ...data,
      id: `lf-${Date.now().toString(36)}`,
      status: 'REPORTED',
    };
    list.unshift(created);
    saveJson(LOST_FOUND_KEY, list);
    return created;
  },

  async advanceLostFound(id: string, status: LostFoundStatus, claimedBy?: string): Promise<LostFoundItem> {
    const list = loadJson<LostFoundItem[]>(LOST_FOUND_KEY, DEMO_LOST_FOUND);
    const idx = list.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error('Item not found');
    list[idx].status = status;
    if (claimedBy) list[idx].claimedBy = claimedBy;
    saveJson(LOST_FOUND_KEY, list);
    return list[idx];
  },

  // Directory
  async getDirectory(): Promise<DirectoryListing[]> {
    return loadJson<DirectoryListing[]>(DIR_KEY, DEMO_DIRECTORY);
  },

  async postDirectory(data: Omit<DirectoryListing, 'id' | 'reportedCount' | 'createdAt'>): Promise<DirectoryListing> {
    const list = loadJson<DirectoryListing[]>(DIR_KEY, DEMO_DIRECTORY);
    const created: DirectoryListing = {
      ...data,
      id: `dir-${Date.now().toString(36)}`,
      reportedCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    list.unshift(created);
    saveJson(DIR_KEY, list);
    return created;
  },

  async reportDirectoryListing(id: string): Promise<void> {
    const list = loadJson<DirectoryListing[]>(DIR_KEY, DEMO_DIRECTORY);
    const idx = list.findIndex((d) => d.id === id);
    if (idx !== -1) {
      list[idx].reportedCount += 1;
      saveJson(DIR_KEY, list);
    }
  },

  // Feedback & Suggestions
  async getFeedback(flatNumber?: string, includeAllForCommittee = false): Promise<ResidentFeedback[]> {
    const list = loadJson<ResidentFeedback[]>(FEEDBACK_KEY, DEMO_FEEDBACK);
    if (includeAllForCommittee) return list;
    return list.filter((f) => !f.isPrivate || f.flatNumber === flatNumber);
  },

  async submitFeedback(data: Omit<ResidentFeedback, 'id' | 'status' | 'createdAt'>): Promise<ResidentFeedback> {
    const list = loadJson<ResidentFeedback[]>(FEEDBACK_KEY, DEMO_FEEDBACK);
    const created: ResidentFeedback = {
      ...data,
      id: `fb-${Date.now().toString(36)}`,
      status: 'SUBMITTED',
      createdAt: new Date().toISOString().split('T')[0],
    };
    list.unshift(created);
    saveJson(FEEDBACK_KEY, list);

    await notificationDemoService.pushNotification({
      type: 'NOTICE',
      title: 'New Resident Suggestion Submitted',
      message: `${created.subject} (${created.category})`,
      navTarget: 'community',
      targetRoles: ['SOCIETY_ADMIN', 'COMMITTEE_MEMBER'],
    });

    return created;
  },

  async respondFeedback(id: string, response: string, status: ResidentFeedback['status']): Promise<ResidentFeedback> {
    const list = loadJson<ResidentFeedback[]>(FEEDBACK_KEY, DEMO_FEEDBACK);
    const idx = list.findIndex((f) => f.id === id);
    if (idx === -1) throw new Error('Feedback not found');
    list[idx].committeeResponse = response;
    list[idx].status = status;
    saveJson(FEEDBACK_KEY, list);
    return list[idx];
  },

  resetAll(): void {
    localStorage.setItem(POLLS_KEY, JSON.stringify(DEMO_POLLS));
    localStorage.setItem(EVENTS_KEY, JSON.stringify(DEMO_EVENTS));
    localStorage.setItem(LOST_FOUND_KEY, JSON.stringify(DEMO_LOST_FOUND));
    localStorage.setItem(DIR_KEY, JSON.stringify(DEMO_DIRECTORY));
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(DEMO_FEEDBACK));
  },
};
