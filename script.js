
// OpenWeatherMap API key
const API_KEY = "c3b60a508d5c7f6c09c11be5b207fbfd";

// HTML Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loader = document.getElementById("loader");
const message = document.getElementById("message");
const weatherSection = document.getElementById("weatherSection");

// Search button click
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    getWeather(city);
});

// Enter key search
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});

// Main weather function
async function getWeather(city) {

    loader.classList.remove("hidden");
    weatherSection.classList.add("hidden");
    message.textContent = "";
    searchBtn.disabled = true;

    try {

        // Current weather API
        const currentURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        // 5-day forecast API
        const forecastURL =
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        // Fetch both APIs together
        const [weatherResponse, forecastResponse] =
            await Promise.all([
                fetch(currentURL),
                fetch(forecastURL)
            ]);

        if (!weatherResponse.ok || !forecastResponse.ok) {
            if (weatherResponse.status === 404) {
                throw new Error("City not found! Please enter a correct city.");
            }

            if (weatherResponse.status === 401 ||
                forecastResponse.status === 401) {
                throw new Error("Invalid API key or API key not activated yet.");
            }

            throw new Error("Unable to fetch weather data. Please try again.");
        }

        // Convert JSON data
        const weatherData = await weatherResponse.json();
        const forecastData = await forecastResponse.json();

        // Display current weather
        displayWeather(weatherData);

        // Display 5-day forecast
        displayForecast(forecastData);

        weatherSection.classList.remove("hidden");

    } catch (error) {

        message.textContent = error.message;
        console.error("Weather Error:", error);

    } finally {

        loader.classList.add("hidden");
        searchBtn.disabled = false;

    }
}

// Display current weather
function displayWeather(data) {

    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("date").textContent =
        new Date().toDateString();

    document.getElementById("temperature").textContent =
        `${Math.round(data.main.temp)}°C`;

    document.getElementById("description").textContent =
        data.weather[0].description;

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("wind").textContent =
        `${data.wind.speed} m/s`;

    document.getElementById("weatherIcon").src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

// Display 5-day forecast
function displayForecast(data) {

    const forecastContainer = document.getElementById("forecast");

    forecastContainer.innerHTML = "";

    const dailyForecast = {};

    // Group 3-hour forecast into days
    data.list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!dailyForecast[date]) {
            dailyForecast[date] = [];
        }

        dailyForecast[date].push(item);

    });

    // Select one forecast around noon for each day
    const dates = Object.keys(dailyForecast).slice(0, 5);

    dates.forEach(date => {

        const dayData = dailyForecast[date];

        const selectedWeather = dayData.reduce((closest, current) => {

            const currentHour = new Date(current.dt_txt).getHours();
            const closestHour = new Date(closest.dt_txt).getHours();

            return Math.abs(currentHour - 12) <
                Math.abs(closestHour - 12) ? current : closest;

        });

        const day = new Date(date).toLocaleDateString("en-US", {
            weekday: "short"
        });

        const icon = selectedWeather.weather[0].icon;

        const temp = Math.round(selectedWeather.main.temp);

        const description =
            selectedWeather.weather[0].description;

        // Create forecast card
        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${day}</h3>
            <img
                src="https://openweathermap.org/img/wn/${icon}@2x.png"
                alt="${description}"
            >
            <h2>${temp}°C</h2>
            <p>${description}</p>
        `;

        forecastContainer.appendChild(card);

    });
}
