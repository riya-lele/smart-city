"""
detect.py — Member 4
YOLOv8 detection logic. Isolated on purpose: detect_routes.py only
needs detect_objects() for the Flask demo.

Stretch goal (not wired into a route): estimate_affected_population()
turns person + vehicle counts at a disaster site into a rough
affected-population / severity estimate. Call it manually (e.g. from
test_detect.py) if there is time before the demo.
"""

from ultralytics import YOLO
from collections import Counter
import io
from PIL import Image

# Load the model once at import time (not on every request — that's slow).
# 'yolov8n.pt' = nano model, smallest/fastest, good enough for a demo.
model = YOLO("yolov8n.pt")

# Bands for the stretch-goal population estimate (not used by /api/detect).
PERSON_COUNT_THRESHOLD = 3   # visible people in-frame suggesting a crowd
CAR_COUNT_THRESHOLD = 5      # stranded vehicles as a proxy for more occupants


def detect_objects(image_bytes):
    """
    Takes raw image bytes (e.g. from a Flask file upload) and returns
    detected objects as a list of dicts, grouped by class:

        [{"class": "car", "count": 4}, {"class": "person", "count": 2}]

    This is the function detect_routes.py calls.
    """
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    results = model(image, verbose=False)  # run inference
    result = results[0]

    class_names = result.names  # {0: 'person', 2: 'car', ...}
    counts = Counter()

    for box in result.boxes:
        class_id = int(box.cls[0])
        class_name = class_names[class_id]
        counts[class_name] += 1

    detections = [{"class": name, "count": count} for name, count in counts.items()]
    return detections


def estimate_affected_population(detections):
    """
    Stretch goal — crowd / vehicle count at a disaster site.

    Uses YOLO detections (people + cars) as a rough proxy for how many
    people may be affected in-frame. Does not write to the database and
    is not registered on any Flask route; call it manually if time
    permits before the demo.

    Cars are counted as ~2 occupants each (stranded / in-scene vehicles).
    Returns:
        {
            "person_count": int,
            "car_count": int,
            "estimated_population": int,
            "severity": "low" | "medium" | "high",
        }
    """
    person_count = next((d["count"] for d in detections if d["class"] == "person"), 0)
    car_count = next((d["count"] for d in detections if d["class"] == "car"), 0)
    estimated_population = person_count + (car_count * 2)

    if person_count >= 10 or estimated_population >= 20:
        severity = "high"
    elif person_count >= PERSON_COUNT_THRESHOLD or car_count > CAR_COUNT_THRESHOLD:
        severity = "medium"
    else:
        severity = "low"

    return {
        "person_count": person_count,
        "car_count": car_count,
        "estimated_population": estimated_population,
        "severity": severity,
    }
