export type DocumentCategory =
  | 'BYLAWS'
  | 'MEETING_MINUTES'
  | 'CIRCULARS'
  | 'MAINTENANCE'
  | 'POLICIES'
  | 'FORMS'
  | 'LEGAL'
  | 'OTHER';

export type DocumentStatus = 'ACTIVE' | 'ARCHIVED';

export interface SocietyDocument {
  id: string;
  title: string;
  description?: string;
  category: DocumentCategory;
  fileName: string;
  fileSize: string;
  fileType: string;
  status: DocumentStatus;
  uploadedBy: string;
  uploadedAt: string;
  updatedAt: string;
  downloadCount: number;
  tags: string[];
}

