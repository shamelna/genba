import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  collection, query, where, onSnapshot, orderBy,
} from 'firebase/firestore'
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, Tooltip,
} from 'recharts'
import { db } from '../firebase'
import Header from '../components/Header'
import { useCollection } from '../hooks/useCollection'
// ─── Constants ────────────────────────────────────────────────────────────────

// This dashboard tracks Genba Ikigai Foundations only
const GENBA_COURSE_ID = '2959484'

const MODULE_ORDER = [
  'introduction', 'leading-self', 'leading-tribe',
  'problem-solving', 'culture-change',
]
const MODULE_LABELS = {
  introduction:     'Introduction',
  'leading-self':   'Leading Self',
  'leading-tribe':  'Leading the Tribe',
  'problem-solving':'Problem-Solving',
  'culture-change': 'Culture Change',
}
const PRACTICE_MAX = {
  introduction: 1, 'leading-self': 4,
  'leading-tribe': 4, 'problem-solving': 4, 'culture-change': 4,
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toDate(ts) {
  if (!ts) return null
  if (typeof ts.toDate === 'function') return ts.toDate()
  if (ts._seconds) return new Date(ts._seconds * 1000)
  if (ts.seconds) return new Date(ts.seconds * 1000)
  return new Date(ts)
}

function resolveActivityDate(e) {
  const lastTs = e.lastEventAt || e.appLastActivityAt
  if (lastTs) return toDate(lastTs)
  if (e.enrolledAt) return toDate(e.enrolledAt)
  return null
}

function isTeachableProgressComplete(p) {
  if (!p) return true // fall back to percentComplete if no per-module data yet
  for (const moduleId of MODULE_ORDER) {
    const m = p[moduleId]
    if (!m) return false
    if ((m.practicesCompleted || 0) < (m.practiceMax || PRACTICE_MAX[moduleId])) return false
    if (!(m.caseStudyDone || m.caseStudyNA)) return false
    if (!m.summaryDone) return false
    if (!m.quizDone) return false
  }
  return true
}

function getStatus(e) {
  const pct = e.percentComplete || 0
  const appDone = e.firebaseUid && (e.appModulesCompleted || 0) === 5
  const teachableComplete = isTeachableProgressComplete(e.teachableProgress)

  // Completed: Teachable 100% AND teachableProgress actually complete AND (app done OR app not linked yet)
  if (pct === 100 && teachableComplete && (appDone || !e.firebaseUid)) return 'completed'

  const lastActivity = resolveActivityDate(e)
  const daysSince = lastActivity
    ? (Date.now() - lastActivity) / (1000 * 60 * 60 * 24)
    : Infinity  // no date recorded → treat as very inactive

  if (daysSince > 14 && pct < 50) return 'at-risk'
  if (pct === 0 && (e.appModulesCompleted || 0) === 0) return 'not-started'
  if (!e.firebaseUid) return 'not-linked'
  return 'in-progress'
}

function daysAgo(ts, fallbackEnrolledAt) {
  const rawTs = ts || fallbackEnrolledAt
  if (!rawTs) return '—'
  const d = toDate(rawTs)
  if (isNaN(d)) return '—'
  const days = Math.floor((Date.now() - d) / (1000 * 60 * 60 * 24))
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days}d ago`
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const map = {
    completed:    { color: '#10B981', label: 'Completed' },
    'at-risk':    { color: '#EF4444', label: 'At Risk' },
    'in-progress':{ color: '#F59E0B', label: 'In Progress' },
    'not-started':{ color: '#64748B', label: 'Not Started' },
    'not-linked': { color: '#475569', label: 'App Not Linked' },
  }
  const { color, label } = map[status] || map['not-started']
  return (
    <span style={{
      background: color + '22',
      color,
      border: `1px solid ${color}55`,
      borderRadius: 99,
      padding: '3px 10px',
      fontSize: 11,
      fontWeight: 600,
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  )
}

function CheckIcon({ done, na }) {
  if (na) return <span style={{ color: '#475569', fontSize: 12 }}>N/A</span>
  return (
    <span style={{ color: done ? '#10B981' : '#475569', fontSize: 14, fontWeight: 700 }}>
      {done ? '✓' : '✗'}
    </span>
  )
}

function JournalEntriesSection({ entries }) {
  if (!entries || entries.length === 0) return null

  const grouped = {}
  entries.forEach(entry => {
    const moduleId = entry.moduleId || 'unknown'
    if (!grouped[moduleId]) grouped[moduleId] = []
    grouped[moduleId].push(entry)
  })

  const formatDate = ts => {
    if (!ts) return '—'
    const d = ts._seconds ? new Date(ts._seconds * 1000) : new Date(ts)
    if (isNaN(d)) return '—'
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const joinAnswers = (arr) =>
    Array.isArray(arr) ? arr.map(a => a?.answer).filter(Boolean).join(' · ') : null

  const formatEntryContent = entry => {
    if (entry.content && typeof entry.content === 'string') {
      return entry.content
    }

    if (entry.reflectionAnswers) {
      const ans = entry.reflectionAnswers
      if (Array.isArray(ans)) {
        return ans
          .map((a, i) => {
            const q = a?.question || `Q${i + 1}`
            const text = typeof a === 'string' ? a : a?.answer
            return text ? `${q}: ${text}` : null
          })
          .filter(Boolean)
          .join('\n\n')
      }
      if (typeof ans === 'object') {
        return Object.entries(ans)
          .map(([k, v]) => {
            const text = typeof v === 'string' ? v : v?.answer
            return text ? `${k}: ${text}` : null
          })
          .filter(Boolean)
          .join('\n')
      }
    }

    if (entry.habitAnswers) {
      const ans = entry.habitAnswers
      if (Array.isArray(ans)) {
        return ans
          .filter(a => a?.answer?.trim())
          .map((a, i) => `${a.question || `Q${i + 1}`}: ${a.answer}`)
          .join('\n\n')
      }
      if (typeof ans === 'object') {
        return Object.entries(ans)
          .filter(([, v]) => typeof v === 'string' && v.trim())
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n\n')
      }
    }

    if (entry.genbaMoment) {
      const prompts = [
        'What were you doing?',
        'Who was involved?',
        'Why did it matter to you?',
        'What did you do that made a difference?',
        'What did you learn about yourself?',
      ]
      return Object.entries(entry.genbaMoment)
        .filter(([, v]) => typeof v === 'string' && v.trim())
        .map(([i, v]) => `${prompts[Number(i)] || `Q${Number(i) + 1}`}: ${v}`)
        .join('\n\n')
    }

    if (entry.promptAnswers) {
      return joinAnswers(entry.promptAnswers)
    }

    if (entry.freeEntry) return entry.freeEntry

    return ''
  }

  const renderEntry = entry => {
    const title = entry.title || entry.actTitle || entry.type || 'Journal entry'
    const content = formatEntryContent(entry)
    const type = entry.type || 'entry'

    return (
      <div key={entry.id} style={{ marginBottom: 10, padding: '10px 12px', background: '#0F172A', borderRadius: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#F1F5F9' }}>{title}</div>
          <div style={{ fontSize: 10, color: '#64748B' }}>{formatDate(entry.createdAt)}</div>
        </div>
        {type && (
          <div style={{ fontSize: 10, color: '#F59E0B', textTransform: 'capitalize', marginBottom: 4 }}>
            {type.replace(/-/g, ' ')}
          </div>
        )}
        {content && (
          <pre style={{ fontSize: 11, color: '#94A3B8', whiteSpace: 'pre-wrap', wordWrap: 'break-word', margin: 0, fontFamily: 'inherit' }}>
            {content}
          </pre>
        )}
      </div>
    )
  }

  return (
    <>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', color: '#F59E0B', textTransform: 'uppercase', marginBottom: 12, marginTop: 24 }}>
        Journal Entries
      </div>
      <div style={{ background: '#1E293B', borderRadius: 8, padding: '16px 20px' }}>
        {MODULE_ORDER.map(moduleId => {
          const moduleEntries = grouped[moduleId]
          if (!moduleEntries || moduleEntries.length === 0) return null
          return (
            <div key={moduleId} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#CBD5E1', marginBottom: 8 }}>
                {MODULE_LABELS[moduleId]} ({moduleEntries.length})
              </div>
              {moduleEntries.map(renderEntry)}
            </div>
          )
        })}
        {grouped.unknown && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#CBD5E1', marginBottom: 8 }}>
              Other ({grouped.unknown.length})
            </div>
            {grouped.unknown.map(renderEntry)}
          </div>
        )}
      </div>
    </>
  )
}

function ModuleProgressRow({ moduleId, teachable, app }) {
  const t = teachable || {}
  const a = app       || {}
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontWeight: 600, color: '#CBD5E1', fontSize: 12, marginBottom: 6 }}>
        {MODULE_LABELS[moduleId]}
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <tbody>
          {/* Teachable row */}
          <tr>
            <td style={{ color: '#64748B', paddingRight: 12, whiteSpace: 'nowrap', width: 80 }}>Teachable</td>
            <td style={{ paddingRight: 16 }}>
              <span style={{ color: '#94A3B8' }}>Practice </span>
              <span style={{ color: '#CBD5E1' }}>
                {t.practicesCompleted ?? 0}/{t.practiceMax ?? PRACTICE_MAX[moduleId]}
              </span>
            </td>
            <td style={{ paddingRight: 16 }}>
              <span style={{ color: '#94A3B8' }}>Case Study </span>
              <CheckIcon done={t.caseStudyDone} na={t.caseStudyNA} />
            </td>
            <td style={{ paddingRight: 16 }}>
              <span style={{ color: '#94A3B8' }}>Summary </span>
              <CheckIcon done={t.summaryDone} />
            </td>
            <td>
              <span style={{ color: '#94A3B8' }}>Quiz </span>
              <CheckIcon done={t.quizDone} />
            </td>
          </tr>
          {/* App row */}
          <tr>
            <td style={{ color: '#64748B', paddingRight: 12 }}>App</td>
            <td style={{ paddingRight: 16 }}>
              <span style={{ color: '#94A3B8' }}>Practice </span>
              <CheckIcon done={a.practiceCompleted} />
            </td>
            <td style={{ paddingRight: 16 }}>
              <span style={{ color: '#94A3B8' }}>Case Study </span>
              <CheckIcon done={a.caseStudyCompleted} na={!a && moduleId === 'culture-change'} />
            </td>
            <td style={{ paddingRight: 16 }}>
              <span style={{ color: '#94A3B8' }}>Summary </span>
              <CheckIcon done={a.summaryCompleted} />
            </td>
            <td>
              <span style={{ color: '#94A3B8' }}>Complete </span>
              <CheckIcon done={a.completed} />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function StudentDetail({ student, onClose }) {
  if (!student) return null

  const status = getStatus(student)

  // Build radar data from assessment (pillarScores values are objects with a `score` field)
  const pillarScore = (key) => {
    const v = student.latestAssessment?.pillarScores?.[key]
    if (typeof v === 'number') return v
    return v?.score ?? 0
  }
  const radarData = student.latestAssessment?.pillarScores
    ? [
        { pillar: 'Leading Self',    value: pillarScore('leading_self') },
        { pillar: 'Leading Tribe',   value: pillarScore('leading_others') },
        { pillar: 'Prob-Solving',    value: pillarScore('leading_problem_solving') },
        { pillar: 'Culture Change',  value: pillarScore('leading_culture_change') },
      ]
    : null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(0,0,0,0.55)',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end',
    }} onClick={onClose}>
      <div
        style={{
          width: '640px', maxWidth: '95vw', height: '100vh',
          background: '#0F172A', borderLeft: '1px solid #1E293B',
          overflowY: 'auto', padding: '28px 28px 48px',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9' }}>{student.userName}</div>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 3 }}>
              {student.cohortName || student.cohortId || 'No cohort'} &nbsp;·&nbsp;
              {student.courseName}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: '1px solid #1E293B', color: '#94A3B8',
              cursor: 'pointer', borderRadius: 6, padding: '4px 10px', fontSize: 18,
            }}
          >×</button>
        </div>

        {/* Top stats strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 24 }}>
          {[
            { label: 'Teachable', value: `${student.percentComplete ?? 0}%` },
            { label: 'App Modules', value: `${student.appModulesCompleted ?? 0}/5` },
            { label: 'Assessment', value: student.latestAssessment ? `${student.latestAssessment.overall}/5` : '—' },
            { label: 'Journal Entries', value: student.journalEntryCount ?? '—' },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: '#1E293B', borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#F59E0B' }}>{value}</div>
              <div style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Status + last active */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 24 }}>
          <StatusBadge status={status} />
          <span style={{ fontSize: 12, color: '#64748B' }}>
            Last active: {daysAgo(student.lastEventAt || student.appLastActivityAt, student.enrolledAt)}
          </span>
          {!student.firebaseUid && (
            <span style={{ fontSize: 11, color: '#F59E0B', background: '#F59E0B11', padding: '2px 8px', borderRadius: 4 }}>
              Student hasn't signed into the companion app yet
            </span>
          )}
        </div>

        {/* Module progress table */}
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', color: '#F59E0B', textTransform: 'uppercase', marginBottom: 12 }}>
          Module Progress
        </div>
        <div style={{ background: '#1E293B', borderRadius: 8, padding: '16px 20px', marginBottom: 24 }}>
          {MODULE_ORDER.map(moduleId => (
            <ModuleProgressRow
              key={moduleId}
              moduleId={moduleId}
              teachable={student.teachableProgress?.[moduleId]}
              app={student.appProgress?.[moduleId]}
            />
          ))}
        </div>

        {/* Assessment radar */}
        {radarData && (
          <>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', color: '#F59E0B', textTransform: 'uppercase', marginBottom: 12 }}>
              GI Assessment — Pillar Scores (out of 5)
            </div>
            <div style={{ background: '#1E293B', borderRadius: 8, padding: '16px', marginBottom: 24 }}>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1E293B" />
                  <PolarAngleAxis dataKey="pillar" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                  <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
                  <Radar dataKey="value" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.2} />
                  <Tooltip
                    contentStyle={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: 6 }}
                    labelStyle={{ color: '#CBD5E1', fontSize: 11 }}
                    itemStyle={{ color: '#F59E0B', fontSize: 11 }}
                    formatter={v => [`${v}/5`, 'Score']}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* Journal entries by module */}
        <JournalEntriesSection entries={student.journalEntries} />
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 25

export default function Students() {
  const [searchParams] = useSearchParams()
  const [enrollments,    setEnrollments]    = useState([])
  const [loading,        setLoading]        = useState(true)
  const [selectedCohort, setSelectedCohort] = useState(searchParams.get('cohort') || 'all')
  const [selectedCourse, setSelectedCourse] = useState('all')
  const [search,         setSearch]         = useState('')
  const [page,           setPage]           = useState(1)
  const [selectedStudent,setSelectedStudent]= useState(null)
  const [cohortMap,      setCohortMap]      = useState({})
  const [syncing,        setSyncing]        = useState(false)

  const handleRefresh = async () => {
    if (syncing || typeof window.syncNow !== 'function') return
    setSyncing(true)
    try {
      await window.syncNow()
    } finally {
      setSyncing(false)
    }
  }

  const cohorts = useCollection('cohorts', [])
  const courses = useCollection('courses', [])

  // Build cohortId → name map
  useEffect(() => {
    const m = {}
    cohorts.forEach(c => { if (c.id) m[c.id] = c.name })
    setCohortMap(m)
  }, [cohorts])

  // Subscribe to enrollments, filtered by cohort if selected
  useEffect(() => {
    if (!db) {
      setLoading(false)
      return
    }

    setLoading(true)
    setPage(1)

    let q
    if (selectedCohort === 'all') {
      q = query(collection(db, 'enrollments'), orderBy('userName'))
    } else if (selectedCohort === 'none') {
      q = query(
        collection(db, 'enrollments'),
        where('cohortId', '==', null),
        orderBy('userName')
      )
    } else {
      q = query(
        collection(db, 'enrollments'),
        where('cohortId', '==', selectedCohort),
        orderBy('userName')
      )
    }

    const unsub = onSnapshot(q, snap => {
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      setEnrollments(docs)
      setLoading(false)
    }, err => {
      console.warn('Students: Firestore error', err.message)
      setLoading(false)
    })

    return () => unsub()
  }, [selectedCohort])

  // Client-side search + course filter — always locked to Genba Ikigai Foundations
  const filtered = useMemo(() => {
    let list = enrollments.filter(e => String(e.courseId) === GENBA_COURSE_ID)

    // Deduplicate by userId — same person can appear in multiple enrollment docs
    // (e.g. webhook doc + sync doc with different IDs). Keep the one with highest
    // percentComplete; on tie, prefer the one with more data (firebaseUid or teachableProgress).
    const byUser = new Map()
    for (const e of list) {
      const key = String(e.userId || e.id)
      const prev = byUser.get(key)
      if (!prev) { byUser.set(key, e); continue }
      const pctA = e.percentComplete    || 0
      const pctB = prev.percentComplete || 0
      if (pctA > pctB) { byUser.set(key, e); continue }
      if (pctA === pctB && (e.firebaseUid || e.teachableProgress) && !prev.firebaseUid) {
        byUser.set(key, e)
      }
    }
    list = Array.from(byUser.values())

    if (selectedCourse !== 'all' && selectedCourse !== GENBA_COURSE_ID) {
      list = list.filter(e => e.courseId === selectedCourse)
    }
    const q = search.toLowerCase()
    if (q) list = list.filter(e => (e.userName || '').toLowerCase().includes(q))
    return list
  }, [enrollments, selectedCourse, search])

  // Pagination
  const totalPages   = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage  = Math.min(page, totalPages)
  const pageSlice    = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  // Enrich students with cohort name for display
  const enriched = pageSlice.map(e => ({
    ...e,
    cohortName: cohortMap[e.cohortId] || (e.cohortId ? e.cohortId : 'No cohort'),
  }))

  const selectedWithCohort = selectedStudent
    ? { ...selectedStudent, cohortName: cohortMap[selectedStudent.cohortId] || selectedStudent.cohortId }
    : null

  return (
    <>
      <Header title="Students">
        {/* Cohort filter */}
        <select
          className="pill-select accent"
          value={selectedCohort}
          onChange={e => { setSelectedCohort(e.target.value); setPage(1) }}
        >
          <option value="all">All Cohorts</option>
          {cohorts.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
          <option value="none">No Cohort</option>
        </select>

        {/* Course filter */}
        <select
          className="pill-select"
          value={selectedCourse}
          onChange={e => { setSelectedCourse(e.target.value); setPage(1) }}
        >
          <option value="all">All Courses</option>
          {courses.map(c => (
            <option key={c.id} value={String(c.id)}>{c.name || c.courseName}</option>
          ))}
        </select>

        {/* Search */}
        <input
          type="text"
          placeholder="Search by name…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
          style={{
            background: '#1E293B', border: '1px solid #334155', borderRadius: 20,
            color: '#CBD5E1', padding: '6px 14px', fontSize: 12, outline: 'none',
            minWidth: 180,
          }}
        />
        <button
          onClick={handleRefresh}
          disabled={syncing}
          style={{
            background: '#1E293B', border: '1px solid #334155', color: syncing ? '#64748B' : '#CBD5E1',
            borderRadius: 20, padding: '6px 16px', fontSize: 12, cursor: 'pointer',
            opacity: syncing ? 0.6 : 1,
          }}
        >
          {syncing ? 'Syncing…' : 'Refresh data'}
        </button>
      </Header>

      {/* Summary strip */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: 'Total',        value: filtered.length },
          { label: 'Completed',    value: filtered.filter(e => getStatus(e) === 'completed').length },
          { label: 'At Risk',      value: filtered.filter(e => getStatus(e) === 'at-risk').length },
          { label: 'App Linked',   value: filtered.filter(e => e.firebaseUid).length },
          { label: 'App Not Yet',  value: filtered.filter(e => !e.firebaseUid).length },
        ].map(({ label, value }) => (
          <div key={label} style={{
            background: '#0F172A', border: '1px solid #1E293B', borderRadius: 8,
            padding: '8px 16px', textAlign: 'center', minWidth: 90,
          }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#F59E0B' }}>{value}</div>
            <div style={{ fontSize: 10, color: '#64748B' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#64748B' }}>No students found.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #1E293B' }}>
                {['Name', 'Cohort', 'Teachable %', 'App Modules', 'Assessment', 'Last Active', 'Status'].map(h => (
                  <th key={h} style={{
                    textAlign: 'left', padding: '12px 16px',
                    color: '#475569', fontWeight: 600, fontSize: 11,
                    letterSpacing: '0.06em', textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {enriched.map(e => {
                const status   = getStatus(e)
                return (
                  <tr
                    key={e.id}
                    onClick={() => setSelectedStudent(e)}
                    style={{ borderBottom: '1px solid #1E293B', cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={ev => ev.currentTarget.style.background = '#1E293B55'}
                    onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '11px 16px', color: '#CBD5E1', fontWeight: 500 }}>
                      {e.userName || 'Unknown'}
                    </td>
                    <td style={{ padding: '11px 16px', color: '#64748B' }}>{e.cohortName}</td>
                    <td style={{ padding: '11px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          width: 60, height: 4, background: '#1E293B', borderRadius: 2, overflow: 'hidden',
                        }}>
                          <div style={{
                            width: `${e.percentComplete || 0}%`, height: '100%',
                            background: e.percentComplete === 100 ? '#10B981' : '#F59E0B',
                          }} />
                        </div>
                        <span style={{ color: '#CBD5E1' }}>{e.percentComplete ?? 0}%</span>
                      </div>
                    </td>
                    <td style={{ padding: '11px 16px', color: '#CBD5E1' }}>
                      {e.firebaseUid
                        ? `${e.appModulesCompleted ?? 0}/5`
                        : <span style={{ color: '#475569' }}>—</span>
                      }
                    </td>
                    <td style={{ padding: '11px 16px', color: '#CBD5E1' }}>
                      {e.latestAssessment
                        ? `${e.latestAssessment.overall}/5`
                        : <span style={{ color: '#475569' }}>—</span>
                      }
                    </td>
                    <td style={{ padding: '11px 16px', color: '#64748B' }}>
                      {daysAgo(e.lastEventAt || e.appLastActivityAt, e.enrolledAt)}
                    </td>
                    <td style={{ padding: '11px 16px' }}>
                      <StatusBadge status={status} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            style={{
              background: '#1E293B', border: '1px solid #334155', color: '#CBD5E1',
              borderRadius: 6, padding: '6px 14px', cursor: 'pointer', fontSize: 12,
              opacity: currentPage === 1 ? 0.4 : 1,
            }}
          >← Prev</button>
          <span style={{ color: '#64748B', fontSize: 12, lineHeight: '32px' }}>
            Page {currentPage} of {totalPages} ({filtered.length} students)
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            style={{
              background: '#1E293B', border: '1px solid #334155', color: '#CBD5E1',
              borderRadius: 6, padding: '6px 14px', cursor: 'pointer', fontSize: 12,
              opacity: currentPage === totalPages ? 0.4 : 1,
            }}
          >Next →</button>
        </div>
      )}

      {/* Student detail drawer */}
      {selectedWithCohort && (
        <StudentDetail
          student={selectedWithCohort}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </>
  )
}
