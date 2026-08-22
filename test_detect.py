"""
test_detect.py — quick sanity check for detect.py, no Flask/browser needed.

Usage:
    python test_detect.py path/to/some_image.jpg

Good for testing before your webcam/demo setup is ready — grab any
disaster-site / crowd photo, save it locally, and run this. Also
prints the stretch-goal population estimate (not wired into Flask).
"""

import sys
from detect import detect_objects, estimate_affected_population

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python test_detect.py <path_to_image>")
        sys.exit(1)

    path = sys.argv[1]
    with open(path, "rb") as f:
        image_bytes = f.read()

    detections = detect_objects(image_bytes)
    print("Detections:", detections)

    estimate = estimate_affected_population(detections)
    print("Affected-population estimate:", estimate)
