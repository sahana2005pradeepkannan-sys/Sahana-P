"""
pages/dashboard.py
The core landing dashboard for authenticated users.
Lists resume status, quick start config portals, and user interview performance history from SQLite.
"""

import streamlit as st
import database
from utils import check_login_state, inject_custom_css

# Enforce logged in
check_login_state()
inject_custom_css()

st.title("📊 User Dashboard")
st.subheader(f"Welcome, {st.session_state['user']['full_name']}!")

# Quick Stats
history = database.get_user_interviews(st.session_state["user"]["id"])
total_interviews = len(history)

# Metrics Columns
c1, c2, c3 = st.columns(3)
with c1:
    st.markdown(
        f"<div class='metric-card'><h4>Resume Status</h4>"
        f"{"🟢 Uploaded & Active" if st.session_state.get('resume_parsed') else "🔴 Missing Resume"}"
        f"</div>",
        unsafe_allow_html=True
    )
with c2:
    st.markdown(
        f"<div class='metric-card'><h4>Interviews Completed</h4>"
        f"<h2>{total_interviews} Sessions</h2>"
        f"</div>",
        unsafe_allow_html=True
    )
with c3:
    avg_score = sum(h["overall_score"] for h in history) / total_interviews if total_interviews > 0 else 0
    st.markdown(
        f"<div class='metric-card'><h4>Average Rating</h4>"
        f"<h2>{avg_score:.1f} / 10</h2>"
        f"</div>",
        unsafe_allow_html=True
    )

st.divider()

# Left Column (Operations) vs Right Column (History)
col_left, col_right = st.columns([1, 1.2])

with col_left:
    st.markdown("### 🛠️ Actions & Management")
    
    # 1. Resume Manager Link
    st.markdown("##### 📝 Step 1: Upload Your Profile")
    st.write("Ground the AI Interviewer with your exact experience, projects, and target skillsets.")
    if st.button("Manage / Upload Resume", type="secondary"):
        st.switch_page("pages/upload_resume.py")
        
    st.write("")
    
    # 2. Config & Play Interview
    st.markdown("##### 🚀 Step 2: Start Mock Simulation")
    st.write("Configure your target position, tech stacks, experience parameters and initiate interactive mock interview.")
    if st.button("Launch Interview Suite", type="primary"):
        st.switch_page("pages/interview.py")

with col_right:
    st.markdown("### 📜 Interview Logs & History")
    if not history:
        st.info("No prior interviews recorded. Kick off your very first session to see performance logs!")
    else:
        for idx, item in enumerate(history):
            with st.expander(f"📅 {item['date_played']} - {item['job_role']} ({item['difficulty']})"):
                st.write(f"**Target Programming Language**: {item['programming_lang']}")
                st.write(f"**Experience Parameters**: {item['exp_level']}")
                
                # Dynamic performance metrics
                c_sc1, c_sc2, c_sc3 = st.columns(3)
                c_sc1.metric("Overall", f"{item['overall_score']}/10")
                c_sc2.metric("Technical", f"{item['technical_score']}/10")
                c_sc3.metric("Soft Skills/HR", f"{item['hr_score']}/10")
                
                st.markdown("##### Feedback Analysis Summary")
                st.markdown(item["feedback"])
