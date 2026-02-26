// --- API Configuration ---
// Make sure this is your generated key!
const API_KEY = 'c39c71bb84aea6b407df5b779a20ae5b'; 

// --- DOM Elements ---
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const historyDropdown = document.getElementById('historyDropdown');
const recentSearchesContainer = document.getElementById('recentSearchesContainer');

const initialPlaceholder = document.getElementById('initialPlaceholder');
const currentWeatherCard = document.getElementById('currentWeatherCard');
const forecastContainer = document.getElementById('forecastContainer');
const forecastGrid = document.getElementById('forecastGrid');
const weatherAlert = document.getElementById('weatherAlert');

const currentCityName = document.getElementById('currentCityName');
const currentTemp = document.getElementById('currentTemp');
const currentUnit = document.getElementById('currentUnit');
const currentWind = document.getElementById('currentWind');
const currentHumidity = document.getElementById('currentHumidity');
const currentWeatherIcon = document.getElementById('currentWeatherIcon');
const currentCondition = document.getElementById('currentCondition');
const unitToggleBtn = document.getElementById('unitToggleBtn');
const appBody = document.getElementById('app-body');

// Modal Elements
const errorModal = document.getElementById('errorModal');
const errorMessage = document.getElementById('errorMessage');
const closeModalBtn = document.getElementById('closeModalBtn');

// --- State Variables ---
let currentTempInCelsius = 0;
let isCelsius = true;
let searchHistory = JSON.parse(localStorage.getItem('weatherSearchHistory')) || [];

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    updateHistoryDropdown();
});

// --- Event Listeners ---
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (!city) {
        showError("Please enter a city name to search.");
        return;
    }
    getCoordinatesByCity(city);
});

locationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                getWeatherDetails(cityInput.value || "Your Location", latitude, longitude);
            },
            (error) => {
                showError("Location access denied. Please search by city name.");
            }
        );
    } else {
        showError("Geolocation is not supported by your browser.");
    }
});

historyDropdown.addEventListener('change', (e) => {
    const selectedCity = e.target.value;
    if (selectedCity) {
        cityInput.value = selectedCity;
        getCoordinatesByCity(selectedCity);
    }
});

unitToggleBtn.addEventListener('click', toggleTemperatureUnit);

closeModalBtn.addEventListener('click', () => {
    errorModal.classList.add('hidden');
});

// --- Core Functions ---

// 1. Fetch Coordinates from City Name
async function getCoordinatesByCity(cityName) {
    const geocodingURL = `http://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${API_KEY}`;
    
    try {
        const response = await fetch(geocodingURL);
        
        // Detailed error checking for API issues
        if (!response.ok) {
            if (response.status === 401) throw new Error("API Key is not activated yet. Please wait 15-30 mins after creation.");
            throw new Error(`Error: ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.length) {
            showError(`City "${cityName}" not found. Please check the spelling.`);
            return;
        }
        
        const { name, lat, lon } = data[0];
        saveToHistory(name);
        getWeatherDetails(name, lat, lon);
        
    } catch (error) {
        showError(error.message || "Failed to fetch location coordinates.");
    }
}

// 2. Fetch Weather using Coordinates
async function getWeatherDetails(cityName, lat, lon) {
    const weatherURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    
    try {
        const response = await fetch(weatherURL);
        
        if (!response.ok) {
             if (response.status === 401) throw new Error("API Key is not activated yet. Please wait 15-30 mins.");
             throw new Error(`Error: ${response.statusText}`);
        }

        const data = await response.json();
        
        // Filter the list to get one forecast per day
        const uniqueForecastDays = [];
        const fiveDayForecast = data.list.filter(forecast => {
            const forecastDate = new Date(forecast.dt_txt).getDate();
            if (!uniqueForecastDays.includes(forecastDate)) {
                return uniqueForecastDays.push(forecastDate);
            }
            return false;
        }).slice(0, 6); 
        
        // Remove current day to leave exactly 5 upcoming days
        const currentData = fiveDayForecast.shift(); 
        
        updateCurrentWeatherUI(cityName, currentData);
        updateExtendedForecastUI(fiveDayForecast);
        
    } catch (error) {
        showError(error.message || "Failed to fetch weather data.");
    }
}

// 3. Update Current Weather UI
function updateCurrentWeatherUI(cityName, data) {
    const date = data.dt_txt.split(" ")[0];
    currentTempInCelsius = data.main.temp;
    
    // Check extreme temperature alert
    if (currentTempInCelsius > 40) {
        weatherAlert.classList.remove('hidden');
    } else {
        weatherAlert.classList.add('hidden');
    }

    currentCityName.textContent = `${cityName} (${date})`;
    currentTemp.textContent = currentTempInCelsius.toFixed(1);
    currentWind.textContent = data.wind.speed;
    currentHumidity.textContent = data.main.humidity;
    
    const condition = data.weather[0].main;
    currentCondition.textContent = data.weather[0].description;
    currentWeatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    
    // Reset unit toggle state
    isCelsius = true;
    currentUnit.textContent = "°C";
    unitToggleBtn.textContent = "Switch to °F";

    // Dynamic Background
    setDynamicBackground(condition);

    // Show containers
    initialPlaceholder.classList.add('hidden');
    currentWeatherCard.classList.remove('hidden');
    forecastContainer.classList.remove('hidden');
    forecastContainer.classList.add('flex');
}

// 4. Update Extended Forecast UI
function updateExtendedForecastUI(forecastList) {
    forecastGrid.innerHTML = ""; 
    
    forecastList.forEach(data => {
        const date = data.dt_txt.split(" ")[0];
        const temp = data.main.temp.toFixed(1);
        const wind = data.wind.speed;
        const humidity = data.main.humidity;
        const icon = data.weather[0].icon;
        
        const cardHTML = `
            <div class="bg-gray-700 text-white rounded-xl p-4 shadow-md flex flex-col items-center text-center">
                <h4 class="font-bold text-sm mb-2">(${date})</h4>
                <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="icon" class="w-16 h-16">
                <p class="text-sm my-1"><i class="fas fa-temperature-half text-red-400"></i> Temp: <span class="font-semibold">${temp}°C</span></p>
                <p class="text-sm my-1"><i class="fas fa-wind text-gray-300"></i> Wind: <span class="font-semibold">${wind} M/S</span></p>
                <p class="text-sm my-1"><i class="fas fa-droplet text-blue-300"></i> Humidity: <span class="font-semibold">${humidity}%</span></p>
            </div>
        `;
        forecastGrid.insertAdjacentHTML("beforeend", cardHTML);
    });
}

// --- Helper Functions ---

function toggleTemperatureUnit() {
    if (isCelsius) {
        const tempInF = (currentTempInCelsius * 9/5) + 32;
        currentTemp.textContent = tempInF.toFixed(1);
        currentUnit.textContent = "°F";
        unitToggleBtn.textContent = "Switch to °C";
        isCelsius = false;
    } else {
        currentTemp.textContent = currentTempInCelsius.toFixed(1);
        currentUnit.textContent = "°C";
        unitToggleBtn.textContent = "Switch to °F";
        isCelsius = true;
    }
}

function saveToHistory(cityName) {
    if (!searchHistory.includes(cityName)) {
        searchHistory.unshift(cityName); 
        if (searchHistory.length > 5) searchHistory.pop(); 
        localStorage.setItem('weatherSearchHistory', JSON.stringify(searchHistory));
        updateHistoryDropdown();
    }
}

function updateHistoryDropdown() {
    if (searchHistory.length > 0) {
        recentSearchesContainer.classList.remove('hidden');
        const optionsHTML = `<option value="" disabled selected>Select a recently searched city</option>` + 
            searchHistory.map(city => `<option value="${city}">${city}</option>`).join('');
        historyDropdown.innerHTML = optionsHTML;
    } else {
        recentSearchesContainer.classList.add('hidden');
    }
}

function setDynamicBackground(condition) {
    appBody.classList.remove('bg-rainy', 'bg-sunny', 'bg-cloudy', 'bg-snowy', 'bg-default');
    
    switch (condition.toLowerCase()) {
        case 'rain':
        case 'drizzle':
        case 'thunderstorm':
            appBody.classList.add('bg-rainy');
            break;
        case 'clear':
            appBody.classList.add('bg-sunny');
            break;
        case 'clouds':
            appBody.classList.add('bg-cloudy');
            break;
        case 'snow':
            appBody.classList.add('bg-snowy');
            break;
        default:
            appBody.classList.add('bg-default');
            break;
    }
}

function showError(msg) {
    errorMessage.textContent = msg;
    errorModal.classList.remove('hidden');
}