"""
config.py
Configuration module for the AI Interview Preparation Assistant.
Handles environment variables, API keys, database paths, and LLM preferences.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Base Directories
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
VECTOR_DB_DIR = BASE_DIR / "vector_db"
RESUMES_DIR = BASE_DIR / "resumes"

# Ensure directories exist
for folder in [DATA_DIR, VECTOR_DB_DIR, RESUMES_DIR]:
    folder.mkdir(parents=True, exist_ok=True)

# Database Configurations
DB_PATH = DATA_DIR / "interview_assistant.db"

# LLM Configurations
# Options: "openai", "google_genai", "ollama"
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "google_genai")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3")

# Embeddings model name
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"

# Session settings
MAX_QUESTIONS = 5
DEFAULT_ROLE = "Software Engineer"
DEFAULT_LANG = "Python"
DEFAULT_DIFFICULTY = "Medium"
DEFAULT_EXPERIENCE = "Entry Level"
