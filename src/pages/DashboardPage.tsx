import { PageHeader } from '../components/PageHeader'
import { TicketTable } from '../components/TicketTable'
import type { Ticket } from '../types'

interface DashboardPageProps {
  tickets: Ticket[]
  loading: boolean
  onOpenTicket: (ticket: Ticket) => void
  onGoCreate: () => void
  onGoInbox: (priorityFilter?: string) => void
}

export function DashboardPage({
  tickets,
  loading,
  onOpenTicket,
  onGoCreate,
  onGoInbox,
}: DashboardPageProps) {
  const total = tickets.length
  const openCount = tickets.filter((t) => t.status !== 'Resolved').length
  const highCount = tickets.filter((t) => t.priority === 'High').length
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length
  const mediumCount = tickets.filter((t) => t.priority === 'Medium').length
  const lowCount = tickets.filter((t) => t.priority === 'Low').length

  const highPct = total ? Math.round((highCount / total) * 100) : 0
  const mediumPct = total ? Math.round((mediumCount / total) * 100) : 0
  const donutGradient = total
    ? `conic-gradient(#e2525e 0 ${highPct}%, #e8ad3d ${highPct}% ${highPct + mediumPct}%, #5e86f3 ${highPct + mediumPct}% 100%)`
    : 'conic-gradient(#e6eaf0 0 100%)'

  // Group tickets by category for the live volume chart
  const categoryCounts = Object.entries(
    tickets.reduce<Record<string, number>>((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + 1
      return acc
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)

  const maxCat = Math.max(1, ...categoryCounts.map(([, v]) => v))

  const todayLabel = new Date()
    .toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    .toUpperCase()

  return (
    <>
      <PageHeader
        eyebrow={todayLabel}
        title="Good morning, Alex"
        description="Live overview of customer support requests persisted in PostgreSQL."
        action={
          <button type="button" className="primary" onClick={onGoCreate}>
            ＋ Create ticket
          </button>
        }
      />

      <div className="kpis">
        {[
          {
            key: 'total',
            label: 'Total tickets',
            sub: 'Persisted in database',
            value: total,
            color: 'blue',
            filter: '',
          },
          {
            key: 'open',
            label: 'Open tickets',
            sub: 'Needs attention',
            value: openCount,
            color: 'amber',
            filter: '',
          },
          {
            key: 'high',
            label: 'High priority',
            sub: 'Requires urgent action',
            value: highCount,
            color: 'red',
            filter: 'High',
          },
          {
            key: 'resolved',
            label: 'Resolved',
            sub: 'Closed requests',
            value: resolvedCount,
            color: 'green',
            filter: '',
          },
        ].map((kpi) => (
          <button
            type="button"
            className="kpi"
            key={kpi.key}
            onClick={() => onGoInbox(kpi.filter)}
          >
            <div className="kpi-top">
              <span>{kpi.label}</span>
              <span className={`kpi-dot ${kpi.color}`} />
            </div>
            <strong>{loading ? '—' : kpi.value}</strong>
            <small>
              {kpi.sub} <span>↗</span>
            </small>
          </button>
        ))}
      </div>

      <div className="dash-grid">
        <section className="card trend">
          <div className="card-head">
            <div>
              <h2>Volume by category</h2>
              <span>Top active categories in queue</span>
            </div>
            <span className="pill-tag">Live DB</span>
          </div>
          {categoryCounts.length === 0 ? (
            <div className="empty-chart">
              {loading
                ? 'Loading queue metrics…'
                : 'Create your first ticket to populate category volume.'}
            </div>
          ) : (
            <div className="chart">
              <div className="axis">
                <span>{maxCat}</span>
                <span>{Math.ceil(maxCat / 2)}</span>
                <span>0</span>
              </div>
              <div className="bars">
                {categoryCounts.map(([cat, count]) => (
                  <div className="bar-col" key={cat} title={`${cat}: ${count}`}>
                    <div
                      className="bar"
                      style={{ height: `${Math.max(12, (count / maxCat) * 140)}px` }}
                    >
                      <i />
                    </div>
                    <span>{cat.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="card distribution">
          <div className="card-head">
            <div>
              <h2>Priority distribution</h2>
              <span>Based on persisted tickets</span>
            </div>
          </div>
          <div className="donut-wrap">
            <div className="donut" style={{ background: donutGradient }}>
              <div>
                <b>{total}</b>
                <span>Total</span>
              </div>
            </div>
            <div className="legend">
              <p>
                <i className="high-dot" /> High <b>{highCount}</b>
              </p>
              <p>
                <i className="medium-dot" /> Medium <b>{mediumCount}</b>
              </p>
              <p>
                <i className="low-dot" /> Low <b>{lowCount}</b>
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="bottom-grid">
        <section className="card recent">
          <div className="card-head">
            <div>
              <h2>Recent tickets</h2>
              <span>Latest requests from your workspace</span>
            </div>
            <button
              type="button"
              className="text-btn"
              onClick={() => onGoInbox('')}
            >
              View all →
            </button>
          </div>
          <TicketTable
            tickets={tickets.slice(0, 5)}
            onSelect={onOpenTicket}
            emptyMessage="No tickets yet. Create a ticket to get started."
          />
        </section>

        <section className="card activity">
          <div className="card-head">
            <div>
              <h2>Recent activity</h2>
              <span>Latest ticket updates</span>
            </div>
          </div>
          {tickets.length === 0 ? (
            <div className="empty-table">No activity recorded yet.</div>
          ) : (
            tickets.slice(0, 4).map((t) => (
              <div className="activity-row" key={t.id}>
                <div
                  className={`activity-icon ${
                    t.status === 'Resolved'
                      ? 'green'
                      : t.priority === 'High'
                        ? 'amber'
                        : 'blue'
                  }`}
                >
                  {t.status === 'Resolved' ? '✓' : '✦'}
                </div>
                <div>
                  <b>
                    {t.id} · {t.status}
                  </b>
                  <span>
                    {t.category} · routed to {t.assignedTeam}
                  </span>
                </div>
                <time>{t.channel}</time>
              </div>
            ))
          )}
        </section>
      </div>
    </>
  )
}
