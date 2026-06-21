import sys
import os
from typing import Any, List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Add the project root to sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from llm.deepseek_client import ask_llm
from llm.groq import ask_groq_llm
from rag.retriever import retrieve, format_context_for_llm
from crew.crew_setup import LeXoraCrew

# Custom LLM Wrapper for CrewAI
from crewai.llms.base_llm import BaseLLM
from pydantic import Field

class DeepSeekLLM(BaseLLM):
    model: str = Field(default="DeepSeek-R1-Distill-Qwen-14B")

    def call(self, messages: Any, callbacks: Any = None, **kwargs: Any) -> str:
        if isinstance(messages, str):
            prompt = messages
        elif isinstance(messages, list):
            prompt = ""
            for msg in messages:
                if isinstance(msg, dict):
                    prompt += f"{msg.get('role', 'user')}: {msg.get('content', '')}\n"
                else:
                    prompt += f"{getattr(msg, 'role', 'user')}: {getattr(msg, 'content', '')}\n"
        else:
            prompt = str(messages)
            
        return ask_llm(prompt)


class GroqLLM(BaseLLM):
    model: str = Field(default="llama3-70b-8192")

    def call(self, messages: Any, callbacks: Any = None, **kwargs: Any) -> str:
        if isinstance(messages, str):
            prompt = messages
        elif isinstance(messages, list):
            prompt = ""
            for msg in messages:
                if isinstance(msg, dict):
                    prompt += f"{msg.get('role', 'user')}: {msg.get('content', '')}\n"
                else:
                    prompt += f"{getattr(msg, 'role', 'user')}: {getattr(msg, 'content', '')}\n"
        else:
            prompt = str(messages)
            
        return ask_groq_llm(prompt)


app = FastAPI(
    title="LeXora-AI Backend API",
    description="FastAPI backend for LeXora-AI Multi-Agent RAG System",
    version="1.0.0"
)

# Allow the Next.js frontend (localhost:3000) to reach this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for Request and Response
class QueryRequest(BaseModel):
    query: str

class QueryResponse(BaseModel):
    intent: str
    response: str
    context_used: list

@app.post("/api/ask", response_model=QueryResponse)
def ask_lexora(request: QueryRequest):
    try:
        query = request.query
        
        # Initialize the Custom LLM and CrewAI Orchestrator
        custom_llm = DeepSeekLLM(model="DeepSeek-R1-Distill-Qwen-14B")
        orchestrator = LeXoraCrew(llm=custom_llm)
        
        # Intent Classification Agent Workflow
        print(f"Classifying intent for query: {query}")
        intent_output = orchestrator.run_intent_classification(query)
        intent = str(intent_output).strip().lower()
        
        # Parse the intent (fallback to general/compliance if LLM hallucinates)
        valid_intents = ['compliance', 'contract', 'registration', 'startup', 'aoa']
        matched_intent = "compliance"  # Default fallback
        for valid in valid_intents:
            if valid in intent:
                matched_intent = valid
                break
                
        print(f"Detected Intent: {matched_intent}")
        
        # Retrieve Context via RAG (Pinecone)
        # Map intents to the document categories defined in loader.py
        category_map = {
            'compliance': 'labour_laws',
            'contract': 'contracts',
            'registration': 'registration_docs',
            'startup': 'startup_rules',
            'aoa': 'companies_act'
        }
        category = category_map.get(matched_intent)
        
        print(f"Retrieving documents from Pinecone for category: {category}")
        retrieved_docs = retrieve(query, category=category, top_k=5)
        context_str = format_context_for_llm(retrieved_docs)
        
        # Construct Final Prompt with Context
        full_input = (
            f"User Query: {query}\n\n"
            f"--- Retrieved Legal Context from Knowledge Base ---\n"
            f"{context_str}\n\n"
            f"Please fulfill the user's query utilizing the provided legal context above."
        )
        
        # Execute the Multi-Agent Orchestration Workflow (Main Agent -> Critic Agent)
        print(f"Executing '{matched_intent}' workflow...")
        final_output = orchestrator.run_workflow(matched_intent, full_input)
            
        return QueryResponse(
            intent=matched_intent,
            response=str(final_output),
            context_used=retrieved_docs
        )

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/ask-groq", response_model=QueryResponse)
def ask_lexora_groq(request: QueryRequest):
    try:
        query = request.query
        
        # Initialize the Custom LLM and CrewAI Orchestrator
        custom_llm = GroqLLM(model="llama-3.3-70b-versatile")
        orchestrator = LeXoraCrew(llm=custom_llm)
        
        # Intent Classification Agent Workflow
        print(f"Classifying intent for query (Groq): {query}")
        intent_output = orchestrator.run_intent_classification(query)
        intent = str(intent_output).strip().lower()
        
        # Parse the intent (fallback to general/compliance if LLM hallucinates)
        valid_intents = ['compliance', 'contract', 'registration', 'startup', 'aoa']
        matched_intent = "compliance"  # Default fallback
        for valid in valid_intents:
            if valid in intent:
                matched_intent = valid
                break
                
        print(f"Detected Intent: {matched_intent}")
        
        # Retrieve Context via RAG (Pinecone)
        # Map intents to the document categories defined in loader.py
        category_map = {
            'compliance': 'labour_laws',
            'contract': 'contracts',
            'registration': 'registration_docs',
            'startup': 'startup_rules',
            'aoa': 'companies_act'
        }
        category = category_map.get(matched_intent)
        
        print(f"Retrieving documents from Pinecone for category: {category}")
        retrieved_docs = retrieve(query, category=category, top_k=5)
        context_str = format_context_for_llm(retrieved_docs)
        
        # Construct Final Prompt with Context
        full_input = (
            f"User Query: {query}\n\n"
            f"--- Retrieved Legal Context from Knowledge Base ---\n"
            f"{context_str}\n\n"
            f"Please fulfill the user's query utilizing the provided legal context above."
        )
        
        # Execute the Multi-Agent Orchestration Workflow (Main Agent -> Critic Agent)
        print(f"Executing '{matched_intent}' workflow...")
        final_output = orchestrator.run_workflow(matched_intent, full_input)
            
        return QueryResponse(
            intent=matched_intent,
            response=str(final_output),
            context_used=retrieved_docs
        )

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
def read_root():
    return {"message": "Welcome to the LeXora-AI Backend API. Use POST /api/ask to query the system."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
