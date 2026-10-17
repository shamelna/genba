import { useState, useEffect } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell, LabelList,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import Header from '../components/Header'
import { StatCard, ProgressBar } from '../components/StatCard'
import { useCollection } from '../hooks/useCollection'
import { db } from '../firebase'
import { colors, distributionColors } from '../theme'
import { mockAtRisk, mockCompletions } from '../mockData'

const tickStyle = { fill: colors.gray, fontSize: 11, fontFamily: "'Trebuchet MS', sans-serif" }

// Derive stat cards from a cohortStats document
function buildStats(cs) {
  if (!cs) return null
  return [
    { value: String(cs.enrolledCount ?? 0),            label: 'TOTAL ENROLLED' },
    { value: `${Math.round(cs.avgTeachableCompletion ?? 0)}%`, label: 'AVG. TEACHABLE %' },
    { value: String(cs.completedBothCount ?? 0),        label: 'FULLY COMPLETE' },
    { value: String(cs.atRiskCount ?? 0),               label: 'AT RISK' },
  ]
}

// Derive bar chart data from moduleFunnel (% of cohort who completed each module)
const MODULE_SHORT = {
  introduction:     'Intro',
  'leading-self':   'Mod 1',
  'leading-tribe':  'Mod 2',
  'problem-solving':'Mod 3',
  'culture-change': 'Mod 4',
}

function buildDistribution(cs) {
  if (!cs?.moduleFunnel?.length) return null
  return cs.moduleFunnel.map((m, i) => ({
    label: MODULE_SHORT[m.moduleId] || m.label,
    value: Math.round(m.completedRate ?? 0),
    color: distributionColors[i] || colors.amber,
  }))
}

// Derive radar data from pillarAverages (0–5 scale → 0–100)
function buildPillarProgress(cs) {
  if (!cs?.pillarAverages) return null
  const pa = cs.pillarAverages
  return [
    { pillar: 'Leading Self',   value: Math.round((pa.leading_self             ?? 0) / 5 * 100) },
    { pillar: 'Leading Tribe',  value: Math.round((pa.leading_others           ?? 0) / 5 * 100) },
    { pillar: 'Prob-Solving',   value: Math.round((pa.leading_problem_solving  ?? 0) / 5 * 100) },
    { pillar: 'Culture Change', value: Math.round((pa.leading_culture_change   ?? 0) / 5 * 100) },
  ]
}

export default function Overview() {
  const [selectedCohort, setSelectedCohort] = useState('all')
  const [cohortStat,     setCohortStat]     = useState(null)
  const [statLoading,    setStatLoading]    = useState(() => Boolean(db))

  const cohorts     = useCollection('cohorts',           [])
  const atRisk      = useCollection('atRiskStudents',    mockAtRisk)
  const completions = useCollection('recentCompletions', mockCompletions)

  // Show a loading state when the selected cohort changes until the
  // first snapshot of the new subscription arrives.
  const [prevCohort, setPrevCohort] = useState(selectedCohort)
  if (prevCohort !== selectedCohort) {
    setPrevCohort(selectedCohort)
    setStatLoading(true)
  }

  // Live-subscribe to the selected cohortStats document
  useEffect(() => {
    if (!db) return
    const unsub = onSnapshot(
      doc(db, 'cohortStats', selectedCohort),
      snap => {
        setCohortStat(snap.exists() ? snap.data() : null)
        setStatLoading(false)
      },
      err => {
        console.warn('cohortStats snapshot error:', err.message)
        setCohortStat(null)
        setStatLoading(false)
      }
    )
    return () => unsub()
  }, [selectedCohort])

  // Derived display data — show live data only (no mock fallback)
  const EMPTY_STATS = [
    { value: '—', label: 'TOTAL ENROLLED' },
    { value: '—', label: 'AVG. TEACHABLE %' },
    { value: '—', label: 'FULLY COMPLETE' },
    { value: '—', label: 'AT RISK' },
  ]
  const stats          = buildStats(cohortStat)        || EMPTY_STATS
  const distribution   = buildDistribution(cohortStat) || []
  const pillarProgress = buildPillarProgress(cohortStat) || []

  const selectedCohortName = selectedCohort === 'all'
    ? 'All Cohorts'
    : (cohorts.find(c => c.id === selectedCohort)?.name || selectedCohort)

  const distChartLabel = cohortStat?.moduleFunnel?.length
    ? `Module Completion Rate — ${selectedCohortName}`
    : `Completion Distribution — ${selectedCohortName}`

  return (
    <>
      <Header title="Module Completion Overview">
        {/* Cohort selector — live from Firestore */}
        <select
          className="pill-select accent"
          value={selectedCohort}
          onChange={e => setSelectedCohort(e.target.value)}
        >
          <option value="all">All Cohorts</option>
          {cohorts.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Header>

      {/* Stat cards */}
      <div className="stat-grid">
        {statLoading
          ? stats.map(s => <StatCard key={s.label} value="…" label={s.label} />)
          : stats.map(s => <StatCard key={s.label} value={s.value} label={s.label} />)
        }
      </div>

      {/* Assessment score banner — only shown when cohortStat has it */}
      {cohortStat?.avgAssessmentScore != null && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 24, marginBottom: 16,
          background: '#1E293B', borderRadius: 8, padding: '12px 20px',
        }}>
          <div style={{ fontSize: 12, color: '#64748B' }}>
            GI Assessment (avg)
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#F59E0B' }}>
            {cohortStat.avgAssessmentScore.toFixed(1)}<span style={{ fontSize: 12, color: '#64748B', fontWeight: 400 }}>/5</span>
          </div>
          <div style={{ fontSize: 12, color: '#64748B' }}>
            {cohortStat.assessmentTakenCount ?? 0} of {cohortStat.enrolledCount ?? 0} students assessed
          </div>
          <div style={{ fontSize: 12, color: '#64748B' }}>
            App linked: {cohortStat.linkedToAppCount ?? 0}
          </div>
        </div>
      )}

      <div className="row-2col">
        <div className="card">
          <div className="card-label">{distChartLabel}</div>
          {distribution.length === 0 ? (
            <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontSize: 12 }}>
              No data yet — run a sync to populate stats.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={distribution} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={70}
                  tickLine={false}
                  axisLine={false}
                  tick={tickStyle}
                />
                <Bar dataKey="value" barSize={24} radius={[4, 4, 4, 4]}>
                  {distribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(v) => `${v}%`}
                    style={{ fill: colors.white, fontSize: 11, fontFamily: "'Trebuchet MS', sans-serif" }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <div className="card-label">Pillar Progress — Avg. Score (0–100%)</div>
          {pillarProgress.length === 0 ? (
            <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontSize: 12 }}>
              No assessment data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={pillarProgress}>
                <PolarGrid stroke={colors.light} />
                <PolarAngleAxis dataKey="pillar" tick={tickStyle} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  dataKey="value"
                  stroke={colors.amber}
                  fill={colors.amber}
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="row-2col">
        <div className="card">
          <div className="card-label">At-Risk Students — No Activity in 14+ Days</div>
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Module</th>
                <th>Last Activity</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {atRisk.map((row) => (
                <tr key={row.id || row.name}>
                  <td className="name">{row.name}</td>
                  <td className="muted">{row.module}</td>
                  <td className="risk">{row.lastActive}</td>
                  <td>
                    <ProgressBar percent={row.progress} color={colors.amber} />
                    {row.progress}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <div className="card-label">Recent Completions</div>
          {completions.map((c) => (
            <div className="completion-item" key={c.id || c.name}>
              <div className="completion-icon">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 7 L5.5 10.5 L12 3" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="completion-info">
                <div className="name">{c.name}</div>
                <div className="course">{c.course}</div>
              </div>
              <span className="badge-cert">Certified</span>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
