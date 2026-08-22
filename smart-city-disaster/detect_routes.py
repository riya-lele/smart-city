"""
detect_routes.py — Member 4
Isolated Flask route: POST /api/detect, accepts an image, returns
detection JSON. Doesn't touch other routes.

Built as a Blueprint on purpose — you register it in app.py with two
lines and never have to edit anyone else's routes, which avoids merge
conflicts with Members 1/2/3.

Wires detection into the alert/event system via Member 3's
simulate_disaster_event() in data_simulator/event_sim.py, so there's a
single source of truth for creating events — this route doesn't insert
into events/alerts directly.
"""

from flask import Blueprint, request, jsonify
from detect import detect_objects, check_rescue_trigger
from data_simulator.event_sim import simulate_disaster_event

detect_bp = Blueprint("detect_bp", __name__)


@detect_bp.route("/api/detect", methods=["POST"])
def api_detect():
    if "image" not in request.files:
        return jsonify({"error": "no image file provided, expected form field 'image'"}), 400

    image_file = request.files["image"]
    image_bytes = image_file.read()

    try:
        detections = detect_objects(image_bytes)
    except Exception as e:
        return jsonify({"error": f"detection failed: {str(e)}"}), 500

    trigger = check_rescue_trigger(detections)
    event_triggered = False

    if trigger is not None:
        description = f"{trigger['person_count']} people detected in affected zone"
        if trigger["car_count"] > 0:
            description += f", {trigger['car_count']} stranded vehicles"

        simulate_disaster_event(disaster_type="rescue", description_override=description, severity_override=trigger["severity"])
        event_triggered = True

    return jsonify({
        "detections": detections,
        "rescue_triggered": event_triggered
    })
