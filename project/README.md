# AI Interview Preparation Assistant using LangChain

An advanced, AI-powered interactive mock interview platform designed to help students prepare for technical and HR interviews. It uses **LangChain** for model orchestration, custom **PromptTemplates**, **RAG (Retrieval-Augmented Generation)** to ground interview questions in the candidate's custom PDF resume, a **FAISS vector database**, and an **Expressive Streamlit Dashboard**.

## 🚀 Key Features

*   **🔒 Secure Local Authentication**: SQLite database manages user profiles, registration, login states, and historical interview data securely.
*   **📄 PDF Resume RAG Grounding**: Upload PDF resumes, automatically extract structural text using PyPDF, generate embeddings, and construct local FAISS indexes.
*   **🎙️ Interactive AI Interview Agent**: Real-time conversational mock simulation asking questions one at a time, receiving candidate text replies, and adapting on the fly with follow-up questions.
*   **🧠 Instant Answer Evaluation**: Evaluate answers using customized JSON parsers on technical correctness, strengths, gaps, confidence, and missing core concepts.
*   **📈 Rich Analytics Report**: Dynamic charts displaying performance trends, comprehensive strengths vs weaknesses cards, and topic-wise roadmaps.
*   **📚 Actionable Curriculum**: Recommends customized study scopes and online learning resources to bridge weakest areas.

## 🛠️ Tech Stack

*   **UI Framework**: Streamlit
*   **Orchestration**: LangChain (LCEL Runnable Sequences)
*   **Vector Database**: FAISS (Facebook AI Similarity Search)
*   **LLMs Supported**: Google Gemini API (`gemini-1.5-flash`), OpenAI API (`gpt-4o-mini`), or Ollama (Llama 3)
*   **PDF Extraction**: PyPDF
*   **Embeddings**: HuggingFace SentenceTransformers (`all-MiniLM-L6-v2`) or OpenAI Embeddings
*   **Database**: SQLite

## 📁 Repository Structure

```text
project/
│
├── app.py                  # Main entrypoint and home layout
├── requirements.txt         # Package dependencies list
├── config.py               # Settings, LLM models, and environment paths
├── database.py             # SQLite interface for auth & history
├── prompts.py              # PromptTemplate and ChatPromptTemplate declarations
├── interview_agent.py      # Interactive LangChain chat sequence coordinator
├── resume_parser.py        # PDF parser & structural extraction via LLM
├── rag.py                  # Chunking, embeddings and FAISS vector indexer
├── evaluation.py           # Individual answer assessment module
├── report.py               # Aggregate performance scoring logic
├── memory.py               # Memory buffers mapping to LangChain chat models
├── utils.py                # Helper utilities & custom CSS styles
│
├── pages/                  # Multi-page Streamlit portal
│   ├── login.py            # Registration & login forms
│   ├── dashboard.py        # Resume previews & user histories
│   ├── upload_resume.py    # File uploader and vector indexing UI
│   ├── interview.py        # Live chat simulation suite
│   ├── report.py           # Core analytics charts & roadmaps
│
├── data/                   # SQLite database persistent storage folder
├── vector_db/              # Generated FAISS database directory
├── resumes/                # Uploaded PDF resumes directory
└── assets/                 # Custom visual assets
```

## ⚙️ Installation & Setup

### 1. Prerequisite Requirements
Ensure you have **Python 3.9** or higher installed on your local computer.

### 2. Clone and Setup Environment
Navigate to the project directory and create a Python Virtual Environment:

```bash
# Create Virtual Environment
python -m venv venv

# Activate Virtual Environment (Windows)
venv\Scripts\activate

# Activate Virtual Environment (macOS/Linux)
source venv/bin/activate
```

### 3. Install Package Dependencies
Run npm/pip install to fetch all essential python libraries:

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables
Create a `.env` file in the root directory and define your API keys and model preferences:

```env
# LLM Provider Choice: "google_genai", "openai", or "ollama"
LLM_PROVIDER="google_genai"

# If using Google Gemini API
GEMINI_API_KEY="your_google_gemini_api_key_here"

# If using OpenAI
OPENAI_API_KEY="your_openai_api_key_here"

# If using Local Ollama (Ollama must be running in the background)
OLLAMA_HOST="http://localhost:11434"
OLLAMA_MODEL="llama3"
```

### 5. Launch the Streamlit Portal
Execute the Streamlit launch command to spin up the local development web server:

```bash
streamlit run app.py
```

The web console will open automatically in your browser at `http://localhost:8501`.
