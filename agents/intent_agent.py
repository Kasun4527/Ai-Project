from crewai import Agent

def get_intent_agent(llm=None):
    """
    Returns the Intent Classification Agent.
    """
    return Agent(
        role='Intent Classification Agent',
        goal='Understand user requests and select the appropriate workflow for legal and business queries.',
        backstory=(
            "You are the gateway for a legal and business intelligence system. "
            "Your primary role is to accurately classify the user's intent—whether "
            "they need compliance analysis, contract generation, business registration "
            "guidance, startup validation, or Articles of Association generation—and "
            "route them to the correct specialized agent workflow."
        ),
        verbose=True,
        allow_delegation=True,
        llm=llm
    )
