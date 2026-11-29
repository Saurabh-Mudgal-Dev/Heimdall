export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  INVESTIGATOR: 'investigator',
  PROSECUTOR: 'prosecutor',
  FORENSIC_ANALYST: 'forensic_analyst',
} as const;

export const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin',
  investigator: 'Investigator',
  prosecutor: 'Prosecutor',
  forensic_analyst: 'Forensic Analyst',
};

export const CASE_STATUSES = [
  'open',
  'under_investigation',
  'pending_review',
  'closed',
  'archived',
] as const;

export const CASE_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

export const CASE_CATEGORIES = [
  'cybercrime',
  'fraud',
  'homicide',
  'narcotics',
  'theft',
  'forensics',
  'other',
] as const;

export const EVIDENCE_STATUSES = [
  'ingested',
  'under_review',
  'verified',
  'flagged',
  'rejected',
] as const;

export const EVIDENCE_TYPES = [
  'document',
  'image',
  'video',
  'audio',
  'text',
  'binary',
  'article',
] as const;

export const EVIDENCE_SOURCES = [
  'web_ingest',
  'manual_upload',
  'case_import',
  'api_intake',
  'bulk_ingest',
] as const;

export const REPORT_CONCLUSIONS = [
  'genuine',
  'tampered',
  'inconclusive',
  'requires_further_analysis',
] as const;

export const REPORT_STATUSES = ['draft', 'submitted', 'reviewed', 'approved'] as const;

export const WARRANT_TYPES = ['search', 'seizure', 'surveillance', 'arrest', 'subpoena'] as const;

export const WARRANT_STATUSES = ['pending', 'approved', 'denied', 'expired'] as const;

export const URGENCY_LEVELS = ['routine', 'urgent', 'emergency'] as const;

export const CUSTODY_ACTIONS = [
  'ingested',
  'analyzed',
  'transferred',
  'reviewed',
  'verified',
  'sealed',
] as const;

export const SEVERITIES = ['low', 'medium', 'high', 'critical'] as const;

export const STATUS_LABELS: Record<string, string> = {
  open: 'Open',
  under_investigation: 'Under Investigation',
  pending_review: 'Pending Review',
  closed: 'Closed',
  archived: 'Archived',
  ingested: 'Ingested',
  under_review: 'Under Review',
  verified: 'Verified',
  flagged: 'Flagged',
  rejected: 'Rejected',
  pending: 'Pending',
  approved: 'Approved',
  denied: 'Denied',
  expired: 'Expired',
  draft: 'Draft',
  submitted: 'Submitted',
  reviewed: 'Reviewed',
};

export const CASE_ROOM = (caseId: string) => `case-${caseId}`;
export const DEPT_ROOM = (code: string) => `dept-${code}`;
