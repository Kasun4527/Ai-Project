import os
import uuid
from langchain_community.document_loaders import DirectoryLoader, PyMuPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from embeddings import get_embedding
from pinecone_client import index

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")


def get_category(file_path):
    """Auto-tag category for better RAG filtering"""
    path = file_path.lower()

    if "labour" in path:
        return "labour_laws"
    elif "company" in path:
        return "companies_act"
    elif "contract" in path:
        return "contracts"
    elif "registration" in path:
        return "registration_docs"
    else:
        return "startup_rules"


def load_and_process_documents():
    print(f"Loading documents from: {DATA_DIR}")

    loader = DirectoryLoader(DATA_DIR, glob="**/*.pdf", loader_cls=PyMuPDFLoader)
    documents = loader.load()

    print(f"Loaded {len(documents)} pages")

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )

    chunks = splitter.split_documents(documents)

    print(f"Created {len(chunks)} chunks")

    batch_size = 50

    for i in range(0, len(chunks), batch_size):

        batch = chunks[i:i + batch_size]
        vectors = []

        for chunk in batch:

            text = chunk.page_content.strip()

            if not text:
                continue

            try:
                embedding = get_embedding(text)

                vector_id = str(uuid.uuid4())

                source_file = chunk.metadata.get("source", "unknown")

                category = get_category(source_file)

                metadata = {
                    "text": text,
                    "source": source_file,
                    "category": category
                }

                vectors.append({
                    "id": vector_id,
                    "values": embedding,
                    "metadata": metadata
                })

            except Exception as e:
                print(f"⚠️ Error processing chunk: {e}")
                continue

        if vectors:
            index.upsert(vectors=vectors)

            print(f"⬆ Uploaded batch {i//batch_size + 1}")

    print("✅ All documents uploaded successfully!")


if __name__ == "__main__":
    load_and_process_documents()