import { useState, useMemo, Fragment } from 'react'
import { Link } from 'react-router-dom'
import {
  addDoc, writeBatch, collection, doc, serverTimestamp,
} from 'firebase/firestore'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell, Tooltip,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import Header from '../components/Header'
import { ProgressBar } from '../components/StatCard'
import { useCollection } from '../hooks/useCollection'
import { db } from '../firebase'
import { colors } from '../theme'
import { tierOptions, cohortColorOptions } from '../mockData'

const tickStyle = { fill: colors.gray, fontSize: 10, fontFamily: "'Trebuchet MS', sans-serif" }

const MODULE_SHORT = {
  introduction:     'Intro',
  'leading-self':   'Mod 1',
  'leading-tribe':  'Mod 2',
  'problem-solving':'Mod 3',
  'culture-change': 'Mod 4',
}

// ─── Cohort detail panel ──────────────────────────────────────────────────────

function CohortDetail({ stat, cohortColor }) {
  if (!stat) {
    return (
      <div style={{ padding: '20px 24px', color: '#475569', fontSize: 12 }}>
        No students in this cohort yet.
      </div>
    )
  }

  const funnelData = (stat.moduleFunnel || []).map(m => ({
    name: MODULE_SHORT[m.moduleId] || m.label,
    Practice: Math.round(m.practiceRate ?? 0),
    CaseStudy: Math.round(m.caseStudyRate ?? 0),
    Summary: Math.round(m.summaryRate ?? 0),
    Completed: Math.round(m.completedRate ?? 0),
  }))

  const radarData = stat.pillarAverages ? [
    { pillar: 'Leading Self',   value: +((stat.pillarAverages.leading_self            ?? 0).toFixed(1)) },
    { pillar: 'Leading Tribe',  value: +((stat.pillarAverages.leading_others          ?? 0).toFixed(1)) },
    { pillar: 'Prob-Solving',   value: +((stat.pillarAverages.leading_problem_solving ?? 0).toFixed(1)) },
    { pillar: 'Culture Change', value: +((stat.pillarAverages.leading_culture_change  ?? 0).toFixed(1)) },
  ] : []

  const appAvgModules = ((stat.avgAppCompletion ?? 0) / 20).toFixed(1)

  return (
    <div style={{
      background: '#0A1628', borderTop: '1px solid #1E293B',
      padding: '20px 24px', display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr', gap: 20,
    }}>
      {/* Left: key stats */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#F59E0B', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>
          Cohort Snapshot
        </div>
        {[
          { label: 'Enrolled',         value: stat.enrolledCount ?? 0 },
          { label: 'App Linked',        value: stat.linkedToAppCount ?? 0 },
          { label: 'Completed Both',    value: stat.completedBothCount ?? 0 },
          { label: 'At Risk',           value: stat.atRiskCount ?? 0 },
          { label: 'Assessments Taken', value: stat.assessmentTakenCount ?? 0 },
        ].map(({ label, value }) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12 }}>
            <span style={{ color: '#64748B' }}>{label}</span>
            <span style={{ color: '#CBD5E1', fontWeight: 600 }}>{value}</span>
          </div>
        ))}

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 11, color: '#64748B', marginBottom: 4 }}>
            Teachable avg — {Math.round(stat.avgTeachableCompletion ?? 0)}%
          </div>
          <div style={{ background: '#1E293B', borderRadius: 4, height: 6, overflow: 'hidden' }}>
            <div style={{
              width: `${Math.round(stat.avgTeachableCompletion ?? 0)}%`,
              height: '100%', background: cohortColor || colors.amber, borderRadius: 4,
            }} />
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 11, color: '#64748B', marginBottom: 4 }}>
            App avg — {appAvgModules}/5 modules
          </div>
          <div style={{ background: '#1E293B', borderRadius: 4, height: 6, overflow: 'hidden' }}>
            <div style={{
              width: `${stat.avgAppCompletion ?? 0}%`,
              height: '100%', background: '#10B981', borderRadius: 4,
            }} />
          </div>
        </div>

        {stat.avgAssessmentScore != null && (
          <div style={{ marginTop: 16, fontSize: 12 }}>
            <span style={{ color: '#64748B' }}>Avg GI Assessment </span>
            <span style={{ color: '#F59E0B', fontWeight: 700 }}>
              {stat.avgAssessmentScore.toFixed(1)}/5
            </span>
          </div>
        )}
      </div>

      {/* Centre: module funnel chart */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#F59E0B', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>
          Module Funnel (App)
        </div>
        {funnelData.length > 0 ? (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={funnelData} barSize={10} barGap={2}>
              <XAxis dataKey="name" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={false} axisLine={false} width={0} />
              <Tooltip
                contentStyle={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: 6, fontSize: 11 }}
                labelStyle={{ color: '#CBD5E1' }}
                formatter={(v, name) => [`${v}%`, name]}
              />
              <Bar dataKey="Practice"  fill="#3B82F6" radius={[2,2,0,0]} />
              <Bar dataKey="CaseStudy" fill="#8B5CF6" radius={[2,2,0,0]} />
              <Bar dataKey="Summary"   fill="#F59E0B" radius={[2,2,0,0]} />
              <Bar dataKey="Completed" fill="#10B981" radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ color: '#475569', fontSize: 12, paddingTop: 8 }}>No module data yet.</div>
        )}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
          {[['#3B82F6','Practice'],['#8B5CF6','Case Study'],['#F59E0B','Summary'],['#10B981','Complete']].map(([c,l]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#64748B' }}>
              <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />
              {l}
            </div>
          ))}
        </div>
      </div>

      {/* Right: pillar radar */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#F59E0B', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>
          GI Pillar Scores (avg / 5)
        </div>
        {radarData.length > 0 ? (
          <ResponsiveContainer width="100%" height={180}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1E293B" />
              <PolarAngleAxis dataKey="pillar" tick={{ ...tickStyle, fontSize: 9 }} />
              <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
              <Radar dataKey="value" stroke={cohortColor || colors.amber} fill={cohortColor || colors.amber} fillOpacity={0.2} />
              <Tooltip
                contentStyle={{ background: '#0F172A', border: '1px solid #1E293B', borderRadius: 6, fontSize: 11 }}
                formatter={v => [`${v}/5`, 'Avg Score']}
              />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ color: '#475569', fontSize: 12, paddingTop: 8 }}>No assessment data yet.</div>
        )}
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

const emptyForm = {
  name: '',
  partner: '',
  tier: tierOptions[0],
  color: cohortColorOptions[0],
  coupons: [],
}

export default function Cohorts() {
  const cohorts     = useCollection('cohorts',           [])
  const unmapped    = useCollection('unmappedEnrollments', [])
  const cohortStats = useCollection('cohortStats',       [])

  const statsById = useMemo(() => {
    const map = {}
    for (const s of cohortStats) {
      map[s.id] = s
    }
    return map
  }, [cohortStats])

  const [form,          setForm]          = useState(emptyForm)
  const [newCode,       setNewCode]       = useState('')
  const [localCohorts,  setLocalCohorts]  = useState(null)
  const [localUnmapped, setLocalUnmapped] = useState(null)
  const [expandedId,    setExpandedId]    = useState(null)
  const [saving,        setSaving]        = useState(false)
  const [selectedIds,   setSelectedIds]   = useState(new Set())
  const [bulkCohortId,  setBulkCohortId]  = useState('')
  const [assigning,     setAssigning]     = useState(false)

  const cohortList  = localCohorts  ?? cohorts
  const unmappedList = localUnmapped ?? unmapped

  function addCoupon() {
    const code = newCode.trim().toUpperCase()
    if (!code || form.coupons.includes(code)) return
    setForm({ ...form, coupons: [...form.coupons, code] })
    setNewCode('')
  }

  function removeCoupon(code) {
    setForm({ ...form, coupons: form.coupons.filter((c) => c !== code) })
  }

  function toggleSelected(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleAll() {
    if (selectedIds.size === unmappedList.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(unmappedList.map((u) => u.id)))
    }
  }

  async function saveCohort(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)

    const payload = {
      name:       form.name.trim(),
      partner:    form.partner.trim() || '—',
      tier:       form.tier,
      coupons:    form.coupons,
      couponCodes: form.coupons,
      color:      form.color,
      enrolled:   0,
      avgCompletion: 0,
    }

    if (db) {
      try {
        await addDoc(collection(db, 'cohorts'), {
          ...payload,
          createdAt: serverTimestamp(),
        })
        // useCollection's onSnapshot will update cohortList automatically
      } catch (err) {
        console.error('saveCohort error:', err)
      }
    } else {
      // Offline / mock mode
      setLocalCohorts([...cohortList, { id: `c${cohortList.length + 1}`, ...payload }])
    }

    setForm(emptyForm)
    setSaving(false)
  }

  async function doAssign(targets, cohortId) {
    if (!cohortId || !targets.length) return
    setAssigning(true)

    if (db && targets[0].id && !targets[0].id.startsWith('u')) {
      try {
        const batch = writeBatch(db)
        for (const e of targets) {
          if (!e.id || e.id.startsWith('u')) continue
          batch.update(doc(db, 'enrollments', e.id), { cohortId })
          batch.delete(doc(db, 'unmappedEnrollments', e.id))
        }
        await batch.commit()
      } catch (err) {
        console.error('assignToCohort error:', err)
      }
    } else {
      // Offline / mock mode
      const ids = new Set(targets.map((e) => e.id))
      setLocalUnmapped((prev) => (prev ?? unmapped).filter((u) => !ids.has(u.id)))
      setLocalCohorts((prev) =>
        (prev ?? cohortList).map((c) =>
          c.id === cohortId ? { ...c, enrolled: (c.enrolled ?? 0) + targets.length } : c
        )
      )
    }

    setSelectedIds(new Set())
    setBulkCohortId('')
    setAssigning(false)
  }

  async function assignToCohort(enrollment, cohortId) {
    await doAssign([enrollment], cohortId)
  }

  function toggleExpand(cohortId) {
    setExpandedId(prev => prev === cohortId ? null : cohortId)
  }

  return (
    <>
      <Header title="Cohort Management">
        <button
          className="btn-primary"
          onClick={() => {
            document.getElementById('add-cohort-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            setTimeout(() => document.getElementById('cohort-name-input')?.focus(), 400)
          }}
        >
          + New Cohort
        </button>
      </Header>

      {/* Cohort table with expandable detail rows */}
      <div className="card" style={{ padding: 0 }}>
        <div className="card-label" style={{ padding: '14px 20px 0' }}>
          Active Cohorts — Mapped by Teachable Coupon Code
        </div>
        <table>
          <thead>
            <tr>
              <th>Cohort</th>
              <th>Partner / Tier</th>
              <th>Coupon Code(s)</th>
              <th>Enrolled</th>
              <th>Avg. Completion</th>
              <th style={{ width: 100 }}></th>
            </tr>
          </thead>
          <tbody>
            {cohortList.length === 0 && (
              <tr>
                <td className="name">
                  <span className="color-swatch" style={{ background: '#64748B' }} />
                  Individual / Direct
                </td>
                <td className="muted">— · Organic</td>
                <td><span className="chip muted">— no coupon —</span></td>
                <td className="name">—</td>
                <td className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 60, height: 4, background: '#1E293B', borderRadius: 2 }} />—
                </td>
                <td />
              </tr>
            )}
            {cohortList.map((c) => (
              <Fragment key={c.id}>
                <tr
                  style={{ cursor: 'pointer' }}
                  onClick={() => toggleExpand(c.id)}
                  onMouseEnter={ev => ev.currentTarget.style.background = '#1E293B55'}
                  onMouseLeave={ev => ev.currentTarget.style.background = 'transparent'}
                >
                  <td className="name">
                    <span className="color-swatch" style={{ background: c.color }} />
                    {c.name}
                  </td>
                  <td className="muted">{c.partner} · {c.tier}</td>
                  <td>
                    {c.coupons?.length
                      ? c.coupons.map((code) => (
                          <span className="chip" key={code} style={{ marginRight: 6 }}>{code}</span>
                        ))
                      : <span className="chip muted">— no coupon —</span>
                    }
                  </td>
                  <td className="name">{statsById[c.id]?.enrolledCount ?? c.enrolled}</td>
                  <td className="muted">
                    <ProgressBar percent={statsById[c.id]?.avgTeachableCompletion ?? c.avgCompletion} color={c.color} />
                    {statsById[c.id]?.avgTeachableCompletion ?? c.avgCompletion}%
                  </td>
                  <td style={{ textAlign: 'right', paddingRight: 16 }}>
                    <Link
                      to={`/students?cohort=${c.id}`}
                      onClick={e => e.stopPropagation()}
                      style={{
                        fontSize: 11, color: '#F59E0B',
                        textDecoration: 'none', marginRight: 12,
                      }}
                    >
                      Students →
                    </Link>
                    <span style={{ color: '#475569', fontSize: 12 }}>
                      {expandedId === c.id ? '▲' : '▼'}
                    </span>
                  </td>
                </tr>

                {expandedId === c.id && (
                  <tr key={`${c.id}-detail`}>
                    <td colSpan={6} style={{ padding: 0, border: 'none' }}>
                      <CohortDetail stat={statsById[c.id]} cohortColor={c.color} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      <div className="row-2col">
        {/* Unmapped enrollments */}
        <div className="card">
          <div className="card-label">Unmapped Enrollments — No Cohort Assigned</div>
          {unmappedList.length === 0 ? (
            <div className="empty-note">All enrollments are mapped to a cohort.</div>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '10px 20px' }}>
                <select
                  className="pill-select"
                  value={bulkCohortId}
                  onChange={(e) => setBulkCohortId(e.target.value)}
                  style={{ minWidth: 160 }}
                >
                  <option value="" disabled>Assign selected to…</option>
                  {cohortList.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!bulkCohortId || selectedIds.size === 0 || assigning}
                  onClick={() => doAssign(unmappedList.filter((u) => selectedIds.has(u.id)), bulkCohortId)}
                >
                  {assigning ? 'Assigning…' : `Assign ${selectedIds.size} selected`}
                </button>
              </div>
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 30 }}>
                      <input
                        type="checkbox"
                        checked={selectedIds.size === unmappedList.length && unmappedList.length > 0}
                        onChange={toggleAll}
                      />
                    </th>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Enrolled</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {unmappedList.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(u.id)}
                          onChange={() => toggleSelected(u.id)}
                        />
                      </td>
                      <td className="name">{u.name}</td>
                      <td className="muted">{u.course}</td>
                      <td className="muted">{u.enrolled}</td>
                      <td>
                        <select
                          className="pill-select accent"
                          defaultValue=""
                          onChange={(e) => {
                            assignToCohort(u, e.target.value)
                            e.target.value = ''
                          }}
                        >
                          <option value="" disabled>Assign &#9662;</option>
                          {cohortList.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          <p className="link-text">
            Tip: pair a coupon code with a cohort once, and future enrollments map automatically
            via the webhook (see deploy guide §4.1).
          </p>
        </div>

        {/* Add / Edit Cohort form */}
        <div className="card" id="add-cohort-form">
          <div className="card-label">Add / Edit Cohort</div>
          <form onSubmit={saveCohort}>
            <div className="form-group">
              <label>Cohort Name</label>
              <input
                id="cohort-name-input"
                type="text"
                placeholder="e.g. Kaizen Academy Cohort"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Partner Organisation</label>
              <input
                type="text"
                placeholder="e.g. Kaizen Academy"
                value={form.partner}
                onChange={(e) => setForm({ ...form, partner: e.target.value })}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Tier</label>
                <select
                  value={form.tier}
                  onChange={(e) => setForm({ ...form, tier: e.target.value })}
                >
                  {tierOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Colour Tag</label>
                <div className="color-options">
                  {cohortColorOptions.map((c) => (
                    <span
                      key={c}
                      className={'color-option' + (form.color === c ? ' selected' : '')}
                      style={{ background: c }}
                      onClick={() => setForm({ ...form, color: c })}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Coupon Code(s)</label>
              <div className="coupon-chips">
                {form.coupons.map((code) => (
                  <span className="coupon-chip" key={code}>
                    {code}
                    <button type="button" onClick={() => removeCoupon(code)}>&#10005;</button>
                  </span>
                ))}
              </div>
              <div className="add-code-input">
                <input
                  type="text"
                  placeholder="e.g. PILOT-EU-2026"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCoupon())}
                />
                <button type="button" className="btn-outline" onClick={addCoupon}>+ Add code</button>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary" style={{ borderRadius: 6 }} disabled={saving}>
                {saving ? 'Saving…' : 'Save Cohort'}
              </button>
              <button type="button" className="btn-text" onClick={() => setForm(emptyForm)}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
