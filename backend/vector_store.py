# ============================================
# Project: MNEMO — AI Personal Memory OS
# Author: Telvin Crasta
# License: CC BY-NC 4.0
# ============================================

import chromadb
from chromadb.config import Settings
import os

# Create persistent storage directory
os.makedirs("./chroma_db", exist_ok=True)

# Use PersistentClient to save vectors to disk
client = chromadb.PersistentClient(path="./chroma_db")
collection = client.get_or_create_collection("mnemo_memories")

def index_memory(memory_id: int, content: str, embedding: list, memory_type: str):
    try:
        collection.upsert(
            documents=[content],
            embeddings=[embedding],
            ids=[f"mem_{memory_id}"],
            metadatas=[{"memory_id": memory_id, "memory_type": memory_type}]
        )
    except Exception as e:
        print(f"Error indexing memory: {e}")

def search_memories(query_embedding: list, n: int = 8) -> list:
    try:
        count = collection.count()
        if count == 0:
            return []
        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=min(n, count)
        )
        return [
            {"memory_id": meta.get("memory_id"), "distance": dist}
            for meta, dist in zip(results["metadatas"][0], results["distances"][0])
        ]
    except Exception as e:
        print(f"Error searching memories: {e}")
        return []

def remove_memory(memory_id: int):
    try:
        collection.delete(ids=[f"mem_{memory_id}"])
    except Exception as e:
        print(f"Error removing memory from Chroma: {e}")
