import { PageHeader } from '../components/PageHeader'

const WORKFLOW_STEPS = [
  ['01', 'Multi-channel input', 'Email, chat, web form, and SMS'],
  ['02', 'API validation', 'FastAPI + Pydantic schema checks'],
  ['03', 'PostgreSQL storage', 'SQLAlchemy + Alembic persistence'],
  ['04', 'ML service contract', 'Clean classifier interface (DEMO active)'],
  ['05', 'BERT classification', 'Planned Milestone: category prediction'],
  ['06', 'Priority & sentiment', 'Planned Milestone: urgency & tone'],
  ['07', 'Smart routing', 'Team assignment & editable draft'],
]

export function WorkflowPage() {
  return (
    <>
      <PageHeader
        eyebrow="ABOUT PRIORIX · MILESTONE 01"
        title="From message to next best action"
        description="Core foundation architecture connecting React, FastAPI, and PostgreSQL."
      />

      <section className="card workflow-card">
        <div className="workflow-intro">
          <div>
            <span className="eyebrow">ARCHITECTURE PIPELINE</span>
            <h2>One workspace for every signal.</h2>
          </div>
          <p>
            Milestone 01 establishes persistent ticket storage in PostgreSQL via
            FastAPI and Alembic, along with a clean ML service interface.
            Classification currently runs in transparent <strong>DEMO</strong>{' '}
            keyword-rule mode until fine-tuned BERT models are integrated.
          </p>
        </div>

        <div className="workflow-steps">
          {WORKFLOW_STEPS.map(([num, title, desc], idx) => (
            <div className="workflow-step" key={num}>
              <div className="step-number">{num}</div>
              <h3>{title}</h3>
              <p>{desc}</p>
              {idx < WORKFLOW_STEPS.length - 1 && (
                <span className="connector" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="about-grid">
        <div className="card">
          <span className="eyebrow">IMPLEMENTED IN MILESTONE 01</span>
          <h2>Full-stack persistence & ML contract.</h2>
          <p>
            Tickets created in the React UI are validated by FastAPI, stored in
            PostgreSQL, queried in the inbox, and updated in real time. The ML
            prediction schema is ready for category, priority, sentiment,
            confidence scores, and explanations without fabricating metrics.
          </p>
        </div>
        <div className="card">
          <span className="eyebrow">ENGINEERING PRINCIPLES</span>
          <div className="principles">
            <span>◈ Honest DEMO boundaries until BERT is trained</span>
            <span>◈ Modular React components and FastAPI services</span>
            <span>◈ Environment-driven config with zero hardcoded secrets</span>
          </div>
        </div>
      </div>
    </>
  )
}
