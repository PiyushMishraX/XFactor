import { useCallback, useEffect, useState } from 'react'

import AgentActivity from './pages/AgentActivity'
import ApprovalCenter from './pages/ApprovalCenter'
import AuditHistory from './pages/AuditHistory'
import DisruptionMonitoring from './pages/DisruptionMonitoring'
import InventoryManagement from './pages/InventoryManagement'
import Overview from './pages/Overview'
import ScenarioComparison from './pages/ScenarioComparison'
import ShipmentManagement from './pages/ShipmentManagement'
import ScrollToTop from './components/ScrollToTop'
import { ToastProvider } from './components/Toast'
import { useHealthCheck } from './hooks/useHealthCheck'
import AppLayout from './layouts/AppLayout'

const PAGES = [
  { id: 'overview', label: 'Overview', hint: 'Control-tower posture and latest runs' },
  { id: 'disruptions', label: 'Disruption Monitoring', hint: 'Assessed events and exposure' },
  { id: 'agents', label: 'Agent Activity', hint: 'Live supervisor and agent execution' },
  { id: 'scenarios', label: 'Scenario Comparison', hint: 'Alternatives scored deterministically' },
  { id: 'approvals', label: 'Approval Center', hint: 'Human decisions and execution reports' },
  { id: 'shipments', label: 'Shipment Management', hint: 'Lanes, carriers and disruption intake' },
  { id: 'inventory', label: 'Inventory Management', hint: 'Plant positions and rebalancing' },
  { id: 'audit', label: 'Audit History', hint: 'Decisions, validations and replanning' },
]

const VALID_IDS = new Set(PAGES.map((p) => p.id))

function readHashPage() {
  const hash = window.location.hash.replace(/^#/, '').trim().toLowerCase()
  return VALID_IDS.has(hash) ? hash : 'overview'
}

export default function App() {
  const [page, setPage] = useState(readHashPage)
  const [activeThread, setActiveThread] = useState('')
  const health = useHealthCheck()

  const navigate = useCallback((nextId) => {
    const safeId = VALID_IDS.has(nextId) ? nextId : 'overview'
    setPage(safeId)
    if (window.location.hash !== `#${safeId}`) {
      window.history.pushState(null, '', `#${safeId}`)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Keep browser Back/Forward buttons synced with page state
  useEffect(() => {
    function onHashChange() {
      setPage(readHashPage())
    }
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('popstate', onHashChange)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('popstate', onHashChange)
    }
  }, [])

  function openThread(threadId, target = 'agents') {
    setActiveThread(threadId)
    navigate(target)
  }

  const shared = {
    activeThread,
    onSelectThread: setActiveThread,
    onOpenThread: openThread,
    onNavigate: navigate,
  }

  return (
    <ToastProvider>
      <AppLayout
        pages={PAGES}
        page={page}
        onNavigate={navigate}
        onOpenThread={openThread}
        health={health}
      >
        {page === 'overview' && <Overview {...shared} />}
        {page === 'disruptions' && <DisruptionMonitoring {...shared} />}
        {page === 'agents' && <AgentActivity {...shared} />}
        {page === 'scenarios' && <ScenarioComparison {...shared} />}
        {page === 'approvals' && <ApprovalCenter {...shared} />}
        {page === 'shipments' && <ShipmentManagement {...shared} />}
        {page === 'inventory' && <InventoryManagement {...shared} />}
        {page === 'audit' && <AuditHistory {...shared} />}
      </AppLayout>
      <ScrollToTop />
    </ToastProvider>
  )
}
