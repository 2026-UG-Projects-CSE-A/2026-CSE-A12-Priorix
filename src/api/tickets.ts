import { apiRequest } from './client'
import type {
  Channel,
  Category,
  HealthStatus,
  MLPredictionResponse,
  Priority,
  Sentiment,
  Status,
  Ticket,
  TicketCreateInput,
  TicketUpdateInput,
} from '../types'

interface ApiTicket {
  ticket_id: string
  customer_name: string
  customer_email: string
  subject: string
  message: string
  channel: Channel
  category: Category
  priority: Priority
  sentiment: Sentiment
  status: Status
  assigned_team: string
  assigned_agent: string
  suggested_response: string
  analysis_explanation: string
  created_at: string
  updated_at: string
}

interface ApiTicketListResponse {
  items: ApiTicket[]
  total: number
}

interface ApiMLPrediction {
  predicted_category: Category
  predicted_priority: Priority
  predicted_sentiment: Sentiment
  suggested_team: string
  suggested_response: string
  confidence_scores: {
    category?: Record<string, number> | null
    priority?: Record<string, number> | null
    sentiment?: Record<string, number> | null
  } | null
  explanation: string
  model_name: string
  is_demo: boolean
}

function mapTicket(raw: ApiTicket): Ticket {
  return {
    id: raw.ticket_id,
    customerName: raw.customer_name,
    customerEmail: raw.customer_email,
    subject: raw.subject,
    message: raw.message,
    channel: raw.channel,
    category: raw.category,
    priority: raw.priority,
    sentiment: raw.sentiment,
    status: raw.status,
    assignedTeam: raw.assigned_team,
    assignedAgent: raw.assigned_agent,
    suggestedResponse: raw.suggested_response,
    analysisExplanation: raw.analysis_explanation,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  }
}

export async function checkHealth(): Promise<HealthStatus> {
  return apiRequest<HealthStatus>('/health')
}

export async function listTickets(filters?: {
  search?: string
  status?: string
  priority?: string
  category?: string
  channel?: string
}): Promise<Ticket[]> {
  const params = new URLSearchParams()
  if (filters?.search) params.set('search', filters.search)
  if (filters?.status) params.set('status', filters.status)
  if (filters?.priority) params.set('priority', filters.priority)
  if (filters?.category) params.set('category', filters.category)
  if (filters?.channel) params.set('channel', filters.channel)

  const query = params.toString()
  const res = await apiRequest<ApiTicketListResponse>(
    `/tickets${query ? `?${query}` : ''}`
  )
  return res.items.map(mapTicket)
}

export async function getTicket(ticketId: string): Promise<Ticket> {
  const raw = await apiRequest<ApiTicket>(
    `/tickets/${encodeURIComponent(ticketId)}`
  )
  return mapTicket(raw)
}

export async function createTicket(input: TicketCreateInput): Promise<Ticket> {
  const raw = await apiRequest<ApiTicket>('/tickets', {
    method: 'POST',
    body: JSON.stringify({
      customer_name: input.customerName,
      customer_email: input.customerEmail,
      subject: input.subject,
      message: input.message,
      channel: input.channel,
      category: input.category,
      priority: input.priority,
      sentiment: input.sentiment,
      assigned_team: input.assignedTeam,
      suggested_response: input.suggestedResponse,
    }),
  })
  return mapTicket(raw)
}

export async function updateTicket(
  ticketId: string,
  input: TicketUpdateInput
): Promise<Ticket> {
  const raw = await apiRequest<ApiTicket>(
    `/tickets/${encodeURIComponent(ticketId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        status: input.status,
        category: input.category,
        priority: input.priority,
        sentiment: input.sentiment,
        assigned_team: input.assignedTeam,
        assigned_agent: input.assignedAgent,
        suggested_response: input.suggestedResponse,
      }),
    }
  )
  return mapTicket(raw)
}

export async function analyzeTicketPreview(
  subject: string,
  message: string
): Promise<MLPredictionResponse> {
  const raw = await apiRequest<ApiMLPrediction>('/tickets/analyze', {
    method: 'POST',
    body: JSON.stringify({ subject, message }),
  })
  return {
    predictedCategory: raw.predicted_category,
    predictedPriority: raw.predicted_priority,
    predictedSentiment: raw.predicted_sentiment,
    suggestedTeam: raw.suggested_team,
    suggestedResponse: raw.suggested_response,
    confidenceScores: raw.confidence_scores,
    explanation: raw.explanation,
    modelName: raw.model_name,
    isDemo: raw.is_demo,
  }
}
