import { Badge } from './Badge'
import type { Ticket } from '../types'

interface TicketTableProps {
  tickets: Ticket[]
  selectedId?: string | null
  onSelect: (ticket: Ticket) => void
  emptyMessage?: string
}

export function TicketTable({
  tickets,
  selectedId,
  onSelect,
  emptyMessage = 'No tickets match your current filters.',
}: TicketTableProps) {
  if (tickets.length === 0) {
    return (
      <div className="empty-table" role="status">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Ticket</th>
            <th scope="col">Customer</th>
            <th scope="col">Channel</th>
            <th scope="col">Category</th>
            <th scope="col">Priority</th>
            <th scope="col">Status</th>
            <th scope="col">Assigned team</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => {
            const isSelected = selectedId === ticket.id
            return (
              <tr
                key={ticket.id}
                className={isSelected ? 'row-selected' : ''}
                tabIndex={0}
                aria-label={`Open ticket ${ticket.id}: ${ticket.subject}`}
                onClick={() => onSelect(ticket)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelect(ticket)
                  }
                }}
              >
                <td>
                  <b className="ticket-id">{ticket.id}</b>
                  <strong>{ticket.subject}</strong>
                </td>
                <td>{ticket.customerName}</td>
                <td>
                  <span className="channel-pill">{ticket.channel}</span>
                </td>
                <td>{ticket.category}</td>
                <td>
                  <Badge kind={ticket.priority}>{ticket.priority}</Badge>
                </td>
                <td>
                  <Badge kind={ticket.status}>{ticket.status}</Badge>
                </td>
                <td>{ticket.assignedTeam}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
