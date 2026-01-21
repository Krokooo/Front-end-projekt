import { useState, useEffect } from 'react';
import axios from 'axios'; 
import './App.css';

const API_KEY = "a24b6e8ca93419c3604e0ce070177b57";

const getWindDirection = (deg) => {
  const directions = ['Płn', 'Płn-Wsch', 'Wsch', 'Płd-Wsch', 'Płd', 'Płd-Zach', 'Zach', 'Płn-Zach'];
  const index = Math.round(deg / 45) % 8;
  return directions[index];
};

function App() {
  const [fiveCities, setFiveCities] = useState([]);
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const cities = ['Olsztyn', 'Wrocław', 'Kraków', 'Waszyngton', 'Berlin'];
    const requests = cities.map(c => 
      axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${c}&appid=${API_KEY}&units=metric&lang=pl`)
    );
    axios.all(requests)
      .then(responses => setFiveCities(responses.map(res => res.data)))
      .catch(err => console.error(err));
  }, []);

  const getWeather = async (e) => {
    if (e) e.preventDefault();
    if (!city) return;
    setLoading(true);
    setError(null);

    try {
      const [currentRes, forecastRes] = await Promise.all([
        axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=pl`),
        axios.get(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=pl`)
      ]);

      setWeather(currentRes.data);
      const dailyData = forecastRes.data.list.filter(item => item.dt_txt.includes("12:00:00"));
      setForecast(dailyData);
    } catch (err) {
      setError("Nie znaleziono miasta.");
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-wrapper">
      <div className="weather-container">
        <h1>Pogoda z Axios Pro</h1>
        <form onSubmit={getWeather}>
          <input 
            type="text" 
            value={city} 
            onChange={(e) => setCity(e.target.value)} 
            placeholder="Wpisz miasto..." 
          />
          <button className='buttonOne' type="submit">Szukaj</button>
        </form>

        {loading && <p>Ładowanie...</p>}
        {error && <p style={{color: 'red'}}>{error}</p>}

        {weather && (
          <div className="weather">
            <h2>Aktualnie w: {weather.name}</h2>
            <p style={{ fontSize: '32px', fontWeight: 'bold', margin: '10px 0' }}>{Math.round(weather.main.temp)}°C</p>
            <p>{weather.weather[0].description}</p>
            
            <div className="details-grid">
              <div className="detail-item">
                <strong>Wiatr:</strong> {weather.wind.speed} m/s ({getWindDirection(weather.wind.deg)})
              </div>
              <div className="detail-item">
                <strong>Zachmurzenie:</strong> {weather.clouds.all}%
              </div>
              <div className="detail-item">
                <strong>Opady (1h):</strong> {weather.rain ? `${weather.rain['1h']} mm` : (weather.snow ? `${weather.snow['1h']} mm` : '0 mm')}
              </div>
            </div>

            <hr />
            <h3>Prognoza 5-dniowa (12:00)</h3>
            <div className="forecast-container">
              {forecast.map((day) => (
                <div key={day.dt} className="forecast-item-extended">
                  <p className="forecast-date">
                    {new Date(day.dt * 1000).toLocaleDateString('pl-PL', {day: 'numeric', month: 'numeric'})}
                  </p> 
                  <img src={`https://openweathermap.org/img/wn/${day.weather[0].icon}.png`} alt="icon" />
                  <p className="forecast-temp">{Math.round(day.main.temp)}°C</p>
                  
                  <div className="forecast-details">
                    <p title="Prawdopodobieństwo opadów">🌧️ {Math.round(day.pop * 100)}%</p>
                    <p title="Ilość opadów (3h)">💧 {day.rain ? day.rain['3h'] : (day.snow ? day.snow['3h'] : 0)} mm</p>
                    <p title="Prędkość wiatru">💨 {day.wind.speed} m/s</p>
                    <p title="Zachmurzenie">☁️ {day.clouds.all}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className='weather-container' style={{ marginTop: '20px' }}>
        <h2>Popularne miasta:</h2>
        <ol className="popular-cities-list">
          {fiveCities.map((item) => (
            <li key={item.id} className="city-list-item">
              <div className="city-header">
                <strong>{item.name}</strong>: {Math.round(item.main.temp)}°C - {item.weather[0].description}
              </div>
              
              {/* DODANE SZCZEGÓŁY DLA 5 MIAST */}
              <div className="details-grid mini-details">
                <div className="detail-item">
                  <strong>Wiatr:</strong> {item.wind.speed} m/s ({getWindDirection(item.wind.deg)})
                </div>
                <div className="detail-item">
                  <strong>Zachmurzenie:</strong> {item.clouds.all}%
                </div>
                <div className="detail-item">
                  <strong>Opady:</strong> {item.rain ? `${item.rain['1h']} mm` : (item.snow ? `${item.snow['1h']} mm` : '0 mm')}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default App;