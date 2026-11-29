export type Role = 'super_admin' | 'investigator' | 'prosecutor' | 'forensic_analyst';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  department?: Department;
  badgeNumber?: string;
  clearanceLevel: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Department {
  _id: string;
  name: string;
  code: string;
  description?: string;
  head?: User;
  status: string;
  memberCount?: number;
  caseCount?: number;
  createdAt?: string;
}

export interface Case {
  _id: string;
  caseNumber: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  assignedInvestigators: User[];
  assignedProsecutor?: User;
  department: Department;
  evidence: Evidence[];
  createdBy: User;
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  notes?: string;
}

export interface Evidence {
  _id: string;
  evidenceId: string;
  type: string;
  title: string;
  description?: string;
  source: string;
  case: Case | string;
  sha256Hash: string;
  md5Hash: string;
  fileSize: string;
  mimeType: string;
  status: string;
  confidence?: number | null;
  tags: string[];
  addedBy: User;
  content?: string;
  metadata?: Record<string, unknown>;
  annotations: Annotation[];
  createdAt: string;
  updatedAt?: string;
}

export interface Annotation {
  _id?: string;
  text: string;
  addedBy: User;
  addedAt: string;
}

export interface CustodyEntry {
  action: string;
  performedBy: User;
  timestamp: string;
  notes?: string;
  department?: Department;
}

export interface ChainOfCustody {
  _id: string;
  evidence: Evidence;
  entries: CustodyEntry[];
  currentHolder?: User;
  isSealed: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Anomaly {
  _id?: string;
  description: string;
  severity: string;
}

export interface ForensicReport {
  _id: string;
  reportId: string;
  evidence: Evidence;
  case: Case;
  analyst: User;
  findings: string;
  methodology?: string;
  conclusion: string;
  confidence: number;
  anomalies: Anomaly[];
  status: string;
  reviewedBy?: User;
  reviewNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface WarrantRequest {
  _id: string;
  requestId: string;
  case: Case;
  requestedBy: User;
  type: string;
  justification: string;
  targetDescription: string;
  status: string;
  reviewedBy?: User;
  reviewNotes?: string;
  urgency: string;
  validUntil?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ChatMessage {
  _id: string;
  room: string;
  sender: User;
  message: string;
  type: string;
  readBy?: string[];
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  action: string;
  entity?: string;
  entityId?: string;
  performedBy?: User;
  details?: unknown;
  ipAddress?: string;
  timestamp: string;
}

export interface ActivityEvent {
  type: string;
  message: string;
  entity: string;
  entityId: string;
  performedBy: { name: string; role: string };
  timestamp: string;
}

export interface NotificationPayload {
  title: string;
  message: string;
  type: 'info' | 'warning' | 'alert' | string;
  link?: string;
}

export interface AppNotification {
  type: string;
  message: string;
  entity: string;
  entityId: string;
  timestamp: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  pagination: Pagination;
}

export interface DashboardCounts {
  total: number;
  byStatus?: Record<string, number>;
  byRole?: Record<string, number>;
}
