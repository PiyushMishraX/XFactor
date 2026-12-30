import { useEffect, useState } from 'react'

import {
  AlertIcon,
  BoxIcon,
  CpuIcon,
  LayersIcon,
  PlayIcon,
  RefreshIcon,
  RouteIcon,
  ShieldCheckIcon,
  TruckIcon,
} from '../components/Icons'
import KpiCard from '../components/KpiCard'
import StatusBadge from '../components/StatusBadge'
import { useToast } from '../components/Toast'
import WorldCorridorMap from '../components/WorldCorridorMap'
import { EmptyState, ErrorState, LoadingState } from '../components/StatePanel'
import { useAsyncData } from '../hooks/useAsyncData'
import { getActiveWorkflow, getDashboardOverview, startAgents } from '../services/api'
import { titleCase, when } from '../utils/format'

const PIPELINE = [
  ['Detect', 'Disruption Sensing reads the event', '01'],
  ['Reason', 'Scenario, rerouting & inventory analyse', '02'],
  ['Validate', 'Compliance & Audit decides deterministically', '03'],
  ['Approve', 'Authenticated human reviews proposal', '04'],
  ['Execute', 'Approved plan runs idempotently', '05'],
]

const IDLE_START = { phase: 'idle', result: null, error: '' }

/**
 * Semi-circular orange segmented arc gauge inspired by Speed Statistics.
 */
function ResilienceGauge({ percent = 92, label = 'Fleet Health', sublabel = 'Operational readiness' }) {
  const segments = 15
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  const activeCount = Math.round((clamped / 100) * segments)

  const cx = 140
  const cy = 132
  const innerR = 78
  const outerR = 112

  return (
    <div className="gauge-card">
      <div className="bento-head">
        <div>
          <h2>{label}</h2>
          <p>{sublabel}</p>
        </div>
        <span className="gauge-legend">
          <span className="gauge-legend__dot gauge-legend__dot--low" /> Low
          <span className="gauge-legend__dot gauge-legend__dot--high" /> High
        </span>
      </div>

      <div className="gauge-wrap">
        <svg viewBox="0 0 280 152" className="gauge-svg" role="img" aria-label={`${label}: ${clamped}%`}>
          {Array.from({ length: segments }).map((_, i) => {
            const angleDeg = 180 + (i / (segments - 1)) * 180
            const rad = (angleDeg * Math.PI) / 180
            const x1 = cx + innerR * Math.cos(rad)
            const y1 = cy + innerR * Math.sin(rad)
            const x2 = cx + outerR * Math.cos(rad)
            const y2 = cy + outerR * Math.sin(rad)
            const filled = i < activeCount
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth="12"
                strokeLinecap="round"
                className={filled ? 'gauge-seg gauge-seg--active' : 'gauge-seg'}
                style={{ opacity: filled ? 0.55 + (i / segments) * 0.45 : 1 }}
              />
            )
          })}
        </svg>
        <div className="gauge-value">
          <strong>{clamped}%</strong>
          <span>{clamped >= 80 ? 'Resilient' : clamped >= 50 ? 'Moderate' : 'Attention'}</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Interactive vector corridor map for the bundled Mumbai -> Rotterdam lane,
 * letting operators toggle between Original (Red Sea) and Rerouted (Cape).
 */
function CorridorMapCard({ onNavigate }) {
  const [route, setRoute] = useState('red_sea')
  const isCape = route === 'cape'

  return (
    <section className="panel bento-map">
      <div className="bento-head">
        <div>
          <h2>Corridor Overview</h2>
          <p>{isCape ? 'Alternate Cape route · Safer' : 'Primary Red Sea lane · At risk'}</p>
        </div>
        <button type="button" className="link-btn" onClick={() => onNavigate('shipments')}>
          View more
        </button>
      </div>

      <div className="route-toggle" role="group" aria-label="Compare shipping routes">
        <button
          type="button"
          className={`route-toggle__btn ${!isCape ? 'route-toggle__btn--active' : ''}`}
          onClick={() => setRoute('red_sea')}
        >
          Red Sea (Original)
        </button>
        <button
          type="button"
          className={`route-toggle__btn ${isCape ? 'route-toggle__btn--active' : ''}`}
          onClick={() => setRoute('cape')}
        >
          Cape (Rerouted)
        </button>
      </div>

      <WorldCorridorMap route={route} />

      <div className="map-stats">
        <div>
          <span>Transit</span>
          <strong>{isCape ? '~34 days' : '~25 days'}</strong>
        </div>
        <div>
          <span>Distance</span>
          <strong>{isCape ? '~19,800 km' : '~11,600 km'}</strong>
        </div>
        <div>
          <span>Risk Level</span>
          <strong className={isCape ? 'tone-ok' : 'tone-error'}>
            {isCape ? 'Low' : 'High'}
          </strong>
        </div>
      </div>
    </section>
  )
}

function FeaturedRunCard({ active, latestRun, onOpenThread, onNavigate, onFinished }) {
  const [start, setStart] = useState(IDLE_START)

  const running = start.phase === 'running' || Boolean(active?.running)
  const otherRun = active?.running && start.phase !== 'running'

  async function handleStart() {
    setStart({ phase: 'running', result: null, error: '' })
    try {
      const result = await startAgents()
      setStart({ phase: 'done', result, error: '' })
    } catch (err) {
      setStart({ phase: 'error', result: null, error: err.message })
    } finally {
      onFinished()
    }
  }

  const result = start.result
  const displayStatus = running
    ? 'running'
    : result?.status ?? latestRun?.status ?? 'ready'
  const progressPct = running ? 65 : result ? 100 : latestRun ? 82 : 30

  return (
    <section className="panel bento-featured">
      <div className="bento-head">
        <div>
          <h2>Red Sea Recovery</h2>
          <p>{result?.thread_id ?? latestRun?.thread_id ?? 'SH001 Mumbai to Rotterdam'}</p>
        </div>
        <StatusBadge status={displayStatus} />
      </div>

      {/* Orange Route Hero Tile */}
      <div className="route-hero">
        <div className="route-hero__codes">
          <strong>BOM</strong>
          <span className="route-hero__icon">
            <TruckIcon size={20} />
          </span>
          <strong>RTM</strong>
        </div>
        <div className="route-hero__track">
          <span style={{ width: `${progressPct}%` }} />
        </div>
        <div className="route-hero__meta">
          <span>Pharma Cargo · 5-Agent Run</span>
          <strong>{progressPct}%</strong>
        </div>
      </div>

      {/* Quick mini stats row */}
      <div className="mini-metrics">
        <div>
          <span>Agents</span>
          <strong>{result?.agent_executions?.length ?? 5}</strong>
        </div>
        <div>
          <span>Mode</span>
          <strong>Single-flight</strong>
        </div>
        <div>
          <span>Approval</span>
          <strong>{result?.awaiting_approval ? 'Required' : 'Human Gate'}</strong>
        </div>
      </div>

      <div className="bento-featured__actions">
        <button
          type="button"
          className="cta-pill cta-pill--orange"
          onClick={handleStart}
          disabled={running}
        >
          <PlayIcon size={13} />
          <span>
            {start.phase === 'running'
              ? 'Running agents…'
              : otherRun
                ? 'Run in flight…'
                : 'Start 5-agent run'}
          </span>
        </button>

        {(result?.thread_id || latestRun?.thread_id) && (
          <button
            type="button"
            className="button"
            onClick={() => onOpenThread(result?.thread_id ?? latestRun.thread_id, 'agents')}
          >
            Inspect run
          </button>
        )}
      </div>

      {start.phase === 'error' && <p className="error">{start.error}</p>}

      {result && (
        <div
          className={`outcome-compact ${result.status === 'failed' ? 'outcome-compact--error' : ''}`}
          role="status"
        >
          <span>
            Run <strong>{result.status ?? 'completed'}</strong>
            {result.proposal_version ? ` · v${result.proposal_version}` : ''}
            {result.status === 'failed' && result.errors?.length > 0
              ? ' — check Agent Activity for API error'
              : ''}
          </span>
          {result.awaiting_approval && (
            <button type="button" className="link-btn" onClick={() => onNavigate('approvals')}>
              Review Approval →
            </button>
          )}
        </div>
      )}
    </section>
  )
}

export default function Overview({ onOpenThread, onNavigate }) {
  const { status, data, error, refresh } = useAsyncData(getDashboardOverview)
  const [active, setActive] = useState(null)
  const { showToast } = useToast()

  function copyId(event, id) {
    event.stopPropagation()
    navigator.clipboard?.writeText(id).then(
      () => showToast(`Copied ${id}`, 'ok', 2000),
      () => showToast('Copy failed — select text manually', 'warn', 2400),
    )
  }

  useEffect(() => {
    let cancelled = false

    async function pollActive() {
      try {
        const body = await getActiveWorkflow()
        if (!cancelled) setActive(body)
      } catch {
        // Advisory status; ignore transient poll errors.
      }
    }

    pollActive()
    const timer = setInterval(pollActive, 4000)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])

  if (status === 'loading' && !data) return <LoadingState />
  if (status === 'error') return <ErrorState message={error} onRetry={refresh} />

  const counts = data?.counts ?? {}
  const runs = data?.latest_runs ?? []
  const sources = data?.data_sources ?? {}
  const totalRuns = counts.runs ?? 0
  const failedRuns = counts.failed ?? 0
  const healthPct = totalRuns === 0 ? 94 : Math.round(((totalRuns - failedRuns) / totalRuns) * 100)

  return (
    <div className="page">
      {/* Top 4 KPI Cards matching the reference style */}
      <section className="kpi-grid" aria-label="Platform indicators">
        <KpiCard
          label="Tracked Shipments"
          value={counts.shipments ?? '—'}
          hint={`${counts.suppliers ?? 0} suppliers in master data`}
          icon={<BoxIcon size={20} />}
          iconTone="green"
        />
        <KpiCard
          label="Workflow Runs"
          value={totalRuns}
          hint={`${counts.agent_executions ?? 0} agent executions`}
          icon={<CpuIcon size={20} />}
          iconTone="orange"
        />
        <KpiCard
          label="Awaiting Approval"
          value={counts.awaiting_approval ?? 0}
          hint="Human decision gate"
          icon={<ShieldCheckIcon size={20} />}
          iconTone="blue"
          tone={counts.awaiting_approval ? 'warn' : ''}
        />
        <KpiCard
          label="Failed Runs"
          value={failedRuns}
          hint={`${counts.errors ?? 0} recorded error(s)`}
          icon={<AlertIcon size={20} />}
          iconTone="purple"
          tone={failedRuns ? 'error' : ''}
        />
      </section>

      {/* Middle 3-card Bento Row */}
      <div className="bento-row">
        <FeaturedRunCard
          active={active}
          latestRun={runs[0]}
          onOpenThread={onOpenThread}
          onNavigate={onNavigate}
          onFinished={() => {
            refresh()
            getActiveWorkflow()
              .then(setActive)
              .catch(() => {})
          }}
        />

        <section className="panel bento-pipeline">
          <div className="bento-head">
            <div>
              <h2>Decision Pipeline</h2>
              <p>Orchestration progress</p>
            </div>
            <button type="button" className="link-btn" onClick={() => onNavigate('agents')}>
              View more
            </button>
          </div>

          <div className="inline-progress">
            <span>Process</span>
            <strong>{runs.length > 0 ? 'Active' : 'Ready'}</strong>
          </div>
          <div className="progress progress--orange">
            <span className="progress__fill" style={{ width: runs.length > 0 ? '72%' : '40%' }} />
          </div>

          <ol className="pipeline-vertical">
            {PIPELINE.map(([step, detail, idx], i) => (
              <li key={step} className={i < (runs.length > 0 ? 4 : 2) ? 'is-active' : ''}>
                <span className="pipeline-vertical__dot" />
                <div>
                  <strong>{step}</strong>
                  <small>{detail}</small>
                </div>
                <span className="pipeline-vertical__idx">{idx}</span>
              </li>
            ))}
          </ol>
        </section>

        <CorridorMapCard onNavigate={onNavigate} />
      </div>

      {/* Bottom Bento Row: Gauge + Latest Runs + Sources */}
      <div className="bento-bottom">
        <section className="panel">
          <ResilienceGauge
            percent={healthPct}
            label="Resilience Score"
            sublabel={totalRuns === 0 ? 'Ready for live runs' : `Based on ${totalRuns} recorded run(s)`}
          />
          <div className="quick-links quick-links--centered">
            <button
              type="button"
              className="button"
              onClick={() => {
                refresh()
                getActiveWorkflow()
                  .then(setActive)
                  .catch(() => {})
                showToast('Overview metrics refreshed', 'ok', 2000)
              }}
            >
              <RefreshIcon size={14} />
              <span>Refresh</span>
            </button>
            <button type="button" className="button" onClick={() => onNavigate('audit')}>
              Audit History
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="bento-head">
            <div>
              <h2>Latest workflow runs</h2>
              <p>Recorded from live LangGraph invocations</p>
            </div>
            <button type="button" className="link-btn" onClick={() => onNavigate('disruptions')}>
              Disruptions
            </button>
          </div>

          {runs.length === 0 ? (
            <EmptyState
              title="No workflow runs recorded yet"
              action={
                <button
                  type="button"
                  className="cta-pill"
                  onClick={() => onNavigate('shipments')}
                >
                  <RouteIcon size={14} />
                  <span>Start from a shipment</span>
                </button>
              }
            >
              Use <strong>Start Agents</strong> above or open Shipment Management to trigger a
              recovery run. Results appear here in real time.
            </EmptyState>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Thread</th>
                    <th>Disruption</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => (
                    <tr
                      key={run.thread_id}
                      className="table__row--clickable"
                      onClick={() => onOpenThread(run.thread_id, 'agents')}
                    >
                      <td className="mono">
                        <button
                          type="button"
                          className="copy-id"
                          title="Copy thread ID"
                          onClick={(e) => copyId(e, run.thread_id)}
                        >
                          {run.thread_id}
                        </button>
                      </td>
                      <td>
                        <strong>{run.headline || run.disruption_type || '—'}</strong>
                        <span className="muted block">{run.event_id}</span>
                      </td>
                      <td>{run.severity || '—'}</td>
                      <td>
                        <StatusBadge status={run.status} />
                      </td>
                      <td>{when(run.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="source-strip">
            <span className="source-strip__item">
              <LayersIcon size={14} />
              <strong>Shipments:</strong> {sources.shipments ?? 'Demo DB'}
            </span>
            <span className="source-strip__item">
              <CpuIcon size={14} />
              <strong>History:</strong> {sources.workflow_history ?? 'PostgreSQL'}
            </span>
            {Object.entries(counts.by_status ?? {}).map(([key, value]) => (
              <span key={key} className="chip">
                {titleCase(key)} {value}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
