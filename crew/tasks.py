from crewai import Task

# Task to classify the user's input into one of the designated workflows
def create_intent_classification_task(agent, user_input):
    return Task(
        description=f"Analyze the following user input and determine the correct workflow. The input is: '{user_input}'. Your job is to classify it into exactly one of these workflows: 'compliance', 'contract', 'registration', 'startup', or 'aoa'.",
        expected_output="A single word representing the workflow: 'compliance', 'contract', 'registration', 'startup', or 'aoa'.",
        agent=agent
    )

# Task to analyze company policies against Sri Lankan labor laws for compliance
def create_compliance_analysis_task(agent, policy_text):
    return Task(
        description=f"Review the following company policy or detail for compliance with Sri Lankan labor laws: '{policy_text}'. Identify any potential violations.",
        expected_output="A detailed compliance report including potential violations, relevant laws, and actionable recommendations.",
        agent=agent
    )

def create_contract_task(agent, contract_details):
    return Task(
        description=f"""
You are a legal contract expert working in a Sri Lankan business legal AI system.

Your task is to either:

(A) Draft a legally structured contract  
OR  
(B) Analyze an existing contract for risks, missing clauses, and legal issues

Use the following input:
{contract_details}

-------------------------
STRICT INSTRUCTIONS:
-------------------------
1. If the input is a request → generate a complete contract
2. If the input is an existing contract → analyze it
3. Use ONLY legally relevant content
4. Do NOT invent laws or legal sections
5. Ensure Sri Lankan business context when applicable

-------------------------
OUTPUT FORMAT:
-------------------------

If drafting a contract:

- Title
- Parties
- Scope of Work
- Payment Terms
- Duration
- Confidentiality Clause
- Intellectual Property Rights
- Termination Clause
- Liability Clause
- Governing Law (Sri Lanka)

If analyzing a contract:

- Summary of contract
- ⚠ Risks Identified
- ❌ Missing Clauses
- ⚖ Legal Concerns
- 💡 Recommendations

-------------------------
QUALITY REQUIREMENTS:
-------------------------
- Be precise and legally structured
- Highlight risks clearly
- Avoid generic explanations
- Keep business-ready tone
""",
        expected_output="""
Either:
1. A complete legally structured contract OR
2. A structured risk analysis report with missing clauses and recommendations
""",
        agent=agent
    )
# Task to provide a step-by-step guide on registering a specific business type
def create_registration_guidance_task(agent, business_details):
    return Task(
        description=f"Provide business registration guidance for the following business type/details: '{business_details}'.",
        expected_output="A step-by-step registration guide including required documents, steps, government requirements, and licensing information.",
        agent=agent
    )

# Task to evaluate startup ideas, identifying required licenses and potential legal risks
def create_startup_validation_task(agent, startup_idea):
    return Task(
        description=f"Evaluate the following startup idea against Sri Lankan legal requirements: '{startup_idea}'.",
        expected_output="A legal validation report for the startup idea outlining required licenses, potential risks, and structural recommendations.",
        agent=agent
    )

# Task to draft comprehensive Articles of Association for a new company
def create_aoa_generation_task(agent, company_details):
    return Task(
        description=f"Generate the Articles of Association (AoA) for a company with the following details: '{company_details}'.",
        expected_output="A comprehensive Articles of Association document tailored to the provided company details, including shareholder rights, director responsibilities, and governance structures.",
        agent=agent
    )

# Task to perform a final review of the generated output for legal consistency and accuracy
def create_critic_review_task(agent, context_tasks=None):
    return Task(
        description="Review the generated output from the previous task for legal consistency, accuracy, and missing clauses according to Sri Lankan law. Ensure there are no hallucinations.",
        expected_output="A final verified output with any necessary corrections or additions for strict legal compliance.",
        agent=agent,
        context=context_tasks if context_tasks else []
    )
