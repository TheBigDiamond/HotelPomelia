import { createApp } from "vue";
import App from "./App.vue";
import "@fortawesome/fontawesome-free/css/all.min.css";

// Import Chart.js
import Chart from "chart.js/auto";

// Make Chart available globally (optional)
window.Chart = Chart;

createApp(App).mount("#app");
