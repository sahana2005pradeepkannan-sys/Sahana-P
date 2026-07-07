"""
resume_parser.py
Handles resume upload, text extraction from PDF using PyPDF,
and structuring it using LangChain chains with LLMs.
"""

from pathlib import Path
from pypdf import PdfReader
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_openai import ChatOpenAI
import config
from prompts import RESUME_PARSE_PROMPT

def get_llm():
    """Returns the LLM based on configuration."""
    if config.LLM_PROVIDER == "google_genai":
        return ChatGoogleGenerativeAI(
            model="gemini-1.5-flash", # fallback model in standard langchain-google-genai libraries
            google_api_key=config.GEMINI_API_KEY,
            temperature=0.1
        )
    elif config.LLM_PROVIDER == "openai":
        return ChatOpenAI(
            model="gpt-4o-mini",
            api_key=config.OPENAI_API_KEY,
            temperature=0.1
        )
    else:
        # Fallback to standard OpenAI but set base url for Ollama
        return ChatOpenAI(
            base_url=f"{config.OLLAMA_HOST}/v1",
            api_key="ollama", # placeholder
            model=config.OLLAMA_MODEL,
            temperature=0.1
        )

def extract_text_from_pdf(pdf_path: Path) -> str:
    """Extracts raw text from a PDF file using PyPDF."""
    text = ""
    try:
        reader = PdfReader(pdf_path)
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    except Exception as e:
        print(f"Error reading PDF: {e}")
    return text

def parse_resume_content(pdf_path: Path) -> dict:
    """
    Extracts text from PDF and structures it using LangChain with Gemini/OpenAI.
    """
    # 1. Extract text from PDF
    raw_text = extract_text_from_pdf(pdf_path)
    if not raw_text.strip():
        return {
            "name": "Candidate",
            "summary": "No readable text found in PDF.",
            "skills": {"technical": [], "soft": []},
            "experience": [],
            "projects": [],
            "education": [],
            "certifications": []
        }

    # 2. Build LangChain parser chain
    llm = get_llm()
    prompt = PromptTemplate(
        template=RESUME_PARSE_PROMPT + "\nOutput strictly formatted as JSON.\n{format_instructions}",
        input_variables=["resume_text"],
    )

    # Initialize standard JSon output parser
    parser = JsonOutputParser()
    
    # Complete LCEL Sequence
    chain = prompt | llm | parser

    try:
        # Feed text to the chain
        structured_data = chain.invoke({
            "resume_text": raw_text[:8000],  # truncate to fit context windows safely
            "format_instructions": parser.get_format_instructions()
        })
        return structured_data
    except Exception as e:
        print(f"Error in structuring resume text: {e}")
        # Return fallback parsed structure
        return {
            "name": "Candidate",
            "summary": f"Failed to structure resume automatically. Error: {str(e)}",
            "skills": {"technical": ["Extracted Text Available"], "soft": []},
            "experience": [{"role": "Applicant", "company": "Self", "duration": "N/A", "achievements": [raw_text[:200]]}],
            "projects": [],
            "education": [],
            "certifications": []
        }
