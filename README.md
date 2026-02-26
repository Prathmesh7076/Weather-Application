# Dynamic Weather Dashboard

A responsive, feature-rich weather forecast application built with HTML, Tailwind CSS, and Vanilla JavaScript. This application fetches real-time weather data and 5-day forecasts using the OpenWeatherMap API.

## Features
* **Location-Based Search:** Search for current weather and extended forecasts by city name.
* **Geolocation Support:** Fetch weather data based on the user's current location.
* **Interactive UI:** Responsive design that adapts to mobile, tablet, and desktop screens.
* **Dynamic Backgrounds:** The application background changes dynamically based on the current weather condition (e.g., sunny, rainy, cloudy, snowy).
* **Temperature Toggle:** Easily switch the current temperature reading between Celsius (°C) and Fahrenheit (°F).
* **Search History:** Automatically saves recent searches to local storage and populates a dropdown for quick access.
* **Extreme Weather Alerts:** Displays a warning banner if temperatures exceed 40°C.
* **Custom Error Handling:** Uses polished UI modals for error messages instead of native browser alerts.

## Technologies Used
* **HTML5**
* **CSS3 (Tailwind CSS via CDN & Custom CSS)**
* **JavaScript (ES6+)**
* **OpenWeatherMap API** (Geocoding API & 5-Day Forecast API)
* **FontAwesome** (Icons)

## Setup Instructions
1. Clone the repository to your local machine:
   \`git clone https://github.com/Prathmesh7076/Weather-Application.git\`
2. Open the project folder in your preferred code editor (e.g., VS Code).
3. Ensure you have an active OpenWeatherMap API key. If needed, replace the \`API_KEY\` variable inside \`script.js\` with your own key.
4. Open \`index.html\` in your browser to run the application (using an extension like Live Server is recommended for optimal performance).