# Smart Disaster Management and Decision Support System

A working skeleton for the hackathon problem statement: an AI-powered
integrated decision-support platform that monitors disaster risks
(flood, landslide, heatwave, earthquake), generates early-warning
alerts, and recommends the optimal allocation of emergency resources
(rescue teams, ambulances, shelters, relief supplies).

## Setup (run once)

```bash
pip install -r requirements.txt
```

The first run of anything using YOLOv8 (`test_detect.py` or the Flask
app) auto-downloads `yolov8n.pt` (~6MB) — do this on good wifi before
the hackathon.

## Running it

```bash
python app.py
```
This starts Flask on `http://localhost:5001`, creates `smart_city.db`
if it doesn't exist, and seeds a starter fleet of resources (2
ambulances, 2 rescue teams, 2 shelters, 1 relief truck) across the mock
city map.

**Optional — live sensor data**, in a separate terminal:
```bash
python data_simulator/sensor_sim.py
```
This pushes fake flood/heatwave/earthquake/landslide readings every 5s.
Without it, the Monitoring page just shows empty charts (the rest of
the app still works fine).

Then visit:
- `http://localhost:5001/` — overview
- `http://localhost:5001/monitoring` — live risk sensor charts
- `http://localhost:5001/response` — map, "Simulate Disaster Event"
  button, resource dispatch

## How the pieces fit together

```
[Sensors / Detection / Manual trigger] → [SQLite] → [Flask API routes]
        → [fetch() polling in browser] → [Chart.js / Leaflet UI]
        → [Shared Alert Feed]
```

Every disaster event that gets created — whether from the sensor
simulator crossing a threshold, the "Simulate Event" button, or
Member 4's detection route — flows through `event_sim.py`'s
`simulate_disaster_event()`. That's the single place that writes to
`events` and `alerts`, and it also calls `routing.py` to dispatch the
nearest available resource. One function, one source of truth, used by
everyone.

## Who owns what

| File(s) | Member | What it does |
|---|---|---|
| `database.py`, `app.py`, `templates/base.html`, `templates/home.html`, `static/js/alerts.js`, `static/js/chart_template.js`, `static/js/map_template.js` | **Member 1** | Schema, route registration, nav/alert bell shell, home page, reusable JS others build on |
| `data_simulator/sensor_sim.py`, `templates/monitoring.html`, `static/js/monitoring.js` | **Member 2** | Simulates flood/heatwave/earthquake/landslide sensor readings, 4 live charts |
| `data_simulator/event_sim.py`, `routing.py`, `templates/response.html`, `static/js/response.js` | **Member 3** | Fires disaster events (simulated or button-triggered), mock city graph + Dijkstra pathfinding, nearest-resource dispatch, map with routes |
| `detect.py`, `detect_routes.py`, `test_detect.py` | **Member 4** | YOLOv8 detection on an uploaded image, flags likely-stranded people/vehicles, feeds into `event_sim.py` to fire a `rescue` event automatically |

## Testing each piece independently

```bash
# Member 4: test detection on any image, no Flask needed
python test_detect.py sample_image.jpg

# Member 3: fire one event from the command line
python data_simulator/event_sim.py

# Full route test once app.py is running
curl -X POST -F "image=@sample_image.jpg" http://localhost:5001/api/detect
```

## Notes for demo day

- If the actual problem statement changes slightly on the day, the
  parts most likely to need tweaking are the sensor types in
  `sensor_sim.py`'s `SENSOR_CONFIG` and the disaster categories in
  `event_sim.py`'s `DISASTER_TYPES`/`DESCRIPTIONS` — everything else
  (schema, routes, charts, map, routing, detection) is generic enough
  to not need touching.
- Keep 2-3 sample images with people/cars in frame ready, in case live
  webcam detection misbehaves during the demo — `curl` against
  `/api/detect` with a pre-picked image is a safe fallback.
