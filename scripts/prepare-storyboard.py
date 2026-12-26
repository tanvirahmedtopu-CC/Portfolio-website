"""Draws the storyboard pictures of the AI workflow from its four real shots.

python3 scripts/prepare-storyboard.py   (needs Pillow and numpy)
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter, ImageOps

FOLDER = Path(__file__).resolve().parent.parent / 'frontend/public/media/workflow'
PAPER, PENCIL = np.array([20, 23, 31.0]), np.array([236, 238, 242.0])

for shot in sorted(FOLDER.glob('shot-*.webp')):
    grey = ImageOps.grayscale(Image.open(shot)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.0))
    tone = np.asarray(grey, dtype=float)
    near = np.asarray(grey.filter(ImageFilter.GaussianBlur(1.1)), dtype=float)
    far = np.asarray(grey.filter(ImageFilter.GaussianBlur(3)), dtype=float)
    line = np.clip((far - near - 1.3) / 6.5, 0, 1) ** 0.9  # the dark side of an edge is where a pencil goes
    rows, cols = np.mgrid[0:tone.shape[0], 0:tone.shape[1]]
    hatch = (((cols + rows) % 10) < 2) * np.clip((85 - tone) / 85, 0, 1) * 0.16
    ink = np.clip(line * 0.9 + hatch, 0, 1)[..., None]
    Image.fromarray((PAPER + (PENCIL - PAPER) * ink).astype('uint8')).save(FOLDER / shot.name.replace('shot', 'sketch'), quality=60, method=6)
