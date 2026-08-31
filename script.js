
const GEOCODING_API =
    "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_API =
    "https://api.open-meteo.com/v1/forecast";



const searchForm =
    document.getElementById("searchForm");

const cityInput =
    document.getElementById("cityInput");

const searchButton =
    document.getElementById("searchButton");

const errorMessage =
    document.getElementById("errorMessage");

const loading =
    document.getElementById("loading");

const weatherDashboard =
    document.getElementById("weatherDashboard");

const welcomeState =
    document.getElementById("welcomeState");



const cityName =
    document.getElementById("cityName");

const countryName =
    document.getElementById("countryName");

const currentTime =
    document.getElementById("currentTime");

const weatherIcon =
    document.getElementById("weatherIcon");

const temperature =
    document.getElementById("temperature");

const weatherDescription =
    document.getElementById("weatherDescription");

const feelsLike =
    document.getElementById("feelsLike");

const humidity =
    document.getElementById("humidity");

const windSpeed =
    document.getElementById("windSpeed");

const windDirection =
    document.getElementById("windDirection");

const pressure =
    document.getElementById("pressure");

const precipitation =
    document.getElementById("precipitation");


const latitude =
    document.getElementById("latitude");

const longitude =
    document.getElementById("longitude");

const timezone =
    document.getElementById("timezone");

const lastUpdated =
    document.getElementById("lastUpdated");




const weatherCodes = {

    0: {
        description: "Clear Sky",
        icon: "☀️"
    },

    1: {
        description: "Mainly Clear",
        icon: "🌤️"
    },

    2: {
        description: "Partly Cloudy",
        icon: "⛅"
    },

    3: {
        description: "Overcast",
        icon: "☁️"
    },

    45: {
        description: "Foggy",
        icon: "🌫️"
    },

    48: {
        description: "Depositing Rime Fog",
        icon: "🌫️"
    },

    51: {
        description: "Light Drizzle",
        icon: "🌦️"
    },

    53: {
        description: "Moderate Drizzle",
        icon: "🌦️"
    },

    55: {
        description: "Dense Drizzle",
        icon: "🌧️"
    },

    61: {
        description: "Slight Rain",
        icon: "🌦️"
    },

    63: {
        description: "Moderate Rain",
        icon: "🌧️"
    },

    65: {
        description: "Heavy Rain",
        icon: "🌧️"
    },

    71: {
        description: "Slight Snow",
        icon: "🌨️"
    },

    73: {
        description: "Moderate Snow",
        icon: "❄️"
    },

    75: {
        description: "Heavy Snow",
        icon: "❄️"
    },

    77: {
        description: "Snow Grains",
        icon: "❄️"
    },

    80: {
        description: "Slight Rain Showers",
        icon: "🌦️"
    },

    81: {
        description: "Moderate Rain Showers",
        icon: "🌧️"
    },

    82: {
        description: "Violent Rain Showers",
        icon: "⛈️"
    },

    85: {
        description: "Slight Snow Showers",
        icon: "🌨️"
    },

    86: {
        description: "Heavy Snow Showers",
        icon: "❄️"
    },

    95: {
        description: "Thunderstorm",
        icon: "⛈️"
    },

    96: {
        description: "Thunderstorm with Hail",
        icon: "⛈️"
    },

    99: {
        description: "Thunderstorm with Heavy Hail",
        icon: "⛈️"
    }

};

searchForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {

        showError(
            "Please enter a city name."
        );

        return;
    }

    getWeather(city);

});



async function getWeather(city) {

    try {

        hideError();

        showLoading();

        searchButton.disabled = true;

        searchButton.innerHTML = `
            <span>Loading...</span>
        `;



        const geocodingURL =
            `${GEOCODING_API}?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;


        const locationResponse =
            await fetch(geocodingURL);


        if (!locationResponse.ok) {

            throw new Error(
                "Unable to connect to the location service."
            );

        }


        const locationData =
            await locationResponse.json();


        if (
            !locationData.results ||
            locationData.results.length === 0
        ) {

            throw new Error(
                `Could not find "${city}". Please check the city name and try again.`
            );

        }


        const location = locationData.results
            .sort((a, b) => {
                const lowerCity = city.toLowerCase();
                const aNameMatch = a.name.toLowerCase() === lowerCity ? 1 : 0;
                const bNameMatch = b.name.toLowerCase() === lowerCity ? 1 : 0;
                if (aNameMatch !== bNameMatch) return bNameMatch - aNameMatch;
                
                const aIsIndia = a.country_code === "IN" ? 1 : 0;
                const bIsIndia = b.country_code === "IN" ? 1 : 0;
                if (aIsIndia !== bIsIndia) return bIsIndia - aIsIndia;
                
                const popA = a.population || 0;
                const popB = b.population || 0;
                return popB - popA;
            })[0];

        if (!location) {
            throw new Error(
                `Could not find a valid location for "${city}".`
            );
        }

        const {
            latitude: cityLatitude,
            longitude: cityLongitude,
            name,
            country,
            timezone: cityTimezone
        } = location;



        const weatherURL =
            `${WEATHER_API}?latitude=${cityLatitude}` +
            `&longitude=${cityLongitude}` +
            `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m` +
            `&timezone=auto`;


        const weatherResponse =
            await fetch(weatherURL);


        if (!weatherResponse.ok) {

            throw new Error(
                "Unable to retrieve weather information."
            );

        }



        const weatherData =
            await weatherResponse.json();


        if (!weatherData.current) {

            throw new Error(
                "Weather information is currently unavailable."
            );

        }



        displayWeather(
            location,
            weatherData
        );


    } catch (error) {

        console.error(
            "Weather API Error:",
            error
        );

        showError(
            error.message ||
            "Something went wrong. Please try again."
        );

        hideLoading();

    } finally {

        searchButton.disabled = false;

        searchButton.innerHTML = `
            <span>Search</span>
            <span>→</span>
        `;

    }

}



function displayWeather(location, weatherData) {

    const current =
        weatherData.current;



    const weatherInfo =
        weatherCodes[current.weather_code] ||
        {
            description: "Unknown",
            icon: "🌡️"
        };




    cityName.textContent =
        location.name;

    countryName.textContent =
        location.country;



    temperature.textContent =
        Math.round(current.temperature_2m);


    feelsLike.textContent =
        `Feels like ${Math.round(
            current.apparent_temperature
        )}°C`;



    weatherIcon.textContent =
        weatherInfo.icon;

    weatherDescription.textContent =
        weatherInfo.description;



    humidity.textContent =
        current.relative_humidity_2m;




    windSpeed.textContent =
        Math.round(current.wind_speed_10m);

    windDirection.textContent =
        `Wind direction: ${
            getWindDirection(
                current.wind_direction_10m
            )
        }`;



    pressure.textContent =
        Math.round(current.surface_pressure);



    precipitation.textContent =
        current.precipitation;




    latitude.textContent =
        Number(location.latitude).toFixed(2);

    longitude.textContent =
        Number(location.longitude).toFixed(2);

    timezone.textContent =
        location.timezone ||
        weatherData.timezone ||
        "Auto";


    updateLocalTime(
        weatherData.timezone
    );
    const updateTime =
        current.time;

    lastUpdated.textContent =
        formatDateTime(updateTime);

    welcomeState.classList.add("hidden");

    weatherDashboard.classList.remove("hidden");

    hideLoading();
    weatherDashboard.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

function getWindDirection(degrees) {

    const directions = [
        "N",
        "NE",
        "E",
        "SE",
        "S",
        "SW",
        "W",
        "NW"
    ];

    const index =
        Math.round(degrees / 45) % 8;

    return `${directions[index]} (${Math.round(
        degrees
    )}°)`;

}


function updateLocalTime(timezoneName) {

    try {

        const now =
            new Date();

        const formattedTime =
            new Intl.DateTimeFormat(
                "en-US",
                {
                    timeZone: timezoneName,
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true
                }
            ).format(now);

        currentTime.textContent =
            formattedTime;

    } catch (error) {

        currentTime.textContent =
            "--:--";

    }

}



function formatDateTime(dateTime) {

    if (!dateTime) {
        return "--";
    }

    const date =
        new Date(dateTime);

    if (isNaN(date.getTime())) {
        return dateTime;
    }

    return date.toLocaleString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


function showLoading() {

    loading.classList.add("show");

    weatherDashboard.classList.add("hidden");

    welcomeState.classList.add("hidden");

}


function hideLoading() {

    loading.classList.remove("show");

}

function showError(message) {

    errorMessage.textContent =
        message;

    errorMessage.classList.add("show");

}
function hideError() {

    errorMessage.textContent = "";

    errorMessage.classList.remove("show");

}