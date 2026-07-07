"""
pages/interview.py
The interactive AI Interview Agent simulator.
Conducts active questions sequence, allows answers, runs individual evaluation on the fly,
and logs final scores into the database.
"""

import streamlit as st
import database
from utils import check_login_state, inject_custom_css
from interview_agent import AIInterviewAgent
from evaluation import evaluate_single_answer
from memory import InterviewMemory

# Login check
check_login_state()
inject_custom_css()

st.title("🎙️ Interactive Mock Interview Suite")

# Memory management helper
memory = InterviewMemory()

# Setup current interview configurations or active status
if st.session_state.get("current_interview") is None:
    st.subheader("Configure Interview Simulation Parameters")
    
    col1, col2 = st.columns(2)
    with col1:
        job_role = st.selectbox("Job Role", ["Software Engineer", "Frontend Developer", "Backend Developer", "Data Scientist", "DevOps Engineer", "Product Manager"])
        programming_lang = st.selectbox("Programming Language / Tech Stack", ["Python", "Java", "SQL", "JavaScript", "C++", "Go", "None (Behavioral/HR)"])
        exp_level = st.selectbox("Experience Level", ["Entry Level", "Mid Level", "Senior Level"])
        
    with col2:
        difficulty = st.selectbox("Difficulty", ["Easy", "Medium", "Hard"])
        interview_type = st.selectbox("Interview Type", ["Technical", "HR", "Hybrid"])
        max_questions = st.slider("Number of Questions", 3, 10, 5)
        
    st.markdown("---")
    
    if st.button("Start AI Mock Interview", type="primary"):
        # Setup configs
        config_details = {
            "job_role": job_role,
            "programming_lang": programming_lang,
            "exp_level": exp_level,
            "difficulty": difficulty,
            "interview_type": interview_type,
            "max_questions": max_questions
        }
        
        # Clear previous histories
        memory.clear(st.session_state)
        
        # Initialize Agent
        agent = AIInterviewAgent(st.session_state["user"]["id"], config_details)
        
        # Start state
        st.session_state["current_interview"] = {
            "config": config_details,
            "agent": agent,
            "question_idx": 1,
            "evaluations": [],
            "current_question": ""
        }
        
        # Generate and record first question
        with st.spinner("Preparing interview room..."):
            first_q = agent.generate_next_question(st.session_state)
            st.session_state["current_interview"]["current_question"] = first_q
            
        st.rerun()

else:
    # We are in an ACTIVE interview session!
    session = st.session_state["current_interview"]
    config_details = session["config"]
    agent = session["agent"]
    q_num = session["question_idx"]
    max_q = config_details["max_questions"]
    
    # Header stats
    st.markdown(f"**Interview for**: {config_details['job_role']} ({config_details['programming_lang']}) | **Level**: {config_details['exp_level']} | **Difficulty**: {config_details['difficulty']}")
    
    # Progress Bar
    progress_val = q_num / max_q
    st.progress(progress_val, text=f"Question {q_num} of {max_q}")
    
    st.markdown("---")
    
    # Render entire conversation history
    for msg in st.session_state.get("interview_history", []):
        with st.chat_message(msg["role"]):
            st.markdown(msg["content"])
            
    # Process user reply
    user_reply = st.chat_input("Enter your answer here...")
    
    if user_reply:
        # 1. Record user's reply in session memory
        memory.add_message(st.session_state, "user", user_reply)
        
        # 2. Instantly run background evaluation for their answer
        with st.spinner("Analyzing answer..."):
            eval_result = evaluate_single_answer(session["current_question"], user_reply, config_details)
            session["evaluations"].append({
                "question": session["current_question"],
                "answer": user_reply,
                "evaluation": eval_result
            })
            
        # 3. Increase question count or complete interview
        if q_num < max_q:
            session["question_idx"] += 1
            # Generate next question
            with st.spinner("Formulating next question..."):
                next_q = agent.generate_next_question(st.session_state, user_reply)
                session["current_question"] = next_q
            st.rerun()
        else:
            # INTERVIEW COMPLETE!
            # Aggregate overall scores
            evals = session["evaluations"]
            avg_score = sum(e["evaluation"]["score"] for e in evals) / len(evals) if evals else 0
            
            # Simple technical vs hr split mapping
            tech_score = avg_score * (0.9 if config_details["interview_type"] == "Technical" else 0.5)
            hr_score = avg_score * (0.9 if config_details["interview_type"] == "HR" else 0.5)
            
            # Form transcript summary
            transcript = ""
            for e in evals:
                transcript += f"Q: {e['question']}\nA: {e['answer']}\nScore: {e['evaluation']['score']}\nFeedback: {e['evaluation']['communication_quality']}\n\n"
                
            # Form final database-friendly feedback summary
            feedback_text = f"Overall Average score: {avg_score:.1f}/10\nStrengths summary: "
            strengths = set()
            for e in evals:
                strengths.update(e["evaluation"]["strengths"])
            feedback_text += ", ".join(list(strengths)[:5])
            
            # Save into SQLite history database
            database.save_interview(
                st.session_state["user"]["id"],
                config_details["job_role"],
                config_details["programming_lang"],
                config_details["exp_level"],
                config_details["difficulty"],
                round(avg_score, 1),
                round(tech_score, 1),
                round(hr_score, 1),
                transcript,
                feedback_text
            )
            
            # Save current session report to state and reset current interview
            st.session_state["last_interview_report"] = {
                "config": config_details,
                "evaluations": evals,
                "overall_score": round(avg_score, 1),
                "technical_score": round(tech_score, 1),
                "hr_score": round(hr_score, 1)
            }
            
            st.session_state["current_interview"] = None
            st.success("🎉 Mock interview successfully completed! Generating performance dashboard...")
            st.balloons()
            st.switch_page("pages/report.py")
            
    # Quick Cancel
    if st.sidebar.button("Abort Interview", type="secondary"):
        st.session_state["current_interview"] = None
        st.rerun()
