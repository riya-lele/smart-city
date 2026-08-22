// response.js — Member 3
// Calls /api/events, /api/resources, /api/route; draws markers + route
// lines on the Leaflet map; wires up the "Simulate Event" button.

const map = createCityMap('map');
const eventMarkers = {};
const resourceMarkers = {};
const routeLines = {};

async function pollEvents() {
    try {
        const res = await fetch('/api/events');
        const events = await res.json();

        const activeEvents = events.filter(e => e.status === 'active');

        for (const event of activeEvents) {
            addOrUpdateMarker(
                map, eventMarkers, `event-${event.id}`,
                event.location_lat, event.location_lng, event.type,
                `<b>${event.type}</b><br>${event.description}`
            );
        }

        const listEl = document.getElementById('event-list');
        listEl.innerHTML = activeEvents.map(e => `
            <li class="py-2 text-sm">
                <span class="font-semibold capitalize">${e.type}</span> — ${e.description}
                <span class="text-xs text-slate-400 block">${e.timestamp}</span>
            </li>
        `).join('') || '<li class="py-2 text-sm text-slate-400">No active events</li>';
    } catch (err) {
        console.error('Failed to poll events:', err);
    }
}

async function pollResources() {
    try {
        const res = await fetch('/api/resources');
        const resources = await res.json();

        for (const resource of resources) {
            const status = resource.status === 'dispatched' ? '🚨 dispatched' : '✅ available';
            addOrUpdateMarker(
                map, resourceMarkers, `resource-${resource.id}`,
                resource.location_lat, resource.location_lng, resource.type,
                `<b>${resource.name}</b><br>${status}`
            );
        }
    } catch (err) {
        console.error('Failed to poll resources:', err);
    }
}

async function pollRoutes() {
    try {
        const res = await fetch('/api/route');
        const routes = await res.json();

        for (const route of routes) {
            drawRoute(map, routeLines, `route-${route.resource_id}-${route.event_id}`, route.path);
        }
    } catch (err) {
        console.error('Failed to poll routes:', err);
    }
}

async function pollAll() {
    await pollEvents();
    await pollResources();
    await pollRoutes();
}

document.getElementById('simulate-btn').addEventListener('click', async () => {
    await fetch('/api/simulate-event', { method: 'POST' });
    pollAll();
});

pollAll();
setInterval(pollAll, 5000);
