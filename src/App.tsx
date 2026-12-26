import { useCallback, useEffect, useMemo, useState } from 'react'
import { ApiError } from './api/client'
import {
  checkHealth,
  createTicket,
  listTickets,
  updateTicket,
} from './api/tickets'
import { Sidebar } from './components/Sidebar'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { CreateTicketPage } from './pages/CreateTicketPage'
import { DashboardPage } from './pages/DashboardPage'
import { InboxPage } from './pages/InboxPage'
import { WorkflowPage } from './pages/WorkflowPage'
import type {
  Page,
  Ticket,
  TicketCreateInput,
  TicketUpdateInput,
} from './types'

const PAGE_LABELS: Record<Page, string> = {
  dashboard: 'Dashboard',
  inbox: 'Ticket Inbox',
  create: 'Create Ticket',
  analytics: 'Analytics',
  workflow: 'Workflow / About',
}

export function App() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [apiOnline, setApiOnline] = useState<boolean | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [page, setPage] = useState<Page>('dashboard')
  const [selected, setSelected] = useState<Ticket | null>(null)
  const [search, setSearch] = useState('')
  const [inboxPriorityFilter, setInboxPriorityFilter] = useState<string>('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [savingDetail, setSavingDetail] = useState(false)
  const [saveDetailError, setSaveDetailError] = useState<string | null>(null)
  const [toast, setToast] = useState<string>('')

  const loadWorkspace = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      await checkHealth()
      setApiOnline(true)
      const items = await listTickets()
      setTickets(items)
      setSelected((prev) =>
        prev ? items.find((t) => t.id === prev.id) || null : null
      )
    } catch (err) {
      setApiOnline(false)
      const message =
        err instanceof ApiError
          ? err.message
          : 'Failed to load tickets from the Priorix backend.'
      setLoadError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadWorkspace()
  }, [loadWorkspace])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  const openCount = useMemo(
    () => tickets.filter((t) => t.status !== 'Resolved').length,
    [tickets]
  )

  const handleCreateTicket = async (input: TicketCreateInput) => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      const created = await createTicket(input)
      setTickets((prev) => [created, ...prev])
      setSelected(created)
      setPage('inbox')
      setApiOnline(true)
      setToast(`Ticket ${created.id} saved to PostgreSQL`)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to save ticket. Please try again.'
      setSubmitError(message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateTicket = async (
    ticketId: string,
    updates: TicketUpdateInput
  ) => {
    setSavingDetail(true)
    setSaveDetailError(null)
    try {
      const updated = await updateTicket(ticketId, updates)
      setTickets((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t))
      )
      setSelected(updated)
      setToast(`Ticket ${updated.id} updated`)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to save ticket changes.'
      setSaveDetailError(message)
    } finally {
      setSavingDetail(false)
    }
  }

  const handleOpenTicket = (ticket: Ticket) => {
    setSaveDetailError(null)
    setSelected(ticket)
    setPage('inbox')
  }

  return (
    <div className="app">
      <Sidebar
        page={page}
        openCount={openCount}
        apiOnline={apiOnline}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={(nextPage) => {
          setPage(nextPage)
          setSelected(null)
          setSubmitError(null)
          setSaveDetailError(null)
        }}
      />

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              ☰
            </button>
            <div className="crumb">
              Workspace <span>/</span> <b>{PAGE_LABELS[page]}</b>
            </div>
          </div>

          <div className="top-actions">
            <div className="mini-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                aria-label="Quick search tickets"
                placeholder="Search tickets..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  if (page !== 'inbox') setPage('inbox')
                }}
              />
            </div>
            <div className="avatar small" aria-hidden="true">
              AR
            </div>
          </div>
        </header>

        <div className="content">
          {loadError && (
            <div className="api-banner" role="alert">
              <div>
                <strong>Backend connection issue:</strong> {loadError}
              </div>
              <button
                type="button"
                className="secondary"
                onClick={() => void loadWorkspace()}
              >
                Retry connection
              </button>
            </div>
          )}

          {page === 'dashboard' && (
            <DashboardPage
              tickets={tickets}
              loading={loading}
              onOpenTicket={handleOpenTicket}
              onGoCreate={() => setPage('create')}
              onGoInbox={(priority) => {
                setInboxPriorityFilter(priority || '')
                setPage('inbox')
              }}
            />
          )}

          {page === 'inbox' && (
            <InboxPage
              tickets={tickets}
              loading={loading}
              search={search}
              onSearchChange={setSearch}
              initialPriorityFilter={inboxPriorityFilter}
              selected={selected}
              saving={savingDetail}
              saveError={saveDetailError}
              onSelect={(t) => {
                setSaveDetailError(null)
                setSelected(t)
              }}
              onSave={handleUpdateTicket}
              onCreateClick={() => setPage('create')}
              onRefresh={() => void loadWorkspace()}
            />
          )}

          {page === 'create' && (
            <CreateTicketPage
              submitting={submitting}
              submitError={submitError}
              onSubmitTicket={handleCreateTicket}
            />
          )}

          {page === 'analytics' && <AnalyticsPage tickets={tickets} />}

          {page === 'workflow' && <WorkflowPage />}
        </div>
      </main>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          ✓ {toast}
        </div>
      )}
    </div>
  )
}
