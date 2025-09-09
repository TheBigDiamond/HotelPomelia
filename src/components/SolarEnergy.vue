<template>
  <div class="solar-energy">
    <h3>Solar Panel Status</h3>
    <div class="solar-stats">
      <div class="stat-card">
        <div class="stat-value">
          {{ currentPower }}<span class="unit">kW</span>
        </div>
        <div class="stat-label">Current Power</div>
      </div>

      <div class="stat-card">
        <div class="stat-value">
          {{ todayEnergy }}<span class="unit">kWh</span>
        </div>
        <div class="stat-label">Today's Production</div>
      </div>

      <div class="stat-card">
        <div class="stat-value">
          {{ monthEnergy }}<span class="unit">kWh</span>
        </div>
        <div class="stat-label">Monthly Production</div>
      </div>

      <div class="stat-card">
        <div class="stat-value">
          {{ leftTimeEnergy }}<span class="unit">h</span>
        </div>
        <div class="stat-label">Remaining Charge Time</div>
      </div>
    </div>

    <div class="status-indicators">
      <div class="status-item" :class="systemStatus">
        <i class="fas" :class="systemIcon"></i>
        <span>{{ systemStatusMessage }}</span>
      </div>
    </div>

    <div class="logs-container">
      <h4>Recent Activity</h4>
      <div class="logs">
        <div
          v-for="(log, index) in logs"
          :key="index"
          class="log-entry"
          :class="'log-' + log.type"
        >
          <span class="log-time">{{ formatTime(log.date) }}</span>
          <span class="log-message">{{ log.text }}</span>
          <span class="log-status">{{ log.type }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";

export default {
  name: "SolarEnergy",
  setup() {
    const currentPower = ref(0);
    const todayEnergy = ref(0);
    const monthEnergy = ref(0);
    const leftTimeEnergy = ref(0);
    const logs = ref([]);
    const systemStatus = ref("operational");
    const systemStatusMessage = ref("All systems operational");
    const systemIcon = ref("fa-check-circle");

    const formatTime = (dateString) => {
      return new Date(dateString).toLocaleTimeString([], {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    };

    const updateSystemStatus = () => {
      const hasError = logs.value.some((log) => log.type === "error");
      const hasWarning = logs.value.some((log) => log.type === "warning");

      if (hasError) {
        systemStatus.value = "error";
        systemStatusMessage.value = "System error detected";
        systemIcon.value = "fa-exclamation-circle";
      } else if (hasWarning) {
        systemStatus.value = "warning";
        systemStatusMessage.value = "System warning";
        systemIcon.value = "fa-exclamation-triangle";
      } else {
        systemStatus.value = "operational";
        systemStatusMessage.value = "All systems operational";
        systemIcon.value = "fa-check-circle";
      }
    };

    const fetchSolarData = async () => {
      try {
        const response = await fetch(
          "https://ott-fogliata.github.io/vuejs-s2i-repository/solar-panels.json"
        );
        const data = await response.json();

        currentPower.value = data["power-production"].toFixed(1);
        todayEnergy.value = data["today-energy"].toLocaleString();
        monthEnergy.value = data["month-energy"].toLocaleString();
        leftTimeEnergy.value = data["left-time-energy"].toFixed(1);

        logs.value = data.logs;

        updateSystemStatus();
      } catch (error) {
        console.error("Error fetching solar data:", error);
        logs.value.unshift({
          date: new Date().toISOString(),
          text: "Error updating solar data",
          type: "error",
        });
        systemStatus.value = "error";
        systemStatusMessage.value = "Connection error";
        systemIcon.value = "fa-exclamation-circle";
      }
    };

    onMounted(() => {
      fetchSolarData();
      const updateInterval = setInterval(fetchSolarData, 300000);

      return () => clearInterval(updateInterval);
    });

    return {
      currentPower,
      todayEnergy,
      monthEnergy,
      leftTimeEnergy,
      logs,
      systemStatus,
      systemStatusMessage,
      systemIcon,
      formatTime,
    };
  },
};
</script>

<style scoped>
.solar-energy {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

h3 {
  margin-top: 0;
  color: #2c3e50;
  font-size: 1.25rem;
  margin-bottom: 1.5rem;
}

.solar-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: #2c3e50;
  display: flex;
  justify-content: center;
  align-items: center;
}

.unit {
  font-size: 1rem;
  margin-left: 0.25rem;
  opacity: 0.7;
  font-weight: normal;
}

.stat-label {
  font-size: 0.85rem;
  color: #7f8c8d;
  margin-top: 0.5rem;
}

.status-indicators {
  margin-bottom: 1.5rem;
}

.status-item {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  background: #e8f5e9;
  color: #2e7d32;
  margin-right: 0.75rem;
  transition: all 0.2s ease;
}

.status-item i {
  margin-right: 0.5rem;
  font-size: 1.1rem;
}

.operational {
  background: #e8f5e9;
  color: #2e7d32;
}

.warning {
  background: #fff8e1;
  color: #f57c00;
}

.error {
  background: #ffebee;
  color: #c62828;
}

.logs-container {
  margin-top: 1.5rem;
}

.logs-container h4 {
  margin: 0 0 0.75rem 0;
  font-size: 1rem;
  color: #2c3e50;
}

.logs {
  max-height: 300px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 0.5rem 0;
  background: #fdfdfd;
}

.log-entry {
  padding: 0.75rem 1rem;
  font-size: 0.85rem;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  transition: background-color 0.2s ease;
}

.log-entry:hover {
  background-color: #f9f9f9;
}

.log-entry:last-child {
  border-bottom: none;
}

.log-time {
  color: #7f8c8d;
  min-width: 150px;
  margin-right: 1rem;
  font-family: "Roboto Mono", monospace;
  font-size: 0.8rem;
}

.log-message {
  flex-grow: 1;
  margin-right: 1rem;
  line-height: 1.4;
}

.log-status {
  font-size: 0.75rem;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  text-transform: capitalize;
  font-weight: 500;
  letter-spacing: 0.5px;
  white-space: nowrap;
}

.log-info .log-status {
  background: #e3f2fd;
  color: #1565c0;
  border-left: 3px solid #1565c0;
}

.log-warning .log-status {
  background: #fff8e1;
  color: #f57c00;
  border-left: 3px solid #f57c00;
}

.log-error .log-status {
  background: #ffebee;
  color: #c62828;
  border-left: 3px solid #c62828;
}

@media (max-width: 768px) {
  .solar-stats {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }

  .log-time {
    min-width: 120px;
    font-size: 0.75rem;
  }

  .log-entry {
    flex-wrap: wrap;
    padding: 0.6rem 0.8rem;
  }

  .log-status {
    margin-top: 0.5rem;
    width: 100%;
    text-align: right;
  }
}

.logs::-webkit-scrollbar {
  width: 6px;
}

.logs::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 0 8px 8px 0;
}

.logs::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.logs::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
