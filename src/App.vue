<template>
  <div class="app">
    <header class="header">
      <h1>Solar Panel Dashboard</h1>
      <div class="header-info">
        <span>{{ currentDate }}</span>
        <span>{{ currentTime }}</span>
      </div>
    </header>

    <main class="dashboard">
      <div class="chart-container">
        <div class="chart">
          <h2>Solar Panel Status</h2>
          <SolarEnergy />
        </div>
      </div>

      <div class="weather-section">
        <div class="weather-panel">
          <h2>Weather</h2>
          <Weather />
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount } from "vue";
import Weather from "./components/Weather.vue";
import SolarEnergy from "./components/SolarEnergy.vue";

export default {
  name: "App",
  components: {
    SolarEnergy,
    Weather,
  },
  setup() {
    const currentTime = ref("");
    const currentDate = ref("");
    let timeInterval;

    const updateDateTime = () => {
      const now = new Date();
      currentTime.value = now.toLocaleTimeString();
      currentDate.value = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    };

    onMounted(() => {
      updateDateTime();
      timeInterval = setInterval(updateDateTime, 1000);
    });

    onBeforeUnmount(() => {
      clearInterval(timeInterval);
    });

    return {
      currentTime,
      currentDate,
    };
  },
};
</script>

<style>
:root {
  --primary-color: #2196f3;
  --secondary-color: #ff9800;
  --success-color: #4caf50;
  --warning-color: #ffc107;
  --error-color: #f44336;
  --bg-color: #f5f7fa;
  --card-bg: #ffffff;
  --text-color: #333;
  --text-secondary: #666;
  --border-radius: 10px;
  --box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

body {
  background-color: var(--bg-color);
  color: var(--text-color);
  line-height: 1.6;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-color);
  color: var(--text-color);
  max-width: 100%;
  overflow-x: hidden;
}

.dashboard {
  flex: 1;
  padding: 1.5rem;
  max-width: 100%;
  box-sizing: border-box;
  width: 100%;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1rem;
  background: var(--card-bg);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
}

.header h1 {
  color: var(--primary-color);
  font-size: 1.5rem;
}

.header-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

.chart-container {
  background: var(--card-bg);
  border-radius: var(--border-radius);
  padding: 1.5rem;
  box-shadow: var(--box-shadow);
  max-width: 100%;
  overflow: hidden;
}

.chart h2,
.weather-panel h2 {
  margin-bottom: 1rem;
  color: var(--text-color);
  font-size: 1.2rem;
  font-weight: 600;
}

.weather-section {
  margin-top: 1.5rem;
  max-width: 100%;
  overflow: hidden;
}

.weather-panel {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  width: 100%;
}

@media (max-width: 1024px) {
  .bottom-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .status-grid {
    grid-template-columns: 1fr;
  }

  .header {
    flex-direction: column;
    text-align: center;
    gap: 0.5rem;
  }

  .header-info {
    align-items: center;
  }
}
</style>