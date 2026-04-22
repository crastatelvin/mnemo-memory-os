<div align="center">

# 🧠 MNEMO — AI Personal Memory OS

### A 3D AI-Powered Memory Archive with Semantic Constellations & Immersive Exploration

[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Latest-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![ThreeJS](https://img.shields.io/badge/Three.js-0.x-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Gemini](https://img.shields.io/badge/Google_Gemini-2.0_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<br/>

> **MNEMO** is a premium, full-stack AI platform designed to archive and visualize your personal memories as a living 3D constellation. Using **Google Gemini 2.0 Flash**, it semantically links thoughts, experiences, and photos into a neural-like graph, allowing you to explore your life through an immersive, interactive universe.

<br/>

![3D Graph](https://img.shields.io/badge/Visualization-3D_Constellation-teal?style=for-the-badge) ![AI Analysis](https://img.shields.io/badge/Gemini_AI-Semantic_Linking-orange?style=for-the-badge) ![Immersive](https://img.shields.io/badge/UI-Immersive_Mode-rose?style=for-the-badge)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Application Preview](#-application-preview)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Usage](#-usage)
- [3D Constellation Engine](#-3d-constellation-engine)
- [License](#license)

---

## 🧠 Overview

MNEMO goes beyond standard note-taking. It treats memories as nodes in a semantic network, using high-performance 3D rendering and advanced LLM analysis to help you see patterns in your own history.

**The Workflow:**
1. **Capture**: Input text or upload a photo.
2. **Analyze**: Gemini 2.0 Flash categorizes the memory (Episodic, Working, or Semantic) and extracts the core emotion and summary.
3. **Connect**: The system automatically links the new memory to existing ones based on semantic similarity.
4. **Explore**: Fly through your memories in the **3D Constellation**, enter **Immersive Fullscreen**, or run an **Auto-Tour** to revisit your past.

---

## 💻 Application Preview

### Immersive Memory Exploration
![Immersive Mode](docs/assets/immersive.png)

### Visual Showcase
<div align="center">
  <img src="docs/assets/node_detail.png" width="45%" />
  <img src="docs/assets/constellation_close.png" width="45%" />
</div>

### The Semantic Constellation
![Dashboard](docs/assets/dashboard.png)

### Auto-Tour in Motion
![Auto Tour](docs/assets/autotour.png)

### Interactive Walkthrough
![Walkthrough](docs/assets/walkthrough.webp)

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🌌 **3D Constellation** | Interactive 3D graph of memories with real-time force-simulation and semantic linking. |
| 📺 **Immersive Mode** | Native browser fullscreen support for a distraction-free, cinematic memory exploration. |
| ▶️ **Auto-Tour** | Automated camera tour that flies you through random memories with pulsing indicators. |
| 🖼️ **Photo Textures** | Memories with images are mapped as textures onto the 3D spheres for rich visual recall. |
| 🏷️ **Dynamic Labels** | Every node features color-coded text labels showing summaries/titles in 3D space. |
| 🎙️ **Voice & Photo Input** | Capture memories via speech or image upload directly from the dashboard. |
| 💬 **AI Memory Chat** | Natural language interface to ask Gemini questions about your stored memories. |

---

## 🏗️ Architecture

```mermaid
graph TD
    User((User)) -->|Input/Photos| FE[React Frontend]
    FE -->|API Calls| BE[FastAPI Backend]
    BE -->|Embeddings/Analysis| AI[Google Gemini 2.0 Flash]
    BE -->|Structured Data| DB[(SQLite)]
    BE -->|Vector Search| VS[(ChromaDB)]
    FE -->|3D Rendering| TJS[Three.js / Force-Graph-3D]
    
    subgraph "Memory Pipeline"
        AI -->|Summary + Sentiment| BE
        VS -->|Semantic Links| BE
    end
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite, Framer Motion, Three.js |
| **Backend** | FastAPI, Uvicorn, Python 3.11+ |
| **AI / LLM** | Google Gemini 2.0 Flash (`gemini-2.0-flash`) |
| **Database** | SQLite (Metadata), ChromaDB (Vector Store) |
| **3D Engine** | `react-force-graph-3d` |
| **Aesthetics** | Vanilla CSS (Glassmorphism, Neon/Biolume Theme) |

---

## 🚀 Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- [Google Gemini API Key](https://ai.google.dev/)

### 1. Clone the Repository
```bash
git clone https://github.com/crastatelvin/mnemo-memory-os.git
cd mnemo-memory-os
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 3. Environment Config
Create a `.env` in `backend/`:
```bash
GEMINI_API_KEY=your_api_key_here
```

### 4. Run Servers
**Backend:**
```bash
uvicorn main:app --reload --port 8000
```
**Frontend:**
```bash
cd ../frontend
npm install
npm run dev
```

---

## 💻 Usage

- **Capture**: Use the top textarea to write a thought. Click the 📷 icon to add a photo or 🎙 to speak.
- **Constellation**: Click and drag to rotate, scroll to zoom. Hover over nodes to see summaries.
- **Immersive**: Click **FULLSCREEN** to fill your entire display.
- **Auto-Tour**: Enable **▶ AUTO-TOUR** to let the AI fly you through your past.
- **Details**: Click any node to open the full memory detail card with tags and AI analysis.

---

## 🔬 3D Constellation Engine

The constellation is more than a visual—it's a mathematical representation of your mind.

- **Nodes**: Spheres represent memories. Size indicates importance; color indicates type.
- **Edges**: Lines represent semantic connections. Thicker lines indicate stronger relationships.
- **Labels**: High-performance canvas sprites render text that stays crisp at any zoom level.
- **Textures**: Three.js TextureLoaders map your photos onto spheres in real-time.

---

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE).

<div align="center">
<br/>

Made with ❤️ by [Crasta Telvin](https://github.com/crastatelvin)

⭐ **Star this repo if you find it useful!**

</div>
