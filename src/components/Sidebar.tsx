import type { Page } from '../types'

interface SidebarProps {
  page: Page
  openCount: number
  apiOnline: boolean | null
  mobileOpen: boolean
  onCloseMobile: () => void
  onNavigate: (page: Page) => void
}

const NAV_ITEMS: { key: Page; label: string; icon: string }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: '▦' },
  { key: 'inbox', label: 'Ticket Inbox', icon: '▤' },
  { key: 'create', label: 'Create Ticket', icon: '＋' },
  { key: 'analytics', label: 'Analytics', icon: '◒' },
  { key: 'workflow', label: 'Workflow / About', icon: '⌘' },
]

export function Sidebar({
  page,
  openCount,
  apiOnline,
  mobileOpen,
  onCloseMobile,
  onNavigate,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            P
          </div>
          <div>
            <strong>PRIORIX</strong>
            <span>support intelligence</span>
          </div>
          <button
            type="button"
            className="mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        <div className="demo" title="ML predictions currently use DEMO keyword rules">
          <span
            className={`live-dot ${apiOnline === false ? 'dot-offline' : ''}`}
          />
          {apiOnline === true
            ? 'API CONNECTED'
            : apiOnline === false
              ? 'API OFFLINE'
              : 'CONNECTING...'}
          <small>DEMO ML</small>
        </div>

        <nav>
          {NAV_ITEMS.map((item) => {
            const active = page === item.key
            return (
              <button
                key={item.key}
                type="button"
                className={active ? 'nav-active' : ''}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  onNavigate(item.key)
                  onCloseMobile()
                }}
              >
                <span className="nav-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
                {item.key === 'inbox' && <em>{openCount}</em>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="avatar" aria-hidden="true">
            AR
          </div>
          <div>
            <strong>Alex Rivera</strong>
            <span>Support lead</span>
          </div>
        </div>
      </aside>
    </>
  )
}
