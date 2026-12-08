# Image Enhancement — Study Notes

> Study notes for the "Classical Low-Light Image Enhancement" project.
> Covers the underlying concepts, the math, and exactly how Python/OpenCV implement them.
> Source code: `src/lowlight_enhancement.py` (analysis) and `src/api.py` (web API).

---

## 1. What is image enhancement?

Image enhancement is the process of improving the **perceptual quality** of an image
or making certain features more visible, without necessarily recovering the
"true" scene. It is **not** restoration (which tries to undo a known degradation)
and **not** compression (which reduces size).

In this project we work only on **grayscale (single-channel) 8-bit images**, where
each pixel is an integer in `[0, 255]` representing luminance (brightness). A
low-light image has most of its pixels clustered near 0 (dark), so details are
hidden in the shadows.

**Goal of enhancement here:** spread the pixel values so that dark details become
visible, while controlling noise amplification and avoiding saturation (clipping
at 0 or 255).

---

## 2. Core concepts

### 2.1 Pixel intensity & grayscale

- A grayscale image is a 2-D matrix of shape `(height, width)`.
- Each entry is a luminance value `I(x, y) ∈ [0, 255]`.
- In OpenCV, images are NumPy arrays: `img.shape == (H, W)` for grayscale,
  `img.dtype == uint8`.

```python
gray = cv2.imread(path, cv2.IMREAD_GRAYSCALE)   # shape (H, W), dtype uint8
```

### 2.2 Histogram

The **histogram** `h(k)` counts how many pixels have intensity `k` (for
`k = 0..255`). It describes the *distribution* of brightness in the image.

- A dark image's histogram is piled up near 0.
- A well-exposed image's histogram is spread across the range.
- Histograms are the foundation of histogram-equalization methods.

```python
# NumPy / Matplotlib
hist = np.histogram(gray.ravel(), bins=256, range=(0, 256))
```

### 2.3 CDF (Cumulative Distribution Function)

`CDF(k) = sum_{i=0}^{k} h(i)` — the number of pixels with intensity ≤ k.
Normalised by total pixel count `N`, it becomes a probability in `[0, 1]`.

Histogram equalization uses the CDF as a **remapping function**: each input
intensity `k` is mapped to `round(255 * CDF(k))`. This stretches the occupied
part of the histogram over the full 0–255 range.

### 2.4 Contrast

Contrast = how spread out the pixel values are around their mean. We measure it
with the **standard deviation** of pixel intensities:

```
σ = sqrt( (1/N) * sum (I_i - μ)^2 )
```

- Low σ → flat, low-contrast image.
- High σ → high contrast (but possibly noise).

This project uses σ as the required contrast metric (`contrast_stats`).

### 2.5 Saturation / clipping

When an operation pushes a value below 0 or above 255, it must be **clamped**
(saturated) to the valid range. Clipped pixels lose information permanently:

- A pixel at 255 cannot be distinguished from any other saturated pixel.
- Counting clipped pixels (`(img == 0) | (img == 255)`) measures information loss.

### 2.6 Local vs. global processing

- **Global:** one operation applied to the whole image (e.g. add constant, global
  equalization). Simple and fast, but ignores local content.
- **Local/adaptive:** operation depends on a neighbourhood (e.g. CLAHE tiles).
  Adapts to local detail, but more complex and can create artifacts at boundaries.

### 2.7 Noise amplification

Enhancing contrast also amplifies noise, because noise *is* small intensity
variation. Global equalization stretches everything uniformly, so flat dark
regions (sky, water) get their noise amplified just as much as real detail.
CLAHE's `clipLimit` caps this.

---

## 3. The three methods in this project

### Method 1 — Linear brightness (intensity translation)

**Idea:** add a constant `β` to every pixel.

```
I_out(x,y) = I_in(x,y) + β   (clamped to [0, 255])
```

**Effect on the histogram:** the whole histogram **shifts right** by β. The
*shape* (and therefore the standard deviation) is unchanged — brightness goes
up, contrast does not.

**Implementation:**
```python
def linear_brightness(gray, beta=BETA):
    return cv2.add(gray, beta)   # saturating add, NOT gray + beta
```

**Critical detail — `cv2.add` vs NumPy `+`:**
- `gray + 60` in NumPy wraps around: `250 + 60 = 54` (mod 256) → bright pixels
  become near-black. **Wrong.**
- `cv2.add(gray, 60)` saturates: `250 + 60 = 255`. **Correct.**

`BETA = 60` was chosen because the dataset's mean luminance is ~7–27, so +60
lifts shadows into a visible range without saturating most of the frame (only
pixels > 195 clip, ~0.10 % in the demo).

**Metrics (demo image):** mean 7.25 → 67.24, std 20.36 → 20.19 (−0.8 %).
Brighter but not more detailed.

### Method 2 — Global histogram equalization

**Idea:** remap intensities through the CDF so the histogram spreads over the
full 0–255 range.

```
I_out = T(I_in),   T(k) = round( (CDF(k) - CDF_min) / (N - CDF_min) * 255 )
```

**Effect:** maximum possible spread → largest standard deviation gain. But it
applies one global mapping, so noise in flat regions is amplified together with
real detail.

**Implementation:**
```python
def global_histogram_equalization(gray):
    return cv2.equalizeHist(gray)   # builds CDF internally, returns uint8
```

**Metrics (demo image):** std 20.36 → 67.10 (+229.6 %), mean 147.99. Biggest
contrast gain, but largely noise amplification in the sky region.

### Method 3 — CLAHE (Contrast Limited Adaptive Histogram Equalization)

**Idea:** equalize **locally** (per tile) and **cap** the CDF slope (clipLimit)
to limit noise amplification. Blend tile boundaries bilinearly to avoid seams.

**Parameters:**
- `clipLimit = 2.0` — caps how much any single histogram bin may contribute,
  limiting the CDF slope → limits noise amplification.
- `tileGridSize = (8, 8)` — divides the image into 8×8 tiles; each tile is
  equalized independently, adapting to local content.

**Implementation:**
```python
def clahe(gray, clip_limit=2.0, tile_grid=(8, 8)):
    return cv2.createCLAHE(clipLimit=clip_limit, tileGridSize=tile_grid).apply(gray)
```

**Metrics (demo image):** std 20.36 → 28.44 (+39.7 %), mean 17.31, 0 % clipped.
Moderate, controlled contrast gain; nothing saturated.

**Why CLAHE is usually preferred for low-light:** it improves local contrast
where needed without the extreme noise amplification of global equalization, and
without the saturation of linear brightness.

---

## 4. Metrics used

`contrast_stats(images)` computes, for each image:

| Statistic | Formula | Meaning |
|---|---|---|
| Mean | `img.mean()` | Was it actually brightened? |
| Std Dev | `img.std()` | **Contrast metric** (required) |
| Min / Max | `img.min()`, `img.max()` | Is the full dynamic range used? |
| Clipped % | `mean((img==0) \| (img==255)) * 100` | Information destroyed by saturation |

`print_metrics()` adds the percentage change in std vs. the original:
```
delta = (std - base_std) / base_std * 100
```

---

## 5. How Python/OpenCV are used

### 5.1 Libraries

| Library | Role |
|---|---|
| `numpy` | Arrays (images), synthetic image generation, statistics |
| `opencv-python` (`cv2`) | Read/decode images, enhancement ops, encode PNG |
| `matplotlib` | Figures (comparison grid, histograms) |
| `flask` | Web API (transport layer only) |

### 5.2 Image I/O

```python
# Read as grayscale (single channel, 8-bit)
gray = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)

# Save
cv2.imwrite(str(out_path), gray)

# Encode to PNG bytes in memory (for the API → base64 data URL)
ok, encoded = cv2.imencode(".png", image)
payload = base64.b64encode(encoded.tobytes()).decode("ascii")
data_url = f"data:image/png;base64,{payload}"
```

### 5.3 NumPy for synthetic data & stats

```python
rng = np.random.default_rng(seed=42)          # reproducible RNG
gradient = np.linspace(20, 45, height)[:, None]
image = np.repeat(gradient, width, axis=1)
image += peak * np.exp(-dist_sq / (2 * sigma**2 * 100))
image += rng.normal(loc=0, scale=3, size=image.shape)
return np.clip(image, 0, 255).astype(np.uint8)
```

`np.clip` keeps values in `[0,255]`; `.astype(np.uint8)` converts float → 8-bit.

### 5.4 Matplotlib figures

```python
fig, axes = plt.subplots(2, 2, figsize=(12, 8.5))
for ax, image, title in zip(axes.flat, images, METHOD_NAMES):
    ax.imshow(image, cmap="gray", vmin=0, vmax=255)   # fixed range for comparability
    ax.axis("off")
fig.savefig(path, dpi=150, bbox_inches="tight")
```

`vmin=0, vmax=255` is essential: without it, Matplotlib auto-normalizes each
panel, making images look identical in brightness.

Headless/SSH: set `MPLBACKEND=Agg` so `plt.show()` is skipped and only PNGs
are written.

### 5.5 Flask API as a thin transport layer

`src/api.py` imports the enhancement functions directly — it does **not**
reimplement any image processing:

```python
from lowlight_enhancement import (
    linear_brightness, global_histogram_equalization, clahe, contrast_stats, ...
)
```

Flow of `POST /api/enhance`:
1. Decode upload: `cv2.imdecode(np.frombuffer(data, uint8), IMREAD_GRAYSCALE)`
2. Validate params (`_resolve_method`).
3. Downscale if longest edge > 1600 px (`INTER_AREA`).
4. Apply method (`_apply_method`).
5. Encode original + enhanced as PNG data URLs.
6. Compute stats (`_stats_table` → `contrast_stats`).
7. Return JSON.

Upload cap: `MAX_CONTENT_LENGTH = 16 MB`. CORS allows the Vite dev server origins.

### 5.6 Frontend (React + Vite)

- `frontend/src/lib/api.ts` — `enhanceImage()` builds `FormData`, POSTs to
  `/api/enhance`, parses JSON. `API_BASE_URL` defaults to `/api` (Vite proxy →
  Flask on 8000); override via `VITE_API_BASE_URL`.
- Vite dev server proxies `/api` → `http://127.0.0.1:8000`.
- UI: method selector, parameter sliders, before/after comparison slider,
  stats table, download button.

---

## 6. Pipeline walkthrough (end to end)

```
input image
   │
   ▼
cv2.imread(IMREAD_GRAYSCALE)   → uint8 (H, W)
   │
   ├──► linear_brightness(gray, 60)        → cv2.add (saturating)
   ├──► global_histogram_equalization(gray) → cv2.equalizeHist (CDF remap)
   └──► clahe(gray)                        → createCLAHE(2.0, (8,8)).apply
   │
   ▼
contrast_stats([orig, linear, eq, clahe])  → mean, std, min, max, clipped%
   │
   ▼
plot_comparison  → 4-panel grid PNG
plot_histograms  → per-image + overlaid histograms PNG
```

For the web path, only one method runs per request, and results come back as
PNG data URLs for in-browser preview.

---

## 7. Key takeaways for an examiner

1. **Enhancement ≠ restoration.** We improve visibility, not recover truth.
2. **Three classical families:** point operations (linear brightness),
   global transforms (histogram equalization), local adaptive transforms (CLAHE).
3. **The CDF is the engine of histogram equalization.**
4. **Contrast is measured by standard deviation of intensities.**
5. **Saturation destroys information** — count clipped pixels.
6. **Global equalization amplifies noise** in flat regions; CLAHE's clipLimit
   controls this.
7. **`cv2.add` saturates; NumPy `+` wraps** — a common bug.
8. **`vmin/vmax` in `imshow`** keeps panels comparable.
9. **Grayscale simplifies** the problem to a single intensity channel.
10. **The API reuses the same functions** as the CLI — no duplicated logic.

---

## 8. Common pitfalls & how this project avoids them

| Pitfall | How it's handled |
|---|---|
| NumPy `+` wraps instead of saturating | Uses `cv2.add` |
| Matplotlib auto-normalizes panels | `vmin=0, vmax=255` |
| Headless server crashes on `plt.show()` | Checks backend; `MPLBACKEND=Agg` |
| Spaces in CLI paths break args | Rejoins args if first isn't a file |
| Large uploads crash the API | 16 MB cap + 1600 px downscale |
| Missing image folder | Generates reproducible synthetic image |
| Backend down → "Bad Gateway" | Friendly error message + preview proxy |

---

## 9. Glossary

- **Luminance / intensity:** brightness value of a pixel (0–255).
- **Histogram:** count of pixels per intensity level.
- **CDF:** cumulative sum of the histogram.
- **Equalization:** remapping intensities via the CDF to spread the histogram.
- **CLAHE:** Contrast-Limited Adaptive Histogram Equalization.
- **clipLimit:** cap on histogram bin contribution in CLAHE.
- **Tile:** local region in CLAHE grid.
- **Saturation/clipping:** value forced to 0 or 255 (information lost).
- **Standard deviation:** spread of intensities = contrast metric.
- **Grayscale:** single-channel image.
- **Data URL:** `data:image/png;base64,...` embedding an image in JSON.
- **Proxy (Vite):** forwards `/api` requests to Flask during dev.