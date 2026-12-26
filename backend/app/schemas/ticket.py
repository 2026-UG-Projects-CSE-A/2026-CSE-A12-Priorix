from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.schemas.ml import CategoryType, PriorityType, SentimentType

StatusType = Literal["New", "Open", "In Progress", "Resolved"]
ChannelType = Literal["Email", "Chat", "Web Form", "SMS"]


class TicketCreate(BaseModel):
    """Validated payload for creating a new support ticket."""

    customer_name: str = Field(..., min_length=2, max_length=120)
    customer_email: EmailStr
    subject: str = Field(..., min_length=3, max_length=255)
    message: str = Field(..., min_length=5, max_length=5000)
    channel: ChannelType = "Email"
    category: CategoryType | None = None
    priority: PriorityType | None = None
    sentiment: SentimentType | None = None
    assigned_team: str | None = Field(default=None, max_length=64)
    suggested_response: str | None = Field(default=None, max_length=3000)


class TicketStatusUpdate(BaseModel):
    """Payload for updating only a ticket's status."""

    status: StatusType


class TicketUpdate(BaseModel):
    """Validated partial update for ticket triage and response drafting."""

    status: StatusType | None = None
    category: CategoryType | None = None
    priority: PriorityType | None = None
    sentiment: SentimentType | None = None
    assigned_team: str | None = Field(default=None, min_length=2, max_length=64)
    assigned_agent: str | None = Field(default=None, min_length=2, max_length=120)
    suggested_response: str | None = Field(default=None, max_length=3000)


class TicketRead(BaseModel):
    """Serialized ticket representation returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    ticket_id: str
    customer_name: str
    customer_email: str
    subject: str
    message: str
    channel: ChannelType
    category: CategoryType
    priority: PriorityType
    sentiment: SentimentType
    status: StatusType
    assigned_team: str
    assigned_agent: str
    suggested_response: str
    analysis_explanation: str
    created_at: datetime
    updated_at: datetime


class TicketListResponse(BaseModel):
    """Paginated/filtered list of tickets."""

    items: list[TicketRead]
    total: int
