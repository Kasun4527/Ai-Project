from crewai import Crew, Process
from agents import (
    get_intent_agent, get_compliance_agent, get_contract_agent,
    get_registration_agent, get_startup_agent, get_aoa_agent, get_critic_agent
)
from .tasks import (
    create_intent_classification_task, create_compliance_analysis_task,
    create_contract_task, create_registration_guidance_task,
    create_startup_validation_task, create_aoa_generation_task,
    create_critic_review_task
)

# Orchestrator class to manage CrewAI agents and dynamic workflows
class LeXoraCrew:
    # Constructor to initialize the language model and all specialized agents
    def __init__(self, llm=None):
        self.llm = llm
        
        # Initialize all agents
        self.intent_agent = get_intent_agent(llm=self.llm)
        self.compliance_agent = get_compliance_agent(llm=self.llm)
        self.contract_agent = get_contract_agent(llm=self.llm)
        self.registration_agent = get_registration_agent(llm=self.llm)
        self.startup_agent = get_startup_agent(llm=self.llm)
        self.aoa_agent = get_aoa_agent(llm=self.llm)
        self.critic_agent = get_critic_agent(llm=self.llm)

    # Run the intent classification to determine the correct workflow
    def run_intent_classification(self, input_data):
        """
        Uses the Intent Classification Agent to determine the appropriate workflow.
        Returns a single string: 'compliance', 'contract', 'registration', 'startup', or 'aoa'.
        """
        # Create the intent classification task and execute it with the intent agent
        task = create_intent_classification_task(self.intent_agent, input_data)
        crew = Crew(
            agents=[self.intent_agent],
            tasks=[task],
            process=Process.sequential,
            verbose=True
        )
        return crew.kickoff()

    # Execute the specific workflow based on the classified intent
    def run_workflow(self, workflow_type, input_data):
        """
        Runs the appropriate specialized crew workflow based on the intent.
        Every workflow ends with the Critic Agent performing a final legal compliance review.
        """
        task1 = None
        main_agent = None

        # Route the task to the appropriate agent based on the workflow type
        if workflow_type == 'compliance':
            task1 = create_compliance_analysis_task(self.compliance_agent, input_data)
            main_agent = self.compliance_agent
        elif workflow_type == 'contract':
            task1 = create_contract_task(self.contract_agent, input_data)
            main_agent = self.contract_agent
        elif workflow_type == 'registration':
            task1 = create_registration_guidance_task(self.registration_agent, input_data)
            main_agent = self.registration_agent
        elif workflow_type == 'startup':
            task1 = create_startup_validation_task(self.startup_agent, input_data)
            main_agent = self.startup_agent
        elif workflow_type == 'aoa':
            task1 = create_aoa_generation_task(self.aoa_agent, input_data)
            main_agent = self.aoa_agent
        else:
            # Handle unsupported workflow types
            raise ValueError(f"Unknown workflow type: {workflow_type}")

        # The critic task will always execute second and receive the output of the first task
        task2 = create_critic_review_task(self.critic_agent, context_tasks=[task1])
        
        # Initialize and kickoff the Crew with the main agent and the critic agent
        crew = Crew(
            agents=[main_agent, self.critic_agent],
            tasks=[task1, task2],
            process=Process.sequential,
            verbose=True
        )
        return crew.kickoff()
