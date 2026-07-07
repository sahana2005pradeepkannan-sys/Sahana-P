"""
memory.py
LangChain Memory module.
Provides customized classes and helpers to store interview conversation history
in Streamlit session state and map it to LangChain chat models.
"""

from langchain_core.messages import AIMessage, HumanMessage

class InterviewMemory:
    """
    Manages custom chat history matching Streamlit's state structures
    and exports them to LangChain-compatible lists of messages.
    """
    def __init__(self, session_key: str = "interview_history"):
        self.session_key = session_key

    def get_messages(self, streamlit_state):
        """
        Converts list of dicts from Streamlit session state to LangChain Message objects.
        """
        if self.session_key not in streamlit_state:
            streamlit_state[self.session_key] = []
            
        lc_messages = []
        for msg in streamlit_state[self.session_key]:
            if msg["role"] == "user":
                lc_messages.append(HumanMessage(content=msg["content"]))
            elif msg["role"] == "assistant":
                lc_messages.append(AIMessage(content=msg["content"]))
        return lc_messages

    def add_message(self, streamlit_state, role: str, content: str):
        """Adds a message to the memory buffer stored in Streamlit state."""
        if self.session_key not in streamlit_state:
            streamlit_state[self.session_key] = []
        streamlit_state[self.session_key].append({
            "role": role,
            "content": content
        })

    def clear(self, streamlit_state):
        """Clears interview state."""
        streamlit_state[self.session_key] = []
