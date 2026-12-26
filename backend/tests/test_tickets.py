from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.session import Base, get_db
from app.main import app

TEST_DATABASE_URL = "sqlite+pysqlite:///:memory:"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
Base.metadata.create_all(bind=engine)
client = TestClient(app)


def setup_function():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database"] == "connected"
    assert body["ml_mode"] == "DEMO"


def test_analyze_preview_returns_demo_prediction_without_fake_confidence():
    response = client.post(
        "/api/tickets/analyze",
        json={
            "subject": "Charged twice on my card",
            "message": "My card payment was charged twice at checkout today. Please fix ASAP.",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["is_demo"] is True
    assert data["confidence_scores"] is None
    assert data["predicted_category"] == "Payment Issue"
    assert data["predicted_priority"] == "High"


def test_create_list_get_and_update_ticket():
    create_payload = {
        "customer_name": "Maya Iyer",
        "customer_email": "maya@example.com",
        "subject": "App crashes when uploading PDF",
        "message": "The app crashes every time I try to upload a PDF file.",
        "channel": "Chat",
    }
    created = client.post("/api/tickets", json=create_payload)
    assert created.status_code == 201
    ticket = created.json()
    assert ticket["ticket_id"].startswith("PX-")
    assert ticket["status"] == "New"
    assert ticket["category"] == "Technical Issue"
    assert ticket["priority"] == "High"

    listed = client.get("/api/tickets")
    assert listed.status_code == 200
    assert listed.json()["total"] == 1
    assert listed.json()["items"][0]["ticket_id"] == ticket["ticket_id"]

    fetched = client.get(f"/api/tickets/{ticket['ticket_id']}")
    assert fetched.status_code == 200
    assert fetched.json()["customer_email"] == "maya@example.com"

    status_updated = client.patch(
        f"/api/tickets/{ticket['ticket_id']}/status",
        json={"status": "In Progress"},
    )
    assert status_updated.status_code == 200
    assert status_updated.json()["status"] == "In Progress"

    triage_updated = client.patch(
        f"/api/tickets/{ticket['ticket_id']}",
        json={
            "status": "Resolved",
            "assigned_team": "Product Support",
            "suggested_response": "Issue resolved in latest patch.",
        },
    )
    assert triage_updated.status_code == 200
    assert triage_updated.json()["status"] == "Resolved"
    assert triage_updated.json()["suggested_response"] == "Issue resolved in latest patch."


def test_validation_and_not_found_errors():
    invalid = client.post(
        "/api/tickets",
        json={
            "customer_name": "A",
            "customer_email": "not-an-email",
            "subject": "Hi",
            "message": "No",
        },
    )
    assert invalid.status_code == 422
    assert invalid.json()["error"] == "Validation error"

    missing = client.get("/api/tickets/PX-9999")
    assert missing.status_code == 404
