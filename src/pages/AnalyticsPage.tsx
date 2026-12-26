import { Badge } from '../components/Badge'
import { PageHeader } from '../components/PageHeader'
import type { Ticket } from '../types'

interface AnalyticsPageProps {
  tickets: Ticket[]
}

export function AnalyticsPage({ tickets }: AnalyticsPageProps) {
  const total = tickets.length
  const resolved = tickets.filter((t) => t.status === 'Resolved').length
  const resolutionRate = total ? Math.round((resolved / total) * 100) : 0
  const highPriority = tickets.filter((t) => t.priority === 'High').length

  const countBy = (getter: (t: Ticket) => string) =>
    Object.entries(
      tickets.reduce<Record<string, number>>((acc, t) => {
        const key = getter(t)
        acc[key] = (acc[key] || 0) + 1
        return acc
      }, {})
    ).sort((a, b) => b[1] - a[1])

  const byCategory = countBy((t) => t.category)
  const byStatus = countBy((t) => t.status)
  const byChannel = countBy((t) => t.channel)
  const bySentiment = countBy((t) => t.sentiment)
  const topChannel = byChannel[0]

  return (
    <>
      <PageHeader
        eyebrow="WORKSPACE / INSIGHTS"
        title="Analytics"
        description="Real-time breakdown computed directly from persisted support tickets."
      />

      <div className="analytics-kpis">
        <div className="card">
          <span>Total volume</span>
          <strong>{total}</strong>
          <small>Persisted tickets</small>
        </div>
        <div className="card">
          <span>Resolution rate</span>
          <strong>{resolutionRate}%</strong>
          <small>
            {resolved} of {total} resolved
          </small>
        </div>
        <div className="card">
          <span>High priority</span>
          <strong>{highPriority}</strong>
          <small>Requires urgent attention</small>
        </div>
        <div className="card">
          <span>Top channel</span>
          <strong>{topChannel ? topChannel[0] : '—'}</strong>
          <small>
            {topChannel ? `${topChannel[1]} tickets` : 'No tickets yet'}
          </small>
        </div>
      </div>

      <div className="analytics-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Tickets by category</h2>
              <span>Distribution across support domains</span>
            </div>
          </div>
          {byCategory.length === 0 ? (
            <div className="empty-table">No ticket data available yet.</div>
          ) : (
            <div className="h-bars">
              {byCategory.map(([cat, count]) => (
                <div key={cat}>
                  <span>{cat}</span>
                  <div>
                    <i style={{ width: `${(count / total) * 100}%` }} />
                  </div>
                  <b>{count}</b>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2>Status & sentiment overview</h2>
              <span>Current queue health</span>
            </div>
          </div>
          {byStatus.length === 0 ? (
            <div className="empty-table">No ticket data available yet.</div>
          ) : (
            <>
              <div className="status-list">
                {byStatus.map(([status, count]) => (
                  <div key={status}>
                    <Badge kind={status}>{status}</Badge>
                    <div className="status-track">
                      <i style={{ width: `${(count / total) * 100}%` }} />
                    </div>
                    <b>{count}</b>
                  </div>
                ))}
              </div>
              <div className="sentiment-strip">
                {bySentiment.map(([sent, count]) => (
                  <div key={sent} className="sentiment-chip">
                    <Badge kind={sent}>{sent}</Badge>
                    <b>{count}</b>
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="sample-note">
            ⓘ Metrics above are computed from stored database records. Tagging
            currently uses DEMO keyword rules rather than a trained BERT model.
          </div>
        </section>
      </div>
    </>
  )
}
