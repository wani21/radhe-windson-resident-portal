export type NotificationType =
  | 'VISITOR'
  | 'DELIVERY'
  | 'DOMESTIC_HELP'
  | 'COMPLAINT'
  | 'MAINTENANCE'
  | 'AMENITY'
  | 'NOTICE'
  | 'POLL'
  | 'MEETING'
  | 'SECURITY'
  | 'EMERGENCY';

export interface SocietyNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  navTarget?: string;
  entityId?: string;
  targetRoles?: string[]; // If omitted, visible to all roles
  targetFlat?: string;    // Optional flat filter for resident notifications
  timestamp: string;
}
