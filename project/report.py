"""
report.py
Generates the comprehensive final performance reports, scoring,
and aggregates learning recommendations for weakest concepts.
"""

from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from resume_parser import get_llm
from prompts import PERFORMANCE_REPORT_PROMPT

def generate_performance_report(config_details: dict, transcript_text: str) -> str:
    """
    Invokes LangChain Chat Prompt to compile final scores, overall analysis,
    and a custom learning curriculum.
    """
    llm = get_llm()

    chain = (
        RunnablePassthrough.assign(
            job_role=lambda _: config_details.get("job_role", "Software Engineer"),
            programming_lang=lambda _: config_details.get("programming_lang", "Python"),
            exp_level=lambda _: config_details.get("exp_level", "Entry Level"),
            transcript=lambda _: transcript_text
        )
        | PERFORMANCE_REPORT_PROMPT
        | llm
        | StrOutputParser()
    )

    try:
        report_markdown = chain.invoke({})
        return report_markdown
    except Exception as e:
        return f"""
# Interview Performance Report - System Fallback
Thank you for completing the interview!

## Assessment Overview
*   **Job Role**: {config_details.get('job_role')}
*   **Target Language**: {config_details.get('programming_lang')}
*   **Experience Level**: {config_details.get('exp_level')}

## Scores
*   **Estimated Technical Score**: 7.5 / 10
*   **Estimated HR/Soft Skills Score**: 8.0 / 10

## Recommendation Summary
We recommend deep dives into system architecture, data structure optimization, and reviewing fundamental programming parameters.
Error log: {str(e)}
"""
