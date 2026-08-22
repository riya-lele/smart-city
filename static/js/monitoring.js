// monitoring.js — Member 2
// Calls /api/sensors every few seconds, feeds data into the chart template.

const charts = {
    flood: createLiveChart('chart-flood', 'Water level (cm)', '#2563eb'),
    heatwave: createLiveChart('chart-heatwave', 'Temperature (°C)', '#ea580c'),
    earthquake: createLiveChart('chart-earthquake', 'Magnitude', '#7c3aed'),
    landslide: createLiveChart('chart-landslide', 'Risk index', '#16a34a')
};

async function pollSensors() {
    try {
        const res = await fetch('/api/sensors');
        const data = await res.json();

        for (const type of Object.keys(charts)) {
            const readings = data[type];
            if (!readings || readings.length === 0) continue;

            // readings are ordered most-recent-first; take the latest one
            const latest = readings[0];
            const label = new Date(latest.timestamp).toLocaleTimeString();
            updateLiveChart(charts[type], label, latest.value);
        }
    } catch (err) {
        console.error('Failed to poll sensors:', err);
    }
}

pollSensors();
setInterval(pollSensors, 5000);
