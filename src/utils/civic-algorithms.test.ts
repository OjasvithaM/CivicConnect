/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDistanceMeters,
  calculateTextSimilarity,
  classifyCivicIssueBaseline,
  calculateExplainablePriority,
  calculateLocationRecurrenceScore,
  generatePreventionRecommendations,
  calculateAdminMetrics,
} from './civic-algorithms';
import { CivicReport } from '../types';

test('calculateDistanceMeters correctly calculates distance between known points', () => {
  const dist = calculateDistanceMeters(12.9754, 77.6085, 12.9734, 77.6075);
  assert.ok(dist > 150 && dist < 400, `Expected distance around 250m, got ${dist}`);

  const zeroDist = calculateDistanceMeters(12.9716, 77.5946, 12.9716, 77.5946);
  assert.equal(zeroDist, 0);
});

test('calculateTextSimilarity computes non-zero Jaccard score for matching words', () => {
  const sim = calculateTextSimilarity(
    'Deep dangerous pothole on main road causing accidents',
    'Severe pothole on the road skidding bikes'
  );
  assert.ok(sim >= 0.15, `Expected text similarity >= 0.15, got ${sim}`);

  const zeroSim = calculateTextSimilarity('Fresh garbage dumped outside gate', 'Broken streetlight pole bulb dark');
  assert.equal(zeroSim, 0);
});

test('classifyCivicIssueBaseline suggests category and confidence', () => {
  const resultPothole = classifyCivicIssueBaseline('Huge pothole on asphalt road causing bike skid');
  assert.equal(resultPothole.suggestedCategory, 'pothole');
  assert.ok(resultPothole.confidence >= 0.7);

  const resultDrain = classifyCivicIssueBaseline('Gutter clogged and dirty sewage waterlogging the sidewalk');
  assert.equal(resultDrain.suggestedCategory, 'drainage');
  assert.ok(resultDrain.confidence >= 0.7);
});

test('calculateExplainablePriority generates transparent factor breakdown within 0-100', () => {
  const priority = calculateExplainablePriority({
    category: 'pothole',
    description: 'Accident danger deep pothole near hospital gate',
    severityLevel: 'critical',
    supportVotes: 8,
    hoursUnresolved: 100,
    recurrenceCountAtLocation: 2,
    nearVitalFacility: true,
  });

  assert.ok(priority.totalScore >= 75 && priority.totalScore <= 100);
  assert.equal(priority.priorityBand, 'critical');
  assert.ok(priority.factors.safetyImpact > 0);
  assert.ok(priority.factors.recurrenceHistory > 0);
  assert.ok(priority.factorDescriptions.length >= 5);
  assert.ok(priority.summaryExplanation.includes('Priority evaluated at'));
});

test('calculateLocationRecurrenceScore classifies severity accurately', () => {
  const low = calculateLocationRecurrenceScore(1, 0, 0);
  assert.equal(low.level, 'Low');
  assert.equal(low.score, 12);

  const chronic = calculateLocationRecurrenceScore(3, 1, 1);
  assert.ok(chronic.score >= 55);
  assert.ok(['Chronic', 'Severe'].includes(chronic.level));
});

test('generatePreventionRecommendations provides actionable root-cause steps for recurring issues', () => {
  const recs = generatePreventionRecommendations('pothole', 3, 1, ['CS-001', 'CS-002']);
  assert.ok(recs.length >= 2);
  const titles = recs.map((r) => r.title);
  assert.ok(titles.some((t) => t.includes('Bituminous Asphalt') || t.includes('Compaction')));
});

test('calculateAdminMetrics aggregates counts and repeat issue rate', () => {
  const mockReports: CivicReport[] = [
    {
      id: 'rep-1',
      caseId: 'CS-001',
      title: 'Pothole 1',
      description: 'Test',
      category: 'pothole',
      status: 'submitted',
      priority: {
        totalScore: 70,
        priorityBand: 'high',
        factors: { safetyImpact: 15, severity: 15, communitySupport: 10, timeUnresolvedHours: 10, recurrenceHistory: 10, vitalFacilityNearby: 10 },
        factorDescriptions: [],
        summaryExplanation: 'High priority',
      },
      coordinates: [12.9716, 77.5946],
      address: 'Indiranagar',
      reportedBy: { id: 'u1', name: 'User 1' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      media: { beforePhotoUrl: '/test.jpg' },
      verification: { status: 'pending' },
      supportVotes: 2,
      supportedByUserIds: [],
      reopenedCount: 0,
      auditLogs: [],
    },
    {
      id: 'rep-2',
      caseId: 'CS-002',
      title: 'Pothole 2 (Same Spot)',
      description: 'Test repeated',
      category: 'pothole',
      status: 'verified_resolved',
      priority: {
        totalScore: 50,
        priorityBand: 'medium',
        factors: { safetyImpact: 10, severity: 10, communitySupport: 10, timeUnresolvedHours: 5, recurrenceHistory: 10, vitalFacilityNearby: 5 },
        factorDescriptions: [],
        summaryExplanation: 'Medium priority',
      },
      coordinates: [12.9718, 77.5947],
      address: 'Indiranagar',
      reportedBy: { id: 'u2', name: 'User 2' },
      createdAt: new Date(Date.now() - 36000000).toISOString(),
      updatedAt: new Date().toISOString(),
      media: { beforePhotoUrl: '/test.jpg', afterPhotoUrl: '/after.jpg' },
      verification: { status: 'verified_resolved' },
      supportVotes: 1,
      supportedByUserIds: [],
      reopenedCount: 0,
      auditLogs: [],
    },
  ];

  const metrics = calculateAdminMetrics(mockReports);
  assert.equal(metrics.totalReports, 2);
  assert.equal(metrics.openCount, 1);
  assert.equal(metrics.verifiedResolvedCount, 1);
  assert.ok(metrics.repeatIssueRate >= 50);
});
