# GeoSense AI - Documentation

GeoSense AI is a local-first, zero-cost spatial command center and civic service harness. It empowers citizens to report local issues (such as potholes, water leaks, public safety hazards, and sanitation concerns) using interactive maps and image uploads. At the same time, it provides municipal operators with a real-time command dashboard featuring automated AI triage, spatial clustering assessment, and a context-aware chat assistant.

---

## Technical Stack

The application is structured as a decoupled client-server architecture with dual-mode storage fallbacks for zero-config development.

### 1. Frontend Client
* **Framework**: [React](https://react.dev/) (v18.2) + [Vite](https://vitejs.dev/) (v5.1) build system.
* **Styling**: [Tailwind CSS](https://tailwindcss.com/) (v3.4) for layout and typography, custom glassmorphic styling, and interactive micro-animations.
* **Mapping / Geospatial**: [Leaflet](https://leafletjs.com/) (v1.9) and [React-Leaflet](https://react-leaflet.js.org/) (v4.2) for dynamic geospatial visualization and click-to-pin coordinate plotting.
* **Geocoding**: OpenStreetMap [Nominatim API](https://nominatim.org/) integration for address lookup.
* **Charts & Analytics**: [Recharts](https://recharts.org/) (v2.12) for rendering department incident distributions and time-series reports trends.
* **Icons**: [Lucide React](https://lucide.dev/) (v0.344) vector icon pack.
* **Dual-Mode Sync**: Operates in **Live API** mode when the backend is active, with an automatic/manual toggle to **Demo Mode** leveraging client-side `localStorage` data persistence and local heuristics.

### 2. Backend Server
* **Language & Runtime**: Python (v3.11)
* **API Framework**: [FastAPI](https://fastapi.tiangolo.com/) (v0.110) with asynchronous lifespan handlers and static uploads hosting.
* **Web Server**: [Uvicorn](https://www.uvicorn.org/) standard ASGI server.
* **Database & ORM**: [SQLAlchemy](https://www.sqlalchemy.org/) (v2.0) for schema definitions and queries, paired with [GeoAlchemy2](https://geoalchemy2.readthedocs.io/) (v0.14) and [Shapely](https://shapely.readthedocs.io/) (v2.0) for PostgreSQL spatial processing.
* **Database Modes**:
  * **PostgreSQL + PostGIS**: Utilizes a PostgreSQL database with PostGIS geospatial indexing for high-precision spatial distance querying (`ST_DWithin`).
  * **SQLite (Fallback)**: Automatically creates and mounts a local SQLite file (`geosense.db`) and computes distances using mathematical Haversine calculations in Python if PostgreSQL/PostGIS is offline, ensuring a zero-config setup.
* **AI Integration**: [Google GenAI SDK](https://github.com/google/generative-ai-python) (v0.1.1) using the `gemini-2.5-flash` model. Uses Structured Outputs via Pydantic model validation. Fallbacks to a local rule-based heuristic parser if no API key is configured.

### 3. Containerization and Deployment
* **Orchestration**: `docker-compose.yml` defining:
  * `db`: A `postgis/postgis:15-3.3` image running spatial indexing.
  * `backend`: Dockerized python environment copying dependency requirements and running Uvicorn on port `8000`.

---

## File Structure

Below is the directory mapping of the project codebase:

```yaml
GeoSense AI/
│
├── docker-compose.yml          # Container configuration for PostGIS and Python backend
├── geosense.db                 # SQLite database (fallback local file)
├── pyrightconfig.json          # Python type checking configuration
│
├── backend/                    # Fast API Python Server
│   ├── Dockerfile              # Docker image packaging instructions
│   ├── requirements.txt        # Python external library dependencies
│   ├── seed.py                 # Resets schema and seeds initial database points
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py           # Application configurations (credentials, API endpoints)
│   │   ├── database.py         # Handles dual-mode engine setup (SQLite vs PostgreSQL)
│   │   ├── models.py           # SQLAlchemy IncidentReport model mapping database schema
│   │   ├── routes/
│   │   │   ├── analytics.py    # Analytics endpoints (summaries, categories, daily trends)
│   │   │   ├── chat.py         # RAG-based AI copilot endpoints
│   │   │   └── reports.py      # Core incident report operations (create, patch status, geojson)
│   │   └── services/
│   │       ├── ai_analysis.py  # Structured Gemini prompt and local backup heuristics
│   │       └── spatial.py      # Computes incident densities using PostGIS or Haversine math
│   └── uploads/                # Stores uploaded images statically for client serving
│
└── frontend/                   # React Single-Page Application (SPA)
    ├── index.html              # Core HTML file
    ├── package.json            # Node dependency configuration
    ├── vite.config.js          # Vite build tool setup
    ├── tailwind.config.js      # Styling configuration
    └── src/
        ├── App.jsx             # Main router and Live/Demo Mode checker
        ├── index.css           # Global layout classes and Leaflet dark-map overrides
        ├── main.jsx            # React root injection point
        ├── components/
        │   ├── ChatWidget.jsx  # AI Operations Copilot widget UI and messaging loop
        │   ├── MapView.jsx     # Leaflet wrapper mapping markers and selection pins
        │   └── ui/             # Reusable design tokens (Button, Card, Input, Textarea, etc.)
        ├── pages/
        │   ├── Dashboard.jsx   # Dashboard displaying map, KPI metrics, and charts
        │   └── ReportIssue.jsx # Wizard form for geocoding and submitting reports
        └── utils/
            └── mockData.js     # Fallback local data client-side stores & AI simulator
```

---

## Core Database Schema

The central entity in the database is the **`IncidentReport`** model:

| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `Integer` | Primary Key, Auto-incremented. |
| `title` | `String(255)` | Assessed summary under 8 words. |
| `description` | `Text` | Citizen's explanation of the issue. |
| `category` | `String(100)` | Department classification (`Infrastructure`, `Waste Management`, etc.). |
| `status` | `String(50)` | Action workflow status (`Open`, `In Progress`, `Resolved`). |
| `priority` | `String(50)` | Priority classification badge (`Low`, `Medium`, `High`, `Critical`). |
| `priority_score` | `Float` | Numerical ranking score (0.0 to 100.0) combining base severity + density. |
| `latitude` | `Float` | Pin latitude coordinate. |
| `longitude` | `Float` | Pin longitude coordinate. |
| `address` | `String(500)` | Text address geocoded by OSM Nominatim API or manual entry. |
| `location` | `Geometry(POINT)` | PostGIS geospatial column (only loaded when running PostgreSQL). |
| `image_url` | `String(500)` | Server path to uploaded photo under `/uploads`. |
| `ai_analysis` | `JSON` | Structured metadata: tags list, mitigation guidelines, and scores. |
| `created_at` | `DateTime` | Record insertion timestamp. |
| `updated_at` | `DateTime` | Last updated timestamp. |

---

## Key Features Briefly Explained

### 1. Incident Command Center (Dashboard Page)
The main hub for municipal administration to review the health of their territory.
* **KPI Metrics Board**: Tracks Total Reports, Active Tasks, High Urgency issues, and the Resolution Ratio.
* **Interactive Map**: Renders all reported complaints on a customized dark-themed Leaflet map. Pins are color-coded by priority (Critical: Fuchsia, High: Red, Medium: Yellow, Low: Green) and feature a pulsing glow.
* **Live Status Modifications**: Clicking a map pin opens a details card showing its description, uploaded image, and AI mitigation steps, with a dropdown to update the status in real time (`Open` ➔ `In Progress` ➔ `Resolved`).
* **Visual Filters**: Dropdown filters to subset records on the map by Category, Priority, and status.
* **Analytical Distributions**: Uses Recharts to show category count breakdowns via a Pie Chart and daily trends over time via a smooth Area Chart.

### 2. Civic Incident Reporting Wizard (Form Page)
A guided wizard that enables citizens to file local requests.
* **Step 1: Description**: Text entry where the citizen describes the problem.
* **Step 2: Geocoding & Mapping**: Allows searching for addresses via Nominatim OSM geocoding to automatically snap the map center, or manually clicking on the map to plot latitude/longitude.
* **Step 3: Visual Proof**: Option to attach files via drag-and-drop or file uploads.
* **Step 4: AI Assess & Review**: Displays the instant triage results returned by the backend. It presents:
  * A categorized tag set.
  * A base severity gauge out of 100.
  * A spatial density calculation showing the number of existing complaints within a 500m radius of the coordinate.
  * A dynamic priority rank that escalates the severity score by +10 points for each neighboring issue (up to a 100 limit).
  * An automated immediate action directive (mitigation guidelines).

### 3. AI Operations Copilot (RAG Chat Assistant)
A slide-out chatbot panel that functions as a conversational interface for system operators.
* **Context Injected (RAG)**: The backend API pulls current statistics (open/in progress/resolved counts) and lists details for the top 5 high-urgency incidents. This data is fed into Gemini's system instructions.
* **Interactive Querying**: The operator can ask questions like:
  * *"Summarize system status"*
  * *"List critical safety hazards"*
  * *"What is our current resolution ratio?"*
  * *"Show active utilities complaints"*
* **Local Fallback Engine**: If no API key is specified, the assistant falls back to local rules that parse the user's intent to display database figures, preventing service disruption.
