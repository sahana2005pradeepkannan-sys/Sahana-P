"""
pages/report.py
Displays the detailed performance analytics, question-by-question evaluations,
visual charts, and learning recommendations.
"""

import streamlit as st
import pandas as pd
from utils import check_login_state, inject_custom_css

check_login_state()
inject_custom_css()

st.title("📊 Detailed Performance Report")

# Retrieve last interview report from session state
report_data = st.session_state.get("last_interview_report")

if report_data is None:
    st.info("No active report loaded. Run a new interview mock session, or browse your interview history via the Dashboard!")
    if st.button("Go to Dashboard", type="primary"):
        st.switch_page("pages/dashboard.py")
else:
    config_details = report_data["config"]
    evaluations = report_data["evaluations"]
    
    st.subheader(f"Mock Session Results - {config_details['job_role']}")
    
    # 1. High level Scorecards
    col1, col2, col3 = st.columns(3)
    col1.metric("Overall Match Score", f"{report_data['overall_score']} / 10")
    col2.metric("Technical Score", f"{report_data['technical_score']} / 10")
    col3.metric("HR / Communication Score", f"{report_data['hr_score']} / 10")
    
    st.divider()
    
    # 2. Score Trend Visualizer Chart
    st.subheader("📈 Question Performance Trend")
    scores = [e["evaluation"]["score"] for e in evaluations]
    q_labels = [f"Q{i+1}" for i in range(len(evaluations))]
    
    chart_df = pd.DataFrame({
        "Score": scores
    }, index=q_labels)
    
    st.line_chart(chart_df)
    
    # 3. Aggregate Strengths vs Weaknesses
    col_str, col_weak = st.columns(2)
    
    all_strengths = []
    all_weaknesses = []
    all_improvements = []
    missing_concepts = []
    
    for e in evaluations:
        all_strengths.extend(e["evaluation"]["strengths"])
        all_weaknesses.extend(e["evaluation"]["weaknesses"])
        all_improvements.extend(e["evaluation"]["improvements"])
        all_missing = e["evaluation"].get("missing_concepts") or e["evaluation"].get("missingConcepts") or []
        missing_concepts.extend(all_missing)
        
    with col_str:
        st.markdown("<div class='metric-card' style='border-left: 5px solid #28a745;'>", unsafe_allow_html=True)
        st.markdown("### 🟢 Top Areas of Strength")
        for s in list(set(all_strengths))[:5]:
            st.markdown(f"*   **Key Skill**: {s}")
        st.markdown("</div>", unsafe_allow_html=True)
        
    with col_weak:
        st.markdown("<div class='metric-card' style='border-left: 5px solid #dc3545;'>", unsafe_allow_html=True)
        st.markdown("### 🔴 Critical Areas of Improvement")
        for w in list(set(all_weaknesses))[:5]:
            st.markdown(f"*   **Observation**: {w}")
        st.markdown("</div>", unsafe_allow_html=True)

    st.divider()
    
    # 4. Detailed Question-by-Question breakdown
    st.subheader("📋 Step-by-Step Transcript & Analysis")
    for idx, item in enumerate(evaluations):
        with st.expander(f"Question {idx+1}: {item['question'][:100]}..."):
            st.markdown(f"**Question Asked**:\n> {item['question']}")
            st.markdown(f"**Your Answer**:\n> {item['answer']}")
            
            st.divider()
            
            st.write(f"**Score**: `{item['evaluation']['score']} / 10`")
            st.write(f"**Communication Pacing**: {item['evaluation']['communicationQuality']}")
            st.write(f"**Confidence Assessment**: {item['evaluation']['confidenceText']}")
            
            # Sub bullets
            c_det1, c_det2 = st.columns(2)
            with c_det1:
                st.markdown("**Actionable Fixes**:")
                for imp in item['evaluation']['improvements']:
                    st.markdown(f"*   {imp}")
            with c_det2:
                st.markdown("**Core Omissions/Gaps**:")
                for misc in (item['evaluation'].get('missing_concepts') or item['evaluation'].get('missingConcepts') or ["None identified"]):
                    st.markdown(f"*   {misc}")

    st.divider()

    # 5. Personalized Learning Curriculum Recommendations
    st.subheader("📚 Personalized Learning Curriculum & Roadmap")
    if missing_concepts:
        st.write("Based on the technical concepts missed during your mock simulation, we have compiled an automated review program:")
        for idx, concept in enumerate(list(set(missing_concepts))[:4]):
            st.markdown(
                f"<div class='highlight-banner'>"
                f"<strong>Module {idx+1}: Mastery of '{concept}'</strong>"
                f"<br>Target learning scope: Dive deep into {concept} definitions, standard design architectures, and common execution algorithms."
                f"<br><em>Suggested Online Resources</em>: search 'GeeksforGeeks {concept}' or 'freeCodeCamp {concept}'"
                f"</div>",
                unsafe_allow_html=True
            )
    else:
        st.success("Stellar! You covered all fundamental structural parameters in your session. Keep practicing and reviewing core frameworks to maintain proficiency!")
        
    if st.button("Back to Dashboard"):
        st.switch_page("pages/dashboard.py")
