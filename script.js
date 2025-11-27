const API_KEY = '672724aa54ffee3bf436d6fbdd51b5e9'; 
const CURRENT_WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

document.getElementById('weatherBtn').addEventListener('click', getWeatherData);

function getWeatherData() {
    const city = document.getElementById('cityInput').value.trim();
    
    if (!city) {
        alert('Proszę wprowadzić nazwę miasta');
        return;
    }

   
    document.getElementById('currentWeather').innerHTML = '<p>Ładowanie...</p>';
    document.getElementById('forecastWeather').innerHTML = '<p>Ładowanie...</p>';

    
    getCurrentWeatherXHR(city);
    getForecastFetch(city);
}


function getCurrentWeatherXHR(city) {
    const url = `${CURRENT_WEATHER_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=pl`;
    
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    
    xhr.onload = function() {
        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            console.log('Current Weather Response:', data);
            displayCurrentWeather(data);
        } else {
            console.error('Błąd XMLHttpRequest:', xhr.status);
            document.getElementById('currentWeather').innerHTML = 
                '<p class="error">Błąd podczas pobierania bieżącej pogody</p>';
        }
    };
    
    xhr.onerror = function() {
        console.error('Błąd połączenia XMLHttpRequest');
        document.getElementById('currentWeather').innerHTML = 
            '<p class="error">Błąd połączenia</p>';
    };
    
    xhr.send();
}


function getForecastFetch(city) {
    const url = `${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=pl`;
    
    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            console.log('Forecast Response:', data);
            displayForecast(data);
        })
        .catch(error => {
            console.error('Błąd Fetch:', error);
            document.getElementById('forecastWeather').innerHTML = 
                '<p class="error">Błąd podczas pobierania prognozy</p>';
        });
}

function displayCurrentWeather(data) {
    const currentWeatherDiv = document.getElementById('currentWeather');
    
    const weatherInfo = `
        <div class="weather-info">
            <div>
                <h2>${data.name}, ${data.sys.country}</h2>
                <div class="temperature">${Math.round(data.main.temp)}°C</div>
                <p><strong>${data.weather[0].description}</strong></p>
            </div>
            <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" 
                 alt="${data.weather[0].description}" class="weather-icon">
            <div class="weather-details">
                <p>Odczuwalna: ${Math.round(data.main.feels_like)}°C</p>
                <p>Wilgotność: ${data.main.humidity}%</p>
                <p>Ciśnienie: ${data.main.pressure} hPa</p>
                <p>Wiatr: ${data.wind.speed} m/s</p>
            </div>
        </div>
    `;
    
    currentWeatherDiv.innerHTML = weatherInfo;
}

function displayForecast(data) {
    const forecastDiv = document.getElementById('forecastWeather');
    
    // Filtrujemy prognozy - bierzemy po jednej na dzień (co 24 godziny)
    const dailyForecasts = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);
    
    let forecastHTML = '<h3>Prognoza 5-dniowa</h3><div class="forecast-container">';
    
    dailyForecasts.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const dayName = date.toLocaleDateString('pl-PL', { weekday: 'short' });
        const dayDate = date.toLocaleDateString('pl-PL');
        
        forecastHTML += `
            <div class="forecast-item">
                <div><strong>${dayName}</strong></div>
                <div>${dayDate}</div>
                <img src="https://openweathermap.org/img/wn/${forecast.weather[0].icon}.png" 
                     alt="${forecast.weather[0].description}">
                <div class="temperature">${Math.round(forecast.main.temp)}°C</div>
                <div>${forecast.weather[0].description}</div>
                <div>Max: ${Math.round(forecast.main.temp_max)}°C</div>
                <div>Min: ${Math.round(forecast.main.temp_min)}°C</div>
            </div>
        `;
    });
    
    forecastHTML += '</div>';
    forecastDiv.innerHTML = forecastHTML;
}