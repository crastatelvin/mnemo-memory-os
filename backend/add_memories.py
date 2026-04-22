import requests
import time

memories = [
    {"content": "Just started using Vite and React for the MNEMO frontend. The HMR is unbelievably fast compared to Webpack.", "memory_type": "working"},
    {"content": "I remember walking through the neon-lit streets of Neo-Tokyo. The rain was reflecting all the vibrant colors on the pavement.", "memory_type": "episodic"},
    {"content": "Water boils at 100 degrees Celsius under standard atmospheric pressure.", "memory_type": "semantic"},
    {"content": "Finally solved that D3.js force simulation bug. The nodes were overlapping because the collision radius wasn't accounting for the outer stroke width. Feeling very productive.", "memory_type": "working"},
    {"content": "I watched the sunrise over the Pacific Ocean last summer. The sky turned incredible shades of violet, amber, and cyan.", "memory_type": "episodic"},
    {"content": "Glassmorphism in CSS uses backdrop-filter: blur() along with semi-transparent backgrounds to create a frosted glass effect.", "memory_type": "semantic"},
]

for m in memories:
    try:
        res = requests.post("http://localhost:8000/memories", json=m)
        print("Added:", res.json().get('content', ''))
        time.sleep(0.5)
    except Exception as e:
        print("Error:", e)
