# ============================================
# Project: MNEMO — AI Personal Memory OS
# Author: Telvin Crasta
# License: CC BY-NC 4.0
# ============================================

from collections import Counter
from database import get_themes

async def analyze_patterns(memories: list) -> dict:
    if not memories:
        return {"themes": [], "emotion_distribution": {}, "type_distribution": {}, "active_days": 0}

    # Emotion distribution
    emotions = [m.get("emotion", "neutral") for m in memories]
    emotion_dist = dict(Counter(emotions))

    # Type distribution
    types = [m.get("memory_type", "working") for m in memories]
    type_dist = dict(Counter(types))

    # Extract all tags
    all_tags = []
    for m in memories:
        all_tags.extend(m.get("tags", []))
    top_tags = [{"tag": t, "count": c} for t, c in Counter(all_tags).most_common(15)]

    # Active days
    dates = set()
    for m in memories:
        created = m.get("created_at", "")
        if created:
            dates.add(created[:10])

    # Get stored themes
    themes = await get_themes(10)

    return {
        "themes": themes,
        "top_tags": top_tags,
        "emotion_distribution": emotion_dist,
        "type_distribution": type_dist,
        "active_days": len(dates),
        "most_common_emotion": max(emotion_dist, key=emotion_dist.get) if emotion_dist else "neutral"
    }
