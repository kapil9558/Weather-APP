if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(getWeatherByLocation, () => {
        getWeather('Ambajogai'); 
    });
} else {
    getWeather('Ambajogai');
}

async function getWeatherByLocation(position) {
    const { latitude, longitude } = position.coords;
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=celsius&windspeed_unit=kmh&timezone=Asia/Kolkata`);
    const data = await response.json();
    displayWeather(data, 'Hydreabad');
}

async function getWeather(city = 'Ambajogai') {
    document.getElementById('weatherContainer').innerHTML = '<div class="loading">Loading weather...</div>';
    
    const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    const geoData = await geoResponse.json();
    
    if (geoData.results && geoData.results.length > 0) {
        const { latitude, longitude, name } = geoData.results[0];
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&temperature_unit=celsius&windspeed_unit=kmh&timezone=Asia/Kolkata`
        );
        const weatherData = await weatherResponse.json();
        displayWeather(weatherData, name);
    } else {
        showError('City not found');
    }
}

function displayWeather(data, cityName) {
    const current = data.current_weather;
    const weatherCode = getWeatherDescription(current.weathercode);
    
    document.getElementById('weatherContainer').innerHTML = `
        <div class="city-name">${cityName}</div>
        <div class="temperature">${Math.round(current.temperature)}°C</div>
        <div class="details-block">
            <div class="detail-item">
                <span class="detail-label">Condition:</span>
                <span class="detail-value">${weatherCode}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Wind:</span>
                <span class="detail-value">${current.windspeed} km/h</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Feels like:</span>
                <span class="detail-value">${Math.round(current.temperature)}°C</span>
            </div>
        </div>
    `;
}

function showError(message) {
    document.getElementById('weatherContainer').innerHTML = `
        <div class="city-name error" style="padding: 40px; font-size: 1.2rem;">${message}</div>
    `;
}

function getWeatherDescription(code) {
    const codes = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast'
    };
    return codes[code] || 'Weather';
}


document.getElementById('cityInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        const city = this.value.trim();
        if (city) getWeather(city);
    }
});


document.querySelector('.search-btn').addEventListener('click', function() {
    const city = document.getElementById('cityInput').value.trim();
    if (city) getWeather(city);
});
