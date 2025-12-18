import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [unit, setUnit] = useState('C')
  const [favorites, setFavorites] = useState([])
  const [currentLocation, setCurrentLocation] = useState(null)

  useEffect(() => {
    // Load favorites from localStorage
    const saved = localStorage.getItem('weatherFavorites')
    if (saved) {
      setFavorites(JSON.parse(saved))
    }

    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          })
        },
        (error) => {
          console.log('Geolocation error:', error)
        }
      )
    }
  }, [])

  const sendMessage = async () => {
    if (!message.trim()) return
    const userMessage = { text: message, sender: 'user', timestamp: new Date() }
    setMessages(prev => [...prev, userMessage])
    setLoading(true)
    setMessage('')
    try {
      const res = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage.text, unit }),
      })
      const data = await res.json()
      const botMessage = { text: data.response, sender: 'bot', timestamp: new Date() }
      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      const errorMessage = { text: 'Error: Could not connect to backend', sender: 'bot', timestamp: new Date() }
      setMessages(prev => [...prev, errorMessage])
    }
    setLoading(false)
  }

  const getCurrentLocationWeather = async () => {
    if (!currentLocation) {
      alert('Location access denied or unavailable')
      return
    }

    const locationMessage = { text: 'Getting weather for your location...', sender: 'user', timestamp: new Date() }
    setMessages(prev => [...prev, locationMessage])
    setLoading(true)

    try {
      // Use reverse geocoding to get city name (simplified)
      const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${currentLocation.lat}&longitude=${currentLocation.lon}&localityLanguage=en`)
      const geoData = await geoRes.json()
      const city = geoData.city || geoData.locality || 'your location'

      const res = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: `weather in ${city}`, unit }),
      })
      const data = await res.json()
      const botMessage = { text: data.response, sender: 'bot', timestamp: new Date() }
      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      const errorMessage = { text: 'Error: Could not get location weather', sender: 'bot', timestamp: new Date() }
      setMessages(prev => [...prev, errorMessage])
    }
    setLoading(false)
  }

  const addToFavorites = (city) => {
    if (!favorites.includes(city)) {
      const newFavorites = [...favorites, city]
      setFavorites(newFavorites)
      localStorage.setItem('weatherFavorites', JSON.stringify(newFavorites))
    }
  }

  const removeFromFavorites = (city) => {
    const newFavorites = favorites.filter(fav => fav !== city)
    setFavorites(newFavorites)
    localStorage.setItem('weatherFavorites', JSON.stringify(newFavorites))
  }

  const quickWeather = (city) => {
    setMessage(`weather in ${city}`)
    sendMessage()
  }

  const toggleUnit = () => {
    setUnit(unit === 'C' ? 'F' : 'C')
  }

  const clearChat = () => {
    setMessages([])
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🌤️ Weather Assistant</h1>
        <p>Ask me about the weather anywhere!</p>
        <div className="header-controls">
          <button onClick={toggleUnit} className="unit-toggle">
            °{unit}
          </button>
          <button onClick={clearChat} className="clear-btn">🗑️ Clear</button>
        </div>
      </header>

      <div className="content-area">
        <div className="sidebar">
        <div className="sidebar-section">
          <h3>⭐ Favorites</h3>
          {favorites.map(city => (
            <div key={city} className="favorite-item">
              <span onClick={() => quickWeather(city)}>{city}</span>
              <button onClick={() => removeFromFavorites(city)}>❌</button>
            </div>
          ))}
        </div>

        <div className="sidebar-section">
          <h3>📍 Quick Actions</h3>
          <button onClick={getCurrentLocationWeather} className="location-btn">
            📍 My Location
          </button>
          <button onClick={() => quickWeather('Mumbai')} className="quick-city">🏙️ Mumbai</button>
          <button onClick={() => quickWeather('Delhi')} className="quick-city">🏛️ Delhi</button>
          <button onClick={() => quickWeather('Bangalore')} className="quick-city">🏢 Bangalore</button>
        </div>
      </div>

      <div className="main-content">
        <div className="chat-window">
          <div className="messages">
            {messages.map((msg, index) => (
              <div key={index} className={`message ${msg.sender}`}>
                <div className="message-bubble">
                  <div className="message-content" dangerouslySetInnerHTML={{__html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}} />
                  {msg.sender === 'bot' && msg.text.includes('**') && (
                    <button
                      className="favorite-btn"
                      onClick={() => {
                        const cityMatch = msg.text.match(/\*\*(.*?)\*\*/);
                        if (cityMatch) addToFavorites(cityMatch[1]);
                      }}
                    >
                      ⭐ Add to Favorites
                    </button>
                  )}
                </div>
                <div className="message-time">
                  {msg.timestamp.toLocaleTimeString()}
                </div>
              </div>
            ))}
            {loading && (
              <div className="message bot">
                <div className="message-bubble">
                  <div className="typing">Typing...</div>
                </div>
              </div>
            )}
          </div>
          <div className="input-container">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about weather, e.g., 'What's the weather in Pune?' or 'forecast for Mumbai'"
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              disabled={loading}
            />
            <button onClick={sendMessage} disabled={loading || !message.trim()}>
              {loading ? '⏳' : '📤'}
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}

export default App
