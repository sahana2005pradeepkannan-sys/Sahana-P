"""
utils.py
Utilities and helper functions for formatting, CSS loading,
and Streamlit page configurations.
"""

import streamlit as st

def check_login_state():
    """Reroutes or prevents access if user is not logged in."""
    if "user" not in st.session_state or st.session_state["user"] is None:
        st.warning("Please Login to access this page.")
        st.subheader("Redirecting to Login...")
        st.page_link("pages/login.py", label="Go to Login Page", icon="🔐")
        st.stop()

def inject_custom_css():
    """Injects professional, modern CSS styling into the Streamlit layout."""
    st.markdown("""
    <style>
    /* Card design */
    .metric-card {
        background-color: #f8f9fa;
        border: 1px solid #e9ecef;
        padding: 20px;
        border-radius: 10px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.05);
        margin-bottom: 15px;
    }
    
    /* Highlight banners */
    .highlight-banner {
        background-color: #e8f4fd;
        border-left: 5px solid #1a73e8;
        padding: 15px;
        border-radius: 4px;
        margin-bottom: 20px;
    }
    
    /* Code box spacing */
    .code-box {
        background-color: #1e1e1e;
        color: #d4d4d4;
        padding: 15px;
        border-radius: 8px;
        font-family: 'Courier New', Courier, monospace;
    }
    </style>
    """, unsafe_allow_html=True)
