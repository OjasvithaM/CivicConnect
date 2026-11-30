/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { IssueCategory, IssueStatus, PriorityBand } from '../types';

export type Language = 'en' | 'kn';

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  subTagline: string;
  heroHeadline: string;
  heroSubtitle: string;
  reportIssueBtn: string;
  exploreMapBtn: string;
  howItWorksBtn: string;
  civicMemoryTitle: string;
  civicMemorySubtitle: string;
  navHome: string;
  navReport: string;
  navMap: string;
  navCivicMemory: string;
  navImpact: string;
  navTrack: string;
  navDashboard: string;
  roleCitizen: string;
  roleAdmin: string;
  roleWorker: string;
  categories: Record<IssueCategory, { label: string; desc: string }>;
  statuses: Record<IssueStatus, string>;
  priorities: Record<PriorityBand, string>;
  formTitle: string;
  formCategory: string;
  formDesc: string;
  formPhoto: string;
  formLocation: string;
  formLandmark: string;
  formSpeechInput: string;
  formSpeechListening: string;
  formSubmitBtn: string;
  proofTitle: string;
  beforePhoto: string;
  afterPhoto: string;
  confirmResolution: string;
  disputeResolution: string;
  recurrenceWarning: string;
  caseId: string;
  searchCasePlaceholder: string;
  trackButton: string;
}

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    appName: 'AI CivicSense',
    tagline: 'Community Issue Intelligence & Civic Memory',
    subTagline: 'Explainable AI, Verified Proof of Resolution, and Recurrence Prevention',
    heroHeadline: 'Every Civic Issue Has a Story. Every Resolution Needs Proof.',
    heroSubtitle:
      'Report local problems, track real progress, discover recurring issues and help build safer, better-maintained communities.',
    reportIssueBtn: 'Report an Issue',
    exploreMapBtn: 'Explore Community Map',
    howItWorksBtn: 'View How It Works',
    civicMemoryTitle: 'Civic Memory & Recurrence Intelligence',
    civicMemorySubtitle:
      'The platform remembers every location’s history, connecting repeat incidents to prior repairs and recommending structural prevention.',
    navHome: 'Overview',
    navReport: 'Report Issue',
    navMap: 'Community Map',
    navCivicMemory: 'Civic Memory',
    navImpact: 'Impact & Prevention',
    navTrack: 'Track Case',
    navDashboard: 'Dashboard',
    roleCitizen: 'Citizen',
    roleAdmin: 'Administrator',
    roleWorker: 'Field Worker',
    categories: {
      pothole: {
        label: 'Potholes & Damaged Roads',
        desc: 'Cratered tar, broken asphalt, dangerous bumps or road cave-ins',
      },
      garbage: {
        label: 'Garbage & Illegal Dumping',
        desc: 'Overflowing bins, black spots, plastic waste and foul stench',
      },
      drainage: {
        label: 'Drainage & Waterlogging',
        desc: 'Clogged storm drains, overflowing sewage, monsoon flooding',
      },
      streetlight: {
        label: 'Broken Streetlights',
        desc: 'Dark streets, flickering bulbs, damaged electrical poles',
      },
      water_leakage: {
        label: 'Water Leakage & Pipe Bursts',
        desc: 'Drinking water pipe ruptures, valve leaks, pressurized flooding',
      },
      public_infra: {
        label: 'Damaged Public Infrastructure',
        desc: 'Broken footpaths, missing manhole covers, bent safety railings',
      },
    },
    statuses: {
      submitted: 'Submitted',
      under_review: 'Under Review',
      assigned: 'Assigned',
      in_progress: 'In Progress',
      awaiting_verification: 'Awaiting Verification',
      verified_resolved: 'Verified Resolved',
      reopened: 'Reopened',
      rejected: 'Rejected',
      duplicate: 'Duplicate Linked',
    },
    priorities: {
      low: 'Low Priority',
      medium: 'Medium Priority',
      high: 'High Priority',
      critical: 'Critical Priority',
    },
    formTitle: 'Issue Title or Summary',
    formCategory: 'Issue Category (AI Assisted)',
    formDesc: 'Detailed Description of the Problem',
    formPhoto: 'Evidence Photo (Before Repair)',
    formLocation: 'Location on Map (Click or GPS)',
    formLandmark: 'Nearby Landmark / Street Name',
    formSpeechInput: 'Dictate in English / Kannada',
    formSpeechListening: 'Listening... Speak clearly now',
    formSubmitBtn: 'Submit Verified Civic Report',
    proofTitle: 'Proof of Resolution & Evidence Review',
    beforePhoto: 'Initial Complaint (Before)',
    afterPhoto: 'Field Worker Fix (After)',
    confirmResolution: 'Confirm & Sign-Off Resolution',
    disputeResolution: 'Dispute & Reopen Case',
    recurrenceWarning: 'Civic Memory Alert: Prior incidents recorded at this location!',
    caseId: 'Case ID',
    searchCasePlaceholder: 'Enter Case ID (e.g. CS-2026-BLR-0101)',
    trackButton: 'Track Status',
  },
  kn: {
    appName: 'ಎಐ ಸಿವಿಕ್‌ಸೆನ್ಸ್ (AI CivicSense)',
    tagline: 'ಸಮುದಾಯ ಸಮಸ್ಯೆ ಬುದ್ಧಿಮತ್ತೆ ಮತ್ತು ನಾಗರಿಕ ಸ್ಮರಣೆ',
    subTagline: 'ವಿವರಣಾತ್ಮಕ ಎಐ, ಪರಿಶೀಲಿಸಿದ ಪರಿಹಾರದ ಸಾಕ್ಷಿ ಮತ್ತು ಪುನರಾವರ್ತನೆ ತಡೆಗಟ್ಟುವಿಕೆ',
    heroHeadline: 'ಪ್ರತಿಯೊಂದು ನಾಗರಿಕ ಸಮಸ್ಯೆಯ ಹಿಂದೆಯೂ ಒಂದು ಕಥೆಯಿದೆ. ಪ್ರತಿಯೊಂದು ಪರಿಹಾರಕ್ಕೂ ಸಾಕ್ಷಿ ಬೇಕು.',
    heroSubtitle:
      'ಸ್ಥಳೀಯ ಸಮಸ್ಯೆಗಳನ್ನು ವರದಿ ಮಾಡಿ, ನೈಜ ಪ್ರಗತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ, ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ ಮತ್ತು ಸುರಕ್ಷಿತ ಸಮುದಾಯಗಳನ್ನು ನಿರ್ಮಿಸಿ.',
    reportIssueBtn: 'ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ',
    exploreMapBtn: 'ಸಮುದಾಯ ನಕ್ಷೆ ವೀಕ್ಷಿಸಿ',
    howItWorksBtn: 'ಇದು ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ',
    civicMemoryTitle: 'ನಾಗರಿಕ ಸ್ಮರಣೆ (Civic Memory) ಮತ್ತು ಪುನರಾವರ್ತನೆ ಮಾಹಿತಿ',
    civicMemorySubtitle:
      'ವ್ಯವಸ್ಥೆಯು ಪ್ರತಿಯೊಂದು ಸ್ಥಳದ ಇತಿಹಾಸವನ್ನು ನೆನಪಿನಲ್ಲಿಟ್ಟುಕೊಳ್ಳುತ್ತದೆ ಮತ್ತು ಮರುಕಳಿಸುವ ಸಮಸ್ಯೆಗಳನ್ನು ತಡೆಗಟ್ಟಲು ಶಿಫಾರಸುಗಳನ್ನು ನೀಡುತ್ತದೆ.',
    navHome: 'ಅವಲೋಕನ',
    navReport: 'ವರದಿ ಮಾಡಿ',
    navMap: 'ನಕ್ಷೆ',
    navCivicMemory: 'ನಾಗರಿಕ ಸ್ಮರಣೆ',
    navImpact: 'ಪ್ರಭಾವ ಮತ್ತು ತಡೆಗಟ್ಟುವಿಕೆ',
    navTrack: 'ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ',
    navDashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    roleCitizen: 'ನಾಗರಿಕರು (Citizen)',
    roleAdmin: 'ಆಡಳಿತಾಧಿಕಾರಿ (Admin)',
    roleWorker: 'ಕ್ಷೇತ್ರ ಕಾರ್ಯಕರ್ತ (Field Worker)',
    categories: {
      pothole: {
        label: 'ಗುಂಡಿಗಳು ಮತ್ತು ಹಾಳಾದ ರಸ್ತೆಗಳು',
        desc: 'ಡಾಂಬರು ಕಿತ್ತುಹೋಗಿರುವುದು, ರಸ್ತೆ ಕುಸಿತ ಮತ್ತು ಅಪಾಯಕಾರಿ ಗುಂಡಿಗಳು',
      },
      garbage: {
        label: 'ಕಸದ ರಾಶಿ ಮತ್ತು ಅಕ್ರಮ ವಿಲೇವಾರಿ',
        desc: 'ತುಂಬಿ ಹರಿಯುತ್ತಿರುವ ಕಸದ ತೊಟ್ಟಿಗಳು, ದುರ್ನಾತ ಮತ್ತು ಪ್ಲಾಸ್ಟಿಕ್ ತ್ಯಾಜ್ಯ',
      },
      drainage: {
        label: 'ಚರಂಡಿ ಬ್ಲಾಕ್ ಮತ್ತು ನೀರು ನಿಲ್ಲುವುದು',
        desc: 'ಮುಚ್ಚಿಹೋದ ರಾಜಕಾಲುವೆಗಳು, ರಸ್ತೆಯಲ್ಲಿ ಹರಿಯುವ ತ್ಯಾಜ್ಯ ನೀರು',
      },
      streetlight: {
        label: 'ಹಾಳಾದ ಬೀದಿದೀಪಗಳು',
        desc: 'ಕತ್ತಲೆಯ ಬೀದಿಗಳು, ಉರಿಯದ ಬಲ್ಬ್‌ಗಳು ಮತ್ತು ಅಪಾಯಕಾರಿ ಕಂಬಗಳು',
      },
      water_leakage: {
        label: 'ಕುಡಿಯುವ ನೀರು ಸೋರಿಕೆ / ಪೈಪ್ ಒಡೆಯುವಿಕೆ',
        desc: 'ಜಲಮಂಡಳಿ ಪೈಪ್‌ಲೈನ್ ಒಡೆದು ವ್ಯರ್ಥವಾಗುತ್ತಿರುವ ಕುಡಿಯುವ ನೀರು',
      },
      public_infra: {
        label: 'ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ ಹಾನಿ',
        desc: 'ಒಡೆದ ಪಾದಚಾರಿ ಮಾರ್ಗ, ತೆರೆದ ಮ್ಯಾನ್‌ಹೋಲ್ ಮತ್ತು ಬಸ್ ನಿಲ್ದಾಣ ಹಾನಿ',
      },
    },
    statuses: {
      submitted: 'ಸಲ್ಲಿಸಲಾಗಿದೆ (Submitted)',
      under_review: 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ (Under Review)',
      assigned: 'ನಿಯೋಜಿಸಲಾಗಿದೆ (Assigned)',
      in_progress: 'ಪ್ರಗತಿಯಲ್ಲಿದೆ (In Progress)',
      awaiting_verification: 'ಪರಿಶೀಲನೆಗೆ ಕಾಯುತ್ತಿದೆ (Awaiting Verification)',
      verified_resolved: 'ಪರಿಶೀಲಿಸಿ ಪರಿಹರಿಸಲಾಗಿದೆ (Verified Resolved)',
      reopened: 'ಮರುತೆರೆಯಲಾಗಿದೆ (Reopened)',
      rejected: 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ (Rejected)',
      duplicate: 'ನಕಲು ಲಿಂಕ್ ಆಗಿದೆ (Duplicate)',
    },
    priorities: {
      low: 'ಕಡಿಮೆ ಆದ್ಯತೆ',
      medium: 'ಮಧ್ಯಮ ಆದ್ಯತೆ',
      high: 'ಹೆಚ್ಚಿನ ಆದ್ಯತೆ',
      critical: 'ಅತ್ಯಂತ ತುರ್ತು ಆದ್ಯತೆ (Critical)',
    },
    formTitle: 'ಸಮಸ್ಯೆಯ ಶೀರ್ಷಿಕೆ ಅಥವಾ ಸಾರಾಂಶ',
    formCategory: 'ಸಮಸ್ಯೆಯ ವರ್ಗ (ಎಐ ನೆರವು)',
    formDesc: 'ಸಮಸ್ಯೆಯ ವಿವರವಾದ ವಿವರಣೆ',
    formPhoto: 'ಸಾಕ್ಷ್ಯ ಫೋಟೋ (ದುರಸ್ತಿಗೂ ಮುನ್ನ)',
    formLocation: 'ನಕ್ಷೆಯಲ್ಲಿ ಸ್ಥಳ ಗುರುತಿಸಿ (Map / GPS)',
    formLandmark: 'ಹತ್ತಿರದ ಹೆಗ್ಗುರುತು / ರಸ್ತೆ ಹೆಸರು',
    formSpeechInput: 'ಧ್ವನಿ ಮೂಲಕ ಹೇಳಿ (ಕನ್ನಡ / English)',
    formSpeechListening: 'ಕೇಳಿಸಿಕೊಳ್ಳಲಾಗುತ್ತಿದೆ... ಮಾತನಾಡಿ',
    formSubmitBtn: 'ನಾಗರಿಕ ವರದಿ ಸಲ್ಲಿಸಿ',
    proofTitle: 'ಪರಿಹಾರದ ಸಾಕ್ಷಿ ಮತ್ತು ಪರಿಶೀಲನೆ',
    beforePhoto: 'ಮೊದಲಿನ ಸ್ಥಿತಿ (Before)',
    afterPhoto: 'ದುರಸ್ತಿಯ ನಂತರದ ಸ್ಥಿತಿ (After)',
    confirmResolution: 'ಪರಿಹಾರವನ್ನು ದೃಢೀಕರಿಸಿ',
    disputeResolution: 'ಪರಿಹಾರವನ್ನು ಆಕ್ಷೇಪಿಸಿ / ಮರುತೆರೆಯಿರಿ',
    recurrenceWarning: 'ನಾಗರಿಕ ಸ್ಮರಣೆ ಎಚ್ಚರಿಕೆ: ಈ ಸ್ಥಳದಲ್ಲಿ ಈ ಹಿಂದೆಯೂ ಸಮಸ್ಯೆಗಳು ದಾಖಲಾಗಿವೆ!',
    caseId: 'ಪ್ರಕರಣ ಐಡಿ (Case ID)',
    searchCasePlaceholder: 'ಪ್ರಕರಣ ಐಡಿ ನಮೂದಿಸಿ (ಉದಾ: CS-2026-BLR-0101)',
    trackButton: 'ಸ್ಥಿತಿ ನೋಡಿ',
  },
};
