"""Image validation and feature-based classification service using Pillow and NumPy."""

from __future__ import annotations

import io
from typing import Any

import numpy as np
from PIL import Image, ImageFilter, UnidentifiedImageError

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}


class ImageValidationError(ValueError):
    """Raised when an uploaded image fails security or format checks."""


def classify_image_bytes(raw_bytes: bytes, max_size_bytes: int = 5 * 1024 * 1024) -> dict[str, Any]:
    """Validate uploaded image bytes safely in memory and return classification output."""
    if not raw_bytes:
        raise ImageValidationError("Uploaded image file is empty.")

    if len(raw_bytes) > max_size_bytes:
        max_mb = round(max_size_bytes / (1024 * 1024), 1)
        raise ImageValidationError(f"Image exceeds maximum allowed size of {max_mb} MB.")

    try:
        with Image.open(io.BytesIO(raw_bytes)) as probe:
            img_format = (probe.format or "").upper()
            if img_format not in ALLOWED_FORMATS:
                raise ImageValidationError("Unsupported image type. Allowed formats: JPEG, PNG, WEBP.")
            probe.verify()

        with Image.open(io.BytesIO(raw_bytes)) as img:
            width, height = img.size
            if width <= 0 or height <= 0:
                raise ImageValidationError("Invalid image dimensions.")

            rgb_img = img.convert("RGB")
            resized = rgb_img.resize((128, 128))
            arr = np.asarray(resized, dtype=np.float32) / 255.0

            edges = resized.convert("L").filter(ImageFilter.FIND_EDGES)
            edge_arr = np.asarray(edges, dtype=np.float32) / 255.0
    except ImageValidationError:
        raise
    except (UnidentifiedImageError, OSError, SyntaxError) as exc:
        raise ImageValidationError("Invalid or corrupted image file.") from exc

    mean_r, mean_g, mean_b = arr.mean(axis=(0, 1)).tolist()
    brightness = float(arr.mean())
    contrast = float(arr.std())
    max_channel = np.max(arr, axis=2)
    min_channel = np.min(arr, axis=2)
    saturation = float(np.mean(max_channel - min_channel))
    edge_density = float(edge_arr.mean())

    label, confidence = _predict_scene_category(
        mean_r=mean_r,
        mean_g=mean_g,
        mean_b=mean_b,
        brightness=brightness,
        contrast=contrast,
        saturation=saturation,
        edge_density=edge_density,
    )

    return {
        "label": label,
        "confidence": confidence,
        "metadata": {
            "width": width,
            "height": height,
            "format": img_format,
            "size_bytes": len(raw_bytes),
            "brightness": round(brightness, 3),
            "saturation": round(saturation, 3),
            "edge_density": round(edge_density, 3),
        },
    }


def _predict_scene_category(
    *,
    mean_r: float,
    mean_g: float,
    mean_b: float,
    brightness: float,
    contrast: float,
    saturation: float,
    edge_density: float,
) -> tuple[str, float]:
    """Score visual features to assign a deterministic scene/content class."""
    scores = {
        "Nature / Outdoor Landscape": (
            max(0.0, mean_g - mean_r) * 1.8
            + max(0.0, mean_b - mean_r) * 1.1
            + saturation * 1.4
            + 0.35
        ),
        "Document / High-Contrast Graphic": (
            (1.0 - saturation) * 0.9
            + edge_density * 1.9
            + contrast * 1.1
            + (0.25 if brightness > 0.6 else 0.0)
        ),
        "Low-Light / Night Scene": (
            max(0.0, 0.5 - brightness) * 2.4
            + (0.2 if contrast < 0.25 else 0.0)
        ),
        "Warm Indoor / Portrait": (
            max(0.0, mean_r - mean_b) * 1.8
            + (0.35 if 0.25 <= brightness <= 0.8 else 0.1)
            + (1.0 - edge_density) * 0.45
        ),
        "Bright Studio / Product": (
            brightness * 0.95
            + (1.0 - saturation) * 0.45
            + contrast * 0.65
        ),
    }

    best_label = max(scores, key=scores.get)
    sorted_vals = sorted(scores.values(), reverse=True)
    margin = sorted_vals[0] - sorted_vals[1] if len(sorted_vals) > 1 else 0.2
    confidence = round(min(0.98, max(0.66, 0.72 + margin * 0.32)), 2)
    return best_label, confidence
