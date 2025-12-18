# SanchAI Analytics - Weather Chat App

A modern, feature-rich web application with React frontend and FastAPI backend that uses Langchain and Openrouter to provide comprehensive weather information.

## 🌟 Features

- **💬 Advanced Chat Interface** with message bubbles and conversation history
- **🌤️ Detailed Weather Data** including temperature, humidity, wind, pressure, and visibility
- **📅 3-Day Weather Forecast** with min/max temperatures and conditions
- **🌡️ Unit Conversion** Toggle between Celsius (°C) and Fahrenheit (°F)
- **⭐ Favorite Cities** Save and quickly access your favorite locations
- **📍 Current Location Weather** Get weather for your current location
- **🏙️ Quick City Access** One-click weather for major cities
- **🎨 Weather Icons** Dynamic emojis based on weather conditions
- **📱 Responsive Design** Works on desktop and mobile devices
- **🤖 AI-Powered Responses** General conversation using Openrouter LLM
- **💾 Local Storage** Favorites persist across sessions
- **🕒 Message Timestamps** Track when messages were sent

## Setup

### Backend

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```

3. Set up environment variable for Openrouter API key:
   Create a `.env` file in the backend directory:
   ```
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   ```

4. Run the backend:
   ```
   uvicorn main:app --reload
   ```
   The backend will run on http://localhost:8000

### Frontend

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Run the frontend:
   ```
   npm run dev
   ```
   The frontend will run on http://localhost:5173

## 🚀 Usage

### Weather Queries
Try these commands:
- "What's the weather in Pune?"
- "Weather of Mumbai today"
- "Forecast for Delhi"
- "How's the weather in New York?"
- "Temperature in Bangalore"

### Features
- **Unit Toggle**: Click °C/°F button in header to switch temperature units
- **Favorites**: Click "⭐ Add to Favorites" on weather responses to save cities
- **Quick Cities**: Use sidebar buttons for instant weather of major cities
- **Current Location**: Click "📍 My Location" to get weather for your position
- **Clear Chat**: Use "🗑️ Clear" button to reset conversation
- **Forecast**: Ask for "forecast" to get 3-day weather predictions

### API Endpoints
- `POST /chat` - Send messages and get AI responses
- `GET /weather/{city}` - Direct weather data access

## 🛠️ Technical Stack

- **Frontend**: React 19, Vite, CSS3 with modern features
- **Backend**: FastAPI, Python 3.13
- **AI**: Langchain + Openrouter (GPT-3.5-turbo)
- **Weather API**: wttr.in (free, no API key required)
- **Geolocation**: Browser Geolocation API
- **Storage**: LocalStorage for favorites

## 📱 Mobile Support

The app is fully responsive and works on mobile devices with touch-friendly controls and optimized layouts.

## 🔒 Privacy

- Weather data is fetched from public APIs
- Location data is only used locally in your browser
- Favorites are stored locally on your device
- No personal data is sent to external servers