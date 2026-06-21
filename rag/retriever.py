from .embeddings import get_embedding
from .pinecone_client import index

def retrieve(query, category=None, top_k=5):
    """
    Retrieves the most relevant documents for a given query from the Pinecone vector database.
    
    Args:
        query (str): The user's query or legal question.
        category (str, optional): The document category to filter by (e.g., 'labour_laws', 'contracts').
        top_k (int): Number of top most relevant chunks to return.
        
    Returns:
        list of dict: Retrieved documents containing text, source, and relevance score.
    """
    # Generate the embedding for the search query
    query_vector = get_embedding(query)

    # Prepare the query parameters for Pinecone
    query_params = {
        "vector": query_vector,
        "top_k": top_k,
        "include_metadata": True
    }

    # If a specific category is requested, apply metadata filtering
    if category:
        query_params["filter"] = {
            "category": {"$eq": category}
        }

    # Execute the search against the Pinecone index
    results = index.query(**query_params)

    # Extract and return the results
    retrieved_documents = []
    if "matches" in results:
        for match in results["matches"]:
            metadata = match.get("metadata", {})
            text = metadata.get("text", "")
            source = metadata.get("source", "unknown")
            score = match.get("score", 0.0)
            
            retrieved_documents.append({
                "text": text,
                "source": source,
                "score": score
            })

    return retrieved_documents


def format_context_for_llm(retrieved_documents):
    """
    Formats the list of retrieved document dictionaries into a structured text string
    that can be injected directly into the LLM's prompt context.
    """
    if not retrieved_documents:
        return "No relevant legal context found."

    context_str = "--- Relevant Legal Context ---\n\n"
    for i, doc in enumerate(retrieved_documents, 1):
        context_str += f"Source [{doc['source']}] (Relevance: {doc['score']:.4f}):\n{doc['text']}\n\n"
    context_str += "------------------------------"
    
    return context_str
