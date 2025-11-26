# AutoPetFeeder

Full-stack IoT pet feeder with automated scheduling, real-time telemetry, and AI-driven nutrition advice.

## Tech Stack
- **Frontend**: React (Web/Mobile Responsive) + Tailwind CSS + TypeScript
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **IoT/Messaging**: Mosquitto MQTT (WebSockets enabled)
- **AI**: Google Gemini (via Python Backend)
- **Hardware Simulation**: Python script

## Prerequisites
- Docker & Docker Compose
- Node.js & npm
- Python 3.9+

## Installation & Setup

1. **Clone & Environment Setup**
   ```bash
   cp .env.example .env
   # Add your Google Gemini API Key to .env
   ```

2. **Start Infrastructure (Mongo + MQTT)**
   ```bash
   docker-compose up -d
   ```

3. **Start Backend**
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```

4. **Start Frontend**
   In the root directory:
   ```bash
   # If using a bundler like Vite/Parcel (implied by file structure)
   npm install
   npm start 
   # OR simply serve the root if using a basic setup, but preferably use a React build tool.
   ```

5. **Run Hardware Simulator**
   ```bash
   cd tools
   pip install paho-mqtt
   python simulator.py
   ```

## Features
- **Live Dashboard**: View MJPEG camera stream and bowl weight.
- **Manual Feed**: Trigger 50-200g feeds instantly.
- **Nutrition AI**: Chat with Gemini about your pet's diet. The system calculates precise gram amounts deterministically based on weight/age/activity, and Gemini explains the plan.

## Troubleshooting
- **MJPEG Stream**: If the image doesn't load, ensure the `streamUrl` in `App.tsx` points to a reachable IP. The simulator does not stream video, only telemetry.
- **MQTT**: The backend connects to `mosquitto:1883`. The simulator connects to `localhost:1883`. Ensure ports are mapped correctly in docker-compose.
