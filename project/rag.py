"""
rag.py
Retrieval-Augmented Generation (RAG) knowledge base using LangChain.
Handles chunking resume text, generating embeddings, creating local FAISS vector store,
and retrieving context for custom interview questions.
"""

from pathlib import Path
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import SentenceTransformerEmbeddings
from langchain_openai import OpenAIEmbeddings
import config

def get_embeddings():
    """Returns embeddings module depending on config."""
    if config.LLM_PROVIDER == "openai":
        return OpenAIEmbeddings(api_key=config.OPENAI_API_KEY)
    else:
        # Default to free offline SentenceTransformers embeddings
        return SentenceTransformerEmbeddings(model_name=config.EMBEDDING_MODEL_NAME)

def build_resume_kb(user_id: int, parsed_resume_data: dict) -> Path:
    """
    Transforms parsed resume dictionary into documents,
    chunks them, indexes with FAISS and saves to disk.
    """
    # 1. Prepare texts representing different aspects of the resume
    documents = []
    
    # Core summary
    documents.append(Document(
        page_content=f"Candidate Name: {parsed_resume_data.get('name', 'Candidate')}\nSummary: {parsed_resume_data.get('summary', '')}",
        metadata={"category": "summary", "user_id": user_id}
    ))
    
    # Skills
    skills = parsed_resume_data.get("skills", {})
    tech_skills = ", ".join(skills.get("technical", []))
    soft_skills = ", ".join(skills.get("soft", []))
    documents.append(Document(
        page_content=f"Technical Skills: {tech_skills}\nSoft Skills: {soft_skills}",
        metadata={"category": "skills", "user_id": user_id}
    ))
    
    # Work Experience
    for exp in parsed_resume_data.get("experience", []):
        achievements = "; ".join(exp.get("achievements", []))
        content = f"Job Role: {exp.get('role', '')} at Company: {exp.get('company', '')} ({exp.get('duration', '')}). Achievements: {achievements}"
        documents.append(Document(page_content=content, metadata={"category": "experience", "user_id": user_id}))
        
    # Projects
    for proj in parsed_resume_data.get("projects", []):
        tech = ", ".join(proj.get("techStack", []))
        content = f"Project Title: {proj.get('title', '')} with Tech Stack: {tech}. Description: {proj.get('description', '')}"
        documents.append(Document(page_content=content, metadata={"category": "project", "user_id": user_id}))

    # Education
    for edu in parsed_resume_data.get("education", []):
        content = f"Degree: {edu.get('degree', '')} from Institution: {edu.get('institution', '')} in Year: {edu.get('year', '')} (Grade: {edu.get('grade', 'N/A')})"
        documents.append(Document(page_content=content, metadata={"category": "education", "user_id": user_id}))

    # Certifications
    certs = ", ".join(parsed_resume_data.get("certifications", []))
    if certs:
        documents.append(Document(page_content=f"Certifications and Licenses: {certs}", metadata={"category": "certifications", "user_id": user_id}))

    # 2. Text Splitting/Chunking
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    split_docs = text_splitter.split_documents(documents)

    # 3. Create FAISS Vector Store
    embeddings = get_embeddings()
    vector_db = FAISS.from_documents(split_docs, embeddings)

    # 4. Save locally
    db_path = config.VECTOR_DB_DIR / f"user_{user_id}_faiss"
    vector_db.save_local(str(db_path))
    
    return db_path

def retrieve_resume_context(user_id: int, query: str, k: int = 3) -> str:
    """
    Loads user's local FAISS vector database and retrieves top k
    semantically matched document chunks as a context string.
    """
    db_path = config.VECTOR_DB_DIR / f"user_{user_id}_faiss"
    if not db_path.exists():
        return "No resume vector database found for the user."

    try:
        embeddings = get_embeddings()
        vector_db = FAISS.load_local(str(db_path), embeddings, allow_dangerous_deserialization=True)
        retriever = vector_db.as_retriever(search_kwargs={"k": k})
        
        docs = retriever.invoke(query)
        context_chunks = [d.page_content for d in docs]
        return "\n---\n".join(context_chunks)
    except Exception as e:
        print(f"Error retrieving from FAISS KB: {e}")
        return "Failed to load resume database. Interview continues without resume grounding."
