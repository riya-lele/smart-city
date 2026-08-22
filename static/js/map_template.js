// map_template.js — Member 1
// Reusable Leaflet helpers. Member 3 builds the response map by calling
// createCityMap() once, then addOrUpdateMarker() / drawRoute() as data
// comes in from polling — no need to touch Leaflet config directly.

function createCityMap(containerId, centerLat = 12.9716, centerLng = 77.5946, zoom = 13) {
    const map = L.map(containerId).setView([centerLat, centerLng], zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    return map;
}

const ICONS = {
    flood: '🌊', landslide: '⛰️', heatwave: '🌡️', earthquake: '🌍', rescue: '🚑',
    ambulance: '🚑', rescue_team: '🚒', shelter: '🏠', relief_supply: '📦'
};

function addOrUpdateMarker(map, markerStore, id, lat, lng, type, popupText) {
    const emoji = ICONS[type] || '📍';
    const icon = L.divIcon({ html: `<div style="font-size:24px;">${emoji}</div>`, className: '' });

    if (markerStore[id]) {
        markerStore[id].setLatLng([lat, lng]);
        markerStore[id].setPopupContent(popupText);
    } else {
        markerStore[id] = L.marker([lat, lng], { icon }).addTo(map).bindPopup(popupText);
    }
}

function drawRoute(map, routeStore, routeId, pathPoints, color = '#dc2626') {
    const latlngs = pathPoints.map(p => [p.lat, p.lng]);

    if (routeStore[routeId]) {
        map.removeLayer(routeStore[routeId]);
    }
    routeStore[routeId] = L.polyline(latlngs, { color, weight: 4, dashArray: '6 6' }).addTo(map);
}
