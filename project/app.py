"""
app.py
Main entrypoint for the Streamlit AI Interview Preparation Assistant application.
Provides navigation, landing content, and serves as the starting point.
"""

import streamlit as st
from utils import inject_custom_css

# Page Configuration
st.set_page_config(
    page_title="AI Interview Prep Assistant",
    page_icon="🎓",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom Styling
inject_custom_css()

# Session State Initialization
if "user" not in st.session_state:
    st.session_state["user"] = None
if "resume_parsed" not in st.session_state:
    st.session_state["resume_parsed"] = None
if "interview_history" not in st.session_state:
    st.session_state["interview_history"] = []
if "current_interview" not in st.session_state:
    st.session_state["current_interview"] = None

# Title block
st.title("🎓 AI Interview Preparation Assistant")
st.caption("Master Your Technical and Behavioral Interviews with Generative AI & LangChain RAG")

col1, col2 = st.columns([2, 1])

with col1:
    st.markdown("""
    ### Welcome to Your Personalized Interview Prep Partner!
    Preparing for top-tier companies requires targeted, contextualized practice. 
    Our assistant uses advanced Large Language Models, customized Prompt Templates, and 
    Retrieval-Augmented Generation (RAG) to conduct hyper-realistic interviews based on **your specific resume** and target job criteria.
    
    #### Key Capabilities:
    *   **Resume Extraction (RAG)**: Splits your PDF resume and Indexes chunks in **FAISS** to reference your projects, work duration, and skill categories.
    *   **Contextual Questioning**: Ask questions dynamically tailored to your chosen level, programming stack, and experience.
    *   **Real-time AI Interview Agent**: An interactive chat interface that asks questions, waits for response, and issues follow-up challenges.
    *   **Comprehensive Scoring**: Instant evaluation of each answer assessing correctness, gaps, and confidence.
    *   **Learning recommendations**: Tailored roadmaps highlighting topics, resources, and time-frame steps to overcome weaknesses.
    """)

    st.subheader("💡 Ready to start?")
    if st.session_state["user"] is None:
        st.info("Please Login or Register to customize your session, save scores, and upload a resume.")
        if st.button("Get Started (Login)", type="primary"):
            st.switch_page("pages/login.py")
    else:
        st.success(f"Logged in as **{st.session_state['user']['full_name']}**!")
        if st.button("Go to Dashboard", type="primary"):
            st.switch_page("pages/dashboard.py")

with col2:
    st.markdown("### 📊 Preparation Progress Dashboard")
    if st.session_state["user"] is None:
        st.markdown(
            "<div class='metric-card' style='text-align: center; color: #6c757d; padding: 40px;'>"
            "<h4>Authentication Required</h4><p>Login to view stats</p></div>",
            unsafe_allow_html=True
        )
    else:
        # Mini metrics when logged in
        import database
        history = database.get_user_interviews(st.session_state["user"]["id"])
        
        if history:
            avg_score = sum(h["overall_score"] for h in history) / len(history)
            st.metric("Interviews Completed", len(history))
            st.metric("Average AI Assessment Score", f"{avg_score:.1f} / 10")
            
            st.markdown("##### Recent Sessions")
            for h in history[:3]:
                st.markdown(f"*   **{h['job_role']}** ({h['difficulty']}) - Score: `{h['overall_score']}`")
        else:
            st.info("No interviews recorded yet. Head over to the interview suite to get rolling!")
