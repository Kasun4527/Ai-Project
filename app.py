import streamlit as st
import requests

st.set_page_config(page_title="LeXora-AI", page_icon="⚖️", layout="centered")

st.title("⚖️ LeXora-AI Legal Assistant")
st.markdown("Welcome to LeXora-AI! Ask any questions regarding Sri Lankan legal compliance, contracts, business registration, or other related queries.")

API_URL = "http://localhost:8000/api/ask"

# Initialize chat history
if "messages" not in st.session_state:
    st.session_state.messages = []

# Display chat messages from history on app rerun
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])
        if "context" in message and message["context"]:
            with st.expander("View Retrieved Context"):
                for i, doc in enumerate(message["context"]):
                    st.markdown(f"**Document {i+1}**")
                    st.json(doc)

# React to user input
if prompt := st.chat_input("What is your legal question?"):
    # Display user message in chat message container
    st.chat_message("user").markdown(prompt)
    # Add user message to chat history
    st.session_state.messages.append({"role": "user", "content": prompt})

    with st.spinner("Analyzing your query with LeXora-AI Crew..."):
        try:
            response = requests.post(API_URL, json={"query": prompt})
            response.raise_for_status()  # Raise an exception for bad status codes
            
            data = response.json()
            intent = data.get("intent", "Unknown")
            answer = data.get("response", "No response received.")
            context = data.get("context_used", [])

            # Display assistant response in chat message container
            with st.chat_message("assistant"):
                st.markdown(f"*Detected Intent: `{intent}`*")
                st.markdown(answer)
                
                if context:
                    with st.expander("View Retrieved Context"):
                        for i, doc in enumerate(context):
                            st.markdown(f"**Document {i+1}**")
                            st.json(doc)
            
            # Add assistant response to chat history
            st.session_state.messages.append({
                "role": "assistant", 
                "content": f"*Detected Intent: `{intent}`*\n\n{answer}",
                "context": context
            })
            
        except requests.exceptions.RequestException as e:
            error_msg = f"Error connecting to the backend API: {e}"
            st.error(error_msg)
            st.session_state.messages.append({"role": "assistant", "content": error_msg})
