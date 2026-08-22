"""
detect_routes.py — Member 4
Isolated Flask route: POST /api/detect, accepts an image, returns
detection JSON. Doesn't touch other routes.

Built as a Blueprint on purpose — you register it in app.py with two
lines and never have to edit anyone else's routes, which avoids merge
conflicts with Members 1/2/3.

Returns YOLO detections only. Population/severity estimation lives in
detect.estimate_affected_population() as a standalone stretch-goal
helper — it is not called from this route.
"""

from flask import Blueprint, request, jsonify
from detect import detect_objects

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

    return jsonify({
        "detections": detections,
    })
