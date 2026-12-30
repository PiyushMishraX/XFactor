import { useEffect, useMemo, useRef, useState } from 'react'

import { getShipments, getWorkflowRuns } from '../services/api'
import { CloseIcon, CpuIcon, NavIcon, SearchIcon, TruckIcon } from './Icons'
import StatusBadge from './StatusBadge'

/**
 * Command-palette style quick search (Cmd+K / Ctrl+K) across pages,
 * real seeded shipments, and recorded workflow runs.
 */
export default function QuickSearchModal({ open, onClose, pages, onNavigate, onOpenThread }) {
  const [query, setQuery] = useState('')
  const [shipments, setShipments] = useState([])
  const [runs, setRuns] = useState([])
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    const timer = setTimeout(() => inputRef.current?.focus(), 40)

    let cancelled = false
    setLoading(true)
    Promise.allSettled([getShipments(), getWorkflowRuns(20)])
      .then(([shipRes, runRes]) => {
        if (cancelled) return
        if (shipRes.status === 'fulfilled') {
          const list = Array.isArray(shipRes.value)
            ? shipRes.value
            : shipRes.value?.shipments ?? []
          setShipments(list)
        }
        if (runRes.status === 'fulfilled') {
          const list = Array.isArray(runRes.value)
            ? runRes.value
            : runRes.value?.runs ?? []
          setRuns(list)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [open])

  const q = query.trim().toLowerCase()

  const matchedPages = useMemo(
    () =>
      pages.filter(
        (p) => !q || p.label.toLowerCase().includes(q) || p.hint.toLowerCase().includes(q),
      ),
    [pages, q],
  )

  const matchedRuns = useMemo(
    () =>
      runs
        .filter((r) => {
          if (!q) return true
          return [r.thread_id, r.event_id, r.headline, r.disruption_type, r.status]
            .filter(Boolean)
            .some((val) => String(val).toLowerCase().includes(q))
        })
        .slice(0, 5),
    [runs, q],
  )

  const matchedShipments = useMemo(
    () =>
      shipments
        .filter((s) => {
          if (!q) return true
          return [s.shipment_id, s.origin, s.destination, s.cargo_type, s.carrier, s.supplier_id]
            .filter(Boolean)
            .some((val) => String(val).toLowerCase().includes(q))
        })
        .slice(0, 5),
    [shipments, q],
  )

  const flatResults = useMemo(() => {
    const items = []
    matchedPages.slice(0, q ? 8 : 4).forEach((item) => {
      items.push({ type: 'page', id: `page-${item.id}`, run: () => onNavigate(item.id) })
    })
    matchedRuns.forEach((run) => {
      items.push({
        type: 'run',
        id: `run-${run.thread_id}`,
        run: () => onOpenThread?.(run.thread_id, 'agents'),
      })
    })
    matchedShipments.forEach((s) => {
      items.push({ type: 'shipment', id: `ship-${s.shipment_id}`, run: () => onNavigate('shipments') })
    })
    return items
  }, [matchedPages, matchedRuns, matchedShipments, q, onNavigate, onOpenThread])

  const safeIndex = flatResults.length > 0 ? Math.min(activeIndex, flatResults.length - 1) : 0

  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowDown' && flatResults.length > 0) {
        e.preventDefault()
        setActiveIndex((prev) => (prev + 1) % flatResults.length)
      } else if (e.key === 'ArrowUp' && flatResults.length > 0) {
        e.preventDefault()
        setActiveIndex((prev) => (prev - 1 + flatResults.length) % flatResults.length)
      } else if (e.key === 'Enter' && flatResults[safeIndex]) {
        e.preventDefault()
        flatResults[safeIndex].run()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, flatResults, safeIndex])

  if (!open) return null

  const empty =
    !loading && matchedPages.length === 0 && matchedRuns.length === 0 && matchedShipments.length === 0

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Quick search">
      <button
        type="button"
        className="search-overlay__backdrop"
        aria-label="Close search"
        onClick={onClose}
      />
      <div className="search-modal">
        <div className="search-modal__input-wrap">
          <SearchIcon size={18} className="search-modal__icon" />
          <input
            ref={inputRef}
            type="text"
            className="search-modal__input"
            placeholder="Search pages, shipment IDs (SH001), or workflow threads…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
          />
          <button
            type="button"
            className="search-modal__close"
            aria-label="Close search"
            onClick={onClose}
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <div className="search-modal__body">
          {matchedPages.length > 0 && (
            <div className="search-group">
              <span className="search-group__label">Pages</span>
              {matchedPages.slice(0, q ? 8 : 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="search-item"
                  onClick={() => {
                    onNavigate(item.id)
                    onClose()
                  }}
                >
                  <span className="search-item__icon">
                    <NavIcon id={item.id} size={16} />
                  </span>
                  <span className="search-item__text">
                    <strong>{item.label}</strong>
                    <small>{item.hint}</small>
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchedRuns.length > 0 && (
            <div className="search-group">
              <span className="search-group__label">Workflow Runs</span>
              {matchedRuns.map((run) => (
                <button
                  key={run.thread_id}
                  type="button"
                  className="search-item"
                  onClick={() => {
                    onOpenThread?.(run.thread_id, 'agents')
                    onClose()
                  }}
                >
                  <span className="search-item__icon search-item__icon--orange">
                    <CpuIcon size={16} />
                  </span>
                  <span className="search-item__text">
                    <strong>{run.headline || run.thread_id}</strong>
                    <small className="mono">{run.thread_id}</small>
                  </span>
                  <StatusBadge status={run.status} />
                </button>
              ))}
            </div>
          )}

          {matchedShipments.length > 0 && (
            <div className="search-group">
              <span className="search-group__label">Shipments</span>
              {matchedShipments.map((s) => (
                <button
                  key={s.shipment_id}
                  type="button"
                  className="search-item"
                  onClick={() => {
                    onNavigate('shipments')
                    onClose()
                  }}
                >
                  <span className="search-item__icon search-item__icon--green">
                    <TruckIcon size={16} />
                  </span>
                  <span className="search-item__text">
                    <strong>
                      {s.shipment_id} · {s.origin} → {s.destination}
                    </strong>
                    <small>
                      {s.cargo_type || 'Cargo'} {s.carrier ? `· ${s.carrier}` : ''}
                    </small>
                  </span>
                </button>
              ))}
            </div>
          )}

          {loading && <p className="search-empty">Loading live shipments and runs…</p>}
          {empty && <p className="search-empty">No matches found for “{query}”.</p>}
        </div>

        <div className="search-modal__footer">
          <span>
            <kbd>↑↓</kbd> navigate · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  )
}
