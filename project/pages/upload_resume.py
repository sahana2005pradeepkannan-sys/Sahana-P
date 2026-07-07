"""
pages/upload_resume.py
Resume upload page.
Allows PDF file uploads, extracts details, structures via LLMs,
and indexes into a localized FAISS knowledge base for semantic retrieval.
"""

import streamlit as st
from utils import check_login_state, inject_custom_css
import resume_parser
import rag
import config

# Login check
check_login_state()
inject_custom_css()

st.title("📄 Resume Grounding Suite (RAG)")
st.caption("Upload your PDF resume to generate a personalized FAISS vector storage used to customize interview mock queries.")

uploaded_file = st.file_uploader("Upload PDF Resume", type=["pdf"])

if uploaded_file is not None:
    st.success("File uploaded successfully!")
    
    # Save file locally
    user_id = st.session_state["user"]["id"]
    save_path = config.RESUMES_DIR / f"user_{user_id}.pdf"
    
    with open(save_path, "wb") as f:
        f.write(uploaded_file.getbuffer())
        
    st.info("🔄 Extracting text and parsing details using LangChain & Generative AI...")
    
    # Run resume parser
    with st.spinner("Analyzing resume content..."):
        parsed_data = resume_parser.parse_resume_content(save_path)
        
    if parsed_data:
        st.session_state["resume_parsed"] = parsed_data
        
        # Build Vector Store
        st.info("⚙️ Indexing resume chunks into FAISS Vector Database...")
        with st.spinner("Embedding segments..."):
            kb_path = rag.build_resume_kb(user_id, parsed_data)
            
        st.success("✅ Resume processed and FAISS Vector Database built successfully!")
        
        # Display parsed summary
        st.balloons()
        st.subheader("🔍 Structured Profile Preview")
        
        col1, col2 = st.columns(2)
        with col1:
            st.markdown(f"**Name**: {parsed_data.get('name', 'Candidate')}")
            st.markdown(f"**Summary**: {parsed_data.get('summary', '')}")
            
            st.markdown("##### 🛠️ Skills Extracted")
            skills = parsed_data.get("skills", {})
            st.write("**Technical**:", ", ".join(skills.get("technical", [])))
            st.write("**Soft**:", ", ".join(skills.get("soft", [])))
            
        with col2:
            st.markdown("##### 📂 Experience Summary")
            for exp in parsed_data.get("experience", []):
                st.markdown(f"*   **{exp.get('role')}** at *{exp.get('company')}* ({exp.get('duration')})")
                
            st.markdown("##### 🎓 Projects Summary")
            for proj in parsed_data.get("projects", []):
                st.markdown(f"*   **{proj.get('title')}** (Stack: *{', '.join(proj.get('techStack', []))}*)")
                
            st.markdown("##### 📜 Certifications")
            st.write(", ".join(parsed_data.get("certifications", [])) or "None extracted")
            
else:
    # If a resume already exists in the session, display it
    if st.session_state.get("resume_parsed"):
        st.info("💡 You have an active parsed resume loaded. You can re-upload any time to overwrite.")
        st.subheader("Active Profile Preview")
        st.json(st.session_state["resume_parsed"])
