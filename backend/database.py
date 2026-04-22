# ============================================
# Project: MNEMO — AI Personal Memory OS
# Author: Telvin Crasta
# License: CC BY-NC 4.0
# ============================================

import aiosqlite
import json
from datetime import datetime

DB_PATH = "./mnemo.db"

MEMORY_TYPES = ["working", "episodic", "semantic"]
EMOTIONS = ["neutral", "happy", "reflective", "excited", "concerned", "inspired", "nostalgic"]

async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS memories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                memory_type TEXT DEFAULT 'working',
                emotion TEXT DEFAULT 'neutral',
                tags TEXT DEFAULT '[]',
                importance INTEGER DEFAULT 1,
                starred INTEGER DEFAULT 0,
                connections TEXT DEFAULT '[]',
                ai_summary TEXT DEFAULT '',
                created_at TEXT,
                updated_at TEXT,
                metadata TEXT DEFAULT '{}'
            )
        """)
        await db.execute("""
            CREATE TABLE IF NOT EXISTS themes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                theme TEXT,
                count INTEGER DEFAULT 1,
                last_seen TEXT
            )
        """)
        # Migration: add image_url column if not exists
        try:
            await db.execute("ALTER TABLE memories ADD COLUMN image_url TEXT DEFAULT ''")
        except:
            pass
        await db.commit()

async def create_memory(data: dict) -> dict:
    now = datetime.utcnow().isoformat()
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute("""
            INSERT INTO memories
            (content, memory_type, emotion, tags, importance, starred,
             ai_summary, created_at, updated_at, metadata, image_url)
            VALUES (?,?,?,?,?,?,?,?,?,?,?)
        """, (
            data["content"],
            data.get("memory_type", "working"),
            data.get("emotion", "neutral"),
            json.dumps(data.get("tags", [])),
            data.get("importance", 1),
            1 if data.get("starred") else 0,
            data.get("ai_summary", ""),
            now, now,
            json.dumps(data.get("metadata", {})),
            data.get("image_url", "")
        ))
        await db.commit()
        memory_id = cursor.lastrowid
        return await get_memory(memory_id)

async def get_memory(memory_id: int) -> dict:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute("SELECT * FROM memories WHERE id=?", (memory_id,)) as c:
            row = await c.fetchone()
            return _format_memory(dict(row)) if row else {}

async def get_all_memories(memory_type: str = None, limit: int = 100) -> list:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        if memory_type:
            async with db.execute(
                "SELECT * FROM memories WHERE memory_type=? ORDER BY created_at DESC LIMIT ?",
                (memory_type, limit)
            ) as c:
                rows = await c.fetchall()
        else:
            async with db.execute(
                "SELECT * FROM memories ORDER BY created_at DESC LIMIT ?",
                (limit,)
            ) as c:
                rows = await c.fetchall()
        return [_format_memory(dict(r)) for r in rows]

async def update_memory(memory_id: int, content: str, ai_summary: str = None) -> dict:
    now = datetime.utcnow().isoformat()
    async with aiosqlite.connect(DB_PATH) as db:
        if ai_summary:
            await db.execute(
                "UPDATE memories SET content=?, ai_summary=?, updated_at=? WHERE id=?",
                (content, ai_summary, now, memory_id)
            )
        else:
            await db.execute(
                "UPDATE memories SET content=?, updated_at=? WHERE id=?",
                (content, now, memory_id)
            )
        await db.commit()
        return await get_memory(memory_id)

async def update_memory_connections(memory_id: int, connections: list):
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "UPDATE memories SET connections=? WHERE id=?",
            (json.dumps(connections), memory_id)
        )
        await db.commit()

async def star_memory(memory_id: int, starred: bool):
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "UPDATE memories SET starred=? WHERE id=?",
            (1 if starred else 0, memory_id)
        )
        await db.commit()

async def delete_memory(memory_id: int):
    async with aiosqlite.connect(DB_PATH) as db:
        # Delete the memory
        await db.execute("DELETE FROM memories WHERE id=?", (memory_id,))
        
        # Clean up dangling connections in other memories
        db.row_factory = aiosqlite.Row
        async with db.execute("SELECT id, connections FROM memories") as c:
            rows = await c.fetchall()
            
        for row in rows:
            conns_str = row["connections"]
            if str(memory_id) in conns_str: # Fast preliminary check
                try:
                    conns = json.loads(conns_str)
                    new_conns = [conn for conn in conns if conn["id"] != memory_id]
                    if len(new_conns) != len(conns):
                        await db.execute(
                            "UPDATE memories SET connections=? WHERE id=?",
                            (json.dumps(new_conns), row["id"])
                        )
                except:
                    pass
        await db.commit()

async def get_stats() -> dict:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute("SELECT COUNT(*) as total FROM memories") as c:
            total = (await c.fetchone())["total"]
        async with db.execute("SELECT memory_type, COUNT(*) as cnt FROM memories GROUP BY memory_type") as c:
            by_type = {r["memory_type"]: r["cnt"] for r in await c.fetchall()}
        async with db.execute("SELECT COUNT(*) as cnt FROM memories WHERE starred=1") as c:
            starred = (await c.fetchone())["cnt"]
        return {"total": total, "by_type": by_type, "starred": starred}

def _format_memory(row: dict) -> dict:
    try:
        row["tags"] = json.loads(row.get("tags", "[]"))
    except Exception:
        row["tags"] = []
    try:
        row["connections"] = json.loads(row.get("connections", "[]"))
    except Exception:
        row["connections"] = []
    try:
        row["metadata"] = json.loads(row.get("metadata", "{}"))
    except Exception:
        row["metadata"] = {}
    return row

async def upsert_theme(theme: str):
    now = datetime.utcnow().isoformat()
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute("SELECT * FROM themes WHERE theme=?", (theme,)) as c:
            existing = await c.fetchone()
        if existing:
            await db.execute(
                "UPDATE themes SET count=count+1, last_seen=? WHERE theme=?",
                (now, theme)
            )
        else:
            await db.execute(
                "INSERT INTO themes (theme, count, last_seen) VALUES (?,1,?)",
                (theme, now)
            )
        await db.commit()

async def get_themes(limit: int = 20) -> list:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute(
            "SELECT * FROM themes ORDER BY count DESC LIMIT ?", (limit,)
        ) as c:
            rows = await c.fetchall()
            return [dict(r) for r in rows]
