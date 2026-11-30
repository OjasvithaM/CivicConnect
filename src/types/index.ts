/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'citizen' | 'admin' | 'worker';

export type IssueCategory =
  | 'pothole'
  | 'garbage'
  | 'drainage'
  | 'streetlight'
  | 'water_leakage'
  | 'public_infra';

export type IssueStatus =
  | 'submitted'
  | 'under_review'
  | 'assigned'
  | 'in_progress'
  | 'awaiting_verification'
  | 'verified_resolved'
  | 'reopened'
  | 'rejected'
  | 'duplicate';

export type PriorityBand = 'low' | 'medium' | 'high' | 'critical';

export interface ExplainablePriority {
  totalScore: number; // 0 - 100
  priorityBand: PriorityBand;
  factors: {
    safetyImpact: number; // 0 - 25
    severity: number; // 0 - 20
    communitySupport: number; // 0 - 15
    timeUnresolvedHours: number; // 0 - 15
    recurrenceHistory: number; // 0 - 15
    vitalFacilityNearby: number; // 0 - 10
  };
  factorDescriptions: string[];
  summaryExplanation: string;
  adminOverride?: {
    originalScore: number;
    newScore: number;
    newPriorityBand: PriorityBand;
    reason: string;
    overriddenBy: string;
    overriddenAt: string;
  };
}

export interface RecurrenceMatch {
  matchedReportId: string;
  matchedCaseId: string;
  distanceMeters: number;
  timeDeltaDays: number;
  categorySimilarity: number;
  textSimilarity: number;
  compositeScore: number;
  matchType: 'possible_duplicate' | 'related_problem' | 'recurring_hotspot';
  reason: string;
}

export interface PreventionRecommendation {
  id: string;
  title: string;
  category: IssueCategory;
  urgency: 'routine' | 'scheduled' | 'urgent_engineering';
  reason: string;
  recommendedAction: string;
  evidenceCaseIds: string[];
  technicalVivaNote: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorRole: UserRole | 'system';
  actorName: string;
  action: string;
  previousState?: string;
  newState?: string;
  notes?: string;
}

export interface ReportMedia {
  beforePhotoUrl: string;
  beforePhotoCaption?: string;
  afterPhotoUrl?: string;
  afterPhotoCaption?: string;
  afterPhotoSubmittedAt?: string;
  afterPhotoSubmittedBy?: string;
  workerNotes?: string;
}

export interface VerificationRecord {
  status: 'pending' | 'verified_resolved' | 'disputed';
  verifiedBy?: string;
  verifiedByRole?: UserRole;
  verifiedAt?: string;
  disputeReason?: string;
  citizenFeedback?: string;
  rating?: number; // 1-5
}

export interface CivicReport {
  id: string;
  caseId: string; // e.g. CS-2026-BLR-0101
  title: string;
  description: string;
  category: IssueCategory;
  suggestedCategory?: IssueCategory;
  categoryConfidence?: number;
  isAiClassified?: boolean;
  status: IssueStatus;
  priority: ExplainablePriority;
  coordinates: [number, number]; // [lat, lng]
  address: string;
  landmark?: string;
  ward?: string;
  preferredLanguage?: 'en' | 'kn';
  reportedBy: {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    isAnonymous?: boolean;
  };
  createdAt: string;
  updatedAt: string;
  deadline?: string;
  assignedTo?: {
    workerId: string;
    workerName: string;
    department: string;
    assignedAt: string;
  };
  media: ReportMedia;
  verification: VerificationRecord;
  supportVotes: number;
  supportedByUserIds: string[];
  reopenedCount: number;
  linkedToReportId?: string;
  auditLogs: AuditLogEntry[];
}

export interface CivicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  phone?: string;
  ward?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  categories: IssueCategory[];
  leadWorkerName: string;
}
