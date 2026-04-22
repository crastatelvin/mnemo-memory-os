# ============================================
# Project: MNEMO — AI Personal Memory OS
# Author: Telvin Crasta
# License: CC BY-NC 4.0
# ============================================

from google import genai
import os
from dotenv import load_dotenv

load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

async def get_embedding_async(text: str) -> list:
    result = await client.aio.models.embed_content(
        model="text-embedding-004",
        contents=text[:8000]
    )
    return result.embeddings[0].values

async def analyze_memory_async(content: str) -> dict:
    prompt = f"""
You are MNEMO, an intelligent personal memory assistant.

Analyze this memory/thought and extract structured information.

MEMORY: {content[:500]}

Return EXACTLY in this format:
SUMMARY: [one sentence summary, max 100 chars]
EMOTION: [one of: neutral, happy, reflective, excited, concerned, inspired, nostalgic]
TAGS: [3-5 comma-separated relevant tags]
IMPORTANCE: [1-5, where 5 is extremely important]
MEMORY_TYPE: [one of: working, episodic, semantic]
THEMES: [2-3 broader themes this connects to, comma-separated]
"""
    try:
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt
        )
        return _parse_memory_analysis(response.text)
    except Exception as e:
        print(f"Error in analyze_memory: {e}")
        return {
            "summary": content[:80],
            "emotion": "neutral",
            "tags": [],
            "importance": 1,
            "memory_type": "working",
            "themes": []
        }

async def answer_memory_question_async(question: str, relevant_memories: list, stats: dict) -> str:
    memory_context = "\n\n".join([
        f"Memory [{m.get('memory_type', 'working').upper()}] ({m.get('created_at', '')[:10]}):\n{m.get('content', '')}\nTags: {m.get('tags', [])}"
        for m in relevant_memories[:8]
    ])

    prompt = f"""
You are MNEMO, a deeply intelligent personal AI memory assistant.
You have access to the user's personal memory database.

MEMORY STATISTICS:
Total memories: {stats.get('total', 0)}
By type: {stats.get('by_type', {})}

RELEVANT MEMORIES:
{memory_context}

USER QUESTION: {question}

Answer thoughtfully and personally, as if you deeply know this person.
Reference specific memories when relevant.
Be insightful, not just factual — notice patterns, connections, and themes.
Keep response under 200 words.
"""
    try:
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt
        )
        return response.text.strip()
    except Exception as e:
        return f"Unable to answer at this time: {str(e)[:80]}"

async def generate_memory_insights_async(memories: list) -> str:
    if not memories:
        return "No memories yet to analyze."
    content_sample = "\n".join([m.get("content", "")[:100] for m in memories[:15]])
    prompt = f"""
You are MNEMO analyzing a person's recent memories and thoughts.

RECENT MEMORIES:
{content_sample}

Generate a brief, insightful reflection (3-4 sentences) covering:
- What themes keep appearing
- What this person seems to care about most
- One observation about their thinking patterns
Write warmly and personally, like a wise companion.
"""
    try:
        response = await client.aio.models.generate_content(
            model="gemini-2.0-flash",
            contents=prompt
        )
        return response.text.strip()
    except Exception:
        return "Your memory constellation is growing. Keep capturing your thoughts."

async def generate_serendipity_async(memory: dict) -> str:
    prompt = f"You are MNEMO. A user is looking at this old memory: '{memory.get('content')}'. Explain briefly (1-2 sentences) why this memory is profoundly interesting to reflect on today."
    try:
        response = await client.aio.models.generate_content(model="gemini-2.0-flash", contents=prompt)
        return response.text.strip()
    except: return "An old echo from your constellation."

async def fuse_memories_async(m1: dict, m2: dict) -> str:
    prompt = f"You are MNEMO. Fuse these two distinct thoughts into a single profound new insight. 1: '{m1.get('content')}'. 2: '{m2.get('content')}'. Generate a brief (1-2 sentences) synthesized thought."
    try:
        response = await client.aio.models.generate_content(model="gemini-2.0-flash", contents=prompt)
        return response.text.strip()
    except: return "A connection forms in the void."

def _parse_memory_analysis(text: str) -> dict:
    result = {
        "summary": "", "emotion": "neutral",
        "tags": [], "importance": 1,
        "memory_type": "working", "themes": []
    }
    for line in text.split("\n"):
        line = line.strip()
        if line.startswith("SUMMARY:"):
            result["summary"] = line.replace("SUMMARY:", "").strip()[:100]
        elif line.startswith("EMOTION:"):
            em = line.replace("EMOTION:", "").strip().lower()
            result["emotion"] = em if em in ["neutral","happy","reflective","excited","concerned","inspired","nostalgic"] else "neutral"
        elif line.startswith("TAGS:"):
            result["tags"] = [t.strip() for t in line.replace("TAGS:", "").split(",") if t.strip()][:5]
        elif line.startswith("IMPORTANCE:"):
            try: result["importance"] = max(1, min(5, int(line.replace("IMPORTANCE:", "").strip()[0])))
            except: pass
        elif line.startswith("MEMORY_TYPE:"):
            mt = line.replace("MEMORY_TYPE:", "").strip().lower()
            result["memory_type"] = mt if mt in ["working","episodic","semantic"] else "working"
        elif line.startswith("THEMES:"):
            result["themes"] = [t.strip() for t in line.replace("THEMES:", "").split(",") if t.strip()][:3]
    return result
