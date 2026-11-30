/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CivicReport,
  CivicUser,
  Department,
  IssueCategory,
  PriorityBand,
} from '../types';
import {
  calculateExplainablePriority,
  classifyCivicIssueBaseline,
} from '../utils/civic-algorithms';

const STORAGE_KEY = 'ai_civicsense_db_v2';

export const DEMO_USERS: CivicUser[] = [
  {
    id: 'user-citizen-1',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    role: 'citizen',
    phone: '+91 98450 12345',
    ward: 'Ward 112 (Indiranagar/Domlur)',
  },
  {
    id: 'user-admin-1',
    name: 'Commissioner K. Rao',
    email: 'admin.bbmp@civicsense.gov.in',
    role: 'admin',
    department: 'Central Municipal Operations',
    phone: '+91 80 2222 1100',
  },
  {
    id: 'user-worker-1',
    name: 'Ramesh Kumar',
    email: 'ramesh.works@bbmp.gov.in',
    role: 'worker',
    department: 'Major Road Infrastructure & Asphalt Division',
    phone: '+91 94481 99881',
  },
];

export const DEPARTMENTS: Department[] = [
  {
    id: 'dept-roads',
    name: 'Road Infrastructure & Quality Control',
    code: 'BBMP-RIQC',
    categories: ['pothole', 'public_infra'],
    leadWorkerName: 'Ramesh Kumar',
  },
  {
    id: 'dept-swd',
    name: 'Stormwater Drains & Flood Mitigation',
    code: 'BBMP-SWD',
    categories: ['drainage'],
    leadWorkerName: 'Venkatesh Murthy',
  },
  {
    id: 'dept-swm',
    name: 'Solid Waste Management & Enforcement',
    code: 'BBMP-SWM',
    categories: ['garbage'],
    leadWorkerName: 'Anil Gowda',
  },
  {
    id: 'dept-elec',
    name: 'Street Lighting & Public Illumination',
    code: 'BBMP-ELEC',
    categories: ['streetlight'],
    leadWorkerName: 'Manjunath Swamy',
  },
  {
    id: 'dept-water',
    name: 'Water Supply & Sewerage Board',
    code: 'BWSSB-OPS',
    categories: ['water_leakage'],
    leadWorkerName: 'Dr. Suresh Reddy',
  },
];

export const SEED_REPORTS: CivicReport[] = [
  {
    id: 'rep-0101',
    caseId: 'CS-2026-BLR-0101',
    title: 'Severe Recurring Pothole Crater on 100ft Road Junction',
    description:
      'Deep dangerous pothole right near the Indiranagar 100ft Road and 12th Main junction. Two motorbikes have skidded in the dark. Water seepage from underground is eroding the base.',
    category: 'pothole',
    suggestedCategory: 'pothole',
    categoryConfidence: 0.92,
    isAiClassified: true,
    status: 'submitted',
    priority: {
      totalScore: 88,
      priorityBand: 'critical',
      factors: {
        safetyImpact: 25,
        severity: 20,
        communitySupport: 15,
        timeUnresolvedHours: 8,
        recurrenceHistory: 15,
        vitalFacilityNearby: 5,
      },
      factorDescriptions: [
        'Acute safety trigger keywords detected: motorbike skid, deep dangerous crater (+25 pts).',
        'Reported issue severity classified as critical (+20 pts).',
        'High community corroboration: 14 citizen endorsements logged (+15 pts).',
        'Active within 24h SLA response window (+8 pts).',
        'Chronic Civic Hotspot: 2 prior failed patch repairs recorded within 35 meters (+15 pts).',
        'Transit corridor linking Indiranagar Metro and Old Airport Road (+5 pts).',
      ],
      summaryExplanation:
        'Priority evaluated at 88/100 [Band: CRITICAL]. Leading drivers: Safety impact (25/25), Recurrence history (15/15), and Severity (20/20).',
    },
    coordinates: [12.9716, 77.6412],
    address: '100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
    landmark: 'Opposite Metro Pillar 142 & Near 12th Main Junction',
    ward: 'Ward 112 (Indiranagar)',
    reportedBy: {
      id: 'user-citizen-1',
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      phone: '+91 98450 12345',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 30).toISOString(),
    media: {
      beforePhotoUrl:
        'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
      beforePhotoCaption: 'Large 2.4m asphalt pothole crater with crumbling sub-base edges.',
    },
    verification: {
      status: 'pending',
    },
    supportVotes: 14,
    supportedByUserIds: ['user-citizen-1', 'user-worker-1'],
    reopenedCount: 2,
    auditLogs: [
      {
        id: 'log-01',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
        actorRole: 'citizen',
        actorName: 'Priya Sharma',
        action: 'REPORT_SUBMITTED',
        notes: 'Initial report submitted via AI CivicSense mobile portal.',
      },
      {
        id: 'log-02',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 17).toISOString(),
        actorRole: 'system',
        actorName: 'CivicSense Intelligence Engine',
        action: 'AI_PRIORITY_CALCULATED',
        newState: 'CRITICAL (88/100)',
        notes: 'Detected 2 previous closed cases CS-2026-BLR-0078 and CS-2026-BLR-0092 at this exact GPS coordinate.',
      },
    ],
  },
  {
    id: 'rep-0102',
    caseId: 'CS-2026-BLR-0102',
    title: 'BWSSB Drinking Water Pipe Burst Causing Road Undermining',
    description:
      'High pressure water pipeline rupture leaking hundreds of liters per hour. Muddy water is pooling and washing away the pavement foundation on 80 Feet Road.',
    category: 'water_leakage',
    suggestedCategory: 'water_leakage',
    categoryConfidence: 0.95,
    isAiClassified: true,
    status: 'awaiting_verification',
    priority: {
      totalScore: 82,
      priorityBand: 'critical',
      factors: {
        safetyImpact: 22,
        severity: 20,
        communitySupport: 11,
        timeUnresolvedHours: 14,
        recurrenceHistory: 7,
        vitalFacilityNearby: 8,
      },
      factorDescriptions: [
        'Water resource loss and soil undermining risk (+22 pts).',
        'Critical pipe rupture under heavy traffic artery (+20 pts).',
        '8 corroborating citizen confirmations (+11 pts).',
        'Unresolved for 44 hours (+14 pts).',
        '1 prior joint clamp repair logged 3 months ago (+7 pts).',
        'Within 200m of St. John’s Hospital emergency access corridor (+8 pts).',
      ],
      summaryExplanation:
        'Priority evaluated at 82/100 [Band: CRITICAL]. Pipeline joint failure repaired by field team, now awaiting citizen/admin verification.',
    },
    coordinates: [12.9352, 77.6245],
    address: '80 Feet Rd, 4th Block, Koramangala, Bengaluru, Karnataka 560034',
    landmark: 'Near Sony World Signal, Opposite BDA Complex',
    ward: 'Ward 151 (Koramangala)',
    reportedBy: {
      id: 'citizen-arun',
      name: 'Arun Kulkarni',
      email: 'arun.k@example.com',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 46).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    assignedTo: {
      workerId: 'user-worker-1',
      workerName: 'Ramesh Kumar',
      department: 'Major Road Infrastructure & Asphalt Division',
      assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
    },
    media: {
      beforePhotoUrl:
        'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
      beforePhotoCaption: 'High-pressure pipeline burst eroding road ballast and tarmac.',
      afterPhotoUrl:
        'https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80',
      afterPhotoCaption: 'Excavated section replaced with high-pressure HDPE sleeve and compacted cold-mix patch.',
      afterPhotoSubmittedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      afterPhotoSubmittedBy: 'Ramesh Kumar (Worker)',
      workerNotes:
        'Replaced leaking 150mm CI collar with electro-fusion welded coupler. Refilled trench with wet mix macadam and restored road riding surface. Ready for verification.',
    },
    verification: {
      status: 'pending',
    },
    supportVotes: 8,
    supportedByUserIds: ['citizen-arun'],
    reopenedCount: 0,
    auditLogs: [
      {
        id: 'log-102-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 46).toISOString(),
        actorRole: 'citizen',
        actorName: 'Arun Kulkarni',
        action: 'REPORT_SUBMITTED',
        notes: 'Water gushing on main corridor.',
      },
      {
        id: 'log-102-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString(),
        actorRole: 'admin',
        actorName: 'Commissioner K. Rao',
        action: 'ASSIGNED_TO_WORKER',
        newState: 'assigned',
        notes: 'Assigned to Senior Engineer Ramesh Kumar with 24h turnaround.',
      },
      {
        id: 'log-102-3',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
        actorRole: 'worker',
        actorName: 'Ramesh Kumar',
        action: 'SUBMITTED_RESOLUTION_EVIDENCE',
        previousState: 'in_progress',
        newState: 'awaiting_verification',
        notes: 'Repair completed with photo proof. Requesting citizen verification.',
      },
    ],
  },
  {
    id: 'rep-0103',
    caseId: 'CS-2026-BLR-0103',
    title: 'Series of 4 Dark Streetlights Creating Crime & Accident Hazard',
    description:
      'Four streetlight poles are completely dark on the stretch between 14th Cross and 18th Cross Malleshwaram. Women and senior citizens feel unsafe walking after 7 PM.',
    category: 'streetlight',
    suggestedCategory: 'streetlight',
    categoryConfidence: 0.94,
    isAiClassified: true,
    status: 'assigned',
    priority: {
      totalScore: 68,
      priorityBand: 'high',
      factors: {
        safetyImpact: 18,
        severity: 16,
        communitySupport: 11,
        timeUnresolvedHours: 8,
        recurrenceHistory: 7,
        vitalFacilityNearby: 8,
      },
      factorDescriptions: [
        'Public safety hazard for pedestrians and women at night (+18 pts).',
        'Multiple bulb / circuit failure classified as High (+16 pts).',
        '6 residential associations supported (+11 pts).',
        '28 hours unresolved (+8 pts).',
        'Near Malleshwaram Ladies Club and Girls High School (+8 pts).',
      ],
      summaryExplanation:
        'Priority evaluated at 68/100 [Band: HIGH]. Assigned to BBMP Electrical Division.',
    },
    coordinates: [13.0035, 77.5702],
    address: '15th Cross Rd, Malleshwaram, Bengaluru, Karnataka 560003',
    landmark: 'Between Margosa Road and 8th Main, Near Girls High School',
    ward: 'Ward 45 (Malleshwaram)',
    reportedBy: {
      id: 'citizen-deepa',
      name: 'Deepa Narayan',
      email: 'deepa.n@example.com',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    assignedTo: {
      workerId: 'worker-elec-1',
      workerName: 'Manjunath Swamy',
      department: 'Street Lighting & Public Illumination',
      assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    },
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 16).toISOString(),
    media: {
      beforePhotoUrl:
        'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80',
      beforePhotoCaption: 'Completely unlit municipal road section after sundown.',
    },
    verification: {
      status: 'pending',
    },
    supportVotes: 7,
    supportedByUserIds: ['citizen-deepa'],
    reopenedCount: 0,
    auditLogs: [
      {
        id: 'log-103-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
        actorRole: 'citizen',
        actorName: 'Deepa Narayan',
        action: 'REPORT_SUBMITTED',
      },
      {
        id: 'log-103-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
        actorRole: 'admin',
        actorName: 'Commissioner K. Rao',
        action: 'ASSIGNED_TO_WORKER',
        newState: 'assigned',
      },
    ],
  },
  {
    id: 'rep-0104',
    caseId: 'CS-2026-BLR-0104',
    title: 'Stormwater Culvert Choked with Plastic Garbage & Silt',
    description:
      'Major road culvert drain choked with plastic bottles and construction silt. Stagnant foul water is backing up into nearby basements and generating mosquitoes.',
    category: 'drainage',
    suggestedCategory: 'drainage',
    categoryConfidence: 0.91,
    isAiClassified: true,
    status: 'in_progress',
    priority: {
      totalScore: 74,
      priorityBand: 'high',
      factors: {
        safetyImpact: 18,
        severity: 16,
        communitySupport: 11,
        timeUnresolvedHours: 11,
        recurrenceHistory: 11,
        vitalFacilityNearby: 7,
      },
      factorDescriptions: [
        'Vector disease and flood risk (+18 pts).',
        'Severe choking of primary drain conduit (+16 pts).',
        '9 local shopkeepers and residents confirmed (+11 pts).',
        'Logged for 52 hours (+11 pts).',
        'Repeat flooding point recorded during 2024 and 2025 monsoons (+11 pts).',
      ],
      summaryExplanation:
        'Priority evaluated at 74/100 [Band: HIGH]. Desilting truck and jetting crew currently on-site.',
    },
    coordinates: [12.9255, 77.5938],
    address: '9th Main Rd, 4th Block, Jayanagar, Bengaluru, Karnataka 560011',
    landmark: 'Behind Jayanagar Shopping Complex, Near Post Office',
    ward: 'Ward 153 (Jayanagar)',
    reportedBy: {
      id: 'citizen-karthik',
      name: 'Karthik Somayaji',
      email: 'karthik.s@example.com',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 52).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    assignedTo: {
      workerId: 'worker-swd-1',
      workerName: 'Venkatesh Murthy',
      department: 'Stormwater Drains & Flood Mitigation',
      assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    },
    media: {
      beforePhotoUrl:
        'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=800&q=80',
      beforePhotoCaption: 'Trash dam and stagnant black water blocking drain mouth.',
    },
    verification: {
      status: 'pending',
    },
    supportVotes: 9,
    supportedByUserIds: ['citizen-karthik'],
    reopenedCount: 1,
    auditLogs: [
      {
        id: 'log-104-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 52).toISOString(),
        actorRole: 'citizen',
        actorName: 'Karthik Somayaji',
        action: 'REPORT_SUBMITTED',
      },
      {
        id: 'log-104-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        actorRole: 'worker',
        actorName: 'Venkatesh Murthy',
        action: 'STATUS_UPDATED',
        newState: 'in_progress',
        notes: 'Desilting machinery mobilized to site.',
      },
    ],
  },
  {
    id: 'rep-0105',
    caseId: 'CS-2026-BLR-0105',
    title: 'Illegal Debris & Mixed Garbage Dumping Cleared & Verified',
    description:
      'Massive illegal garbage black spot on the corner of 7th Cross. Stray dogs and rodents spreading rotting organic waste across the sidewalk.',
    category: 'garbage',
    suggestedCategory: 'garbage',
    categoryConfidence: 0.96,
    isAiClassified: true,
    status: 'verified_resolved',
    priority: {
      totalScore: 71,
      priorityBand: 'high',
      factors: {
        safetyImpact: 14,
        severity: 16,
        communitySupport: 15,
        timeUnresolvedHours: 11,
        recurrenceHistory: 11,
        vitalFacilityNearby: 4,
      },
      factorDescriptions: [
        'Sanitation hazard and vermin infestation (+14 pts).',
        'Black spot accumulation (+16 pts).',
        '18 community upvotes (+15 pts).',
      ],
      summaryExplanation: 'Resolved and verified by citizen community inspection.',
    },
    coordinates: [12.9818, 77.6015],
    address: 'Queens Rd, Tasker Town, Shivaji Nagar, Bengaluru, Karnataka 560051',
    landmark: 'Opposite Cantonment Railway Colony Gate',
    ward: 'Ward 92 (Shivaji Nagar)',
    reportedBy: {
      id: 'user-citizen-1',
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    assignedTo: {
      workerId: 'worker-swm-1',
      workerName: 'Anil Gowda',
      department: 'Solid Waste Management & Enforcement',
      assignedAt: new Date(Date.now() - 1000 * 60 * 60 * 70).toISOString(),
    },
    media: {
      beforePhotoUrl:
        'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=800&q=80',
      beforePhotoCaption: 'Heaped plastic, organic waste, and debris blocking 30 meters of walkway.',
      afterPhotoUrl:
        'https://images.unsplash.com/photo-1596767858045-8f4b27076712?auto=format&fit=crop&w=800&q=80',
      afterPhotoCaption: 'Site completely cleared, disinfected with bleaching powder, and cordoned.',
      afterPhotoSubmittedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
      afterPhotoSubmittedBy: 'Anil Gowda (SWM Health Inspector)',
      workerNotes: 'Dispatched 2 compactors and 6 marshals. Cleared 3.5 tons of waste. Bleaching powder spread.',
    },
    verification: {
      status: 'verified_resolved',
      verifiedBy: 'Priya Sharma (Citizen)',
      verifiedByRole: 'citizen',
      verifiedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
      citizenFeedback: 'Cleaned thoroughly! The sidewalk is finally usable and the smell is gone. Thank you!',
      rating: 5,
    },
    supportVotes: 18,
    supportedByUserIds: ['user-citizen-1', 'citizen-deepa'],
    reopenedCount: 0,
    auditLogs: [
      {
        id: 'log-105-1',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
        actorRole: 'citizen',
        actorName: 'Priya Sharma',
        action: 'REPORT_SUBMITTED',
      },
      {
        id: 'log-105-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
        actorRole: 'worker',
        actorName: 'Anil Gowda',
        action: 'SUBMITTED_RESOLUTION_EVIDENCE',
        newState: 'awaiting_verification',
      },
      {
        id: 'log-105-3',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        actorRole: 'citizen',
        actorName: 'Priya Sharma',
        action: 'VERIFIED_RESOLVED',
        previousState: 'awaiting_verification',
        newState: 'verified_resolved',
        notes: 'Citizen verified side-by-side evidence with 5-star rating.',
      },
    ],
  },
  {
    id: 'rep-0092',
    caseId: 'CS-2026-BLR-0092',
    title: 'Pothole patch repair on 100 Feet Rd',
    description: 'Cold mix patch placed over damaged asphalt after water leakage.',
    category: 'pothole',
    status: 'verified_resolved',
    priority: {
      totalScore: 65,
      priorityBand: 'high',
      factors: {
        safetyImpact: 15,
        severity: 15,
        communitySupport: 10,
        timeUnresolvedHours: 10,
        recurrenceHistory: 10,
        vitalFacilityNearby: 5,
      },
      factorDescriptions: ['Prior resolution on 100ft road corridor.'],
      summaryExplanation: 'Closed 42 days ago.',
    },
    coordinates: [12.9715, 77.6413],
    address: '100 Feet Rd, Indiranagar, Bengaluru',
    reportedBy: { id: 'citizen-prior-1', name: 'Rajesh G.' },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 42).toISOString(),
    media: {
      beforePhotoUrl:
        'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
      afterPhotoUrl:
        'https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80',
      afterPhotoSubmittedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 42).toISOString(),
      workerNotes: 'Temporary cold mix patch laid.',
    },
    verification: {
      status: 'verified_resolved',
      verifiedBy: 'Rajesh G.',
      verifiedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 42).toISOString(),
    },
    supportVotes: 11,
    supportedByUserIds: [],
    reopenedCount: 1,
    auditLogs: [],
  },
  {
    id: 'rep-0078',
    caseId: 'CS-2026-BLR-0078',
    title: 'Monsoon Asphalt Erosion & Potholes on Indiranagar 100ft Road',
    description: 'First monsoon depression causing bitumen peeling.',
    category: 'pothole',
    status: 'verified_resolved',
    priority: {
      totalScore: 60,
      priorityBand: 'high',
      factors: {
        safetyImpact: 15,
        severity: 10,
        communitySupport: 10,
        timeUnresolvedHours: 10,
        recurrenceHistory: 10,
        vitalFacilityNearby: 5,
      },
      factorDescriptions: ['Historic monsoon event.'],
      summaryExplanation: 'Closed 90 days ago.',
    },
    coordinates: [12.9717, 77.6411],
    address: '100 Feet Rd, Indiranagar, Bengaluru',
    reportedBy: { id: 'citizen-prior-2', name: 'Naveen B.' },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 95).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString(),
    media: {
      beforePhotoUrl:
        'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
      afterPhotoUrl:
        'https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80',
    },
    verification: { status: 'verified_resolved' },
    supportVotes: 6,
    supportedByUserIds: [],
    reopenedCount: 0,
    auditLogs: [],
  },
];

class CivicDatabaseService {
  private reports: CivicReport[] = [];
  private currentUser: CivicUser = DEMO_USERS[0]; // Priya Sharma by default

  constructor() {
    this.init();
  }

  private init() {
    try {
      const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (stored) {
        this.reports = JSON.parse(stored);
      } else {
        this.reports = [...SEED_REPORTS];
        this.persist();
      }
    } catch {
      this.reports = [...SEED_REPORTS];
    }
  }

  private persist() {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.reports));
      }
    } catch {
      // storage error fallback
    }
  }

  getCurrentUser(): CivicUser {
    return this.currentUser;
  }

  setCurrentUser(user: CivicUser) {
    this.currentUser = user;
  }

  switchUserByRole(role: 'citizen' | 'admin' | 'worker') {
    const found = DEMO_USERS.find((u) => u.role === role);
    if (found) {
      this.currentUser = found;
    }
  }

  getReports(): CivicReport[] {
    return [...this.reports];
  }

  getReportById(idOrCaseId: string): CivicReport | undefined {
    return this.reports.find(
      (r) => r.id === idOrCaseId || r.caseId.toLowerCase() === idOrCaseId.trim().toLowerCase()
    );
  }

  createReport(data: {
    title: string;
    description: string;
    category?: IssueCategory;
    coordinates: [number, number];
    address: string;
    landmark?: string;
    ward?: string;
    beforePhotoUrl: string;
    beforePhotoCaption?: string;
    preferredLanguage?: 'en' | 'kn';
    reportedBy: {
      id: string;
      name: string;
      email?: string;
      phone?: string;
      isAnonymous?: boolean;
    };
  }): CivicReport {
    const aiAnalysis = classifyCivicIssueBaseline(data.description + ' ' + data.title);
    const finalCategory: IssueCategory = data.category || aiAnalysis.suggestedCategory;

    const priorNearbyCount = this.reports.filter((r) => {
      const latDiff = Math.abs(r.coordinates[0] - data.coordinates[0]);
      const lngDiff = Math.abs(r.coordinates[1] - data.coordinates[1]);
      return latDiff < 0.0015 && lngDiff < 0.0015;
    }).length;

    const priority = calculateExplainablePriority({
      category: finalCategory,
      description: data.description,
      recurrenceCountAtLocation: priorNearbyCount,
      supportVotes: 1,
      hoursUnresolved: 0.5,
    });

    const year = new Date().getFullYear();
    const randomSeq = String(this.reports.length + 101).padStart(4, '0');
    const caseId = `CS-${year}-BLR-${randomSeq}`;

    const newReport: CivicReport = {
      id: `rep-${Date.now()}`,
      caseId,
      title: data.title,
      description: data.description,
      category: finalCategory,
      suggestedCategory: aiAnalysis.suggestedCategory,
      categoryConfidence: aiAnalysis.confidence,
      isAiClassified: true,
      status: 'submitted',
      priority,
      coordinates: data.coordinates,
      address: data.address,
      landmark: data.landmark,
      ward: data.ward || 'Ward 112 (Bengaluru Central)',
      preferredLanguage: data.preferredLanguage || 'en',
      reportedBy: data.reportedBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
      media: {
        beforePhotoUrl: data.beforePhotoUrl,
        beforePhotoCaption: data.beforePhotoCaption || 'Initial incident submission',
      },
      verification: {
        status: 'pending',
      },
      supportVotes: 1,
      supportedByUserIds: [data.reportedBy.id],
      reopenedCount: 0,
      auditLogs: [
        {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorRole: 'citizen',
          actorName: data.reportedBy.name,
          action: 'REPORT_SUBMITTED',
          notes: `Created case ${caseId} with initial priority ${priority.totalScore}/100 [${priority.priorityBand.toUpperCase()}].`,
        },
      ],
    };

    this.reports.unshift(newReport);
    this.persist();
    return newReport;
  }

  assignReport(
    reportId: string,
    workerId: string,
    workerName: string,
    department: string,
    deadline: string,
    adminUser: CivicUser
  ): CivicReport | null {
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) return null;

    report.status = 'assigned';
    report.assignedTo = {
      workerId,
      workerName,
      department,
      assignedAt: new Date().toISOString(),
    };
    report.deadline = deadline;
    report.updatedAt = new Date().toISOString();

    report.auditLogs.push({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorRole: 'admin',
      actorName: adminUser.name,
      action: 'ASSIGNED_TO_WORKER',
      previousState: report.status,
      newState: 'assigned',
      notes: `Assigned to ${workerName} (${department}) with target deadline ${new Date(deadline).toLocaleDateString()}.`,
    });

    this.persist();
    return report;
  }

  updateWorkerProgress(
    reportId: string,
    newStatus: 'in_progress',
    workerUser: CivicUser,
    workNotes: string
  ): CivicReport | null {
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) return null;

    report.status = newStatus;
    report.updatedAt = new Date().toISOString();
    report.auditLogs.push({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorRole: 'worker',
      actorName: workerUser.name,
      action: 'WORK_IN_PROGRESS',
      previousState: 'assigned',
      newState: 'in_progress',
      notes: workNotes,
    });

    this.persist();
    return report;
  }

  submitResolutionEvidence(
    reportId: string,
    afterPhotoUrl: string,
    afterPhotoCaption: string,
    workerNotes: string,
    workerUser: CivicUser
  ): CivicReport | null {
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) return null;

    report.status = 'awaiting_verification';
    report.updatedAt = new Date().toISOString();
    report.media.afterPhotoUrl = afterPhotoUrl;
    report.media.afterPhotoCaption = afterPhotoCaption;
    report.media.afterPhotoSubmittedAt = new Date().toISOString();
    report.media.afterPhotoSubmittedBy = workerUser.name;
    report.media.workerNotes = workerNotes;

    report.auditLogs.push({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorRole: 'worker',
      actorName: workerUser.name,
      action: 'SUBMITTED_RESOLUTION_EVIDENCE',
      previousState: report.status,
      newState: 'awaiting_verification',
      notes: `Uploaded completion photo proof and work notes: "${workerNotes}". Awaiting verification.`,
    });

    this.persist();
    return report;
  }

  verifyResolution(
    reportId: string,
    decision: 'verified_resolved' | 'disputed',
    reviewer: CivicUser,
    feedback?: string,
    rating?: number
  ): CivicReport | null {
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) return null;

    const previousState = report.status;

    if (decision === 'verified_resolved') {
      report.status = 'verified_resolved';
      report.verification = {
        status: 'verified_resolved',
        verifiedBy: `${reviewer.name} (${reviewer.role})`,
        verifiedByRole: reviewer.role,
        verifiedAt: new Date().toISOString(),
        citizenFeedback: feedback || 'Resolution verified and accepted.',
        rating: rating || 5,
      };

      report.auditLogs.push({
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actorRole: reviewer.role,
        actorName: reviewer.name,
        action: 'VERIFIED_RESOLVED',
        previousState,
        newState: 'verified_resolved',
        notes: `Confirmed resolution with ${rating || 5}★ rating: "${feedback || 'Satisfactory repair proof verified'}".`,
      });
    } else {
      report.status = 'reopened';
      report.reopenedCount = (report.reopenedCount || 0) + 1;
      report.verification = {
        status: 'disputed',
        verifiedBy: `${reviewer.name} (${reviewer.role})`,
        verifiedByRole: reviewer.role,
        verifiedAt: new Date().toISOString(),
        disputeReason: feedback || 'Evidence rejected or problem returned.',
      };

      report.priority.totalScore = Math.min(100, report.priority.totalScore + 15);
      if (report.priority.totalScore >= 80) report.priority.priorityBand = 'critical';
      else if (report.priority.totalScore >= 60) report.priority.priorityBand = 'high';

      report.auditLogs.push({
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actorRole: reviewer.role,
        actorName: reviewer.name,
        action: 'RESOLUTION_DISPUTED_REOPENED',
        previousState,
        newState: 'reopened',
        notes: `Resolution rejected by ${reviewer.name}. Reason: "${feedback}". Case escalated and priority increased.`,
      });
    }

    report.updatedAt = new Date().toISOString();
    this.persist();
    return report;
  }

  adminOverridePriority(
    reportId: string,
    newScore: number,
    newBand: PriorityBand,
    reason: string,
    adminUser: CivicUser
  ): CivicReport | null {
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) return null;

    const oldScore = report.priority.totalScore;
    report.priority.totalScore = newScore;
    report.priority.priorityBand = newBand;
    report.priority.adminOverride = {
      originalScore: oldScore,
      newScore,
      newPriorityBand: newBand,
      reason,
      overriddenBy: adminUser.name,
      overriddenAt: new Date().toISOString(),
    };

    report.auditLogs.push({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorRole: 'admin',
      actorName: adminUser.name,
      action: 'ADMIN_PRIORITY_OVERRIDE',
      notes: `Priority overridden from ${oldScore} to ${newScore} [${newBand.toUpperCase()}]. Rationale: "${reason}".`,
    });

    this.persist();
    return report;
  }

  mergeDuplicateReport(
    duplicateReportId: string,
    targetReportId: string,
    adminUser: CivicUser
  ): CivicReport | null {
    const dup = this.reports.find((r) => r.id === duplicateReportId);
    const target = this.reports.find((r) => r.id === targetReportId);
    if (!dup || !target) return null;

    dup.status = 'duplicate';
    dup.linkedToReportId = target.id;
    dup.auditLogs.push({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorRole: 'admin',
      actorName: adminUser.name,
      action: 'LINKED_AS_DUPLICATE',
      notes: `Linked as duplicate to master case ${target.caseId}.`,
    });

    target.supportVotes += dup.supportVotes;
    target.auditLogs.push({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorRole: 'admin',
      actorName: adminUser.name,
      action: 'MERGED_SUPPORT_FROM_DUPLICATE',
      notes: `Merged duplicate report ${dup.caseId} (+${dup.supportVotes} citizen votes).`,
    });

    this.persist();
    return dup;
  }

  voteSupport(reportId: string, userId: string): boolean {
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) return false;

    if (report.supportedByUserIds.includes(userId)) {
      report.supportedByUserIds = report.supportedByUserIds.filter((id) => id !== userId);
      report.supportVotes = Math.max(1, report.supportVotes - 1);
    } else {
      report.supportedByUserIds.push(userId);
      report.supportVotes += 1;
    }

    this.persist();
    return true;
  }

  resetToDemoData() {
    this.reports = [...SEED_REPORTS];
    this.persist();
  }

  exportDataAsJson(): string {
    return JSON.stringify(this.reports, null, 2);
  }

  exportDataAsCsv(): string {
    const headers = [
      'Case ID',
      'Title',
      'Category',
      'Status',
      'Priority Score',
      'Priority Band',
      'Latitude',
      'Longitude',
      'Address',
      'Reported Date',
      'Assigned Worker',
      'Verification Status',
      'Reopen Count',
    ];

    const rows = this.reports.map((r) => [
      `"${r.caseId}"`,
      `"${r.title.replace(/"/g, '""')}"`,
      `"${r.category}"`,
      `"${r.status}"`,
      r.priority.totalScore,
      `"${r.priority.priorityBand}"`,
      r.coordinates[0],
      r.coordinates[1],
      `"${r.address.replace(/"/g, '""')}"`,
      `"${r.createdAt}"`,
      `"${r.assignedTo?.workerName || 'Unassigned'}"`,
      `"${r.verification.status}"`,
      r.reopenedCount || 0,
    ]);

    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  }
}

export const civicDb = new CivicDatabaseService();
