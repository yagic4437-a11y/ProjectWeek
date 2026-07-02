"""Central configuration.

All values are read from environment variables or a .env file.
Secrets are never hard-coded.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

# Load .env from the project directory (if present).
load_dotenv()

BASE_DIR = Path(__file__).resolve().parent

# API key for Mistral (La Plateforme, EU-hosted).
MISTRAL_API_KEY: str = os.getenv("MISTRAL_API_KEY", "")

# Mistral model to use.
MISTRAL_MODEL: str = os.getenv("MISTRAL_MODEL", "mistral-small-latest")

# Database URL; designed for SQLite.
DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./chatbot.db")

# Maximum number of AI follow-up questions per question (guards against
# infinite loops).
MAX_FOLLOWUPS_PER_QUESTION: int = int(os.getenv("MAX_FOLLOWUPS_PER_QUESTION", "1"))

# Path to the question catalog (YAML).
QUESTIONS_FILE: str = os.getenv("QUESTIONS_FILE", str(BASE_DIR / "questions.yaml"))
