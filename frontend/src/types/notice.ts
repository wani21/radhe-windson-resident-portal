export type NoticeStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type NoticeCategory =
  | 'GENERAL'
  | 'MAINTENANCE'
  | 'EVENTS'
  | 'EMERGENCY'
  | 'SECURITY'
  | 'IMPORTANT';
export type NoticePriority = 'NORMAL' | 'HIGH' | 'URGENT';

export interface Notice {
  id: string;
  title: string;
  content: string;
  category: NoticeCategory;
  priority: NoticePriority;
  status: NoticeStatus;
  publishedAt?: string;
  expiresAt?: string;
  targetAudience: 'ALL' | 'OWNERS' | 'TENANTS' | 'SPECIFIC_BUILDING';
  targetBuilding?: string;
  postedBy: string;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

