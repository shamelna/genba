import { colors, distributionColors } from './theme'

// ===================== OVERVIEW =====================

export const mockStats = [
  { value: '128', label: 'TOTAL ENROLLED' },
  { value: '62%', label: 'AVG. COMPLETION' },
  { value: '41%', label: 'COMPLETION RATE' },
  { value: '18d', label: 'AVG. TIME TO COMPLETE' },
]

export const mockDistribution = [
  { label: '0–25%', value: 12, color: distributionColors[0] },
  { label: '25–50%', value: 18, color: distributionColors[1] },
  { label: '50–75%', value: 22, color: distributionColors[2] },
  { label: '75–99%', value: 23, color: distributionColors[3] },
  { label: '100%', value: 25, color: distributionColors[4] },
]

export const mockPillarProgress = [
  { pillar: 'Leading Self', value: 75 },
  { pillar: 'Leading the Tribe', value: 60 },
  { pillar: 'Problem-Solving', value: 45 },
  { pillar: 'Culture Change', value: 30 },
]

export const mockAtRisk = [
  { id: 'ar1', name: 'Liu Wei', module: 'M3 — Problem-Solving', lastActive: '21 days ago', progress: 34 },
  { id: 'ar2', name: 'Anna Kowalski', module: 'M2 — Leading the Tribe', lastActive: '17 days ago', progress: 48 },
  { id: 'ar3', name: 'Tomás García', module: 'M4 — Culture Change', lastActive: '29 days ago', progress: 12 },
  { id: 'ar4', name: 'Priya Nair', module: 'M1 — Leading Self', lastActive: '15 days ago', progress: 61 },
]

export const mockCompletions = [
  { id: 'rc1', name: 'James Okafor', course: 'Module 3 — Improving Flow' },
  { id: 'rc2', name: 'Sofia Rossi', course: 'Module 1 — Leading Self' },
  { id: 'rc3', name: 'David Chen', course: 'Module 2 — Leading the Tribe' },
  { id: 'rc4', name: 'Maria Santos', course: 'Module 4 — Culture Change' },
]

// ===================== COHORTS =====================

export const mockCohorts = [
  { id: 'c1', name: 'Genba Ikigai Pilot', partner: 'Mark Forkun', tier: 'Starter Pilot', coupons: ['PILOT-EU-2026'], enrolled: 42, avgCompletion: 58, color: colors.amber },
  { id: 'c2', name: 'Kaizen Academy Cohort', partner: 'Kaizen Academy', tier: 'Multi-Plant Rollout', coupons: ['KA-MULTIPLANT'], enrolled: 35, avgCompletion: 64, color: colors.blue },
  { id: 'c3', name: 'Kaizen Made Easy', partner: 'Kaizen Made Easy', tier: 'Starter Pilot', coupons: ['KME-PILOT'], enrolled: 18, avgCompletion: 47, color: colors.green },
  { id: 'c4', name: 'Lean Leadership Way Institute', partner: 'LLWI', tier: 'Group Programme', coupons: ['LLWI-GROUP'], enrolled: 26, avgCompletion: 71, color: colors.gold },
  { id: 'c5', name: 'Individual / Direct', partner: '—', tier: 'Organic', coupons: [], enrolled: 7, avgCompletion: 39, color: colors.muted },
]

export const mockUnmapped = [
  { id: 'u1', name: 'Hassan Al-Sayed', course: 'Module 1 — Leading Self', enrolled: '2 days ago' },
  { id: 'u2', name: 'Emma Wilson', course: 'Module 2 — Leading the Tribe', enrolled: '5 days ago' },
  { id: 'u3', name: 'Yuki Tanaka', course: 'Module 3 — Problem-Solving', enrolled: '1 day ago' },
  { id: 'u4', name: 'Carlos Mendes', course: 'Module 4 — Culture Change', enrolled: '6 hours ago' },
]

export const tierOptions = ['Starter Pilot', 'Multi-Plant Rollout', 'Group Programme', 'Organic']

export const cohortColorOptions = [colors.amber, colors.blue, colors.green, colors.gold, colors.muted]
