from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from langchain_openai import ChatOpenAI
import requests
import os
import re
from dotenv import load_dotenv
from typing import Dict, List

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_weather_icon(condition: str) -> str:
    """Get weather emoji based on condition."""
    condition = condition.lower()
    icons = {
        'sunny': '☀️',
        'clear': '☀️',
        'partly cloudy': '⛅',
        'cloudy': '☁️',
        'overcast': '☁️',
        'rain': '🌧️',
        'light rain': '🌦️',
        'heavy rain': '🌧️',
        'snow': '❄️',
        'thunderstorm': '⛈️',
        'fog': '🌫️',
        'mist': '🌫️',
        'windy': '💨'
    }
    for key, icon in icons.items():
        if key in condition:
            return icon
    return '🌤️'

def get_detailed_weather(city: str, unit: str = 'C') -> Dict:
    """Get detailed current weather for a city."""
    try:
        response = requests.get(f"https://wttr.in/{city}?format=j1")
        data = response.json()
        current = data['current_condition'][0]

        temp_key = 'temp_C' if unit == 'C' else 'temp_F'
        feels_key = 'FeelsLikeC' if unit == 'C' else 'FeelsLikeF'

        return {
            'city': city,
            'temperature': current[temp_key],
            'feels_like': current[feels_key],
            'condition': current['weatherDesc'][0]['value'],
            'icon': get_weather_icon(current['weatherDesc'][0]['value']),
            'humidity': current['humidity'],
            'wind_speed': current['windspeedKmph'],
            'wind_direction': current['winddir16Point'],
            'pressure': current['pressure'],
            'visibility': current['visibility'],
            'unit': unit
        }
    except Exception as e:
        return {'error': f"Couldn't fetch weather data: {str(e)}"}

def get_forecast(city: str, days: int = 3, unit: str = 'C') -> List[Dict]:
    """Get weather forecast for next few days."""
    try:
        response = requests.get(f"https://wttr.in/{city}?format=j1")
        data = response.json()
        forecast = []

        for i in range(min(days, len(data.get('weather', [])))):
            day_data = data['weather'][i]
            date = day_data['date']
            max_temp = day_data['maxtempC'] if unit == 'C' else day_data['maxtempF']
            min_temp = day_data['mintempC'] if unit == 'C' else day_data['mintempF']
            condition = day_data['hourly'][0]['weatherDesc'][0]['value']  # Midday condition
            icon = get_weather_icon(condition)

            forecast.append({
                'date': date,
                'max_temp': max_temp,
                'min_temp': min_temp,
                'condition': condition,
                'icon': icon,
                'unit': unit
            })

        return forecast
    except Exception as e:
        return [{'error': f"Couldn't fetch forecast: {str(e)}"}]

def format_weather_response(weather_data: Dict, include_forecast: bool = False, city: str = None) -> str:
    """Format weather data into a readable response."""
    if 'error' in weather_data:
        return weather_data['error']

    unit_symbol = '°C' if weather_data['unit'] == 'C' else '°F'

    response = f"{weather_data['icon']} **{weather_data['city']}**\n"
    response += f"Temperature: {weather_data['temperature']}{unit_symbol} (feels like {weather_data['feels_like']}{unit_symbol})\n"
    response += f"Condition: {weather_data['condition']}\n"
    response += f"Humidity: {weather_data['humidity']}%\n"
    response += f"Wind: {weather_data['wind_speed']} km/h {weather_data['wind_direction']}\n"
    response += f"Pressure: {weather_data['pressure']} hPa\n"
    response += f"Visibility: {weather_data['visibility']} km"

    return response

def format_forecast_response(forecast_data: List[Dict]) -> str:
    """Format forecast data into a readable response."""
    if not forecast_data or 'error' in forecast_data[0]:
        return forecast_data[0]['error'] if forecast_data else "No forecast data available"

    response = "📅 **3-Day Forecast**\n\n"
    for day in forecast_data:
        unit_symbol = '°C' if day['unit'] == 'C' else '°F'
        response += f"{day['icon']} {day['date']}: {day['min_temp']}-{day['max_temp']}{unit_symbol}, {day['condition']}\n"

    return response

llm = ChatOpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.getenv("OPENROUTER_API_KEY"),
    model="openai/gpt-3.5-turbo"
)

@app.post("/chat")
def chat(data: dict):
    query = data.get("message", "").lower()
    unit = data.get("unit", "C")  # Default to Celsius

    # Enhanced weather detection
    weather_patterns = [
        r'weather(?:\s+(?:of|in|for))?\s+(\w+)',
        r'what\'s?\s+the\s+weather\s+(?:in|for)?\s*(\w+)',
        r'how\'s?\s+the\s+weather\s+(?:in|for)?\s*(\w+)',
        r'temperature\s+(?:in|for)?\s*(\w+)',
        r'forecast\s+(?:for)?\s*(\w+)'
    ]

    city = None
    for pattern in weather_patterns:
        match = re.search(pattern, query)
        if match:
            city = match.group(1).capitalize()
            break

    if city:
        # Check if forecast is requested
        if 'forecast' in query or 'next' in query or 'days' in query:
            weather_data = get_detailed_weather(city, unit)
            forecast_data = get_forecast(city, 3, unit)
            if 'error' not in weather_data:
                response = format_weather_response(weather_data) + "\n\n" + format_forecast_response(forecast_data)
            else:
                response = weather_data['error']
        else:
            weather_data = get_detailed_weather(city, unit)
            response = format_weather_response(weather_data)
    else:
        # For other queries, use LLM
        try:
            response = llm.invoke(query)
            response = response.content
        except:
            response = "Sorry, I couldn't process your request."

    return {"response": response}

@app.get("/weather/{city}")
def get_weather_endpoint(city: str, unit: str = "C", forecast: bool = False):
    """API endpoint for direct weather data."""
    weather_data = get_detailed_weather(city, unit)
    if forecast:
        forecast_data = get_forecast(city, 3, unit)
        return {"current": weather_data, "forecast": forecast_data}
    return {"current": weather_data}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)