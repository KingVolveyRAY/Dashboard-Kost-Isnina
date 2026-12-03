import type {
  DamageReport, NotificationLog, Occupancy, PendingResidentApproval, Resident,
  Room, User, WhatsAppRecipient, WifiReport, WifiZone,
} from './index.ts';

export interface KostData {
  users: User[];
  rooms: Room[];
  residents: Resident[];
  occupancies: Occupancy[];
  wifiZones: WifiZone[];
  wifiReports: WifiReport[];
  damageReports: DamageReport[];
  notificationLogs: NotificationLog[];
  whatsAppRecipients: WhatsAppRecipient[];
  pendingApprovals: PendingResidentApproval[];
}

export interface Snapshot {
  revision: number;
  user: User | null;
  data: KostData;
  occupiedSeats: Record<string, number>;
  storage: 'postgres' | 'sqlite';
}

export interface ApplicationStatus {
  roomNumber: string;
  status: PendingResidentApproval['status'];
  reason?: string;
}

export interface Outcome {
  success: boolean;
  error?: string;
  applicationId?: string;
}
