from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.ml import MLPredictionRequest, MLPredictionResponse
from app.schemas.ticket import (
    TicketCreate,
    TicketListResponse,
    TicketRead,
    TicketStatusUpdate,
    TicketUpdate,
)
from app.services import ticket_service
from app.services.ml_service import TicketClassifierInterface, get_classifier_service

router = APIRouter(prefix="/tickets", tags=["tickets"])


@router.post("/analyze", response_model=MLPredictionResponse)
def analyze_ticket_preview(
    payload: MLPredictionRequest,
    classifier: TicketClassifierInterface = Depends(get_classifier_service),
):
    """Run DEMO classification preview without persisting a ticket."""
    return classifier.predict(payload.subject, payload.message)


@router.post("", response_model=TicketRead, status_code=status.HTTP_201_CREATED)
def create_ticket(
    payload: TicketCreate,
    db: Session = Depends(get_db),
    classifier: TicketClassifierInterface = Depends(get_classifier_service),
):
    """Create and persist a support ticket in PostgreSQL."""
    return ticket_service.create_ticket(db, payload, classifier)


@router.get("", response_model=TicketListResponse)
def list_tickets(
    search: str | None = Query(default=None, max_length=120),
    status_filter: str | None = Query(default=None, alias="status"),
    priority: str | None = Query(default=None),
    category: str | None = Query(default=None),
    channel: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    """Retrieve persisted support tickets with optional filters."""
    items = ticket_service.list_tickets(
        db,
        search=search,
        status=status_filter,
        priority=priority,
        category=category,
        channel=channel,
    )
    return TicketListResponse(items=items, total=len(items))


@router.get("/{ticket_id}", response_model=TicketRead)
def get_ticket(ticket_id: str, db: Session = Depends(get_db)):
    """Retrieve a single ticket by ticket_id."""
    ticket = ticket_service.get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket '{ticket_id}' was not found.",
        )
    return ticket


@router.patch("/{ticket_id}", response_model=TicketRead)
def update_ticket(
    ticket_id: str,
    payload: TicketUpdate,
    db: Session = Depends(get_db),
):
    """Update ticket triage fields, status, or drafted response."""
    ticket = ticket_service.get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket '{ticket_id}' was not found.",
        )
    return ticket_service.update_ticket(db, ticket, payload)


@router.patch("/{ticket_id}/status", response_model=TicketRead)
def update_ticket_status(
    ticket_id: str,
    payload: TicketStatusUpdate,
    db: Session = Depends(get_db),
):
    """Update only a ticket's workflow status."""
    ticket = ticket_service.get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket '{ticket_id}' was not found.",
        )
    return ticket_service.update_ticket_status(db, ticket, payload)
