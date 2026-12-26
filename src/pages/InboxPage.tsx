import { useMemo, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { TicketDetailPanel } from '../components/TicketDetailPanel'
import { TicketTable } from '../components/TicketTable'
import {
  CATEGORIES,
  CHANNELS,
  PRIORITIES,
  STATUSES,
  type Ticket,
  type TicketUpdateInput,
} from '../types'

interface InboxPageProps {
  tickets: Ticket[]
  loading: boolean
  search: string
  onSearchChange: (value: string) => void
  initialPriorityFilter?: string
  selected: Ticket | null
  saving: boolean
  saveError: string | null
  onSelect: (ticket: Ticket | null) => void
  onSave: (ticketId: string, updates: TicketUpdateInput) => Promise<void>
  onCreateClick: () => void
  onRefresh: () => void
}

export function InboxPage({
  tickets,
  loading,
  search,
  onSearchChange,
  initialPriorityFilter = 'All priorities',
  selected,
  saving,
  saveError,
  onSelect,
  onSave,
  onCreateClick,
  onRefresh,
}: InboxPageProps) {
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [priorityFilter, setPriorityFilter] = useState(
    initialPriorityFilter || 'All priorities'
  )
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [channelFilter, setChannelFilter] = useState('All channels')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tickets.filter((t) => {
      const matchesSearch =
        !q ||
        [t.id, t.subject, t.customerName, t.customerEmail, t.category]
          .join(' ')
          .toLowerCase()
          .includes(q)
      const matchesStatus =
        statusFilter === 'All statuses' || t.status === statusFilter
      const matchesPriority =
        priorityFilter === 'All priorities' || t.priority === priorityFilter
      const matchesCategory =
        categoryFilter === 'All categories' || t.category === categoryFilter
      const matchesChannel =
        channelFilter === 'All channels' || t.channel === channelFilter

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory &&
        matchesChannel
      )
    })
  }, [
    tickets,
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    channelFilter,
  ])

  const hasFilters =
    Boolean(search) ||
    statusFilter !== 'All statuses' ||
    priorityFilter !== 'All priorities' ||
    categoryFilter !== 'All categories' ||
    channelFilter !== 'All channels'

  const resetFilters = () => {
    onSearchChange('')
    setStatusFilter('All statuses')
    setPriorityFilter('All priorities')
    setCategoryFilter('All categories')
    setChannelFilter('All channels')
  }

  return (
    <>
      <PageHeader
        eyebrow="WORKSPACE / INBOX"
        title="Ticket inbox"
        description="Review, triage, and update customer support requests stored in PostgreSQL."
        action={
          <div className="action-row">
            <button
              type="button"
              className="secondary"
              onClick={onRefresh}
              disabled={loading}
            >
              {loading ? 'Refreshing…' : '↻ Refresh'}
            </button>
            <button type="button" className="primary" onClick={onCreateClick}>
              ＋ New ticket
            </button>
          </div>
        }
      />

      <div className="inbox-toolbar">
        <div className="big-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            aria-label="Search tickets"
            placeholder="Search by ticket ID, subject, customer, or email"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option>All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option>All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option>All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by channel"
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
        >
          <option>All channels</option>
          {CHANNELS.map((ch) => (
            <option key={ch} value={ch}>
              {ch}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button type="button" className="filter-btn" onClick={resetFilters}>
            Clear
          </button>
        )}
      </div>

      <div className={`inbox-layout ${selected ? '' : 'inbox-single'}`}>
        <section className="card inbox-card">
          <div className="card-head">
            <div>
              <h2>
                {filtered.length} {filtered.length === 1 ? 'ticket' : 'tickets'}
              </h2>
              <span>
                {loading
                  ? 'Loading tickets from backend…'
                  : 'Click any row to inspect and update status'}
              </span>
            </div>
          </div>
          <TicketTable
            tickets={filtered}
            selectedId={selected?.id}
            onSelect={(t) => onSelect(t)}
          />
        </section>

        {selected && (
          <TicketDetailPanel
            ticket={selected}
            saving={saving}
            errorMessage={saveError}
            onSave={onSave}
            onClose={() => onSelect(null)}
          />
        )}
      </div>
    </>
  )
}
