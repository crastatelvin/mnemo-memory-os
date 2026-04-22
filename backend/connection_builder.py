# ============================================
# Project: MNEMO — AI Personal Memory OS
# Author: Telvin Crasta
# License: CC BY-NC 4.0
# ============================================

from vector_store import search_memories
from gemini_service import get_embedding_async
from database import update_memory_connections

async def build_connections(memory_id: int, content: str, all_memories: list):
    """Find semantically related memories and build connections"""
    try:
        embedding = await get_embedding_async(content)
        similar = search_memories(embedding, n=6)

        connections = []
        for result in similar:
            related_id = result.get("memory_id")
            if related_id and related_id != memory_id:
                connections.append({
                    "id": related_id,
                    "distance": round(result["distance"], 3),
                    "strength": max(0, 1 - result["distance"])
                })

        connections = sorted(connections, key=lambda x: x["distance"])[:5]
        await update_memory_connections(memory_id, connections)
        return connections
    except Exception as e:
        print(f"Error building connections: {e}")
        return []

def get_graph_data(memories: list) -> dict:
    """Build graph data for constellation visualization"""
    nodes = []
    edges = []
    seen_edges = set()

    TYPE_COLORS = {
        "working": "#14b8a6",
        "episodic": "#f59e0b",
        "semantic": "#8b5cf6"
    }
    EMOTION_GLOW = {
        "happy": "#fbbf24",
        "excited": "#f97316",
        "inspired": "#06b6d4",
        "nostalgic": "#a78bfa",
        "concerned": "#ef4444",
        "reflective": "#8b5cf6",
        "neutral": "#6b7280"
    }

    for memory in memories:
        mid = memory["id"]
        nodes.append({
            "id": mid,
            "label": memory.get("ai_summary") or memory["content"][:40],
            "content": memory["content"],
            "type": memory.get("memory_type", "working"),
            "emotion": memory.get("emotion", "neutral"),
            "importance": memory.get("importance", 1),
            "starred": memory.get("starred", 0),
            "tags": memory.get("tags", []),
            "created_at": memory.get("created_at", ""),
            "image_url": memory.get("image_url", ""),
            "color": "#f43f5e" if memory.get("starred") else TYPE_COLORS.get(memory.get("memory_type", "working"), "#6b7280"),
            "glow": EMOTION_GLOW.get(memory.get("emotion", "neutral"), "#6b7280"),
            "size": 4 + memory.get("importance", 1) * 2
        })

        for conn in memory.get("connections", []):
            edge_key = tuple(sorted([mid, conn["id"]]))
            if edge_key not in seen_edges:
                seen_edges.add(edge_key)
                edges.append({
                    "source": mid,
                    "target": conn["id"],
                    "strength": conn.get("strength", 0.5),
                    "distance": conn.get("distance", 1)
                })

    return {"nodes": nodes, "edges": edges}
