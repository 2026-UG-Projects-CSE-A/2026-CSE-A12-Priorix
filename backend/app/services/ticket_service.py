from datetime import datetime, timezone
import re
from sqlalchemy import desc, or_, select
from sqlalchemy.orm import Session

from app.models.ticket import Ticket
from app.schemas.ticket import TicketCreate, TicketStatusUpdate, TicketUpdate
from app.services.ml_service import TicketClassifierInterface


def _next_ticket_id(db: Session) -> str:
    """Generate a sequential PX-XXXX ticket identifier."""
    existing_ids = db.scalars(select(Ticket.ticket_id)).all()
    max_num = 1048
    for tid in existing_ids:
        match = re.match(r"^PX-(\d+)$", tid)
        if match:
            max_num = max(max_num, int(match.group(1)))
    return f"PX-{max_num + 1}"


def create_ticket(
    db: Session, payload: TicketCreate, classifier: TicketClassifierInterface
) -> Ticket:
    """Create and persist a new ticket, enriching unspecified fields via the classifier."""
    prediction = classifier.predict(payload.subject, payload.message)
    now = datetime.now(timezone.utc)

    ticket = Ticket(
        ticket_id=_next_ticket_id(db),
        customer_name=payload.customer_name.strip(),
        customer_email=str(payload.customer_email).strip(),
        subject=payload.subject.strip(),
        message=payload.message.strip(),
        channel=payload.channel,
        category=payload.category or prediction.predicted_category,
        priority=payload.priority or prediction.predicted_priority,
        sentiment=payload.sentiment or prediction.predicted_sentiment,
        status="New",
        assigned_team=(payload.assigned_team or prediction.suggested_team).strip(),
        assigned_agent="Unassigned",
        suggested_response=(
            payload.suggested_response.strip()
            if payload.suggested_response
            else prediction.suggested_response
        ),
        analysis_explanation=prediction.explanation,
        created_at=now,
        updated_at=now,
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket


def list_tickets(
    db: Session,
    *,
    search: str | None = None,
    status: str | None = None,
    priority: str | None = None,
    category: str | None = None,
    channel: str | None = None,
) -> list[Ticket]:
    """List tickets ordered newest-first with optional search and attribute filters."""
    stmt = select(Ticket)

    if search and search.strip():
        term = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                Ticket.ticket_id.ilike(term),
                Ticket.subject.ilike(term),
                Ticket.customer_name.ilike(term),
                Ticket.customer_email.ilike(term),
            )
        )
    if status:
        stmt = stmt.where(Ticket.status == status)
    if priority:
        stmt = stmt.where(Ticket.priority == priority)
    if category:
        stmt = stmt.where(Ticket.category == category)
    if channel:
        stmt = stmt.where(Ticket.channel == channel)

    stmt = stmt.order_by(desc(Ticket.created_at))
    return list(db.scalars(stmt).all())


def get_ticket_by_id(db: Session, ticket_id: str) -> Ticket | None:
    """Retrieve a single ticket by its public ticket_id."""
    return db.get(Ticket, ticket_id)


def update_ticket(
    db: Session, ticket: Ticket, payload: TicketUpdate
) -> Ticket:
    """Apply partial triage/response updates to an existing ticket."""
    updates = payload.model_dump(exclude_unset=True)
    for field_name, value in updates.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(ticket, field_name, value)
    ticket.updated_at = datetime.now(timezone.utc)
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket


def update_ticket_status(
    db: Session, ticket: Ticket, payload: TicketStatusUpdate
) -> Ticket:
    """Update only the status of an existing ticket."""
    ticket.status = payload.status
    ticket.updated_at = datetime.now(timezone.utc)
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket
