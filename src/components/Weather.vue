<template>
  <div class="weather-container">
    <div class="current-weather">
      <div class="weather-main">
        <div class="weather-icon">
          <i :class="getWeatherIcon(currentWeather.condition)"></i>
        </div>
        <div class="weather-temp">
          {{ Math.round(currentWeather.temp) }}<span class="temp-unit">°C</span>
        </div>
        <div class="weather-details">
          <div class="weather-condition">{{ currentWeather.condition }}</div>
          <div class="weather-location">
            <i class="fas fa-map-marker-alt"></i> {{ location }}
          </div>
        </div>
      </div>

      <div class="weather-stats">
        <div class="stat-item">
          <div class="stat-icon"><i class="fas fa-wind"></i></div>
          <div class="stat-value">
            {{ currentWeather.windSpeed }} <span class="stat-unit">km/h</span>
          </div>
          <div class="stat-label">Wind</div>
        </div>
        <div class="stat-item">
          <div class="stat-icon"><i class="fas fa-tint"></i></div>
          <div class="stat-value">
            {{ currentWeather.humidity }}<span class="stat-unit">%</span>
          </div>
          <div class="stat-label">Humidity</div>
        </div>
        <div class="stat-item">
          <div class="stat-icon"><i class="fas fa-sun"></i></div>
          <div class="stat-value">{{ currentWeather.uvIndex }}</div>
          <div class="stat-label">UV Index</div>
        </div>
      </div>
    </div>

    <div class="forecast">
      <h3>Weather Forecast</h3>
      <div v-if="hourlyForecast.length === 0" class="forecast-loading">
        Loading forecast...
      </div>
      <div v-else class="forecast-scroll-container">
        <div class="forecast-scroll">
          <div
            v-for="(hour, index) in hourlyForecast"
            :key="index"
            class="forecast-item"
          >
            <div class="forecast-time">{{ hour.time }}</div>
            <div class="forecast-icon">
              <i :class="getWeatherIcon(hour.condition, true)"></i>
            </div>
            <div class="forecast-temp">{{ Math.round(hour.temp) }}°</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";
import SolarEnergy from "./SolarEnergy.vue";

export default {
  name: "Weather",
  components: {
    SolarEnergy,
  },
  setup() {
    const location = ref("");
    const currentWeather = ref({
      temp: 0,
      condition: "",
      windSpeed: 0,
      humidity: 0,
      uvIndex: 0,
    });

    const hourlyForecast = ref([]);
    const sunTimes = ref({
      sunrise: "",
      sunset: "",
    });

    const getWeatherIcon = (condition, isSmall = false) => {
      const icons = {
        Clear: "fas fa-sun",
        Clouds: "fas fa-cloud",
        Rain: "fas fa-cloud-rain",
        Drizzle: "fas fa-cloud-rain",
        Thunderstorm: "fas fa-bolt",
        Snow: "fas fa-snowflake",
        Mist: "fas fa-smog",
        Smoke: "fas fa-smog",
        Haze: "fas fa-smog",
        Dust: "fas fa-smog",
        Fog: "fas fa-smog",
        Sand: "fas fa-wind",
        Ash: "fas fa-wind",
        Squall: "fas fa-wind",
        Tornado: "fas fa-wind",
      };

      const icon = icons[condition] || "fas fa-sun";
      return `${icon} ${isSmall ? "fa-sm" : "fa-2x"}`;
    };

    const fetchWeatherData = async () => {
      try {
        const cityName = "Rome";
        const countryCode = "IT";
        const apiKey = "1b07711b17f1659003facaba537704f3";

        const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          cityName
        )},${countryCode}&appid=${apiKey}`;

        console.log("Fetching current weather from:", currentWeatherUrl);
        const currentResponse = await fetch(currentWeatherUrl);

        if (!currentResponse.ok) {
          throw new Error(`Failed to fetch weather: ${currentResponse.status}`);
        }

        const currentData = await currentResponse.json();
        console.log("Current weather response:", currentData);

        // Update current weather
        currentWeather.value = {
          temp: Math.round(currentData.main.temp - 273.15), // Convert Kelvin to Celsius
          condition: currentData.weather[0].main,
          windSpeed: (currentData.wind.speed * 3.6).toFixed(1), // m/s to km/h
          humidity: currentData.main.humidity,
          uvIndex: 0,
        };

        // Update location
        location.value = `${currentData.name}${
          currentData.sys?.country ? ", " + currentData.sys.country : ""
        }`;

        await fetchHourlyForecast(currentData.coord.lat, currentData.coord.lon);
      } catch (error) {
        console.error("Error fetching weather data:", error);
      }
    };

    const fetchHourlyForecast = async (lat, lon) => {
      try {
        console.log("Fetching forecast for lat:", lat, "lon:", lon);
        const apiKey = "1b07711b17f1659003facaba537704f3";

        const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}`;

        console.log("Forecast URL:", url);
        const response = await fetch(url);

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Forecast API error: ${response.status} - ${errorText}`
          );
        }

        const data = await response.json();
        console.log("Forecast API response:", data);

        if (!data.list || !Array.isArray(data.list)) {
          console.error("Invalid forecast data:", data);
          throw new Error(
            "Invalid forecast data format: missing forecast list"
          );
        }

        const now = new Date();
        const currentHour = now.getHours();

        const forecast = data.list.slice(0, 40).map((item, index) => {
          const forecastDate = new Date(item.dt * 1000);
          const hourNum = forecastDate.getHours();
          const hourString = hourNum.toString().padStart(2, "0");
          const dateString = forecastDate.toLocaleDateString();
          const today = now.toLocaleDateString();
          const isToday = dateString === today;

          return {
            time:
              isToday && index === 0
                ? "Now"
                : isToday
                ? `${hourString}:00`
                : `${forecastDate.toLocaleDateString("en-US", {
                    weekday: "short",
                  })} ${hourString}:00`,
            temp: Math.round(item.main.temp - 273.15), // Convert Kelvin to Celsius
            condition: item.weather[0].main,
            timestamp: item.dt,
          };
        });

        console.log("Processed forecast data:", forecast);
        hourlyForecast.value = forecast;
      } catch (error) {
        console.error("Error in fetchHourlyForecast:", error);
      }
    };

    onMounted(() => {
      fetchWeatherData();
    });

    return {
      location,
      currentWeather,
      hourlyForecast,
      sunTimes,
      getWeatherIcon,
    };
  },
};
</script>

<style scoped>
.weather-container {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.current-weather {
  background: #2196f3;
  border-radius: 8px;
  padding: 1rem;
  color: white;
  margin-bottom: 1rem;
}

.weather-main {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.weather-icon {
  font-size: 2rem;
  color: #ffc107;
}

.weather-temp {
  font-size: 2.5rem;
  font-weight: 300;
}

.weather-details {
  margin-left: auto;
  text-align: right;
}

.weather-condition {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.weather-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  padding: 0.5rem 0;
}

.stat-value {
  font-weight: 600;
}

.forecast {
  background: var(--card-bg);
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.forecast h3 {
  margin: 0 0 0.75rem;
  font-size: 1.1rem;
}

.forecast-scroll-container {
  overflow-x: auto;
  padding-bottom: 0.5rem;
}

.forecast-scroll {
  display: flex;
  gap: 0.5rem;
  min-width: max-content;
}

.forecast-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 60px;
  padding: 0.5rem;
}

.forecast-time {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.forecast-temp {
  font-weight: 600;
}

.solar-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-top: 1rem;
}

.solar-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  background: var(--card-bg);
  border-radius: 6px;
}

.solar-item i {
  color: var(--primary-color);
  margin-right: 0.75rem;
}

.solar-label {
  font-size: 0.7rem;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .weather-main {
    flex-direction: column;
    text-align: center;
  }

  .weather-details {
    margin: 0.5rem 0 0;
    text-align: center;
    width: 100%;
  }

  .weather-stats {
    grid-template-columns: 1fr;
  }

  .solar-info {
    grid-template-columns: 1fr;
  }
}

.solar-value {
  font-weight: 600;
  font-size: 1rem;
}
</style>
