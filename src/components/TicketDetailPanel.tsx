import { useEffect, useState } from 'react'
import { Badge } from './Badge'
import {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  TEAMS,
  type Category,
  type Priority,
  type Status,
  type Ticket,
  type TicketUpdateInput,
} from '../types'

interface TicketDetailPanelProps {
  ticket: Ticket
  saving: boolean
  errorMessage?: string | null
  onSave: (ticketId: string, updates: TicketUpdateInput) => Promise<void>
  onClose: () => void
}

function formatDateTime(iso: string): string {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return iso
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function TicketDetailPanel({
  ticket,
  saving,
  errorMessage,
  onSave,
  onClose,
}: TicketDetailPanelProps) {
  const [status, setStatus] = useState<Status>(ticket.status)
  const [category, setCategory] = useState<Category>(ticket.category)
  const [priority, setPriority] = useState<Priority>(ticket.priority)
  const [assignedTeam, setAssignedTeam] = useState<string>(ticket.assignedTeam)
  const [suggestedResponse, setSuggestedResponse] = useState<string>(
    ticket.suggestedResponse
  )

  useEffect(() => {
    setStatus(ticket.status)
    setCategory(ticket.category)
    setPriority(ticket.priority)
    setAssignedTeam(ticket.assignedTeam)
    setSuggestedResponse(ticket.suggestedResponse)
  }, [ticket])

  const initials = ticket.customerName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSave(ticket.id, {
      status,
      category,
      priority,
      assignedTeam,
      suggestedResponse,
    })
  }

  return (
    <aside className="detail card" aria-label={`Ticket ${ticket.id} details`}>
      <div className="detail-head">
        <button type="button" className="back" onClick={onClose}>
          ← Close panel
        </button>
        <span className="channel-pill">{ticket.channel}</span>
      </div>

      <div className="detail-id">
        <span className="ticket-id">{ticket.id}</span>
        <Badge kind={ticket.status}>{ticket.status}</Badge>
        <Badge kind={ticket.sentiment}>{ticket.sentiment}</Badge>
      </div>

      <h2>{ticket.subject}</h2>

      <div className="customer">
        <div className="avatar" aria-hidden="true">
          {initials || 'CU'}
        </div>
        <div>
          <b>{ticket.customerName}</b>
          <span>{ticket.customerEmail}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="detail-meta">
          <div>
            <label htmlFor="detail-status">Status</label>
            <select
              id="detail-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="detail-priority">Priority</label>
            <select
              id="detail-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="detail-category">Category</label>
            <select
              id="detail-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="detail-team">Assigned team</label>
            <select
              id="detail-team"
              value={assignedTeam}
              onChange={(e) => setAssignedTeam(e.target.value)}
            >
              {!TEAMS.includes(assignedTeam as (typeof TEAMS)[number]) && (
                <option value={assignedTeam}>{assignedTeam}</option>
              )}
              {TEAMS.map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="message">
          <span>Customer message</span>
          <p>{ticket.message}</p>
        </div>

        <div className="ai-note">
          <b>✦ DEMO classification note</b>
          <p>
            {ticket.analysisExplanation ||
              'Classified using DEMO keyword rules (not a trained BERT model).'}
          </p>
        </div>

        <label className="response-label" htmlFor="detail-response">
          Suggested response <small>Draft · editable</small>
        </label>
        <textarea
          id="detail-response"
          value={suggestedResponse}
          onChange={(e) => setSuggestedResponse(e.target.value)}
        />

        <div className="detail-timestamps">
          <span>Created: {formatDateTime(ticket.createdAt)}</span>
          <span>Updated: {formatDateTime(ticket.updatedAt)}</span>
        </div>

        {errorMessage && (
          <div className="inline-error" role="alert">
            {errorMessage}
          </div>
        )}

        <button type="submit" className="primary full" disabled={saving}>
          {saving ? 'Saving changes…' : 'Save changes'}
        </button>
      </form>
    </aside>
  )
}
