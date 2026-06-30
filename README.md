# 🏙️ CivicLens AI — Hyperlocal Civic Issue Reporter

[![Hackathon](https://img.shields.io/badge/Built%20for-Vibe2Ship%20Hackathon-0ea5e9?style=for-the-badge&logo=google-cloud)](https://github.com/google)
[![AI](https://img.shields.io/badge/Powered%20by-Gemini%202.0%20Flash-indigo?style=for-the-badge&logo=google-gemini)](https://ai.google.dev/)
[![Platform](https://img.shields.io/badge/Platform-Google%20AI%20Studio-0f172a?style=for-the-badge&logo=google)](https://ai.google.dev/gemini-api/docs/aistudio-deploying)

An intelligent, multi-agent hyperlocal civic platform that turns citizen snapshots into high-fidelity, verified, and prioritized municipal work orders using Gemini 2.0 Vision.

---

## 📌 Problem It Solves

Traditional municipal issue reporting is broken. Cities rely on slow phone hotlines, convoluted web forms, or manual patrols. Reports are often duplicates, lack technical specificity, contain inappropriate images, or fail to assess priority relative to broader public safety. 

**CivicLens AI** bridges the gap between citizens and local authorities. By simply snapping a photo of a civic hazard (e.g., potholes, broken streetlights, water leaks, or graffiti), our **5-Agent Cooperative Pipeline** validates, duplicates-checks, severity-grades, locates, and formats a professional municipal report in seconds. It turns raw crowd-sourced noise into actionable, high-priority work orders.

---

## 🚀 Features List

*   **📱 Mobile-First Native Interface**: A fluid, responsive UI featuring seamless theme selection (Slate Light & Twilight Dark), bottom navigation bars, and touch-optimized components.
*   **👁️ Multi-Agent AI Pipeline**: An advanced, multi-turn sequential agent network utilizing **Gemini 2.0 Flash** with structured outputs (`responseMimeType: "application/json"`) to process, audit, and analyze reports.
*   **📍 Dynamic Interactive Map**: Interactive Leaflet.js neighborhood map that drops verified, priority-colored pins and allows manual location fine-tuning.
*   **📊 Executive Impact Dashboard**: Live metrics counting total reports, resolved hazards, active pending items, and real-time category distribution charts built with **Recharts**.
*   **🏆 Gamified Engagement**: Interactive user leaderboard, civic levels, custom "Reporter" achievements, and a **CivicScore** point reward system (+10 engagement points for reports/upvotes).
*   **🔔 Live Activity Center**: Real-time popover alerts detailing municipal resolutions and peer validation updates.
*   **⚡ High-Fidelity Demo Simulation**: A 1-click sandbox emulator simulating our complete agent workflow (with step-by-step progress bars and precise agent telemetry times) to demonstrate the platform without an API key.

---

## ⛓️ Cooperative Multi-Agent Pipeline

CivicLens AI uses a **sequential 5-agent collaborative network** to process incoming reports. Each agent has a distinct system instruction, operates over a structured JSON format, and feeds its output to the next stage.

```
 [ Raw Photo & Text ]
          │
          ▼
┌──────────────────┐
│  1. Vision Agent ├─► Identifies issue type, severity, and context from image
└─────────┬────────┘
          │ (JSON Output)
          ▼
┌──────────────────┐
│2.Validator Agent ├─► Screens out inappropriate files, fraud, and non-civic photos
└─────────┬────────┘
          │ (JSON Output)
          ▼
┌──────────────────┐
│3. Cluster Agent  ├─► Scans database coordinate radius for duplicate hazard clusters
└─────────┬────────┘
          │ (JSON Output)
          ▼
┌──────────────────┐
│4. Priority Agent ├─► Scores urgency (0-100) based on severity, density, and public risk
└─────────┬────────┘
          │ (JSON Output)
          ▼
┌──────────────────┐
│5.Reporter Agent  ├─► Generates formal, legally-compliant public works work orders
└──────────────────┘
          │
          ▼
 [ Verified, Prioritized Public Work Order ]
```

### Telemetry & Agent Breakdown

1.  **Vision Agent (Image & Text Analysis)**: Uses computer vision to analyze the image. Determines structural failure points, initial severity (1-10), confidence rate, and suggests immediate mitigation actions.
2.  **Validation Agent (Trust & Safety Audit)**: Performs safety screening to ensure the image contains public infrastructure. Filters out indoor scenes, spam, selfie pictures, or abusive materials.
3.  **Geo-Cluster Agent (Duplicate Filtering)**: Cross-references surrounding geographical coordinates in the active database. Identifies if the report is a duplicate or an escalation of a known localized cluster.
4.  **Priority Scoring Agent (Weighted Analytics)**: Calculates an urgency metric (0-100) using a weighted matrix (Severity: 25%, Density/Cluster: 20%, Danger Weight: 25%, Time Weight: 15%).
5.  **Report Generator Agent (Administrative Writer)**: Formats a professional, structured public works dispatch sheet with highly formal descriptions, formal hazard categories, and recommended municipal actions.

---

## 🛠️ Tech Stack

| Technology | Category | Purpose |
| :--- | :--- | :--- |
| **React 18 & Vite** | Frontend Framework | Responsive, type-safe Single Page Application (SPA) structure |
| **Tailwind CSS** | Styling | Custom theme-driven layout (Sky Blue & Slate accents) |
| **Leaflet.js** | Maps | High-performance interactive geographic plotting and pin pinning |
| **Motion** | Animations | Smooth page transitions and floating card entrance choreography |
| **Recharts & Lucide** | Visualizations & Icons | Dynamic bar/pie statistics and polished clean modern iconography |
| **Gemini 2.0 Flash** | Core AI | Structured data generation and vision capabilities |

---

## 💻 Running Locally

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18 or higher) installed on your system.

### Step 1: Clone and Install
1. Extract or clone this repository to your local drive.
2. Open your terminal in the project directory.
3. Install dependencies:
   ```bash
   npm install
   ```

### Step 2: Set Up Environment Variables (Optional)
To use the live Gemini pipeline, create a `.env` file in the root directory and add your Gemini API Key:
```env
VITE_GEMINI_API_KEY=your_actual_gemini_api_key_here
```
*(Note: If you do not have an API key, you can enter it directly inside the app's settings dialog, or simply use our pre-built 1-click **Demo Simulation** on the Report Screen to experience the full multi-agent pipeline immediately!)*

### Step 3: Spin Up Development Server
Run the local Vite development server:
```bash
npm run dev
```
Open your browser and navigate to **`http://localhost:3000`** (or the port specified in your terminal output) to explore CivicLens AI!

---

## 🌐 Deploying to Google AI Studio

You can deploy CivicLens AI directly from Google AI Studio as a web application accessible to your community. 

Refer to the official guide for detailed deployment instructions:
👉 [Deploying web apps from Google AI Studio](https://ai.google.dev/gemini-api/docs/aistudio-deploying)

---

## 📸 Screenshots & Interactive Demo

*Main Views:*
1.  **Report Hub**: Upload reports via custom photo picker, choose coordinates, and watch the 5-Agent pipeline execute in real time with high-contrast logs.
2.  **Neighborhood Map**: View active items, filter by level of urgency, read administrative summaries, and inspect clusters.
3.  **Impact Dashboard**: Explore total active, pending, and resolved statistics, combined with live category charts.
4.  **Civic Leaderboard**: Track top-contributing neighbors and check out civic engagement levels.

---

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).

---

## 🏆 Vibe2Ship Hackathon Project
**Created with ❤️ by Ajitesh Chaurasia**  
*Google AI Studio Developer Build • June 2026*
