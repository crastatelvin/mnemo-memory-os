# ============================================
# Project: MNEMO — AI Personal Memory OS
# Author: Telvin Crasta
# License: CC BY-NC 4.0
# ============================================

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import json
import asyncio
import random
import os
import uuid

from database import (
    init_db, create_memory, get_memory, get_all_memories,
    star_memory, delete_memory, get_stats, upsert_theme, get_themes, update_memory
)
from gemini_service import (
    get_embedding_async, analyze_memory_async, 
    answer_memory_question_async, generate_memory_insights_async,
    generate_serendipity_async, fuse_memories_async
)
from vector_store import index_memory, search_memories, remove_memory
from connection_builder import build_connections, get_graph_data
from memory_analyzer import analyze_patterns

app = FastAPI(title="MNEMO — AI Personal Memory OS")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

os.makedirs("./uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

connections_ws: list[WebSocket] = []

async def broadcast(data: dict):
    disconnected = []
    for ws in connections_ws:
        try:
            await ws.send_text(json.dumps(data))
        except Exception:
            disconnected.append(ws)
            
    for ws in disconnected:
        if ws in connections_ws:
            connections_ws.remove(ws)

@app.on_event("startup")
async def startup():
    await init_db()

@app.websocket("/ws")
async def ws_endpoint(websocket: WebSocket):
    await websocket.accept()
    connections_ws.append(websocket)
    try:
        while True:
            # We don't really expect client messages, but we need to keep the connection open
            # and detect disconnects.
            data = await websocket.receive_text()
            # Could handle ping/pong here
    except WebSocketDisconnect:
        if websocket in connections_ws:
            connections_ws.remove(websocket)
    except Exception as e:
        print(f"WebSocket error: {e}")
        if websocket in connections_ws:
            connections_ws.remove(websocket)

@app.get("/")
def root():
    return {"status": "MNEMO ONLINE", "author": "Telvin Crasta", "version": "1.0"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename)[1].lower()
    allowed = {'.jpg', '.jpeg', '.png', '.gif', '.webp'}
    if ext not in allowed:
        return JSONResponse(status_code=400, content={"error": "Only image files allowed"})
    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = f"./uploads/{filename}"
    content = await file.read()
    with open(filepath, "wb") as f:
        f.write(content)
    return JSONResponse({"url": f"/uploads/{filename}"})

@app.post("/memories")
async def add_memory(body: dict):
    content = body.get("content", "").strip()
    if not content:
        return JSONResponse(status_code=400, content={"error": "Memory content required"})

    # AI analysis (Async)
    analysis = await analyze_memory_async(content)

    # Create memory
    memory_data = {
        "content": content,
        "memory_type": body.get("memory_type") or analysis["memory_type"],
        "emotion": body.get("emotion") or analysis["emotion"],
        "tags": body.get("tags") or analysis["tags"],
        "importance": body.get("importance") or analysis["importance"],
        "starred": body.get("starred", False),
        "ai_summary": analysis["summary"],
        "image_url": body.get("image_url", "")
    }
    memory = await create_memory(memory_data)

    # Update themes
    for theme in analysis.get("themes", []):
        await upsert_theme(theme)

    # Index in vector store + build connections
    try:
        all_memories = await get_all_memories(limit=200)
        embedding = await get_embedding_async(content)
        index_memory(memory["id"], content, embedding, memory["memory_type"])
        await build_connections(memory["id"], content, all_memories)
        
        # Refetch memory with its newly built connections
        memory = await get_memory(memory["id"])
    except Exception as e:
        print(f"Error in vector indexing or connection building: {e}")

    # Broadcast
    await broadcast({"event": "new_memory", "memory": memory})

    return JSONResponse(memory)

@app.put("/memories/{memory_id}")
async def edit_memory(memory_id: int, body: dict):
    content = body.get("content", "").strip()
    if not content:
        return JSONResponse(status_code=400, content={"error": "Memory content required"})
    
    # Analyze new content to get updated summary and tags
    analysis = await analyze_memory_async(content)
    
    memory = await update_memory(memory_id, content, analysis["summary"])
    
    try:
        # Re-index in vector store
        embedding = await get_embedding_async(content)
        index_memory(memory_id, content, embedding, memory["memory_type"])
        
        # Re-build connections
        all_memories = await get_all_memories(limit=200)
        await build_connections(memory_id, content, all_memories)
        memory = await get_memory(memory_id)
    except Exception as e:
        print(f"Error updating vector indexing: {e}")
        
    await broadcast({"event": "updated_memory", "memory": memory})
    return JSONResponse(memory)

@app.get("/memories/serendipity")
async def get_serendipity():
    memories = await get_all_memories(limit=200)
    if not memories: return JSONResponse({"memory": None})
    memory = random.choice(memories)
    reason = await generate_serendipity_async(memory)
    return JSONResponse({"memory": memory, "reason": reason})

@app.get("/memories")
async def list_memories(memory_type: str = None, limit: int = 100):
    memories = await get_all_memories(memory_type, limit)
    return JSONResponse(memories)

@app.get("/memories/{memory_id}")
async def get_single_memory(memory_id: int):
    memory = await get_memory(memory_id)
    if not memory:
        return JSONResponse(status_code=404, content={"error": "Memory not found"})
    return JSONResponse(memory)

@app.delete("/memories/{memory_id}")
async def delete_single_memory(memory_id: int):
    await delete_memory(memory_id)
    remove_memory(memory_id)
    await broadcast({"event": "deleted_memory", "memory_id": memory_id})
    return JSONResponse({"deleted": True})

@app.post("/memories/{memory_id}/star")
async def toggle_star(memory_id: int, body: dict):
    starred = body.get("starred", True)
    await star_memory(memory_id, starred)
    memory = await get_memory(memory_id)
    await broadcast({"event": "updated_memory", "memory": memory})
    return JSONResponse({"starred": starred})

@app.get("/graph")
async def get_graph():
    memories = await get_all_memories(limit=200)
    graph = get_graph_data(memories)
    return JSONResponse(graph)

@app.post("/ask")
async def ask_question(body: dict):
    question = body.get("question", "").strip()
    if not question:
        return JSONResponse(status_code=400, content={"error": "Question required"})

    try:
        embedding = await get_embedding_async(question)
        similar = search_memories(embedding, n=8)
        memory_ids = [s["memory_id"] for s in similar if s.get("memory_id")]

        relevant_memories = []
        for mid in memory_ids:
            m = await get_memory(mid)
            if m:
                relevant_memories.append(m)
    except Exception:
        relevant_memories = await get_all_memories(limit=10)

    stats = await get_stats()
    answer = await answer_memory_question_async(question, relevant_memories, stats)

    return JSONResponse({
        "question": question,
        "answer": answer,
        "sources": [m["id"] for m in relevant_memories[:4]]
    })

@app.get("/insights")
async def get_insights():
    memories = await get_all_memories(limit=50)
    insight = await generate_memory_insights_async(memories)
    patterns = await analyze_patterns(memories)
    stats = await get_stats()
    return JSONResponse({
        "insight": insight,
        "patterns": patterns,
        "stats": stats,
        "themes": await get_themes(10)
    })



@app.post("/memories/fuse")
async def fuse_memories(body: dict):
    m1_id = body.get("id1")
    m2_id = body.get("id2")
    m1 = await get_memory(m1_id)
    m2 = await get_memory(m2_id)
    if not m1 or not m2: return JSONResponse(status_code=404, content={"error": "Not found"})
    
    fused_content = await fuse_memories_async(m1, m2)
    analysis = await analyze_memory_async(fused_content)
    mem_data = {"content": fused_content, "memory_type": "semantic", "emotion": analysis["emotion"], "tags": analysis["tags"], "importance": 5, "starred": True, "ai_summary": analysis["summary"]}
    new_mem = await create_memory(mem_data)
    
    all_m = await get_all_memories()
    emb = await get_embedding_async(fused_content)
    index_memory(new_mem["id"], fused_content, emb, "semantic")
    await build_connections(new_mem["id"], fused_content, all_m)
    
    new_mem = await get_memory(new_mem["id"])
    await broadcast({"event": "new_memory", "memory": new_mem})
    return JSONResponse(new_mem)
