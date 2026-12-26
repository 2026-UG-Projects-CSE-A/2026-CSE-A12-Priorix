from abc import ABC, abstractmethod
import re

from app.schemas.ml import CategoryType, MLPredictionResponse, PriorityType, SentimentType


class TicketClassifierInterface(ABC):
    """
    Service interface for ticket auto-tagging, priority prediction, and sentiment analysis.
    Future milestones will swap in a fine-tuned BERT implementation behind this contract.
    """

    @abstractmethod
    def predict(self, subject: str, message: str) -> MLPredictionResponse:
        """Analyze ticket subject and message and return structured predictions."""


class DemoKeywordClassifier(TicketClassifierInterface):
    """
    DEMO-ONLY deterministic keyword classifier.
    Replicates the Phase I frontend simulation on the backend until trained BERT models
    are integrated in a later milestone.
    """

    MODEL_NAME = "demo-keyword-rules-v1"

    def predict(self, subject: str, message: str) -> MLPredictionResponse:
        text = f"{subject} {message}".lower()

        category: CategoryType = "General Inquiry"
        assigned_team = "Customer Care"

        if re.search(r"refund|return|money back|damaged", text):
            category = "Refund Request"
        elif re.search(r"login|log in|password|locked|sign in|access", text):
            category = "Account Access"
            assigned_team = "Account Care"
        elif re.search(r"error|crash|not working|bug|upload", text):
            category = "Technical Issue"
            assigned_team = "Product Support"
        elif re.search(r"delivery|shipment|tracking|order|arrive", text):
            category = "Order / Delivery"
            assigned_team = "Logistics"
        elif re.search(r"invoice|billing|plan|subscription", text):
            category = "Billing"
            assigned_team = "Billing"
        elif re.search(r"payment|charged|transaction|card", text):
            category = "Payment Issue"
            assigned_team = "Payments"
        elif re.search(r"how do|can i|feature|available", text):
            category = "Product Inquiry"

        if re.search(r"urgent|asap|immediately|twice|duplicate|locked|crash|failed", text):
            priority: PriorityType = "High"
        elif category in ("General Inquiry", "Product Inquiry"):
            priority = "Low"
        else:
            priority = "Medium"

        if re.search(r"love|great|thank|thanks|happy", text):
            sentiment: SentimentType = "Positive"
        elif re.search(
            r"angry|frustrat|terrible|damaged|failed|cannot|can't", text
        ):
            sentiment = "Frustrated"
        else:
            sentiment = "Neutral"

        return MLPredictionResponse(
            predicted_category=category,
            predicted_priority=priority,
            predicted_sentiment=sentiment,
            suggested_team=assigned_team,
            suggested_response=(
                "Hi there, thanks for reaching out. We’ve routed your request "
                "to the right team and will follow up with an update shortly."
            ),
            confidence_scores=None,
            explanation=(
                f"[DEMO] Rule-based keyword matching mapped this message to {category}; "
                f"urgency and tone rules set {priority} priority and {sentiment.lower()} sentiment."
            ),
            model_name=self.MODEL_NAME,
            is_demo=True,
        )


def get_classifier_service() -> TicketClassifierInterface:
    """Factory returning the active ticket classifier implementation."""
    return DemoKeywordClassifier()
