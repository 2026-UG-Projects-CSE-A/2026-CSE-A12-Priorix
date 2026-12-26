export const CATEGORIES = [
  'Payment Issue',
  'Refund Request',
  'Account Access',
  'Technical Issue',
  'Order / Delivery',
  'Product Inquiry',
  'Billing',
  'General Inquiry',
] as const

export const PRIORITIES = ['High', 'Medium', 'Low'] as const
export const STATUSES = ['New', 'Open', 'In Progress', 'Resolved'] as const
export const SENTIMENTS = ['Positive', 'Neutral', 'Frustrated'] as const
export const CHANNELS = ['Email', 'Chat', 'Web Form', 'SMS'] as const
export const TEAMS = [
  'Customer Care',
  'Payments',
  'Account Care',
  'Product Support',
  'Logistics',
  'Billing',
] as const

export type Category = (typeof CATEGORIES)[number]
export type Priority = (typeof PRIORITIES)[number]
export type Status = (typeof STATUSES)[number]
export type Sentiment = (typeof SENTIMENTS)[number]
export type Channel = (typeof CHANNELS)[number]
export type Page = 'dashboard' | 'inbox' | 'create' | 'analytics' | 'workflow'

export interface Ticket {
  id: string
  subject: string
  customerName: string
  customerEmail: string
  message: string
  channel: Channel
  category: Category
  priority: Priority
  sentiment: Sentiment
  status: Status
  assignedTeam: string
  assignedAgent: string
  createdAt: string
  updatedAt: string
  suggestedResponse: string
  analysisExplanation: string
}

export interface TicketCreateInput {
  customerName: string
  customerEmail: string
  subject: string
  message: string
  channel: Channel
  category?: Category
  priority?: Priority
  sentiment?: Sentiment
  assignedTeam?: string
  suggestedResponse?: string
}

export interface TicketUpdateInput {
  status?: Status
  category?: Category
  priority?: Priority
  sentiment?: Sentiment
  assignedTeam?: string
  assignedAgent?: string
  suggestedResponse?: string
}

export interface MLPredictionResponse {
  predictedCategory: Category
  predictedPriority: Priority
  predictedSentiment: Sentiment
  suggestedTeam: string
  suggestedResponse: string
  confidenceScores: {
    category?: Record<string, number> | null
    priority?: Record<string, number> | null
    sentiment?: Record<string, number> | null
  } | null
  explanation: string
  modelName: string
  isDemo: boolean
}

export interface HealthStatus {
  status: string
  service: string
  version: string
  environment?: string
  database: string
  ml_mode: string
}
