"""
Local HTTP API for the classical low-light enhancement pipeline.

This module is a thin transport layer over the functions in
``lowlight_enhancement.py``. It does not reimplement any image processing: the
same ``linear_brightness``, ``global_histogram_equalization`` and ``clahe``
functions used by the CLI are called here.

Endpoint
--------
POST /api/enhance  (multipart/form-data)

    image           required  JPEG / PNG / BMP / TIFF file
    method          required  linear | histogram | clahe
    beta            optional  integer 0-255          (linear, default 60)
    clipLimit       optional  float 0.5-10.0         (clahe, default 2.0)
    tileGridSize    optional  integer 2-16           (clahe, default 8)

The response contains the grayscale original and the enhanced result as PNG
data URLs, plus contrast statistics and 256-bin histograms for both,
so a browser can preview, compare, and download the output. It also
returns ``allMethods``: the original and all three enhanced versions
-- each with an image, statistics, and histogram -- so the browser can
show the same 4-way comparison the CLI draws in ``analysis/figures``.

Run
---
    python3 src/api.py

The server listens on http://127.0.0.1:8000 by default. Override with the
``HOST`` and ``PORT`` environment variables.
"""

from __future__ import annotations

import base64
import logging
import os
import time

import cv2
import numpy as np
from flask import Flask, jsonify, request

from lowlight_enhancement import (
    BETA,
    CLAHE_CLIP_LIMIT,
    CLAHE_TILE_GRID,
    clahe,
    contrast_stats,
    global_histogram_equalization,
    linear_brightness,
)

# Upload and processing limits. Large camera files would otherwise produce
# multi-megabyte JSON payloads; the analysis itself does not need the extra
# pixels, so the long edge is capped like the dataset acquisition script does.
MAX_EDGE = 1600
MAX_UPLOAD_BYTES = 16 * 1024 * 1024

ALLOWED_ORIGINS = {
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
}

METHOD_NAMES = {
    "linear": f"Linear Brightness (+{BETA})",
    "histogram": "Global Histogram Equalization",
    "clahe": f"CLAHE (clip={CLAHE_CLIP_LIMIT}, tile={CLAHE_TILE_GRID[0]}x{CLAHE_TILE_GRID[1]})",
}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_BYTES


class InvalidRequest(ValueError):
    """Raised for user-supplied input the API cannot process."""


# --------------------------------------------------------------------------- #
# Helpers
# --------------------------------------------------------------------------- #

def _parse_int(name: str, default: int, minimum: int, maximum: int) -> int:
    raw = request.form.get(name, str(default))
    try:
        value = int(raw)
    except (TypeError, ValueError):
        raise InvalidRequest(f"'{name}' must be an integer.") from None
    if not minimum <= value <= maximum:
        raise InvalidRequest(f"'{name}' must be between {minimum} and {maximum}.")
    return value


def _parse_float(name: str, default: float, minimum: float, maximum: float) -> float:
    raw = request.form.get(name, str(default))
    try:
        value = float(raw)
    except (TypeError, ValueError):
        raise InvalidRequest(f"'{name}' must be a number.") from None
    if not minimum <= value <= maximum:
        raise InvalidRequest(f"'{name}' must be between {minimum} and {maximum}.")
    return value


def _resolve_method() -> tuple[str, dict]:
    method = (request.form.get("method") or "").strip().lower()
    if method not in METHOD_NAMES:
        raise InvalidRequest(
            "'method' must be one of: " + ", ".join(sorted(METHOD_NAMES)) + "."
        )

    if method == "linear":
        return method, {"beta": _parse_int("beta", BETA, 0, 255)}
    if method == "clahe":
        return method, {
            "clipLimit": _parse_float("clipLimit", CLAHE_CLIP_LIMIT, 0.5, 10.0),
            "tileGridSize": _parse_int("tileGridSize", CLAHE_TILE_GRID[0], 2, 16),
        }
    return method, {}


def _decode_upload() -> np.ndarray:
    upload = request.files.get("image")
    if upload is None or not upload.filename:
        raise InvalidRequest("Attach an image file in the 'image' field.")

    data = upload.read()
    if not data:
        raise InvalidRequest("The uploaded file is empty.")

    image = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
    if image is None:
        raise InvalidRequest("Could not decode the file as an image.")
    return image


def _downscale(image: np.ndarray) -> tuple[np.ndarray, bool]:
    height, width = image.shape[:2]
    long_edge = max(height, width)
    if long_edge <= MAX_EDGE:
        return image, False
    scale = MAX_EDGE / long_edge
    resized = cv2.resize(
        image,
        (int(round(width * scale)), int(round(height * scale))),
        interpolation=cv2.INTER_AREA,
    )
    return resized, True


def _apply_method(gray: np.ndarray, method: str, params: dict) -> np.ndarray:
    if method == "linear":
        return linear_brightness(gray, params["beta"])
    if method == "histogram":
        return global_histogram_equalization(gray)
    tile = params["tileGridSize"]
    return clahe(gray, params["clipLimit"], (tile, tile))


def _encode_png(image: np.ndarray) -> str:
    ok, encoded = cv2.imencode(".png", image)
    if not ok:
        raise RuntimeError("Could not encode the processed image.")
    payload = base64.b64encode(encoded.tobytes()).decode("ascii")
    return f"data:image/png;base64,{payload}"


def _histogram(image: np.ndarray) -> list[int]:
    """256 pixel counts, one for each intensity 0-255."""
    counts = np.bincount(image.ravel(), minlength=256)
    return [int(count) for count in counts[:256]]


def _stats_table(images: list[np.ndarray]) -> list[dict]:
    """Reuse the CLI's statistics so the API and console stay consistent."""
    stats = contrast_stats(images)
    summaries = []
    for index in range(len(images)):
        summaries.append(
            {
                "mean": round(float(stats["Mean"][index]), 2),
                "stdDev": round(float(stats["Std Dev (contrast)"][index]), 2),
                "min": int(stats["Min"][index]),
                "max": int(stats["Max"][index]),
                "clippedPct": round(float(stats["Clipped pixels (%)"][index]), 2),
            }
        )
    return summaries


def _all_methods(gray: np.ndarray) -> list[dict]:
    """Original + all 3 methods, like the CLI figure (same defaults)."""
    images = [
        gray,
        linear_brightness(gray, BETA),
        global_histogram_equalization(gray),
        clahe(gray),
    ]
    entries = [
        {
            "id": "original",
            "name": "Original",
            "image": _encode_png(images[0]),
        },
        {
            "id": "linear",
            "name": METHOD_NAMES["linear"],
            "image": _encode_png(images[1]),
            "params": {"beta": BETA},
        },
        {
            "id": "histogram",
            "name": METHOD_NAMES["histogram"],
            "image": _encode_png(images[2]),
            "params": {},
        },
        {
            "id": "clahe",
            "name": METHOD_NAMES["clahe"],
            "image": _encode_png(images[3]),
            "params": {
                "clipLimit": CLAHE_CLIP_LIMIT,
                "tileGridSize": CLAHE_TILE_GRID[0],
            },
        },
    ]
    stats = _stats_table(images)
    for entry, image, entry_stats in zip(entries, images, stats):
        entry["stats"] = entry_stats
        entry["histogram"] = _histogram(image)
    return entries


# --------------------------------------------------------------------------- #
# Routes
# --------------------------------------------------------------------------- #

@app.after_request
def add_cors_headers(response):
    """Allow the Vite dev/preview servers to call the API directly."""
    origin = request.headers.get("Origin")
    if origin in ALLOWED_ORIGINS:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    return response


@app.get("/api/health")
def health():
    return jsonify(
        {
            "status": "ok",
            "methods": sorted(METHOD_NAMES),
            "maxUploadMb": MAX_UPLOAD_BYTES // (1024 * 1024),
            "maxEdge": MAX_EDGE,
        }
    )


@app.post("/api/enhance")
def enhance():
    upload = request.files.get("image")
    filename = upload.filename if upload and upload.filename else "upload"

    started = time.perf_counter()
    gray = _decode_upload()
    method, params = _resolve_method()
    gray, was_resized = _downscale(gray)
    enhanced = _apply_method(gray, method, params)
    elapsed_ms = round((time.perf_counter() - started) * 1000, 1)

    original_stats, enhanced_stats = _stats_table([gray, enhanced])

    return jsonify(
        {
            "source": {
                "filename": filename,
                "width": int(gray.shape[1]),
                "height": int(gray.shape[0]),
                "resized": was_resized,
            },
            "method": {
                "id": method,
                "name": METHOD_NAMES[method],
                "params": params,
            },
            "original": {
                "image": _encode_png(gray),
                "stats": original_stats,
                "histogram": _histogram(gray),
            },
            "enhanced": {
                "image": _encode_png(enhanced),
                "stats": enhanced_stats,
                "histogram": _histogram(enhanced),
            },
            "allMethods": _all_methods(gray),
            "elapsedMs": elapsed_ms,
        }
    )


@app.errorhandler(InvalidRequest)
def handle_invalid_request(error: InvalidRequest):
    return jsonify({"error": str(error)}), 400


@app.errorhandler(413)
def handle_too_large(_error):
    limit_mb = MAX_UPLOAD_BYTES // (1024 * 1024)
    return jsonify({"error": f"The image is larger than the {limit_mb} MB limit."}), 413


@app.errorhandler(404)
def handle_not_found(_error):
    return jsonify({"error": "Endpoint not found."}), 404


@app.errorhandler(500)
def handle_server_error(error):
    app.logger.exception("Unhandled API error: %s", error)
    return jsonify({"error": "The image could not be processed."}), 500


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    app.run(
        host=os.environ.get("HOST", "127.0.0.1"),
        port=int(os.environ.get("PORT", "8000")),
        debug=os.environ.get("FLASK_DEBUG") == "1",
    )
