"""
interview_agent.py
Orchestrates the AI Interview Agent using LangChain prompts and LLM sequences.
Maintains state, retrieves resume RAG context when appropriate, and asks questions.
"""

from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from resume_parser import get_llm
from prompts import INTERVIEW_QUESTION_PROMPT
from rag import retrieve_resume_context
from memory import InterviewMemory

class AIInterviewAgent:
    """
    AI Interview Agent to handle real-time interactive questioning.
    Loads RAG context dynamically and interfaces with LangChain memory structure.
    """
    def __init__(self, user_id: int, config_details: dict):
        self.user_id = user_id
        self.config = config_details
        self.llm = get_llm()
        self.memory = InterviewMemory()

    def generate_next_question(self, streamlit_state, user_reply: str = "") -> str:
        """
        Retrieves resume context dynamically using RAG, incorporates chat history,
        and uses LangChain chain sequence to generate the next response/question.
        """
        # 1. Setup Retrieval context
        query = user_reply if user_reply else f"General query about {self.config.get('job_role')}"
        resume_context = retrieve_resume_context(self.user_id, query, k=2)

        # 2. Extract conversational history messages
        history_messages = self.memory.get_messages(streamlit_state)
        current_question = len([m for m in streamlit_state.get("interview_history", []) if m["role"] == "assistant"]) + 1

        # 3. Structure LCEL runnable chain
        # Note: We pass variables explicitly to ChatPromptTemplate
        chain = (
            RunnablePassthrough.assign(
                job_role=lambda _: self.config.get("job_role"),
                programming_lang=lambda _: self.config.get("programming_lang"),
                exp_level=lambda _: self.config.get("exp_level"),
                difficulty=lambda _: self.config.get("difficulty"),
                resume_context=lambda _: resume_context,
                current_question=lambda _: current_question,
                max_questions=lambda _: self.config.get("max_questions", 5),
                history=lambda _: history_messages,
                user_input=lambda x: x["user_input"]
            )
            | INTERVIEW_QUESTION_PROMPT
            | self.llm
            | StrOutputParser()
        )

        try:
            next_q = chain.invoke({"user_input": user_reply})
            # Add model response to state memory
            self.memory.add_message(streamlit_state, "assistant", next_q)
            return next_q
        except Exception as e:
            fallback = f"Due to a technical glitch, could you elaborate on your experience in {self.config.get('programming_lang')}?"
            self.memory.add_message(streamlit_state, "assistant", fallback)
            return fallback
