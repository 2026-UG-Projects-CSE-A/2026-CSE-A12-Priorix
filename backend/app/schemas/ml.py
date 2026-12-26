from typing import Literal

from pydantic import BaseModel, Field

CategoryType = Literal[
    "Payment Issue",
    "Refund Request",
    "Account Access",
    "Technical Issue",
    "Order / Delivery",
    "Product Inquiry",
    "Billing",
    "General Inquiry",
]
PriorityType = Literal["High", "Medium", "Low"]
SentimentType = Literal["Positive", "Neutral", "Frustrated"]


class ConfidenceScores(BaseModel):
    """Per-task probability/confidence scores produced by a trained model."""

    category: dict[str, float] | None = None
    priority: dict[str, float] | None = None
    sentiment: dict[str, float] | None = None


class MLPredictionRequest(BaseModel):
    """Input payload for ticket classification preview."""

    subject: str = Field(..., min_length=3, max_length=255)
    message: str = Field(..., min_length=5, max_length=5000)


class MLPredictionResponse(BaseModel):
    """
    Prediction contract shared between the current DEMO keyword classifier
    and the future BERT-based inference service.
    """

    predicted_category: CategoryType
    predicted_priority: PriorityType
    predicted_sentiment: SentimentType
    suggested_team: str
    suggested_response: str
    confidence_scores: ConfidenceScores | None = Field(
        default=None,
        description="Null in DEMO mode; populated when a trained ML model is active.",
    )
    explanation: str
    model_name: str = Field(default="demo-keyword-rules-v1")
    is_demo: bool = Field(default=True)
