import { useState } from 'react'
import { analyzeTicketPreview } from '../api/tickets'
import { Badge } from '../components/Badge'
import { PageHeader } from '../components/PageHeader'
import { analyzeTicket as localDemoAnalyze } from '../simulation'
import {
  CATEGORIES,
  CHANNELS,
  type Category,
  type Channel,
  type MLPredictionResponse,
  type TicketCreateInput,
} from '../types'

interface CreateTicketPageProps {
  submitting: boolean
  submitError: string | null
  onSubmitTicket: (input: TicketCreateInput) => Promise<void>
}

export function CreateTicketPage({
  submitting,
  submitError,
  onSubmitTicket,
}: CreateTicketPageProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [channel, setChannel] = useState<Channel>('Email')
  const [categoryOverride, setCategoryOverride] = useState<string>('Auto-detect')

  const [analyzing, setAnalyzing] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [preview, setPreview] = useState<MLPredictionResponse | null>(null)
  const [draftResponse, setDraftResponse] = useState('')

  const validate = (): boolean => {
    if (name.trim().length < 2) {
      setFormError('Please enter the customer name (at least 2 characters).')
      return false
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid customer email address.')
      return false
    }
    if (subject.trim().length < 3) {
      setFormError('Please enter a subject (at least 3 characters).')
      return false
    }
    if (message.trim().length < 5) {
      setFormError('Please describe the issue (at least 5 characters).')
      return false
    }
    setFormError(null)
    return true
  }

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setAnalyzing(true)
    try {
      const result = await analyzeTicketPreview(subject.trim(), message.trim())
      setPreview(result)
      setDraftResponse(result.suggestedResponse)
    } catch {
      const fallback = localDemoAnalyze(subject.trim(), message.trim())
      setPreview({
        predictedCategory: fallback.category,
        predictedPriority: fallback.priority,
        predictedSentiment: fallback.sentiment,
        suggestedTeam: fallback.assignedTeam,
        suggestedResponse: fallback.suggestedResponse,
        confidenceScores: null,
        explanation: `[DEMO · Offline fallback] ${fallback.analysisExplanation}`,
        modelName: 'demo-keyword-rules-local',
        isDemo: true,
      })
      setDraftResponse(fallback.suggestedResponse)
    } finally {
      setAnalyzing(false)
    }
  }

  const handleSave = async () => {
    if (!validate()) return
    await onSubmitTicket({
      customerName: name.trim(),
      customerEmail: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
      channel,
      category:
        categoryOverride !== 'Auto-detect'
          ? (categoryOverride as Category)
          : preview?.predictedCategory,
      priority: preview?.predictedPriority,
      sentiment: preview?.predictedSentiment,
      assignedTeam: preview?.suggestedTeam,
      suggestedResponse: draftResponse || preview?.suggestedResponse,
    })
  }

  const handleReset = () => {
    setName('')
    setEmail('')
    setSubject('')
    setMessage('')
    setChannel('Email')
    setCategoryOverride('Auto-detect')
    setPreview(null)
    setDraftResponse('')
    setFormError(null)
  }

  return (
    <>
      <PageHeader
        eyebrow="WORKSPACE / NEW REQUEST"
        title="Create ticket"
        description="Submit a customer request to PostgreSQL with optional DEMO rule-based triage preview."
      />

      <div className="create-layout">
        <section className="card form-card">
          <div className="card-head">
            <div>
              <h2>Ticket details</h2>
              <span>Required fields are marked with an asterisk (*).</span>
            </div>
            <span className="step">{preview ? '02 / 02' : '01 / 02'}</span>
          </div>

          <form onSubmit={handleAnalyze} noValidate>
            <div className="form-grid">
              <label>
                Customer name *
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maya Iyer"
                  required
                />
              </label>

              <label>
                Customer email *
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                />
              </label>

              <label className="wide">
                Subject *
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Summarize the customer issue"
                  required
                />
              </label>

              <label className="wide">
                Message description *
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe the customer’s request in detail..."
                  required
                />
              </label>

              <label>
                Source channel
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as Channel)}
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Category override
                <select
                  value={categoryOverride}
                  onChange={(e) => setCategoryOverride(e.target.value)}
                >
                  <option value="Auto-detect">Auto-detect (DEMO rules)</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {(formError || submitError) && (
              <div className="inline-error" role="alert">
                {formError || submitError}
              </div>
            )}

            <div className="form-actions">
              <button
                type="button"
                className="secondary"
                onClick={handleReset}
                disabled={analyzing || submitting}
              >
                Reset form
              </button>
              <button
                type="submit"
                className="secondary"
                disabled={analyzing || submitting}
              >
                {analyzing ? 'Running DEMO preview…' : '✦ Preview DEMO analysis'}
              </button>
              <button
                type="button"
                className="primary"
                disabled={submitting || analyzing}
                onClick={handleSave}
              >
                {submitting ? 'Saving to PostgreSQL…' : 'Create & save ticket'}
              </button>
            </div>
          </form>
        </section>

        {preview ? (
          <section className="card analysis-card" aria-live="polite">
            <div className="analysis-kicker">
              ✓ DEMO preview ready · <small>{preview.modelName}</small>
            </div>
            <h2>Suggested routing</h2>
            <p className="muted">
              Deterministic keyword rules classified this request. Confidence
              scores are omitted until trained BERT inference is connected.
            </p>

            <div className="result-grid">
              <div>
                <span>Predicted category</span>
                <b>
                  {categoryOverride !== 'Auto-detect'
                    ? categoryOverride
                    : preview.predictedCategory}
                </b>
              </div>
              <div>
                <span>Predicted priority</span>
                <Badge kind={preview.predictedPriority}>
                  {preview.predictedPriority}
                </Badge>
              </div>
              <div>
                <span>Predicted sentiment</span>
                <Badge kind={preview.predictedSentiment}>
                  {preview.predictedSentiment}
                </Badge>
              </div>
              <div>
                <span>Suggested team</span>
                <b>{preview.suggestedTeam}</b>
              </div>
            </div>

            <div className="ai-note">
              <b>✦ Explanation (DEMO)</b>
              <p>{preview.explanation}</p>
            </div>

            <label className="response-label" htmlFor="create-draft-response">
              Suggested response <small>Editable draft</small>
            </label>
            <textarea
              id="create-draft-response"
              value={draftResponse}
              onChange={(e) => setDraftResponse(e.target.value)}
            />

            <button
              type="button"
              className="primary full"
              disabled={submitting}
              onClick={handleSave}
            >
              {submitting ? 'Saving to PostgreSQL…' : 'Save ticket to database'}
            </button>
          </section>
        ) : (
          <section className="card workflow-hint">
            <div className="empty-art" aria-hidden="true">
              ✦
            </div>
            <h2>Ready for triage</h2>
            <p>
              Preview the DEMO keyword classification before saving, or submit
              directly to persist the ticket in PostgreSQL via FastAPI.
            </p>
            <div className="mini-steps">
              <span>01 Validate</span>
              <span>02 DEMO Classify</span>
              <span>03 Persist</span>
            </div>
          </section>
        )}
      </div>
    </>
  )
}
