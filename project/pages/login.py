"""
pages/login.py
User authentication subpage.
Allows logins, registration and updates local Streamlit user states.
"""

import streamlit as st
import database
from utils import inject_custom_css

# Page Configuration
st.set_page_config(page_title="Auth Portal | AI Prep", page_icon="🔐", layout="centered")
inject_custom_css()

st.title("🔐 Authentication Portal")
st.caption("Access your personal interview repository, resumes, and progress analytics")

tab1, tab2 = st.tabs(["Login", "Create Account"])

with tab1:
    st.header("Login")
    login_user = st.text_input("Username", key="login_username")
    login_pwd = st.text_input("Password", type="password", key="login_password")
    
    if st.button("Login Now", type="primary"):
        user = database.authenticate_user(login_user, login_pwd)
        if user:
            st.session_state["user"] = user
            st.success(f"Welcome back, {user['full_name']}!")
            st.balloons()
            st.switch_page("pages/dashboard.py")
        else:
            st.error("Invalid Username or Password. Please try again.")

with tab2:
    st.header("Sign Up")
    reg_name = st.text_input("Full Name")
    reg_email = st.text_input("Email Address")
    reg_user = st.text_input("Choose Username")
    reg_pwd = st.text_input("Choose Password", type="password")
    
    if st.button("Register Account"):
        if not reg_name or not reg_email or not reg_user or not reg_pwd:
            st.warning("Please fill out all registration fields.")
        else:
            success = database.register_user(reg_user, reg_pwd, reg_name, reg_email)
            if success:
                st.success("Registration successful! You can now log in using the Login tab.")
            else:
                st.error("Username or email already taken.")
