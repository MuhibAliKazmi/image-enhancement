# Classical Low-Light Image Enhancement

![Comparison figures](analysis/figures/07_iss_city_lights_egypt_s_nile_river_stretches_is_pictured_at_n_comparison.png)

A study of three classical low-light enhancement methods. The code uses
OpenCV and NumPy only. It does not use deep learning, a trained model, or an
AI service.

You can use the project in two ways:

1. Run the Python script. It prints numbers and saves figures.
2. Use the web workbench. It runs a local Flask API and a React page. You
   upload an image, pick one method, change its values, and compare the
   result with the original.

| Method | ID in the API and the web page | Operation | Idea in one line |
|---|---|---|---|
| Linear Brightness | `linear` | `cv2.add(gray, 60)` | Add one constant to all pixels |
| Global Histogram Equalization | `histogram` | `cv2.equalizeHist()` | Spread the whole histogram over 0–255 |
| CLAHE | `clahe` | `cv2.createCLAHE(2.0, (8, 8))` | Equalize small tiles, with a contrast limit |

## Results

These results use the darkest image in the dataset:
`data/original/07_iss_city_lights_egypt_s_nile_river_stretches_is_pictured_at_n.jpg`
(1600×1067).

| Method | Mean | Std dev (contrast) | Change in std dev | Min | Max | Clipped pixels |
|---|---:|---:|---:|---:|---:|---:|
| Original | 7.25 | 20.36 | — | 0 | 255 | 4.56 % |
| Linear Brightness (+60) | 67.24 | 20.19 | −0.8 % | 60 | 255 | 0.10 % |
| Global Histogram Equalization | 147.99 | 67.10 | **+229.6 %** | 0 | 255 | 4.75 % |
| CLAHE (clip=2.0, tile=8×8) | 17.31 | 28.44 | +39.7 % | 1 | 255 | 0.00 % |

Std dev means a measure of spread. In this project, a higher std dev means
more contrast. Clipped pixels are pixels at 0 or 255. The original image
already has 4.56 %, so that part is not made by this code.

- **Linear Brightness** makes the image brighter. It does not make more
  detail. The mean rises from 7.25 to 67.24, but the std dev stays almost
  the same.
- **Global Histogram Equalization** gives the largest contrast gain. It also
  makes noise in flat areas, such as the sky, much stronger.
- **CLAHE** gives a smaller gain, but it is controlled. It clips no pixels
  in this test.

![Visual comparison](analysis/figures/07_iss_city_lights_egypt_s_nile_river_stretches_is_pictured_at_n_comparison.png)

![Histogram comparison](analysis/figures/07_iss_city_lights_egypt_s_nile_river_stretches_is_pictured_at_n_histograms.png)

## How to run the web workbench

Use this way if you want to try your own image in the browser. You need two
terminals: one for the Python API, and one for the web page.

### 1. Install Python

Python 3.10 or a newer version is required.

From the project root:

```bash
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

`requirements.txt` has NumPy, OpenCV, Matplotlib, and Flask.

### 2. Start the API

In the first terminal, from the project root:

```bash
python3 src/api.py
```

The API runs at <http://127.0.0.1:8000>.

You can change the address like this:

```bash
HOST=0.0.0.0 PORT=9000 python3 src/api.py
```

If you start the API on another port, the web page cannot find it by
default (the Vite proxy is fixed to port 8000). For another port, add
`VITE_API_BASE_URL` before you start the web page. For example, on Linux
and macOS:
```bash
VITE_API_BASE_URL=http://127.0.0.1:9000/api npm run dev
```

On Windows PowerShell:

```powershell
$env:VITE_API_BASE_URL="http://127.0.0.1:9000/api"; npm run dev
```

### 3. Install and start the web page

In the second terminal:

```bash
cd frontend
npm install
npm run dev
```

Node.js 20.19 or a newer version, or 22.12 or a newer version, is required.
This is set by Vite 8.

Open <http://localhost:5173> in your browser.

Then:

1. Upload, drag, or drop an image. JPEG, PNG, BMP, and TIFF are accepted.
   The size limit is 16 MB.
2. Pick a method: Linear Brightness, Global Histogram Equalization, or
   CLAHE.
3. Change the values. Linear Brightness has a slider from 0 to 255.
   CLAHE has a clip limit from 0.5 to 10.0 and a tile grid from a set:
   2, 4, 6, 8, 12, or 16. Global Histogram Equalization has no values to
   change.
4. Click **Enhance image**. Compare the original and the result with the
   slider. Read the stats and the histogram chart, and download the
   enhanced PNG file. Below the chart, a **Compare all methods** section
   shows the original and all three methods side by side, with one
   overlaid histogram for all four — the same comparison the script
   saves in `analysis/figures/`, drawn live for your image.

The dev server sends `/api` requests to the Flask API on port 8000. This is
set in `frontend/vite.config.ts`. You do not need a CORS setting for this
normal case.

If the browser shows a server error, the API is probably not running.
Start it with `python3 src/api.py`.

### Build the web page for use

```bash
cd frontend
npm run build
npm run preview
```

The preview page runs at <http://localhost:4173>. It also uses the Vite
proxy to port 8000. The API is still needed for enhancement.

Other frontend commands:

| Command | Use |
|---|---|
| `npm run dev` | Start the page for work at http://localhost:5173 |
| `npm run build` | Check types and build the page |
| `npm run typecheck` | Check TypeScript only |
| `npm run preview` | Serve the built page at http://localhost:4173 |

See `frontend/README.md` for the frontend file list and rules.

## How to run the Python script

Use this way if you want the console numbers and the saved figures.

### Install

```bash
pip install -r requirements.txt
```

### Run with no argument

From the project root:

```bash
python3 src/lowlight_enhancement.py
```

The script picks the darkest readable image in `data/original/`. It runs
all three methods. It prints the stats table. It saves two figures.

If `data/original/` has no readable image, the script makes a synthetic
dark image with NumPy. It saves that image as
`data/original/synthetic_dark.png`. The seed is fixed, so the result is
the same each time.

### Run with your image

Pass one image path as the first argument:

```bash
python3 src/lowlight_enhancement.py /path/to/your/image.jpg
```

The image does not need to be in this project. It does not need to be a
night photo. JPEG, PNG, BMP, and TIFF are accepted. One image runs at a
time.

For a path with spaces, use quotes:

```bash
python3 src/lowlight_enhancement.py "/home/me/My Photos/night shot.jpg"
```

You can also start the script from any folder with its full path:

```bash
python3 "/full/path/to/Image-Enhancement/src/lowlight_enhancement.py" ~/Pictures/night.jpg
```

Figures go to the project's `analysis/figures/` folder in all cases.

On a server with no screen, force the non-interactive backend:

```bash
MPLBACKEND=Agg python3 src/lowlight_enhancement.py ~/Pictures/night.jpg
```

On Windows PowerShell:

```powershell
$env:MPLBACKEND="Agg"; python src\lowlight_enhancement.py image.jpg
```

The console shows output like this:

```text
Loaded data/original/07_iss_city_lights_egypt_s_nile_river_stretches_is_pictured_at_n.jpg (1600x1067, mean=7.3)

Method                                          Mean   Std Dev   vs Orig   Min   Max  Clip %
--------------------------------------------------------------------------------------------
Original                                        7.25     20.36    (base)     0   255    4.56
...
Saved visual comparison  -> analysis/figures/07_..._comparison.png
Saved histogram comparison -> analysis/figures/07_..._histograms.png
```

Files are named with the input image name:

- `analysis/figures/<image_name>_comparison.png`
- `analysis/figures/<image_name>_histograms.png`

## How it works

All image work is in `src/lowlight_enhancement.py`.

### 1. Load the image

The script reads the image in grayscale with
`cv2.imread(path, cv2.IMREAD_GRAYSCALE)`. The result is one 8-bit channel
with values from 0 to 255.

With no argument, the script scans `data/original/`, reads the mean for
each readable image, and picks the darkest one.

### 2. Run the three methods

**Linear Brightness** (`linear_brightness`)

```python
enhanced = cv2.add(gray, 60)
```

`BETA = 60` is added to each pixel. `cv2.add` stops at 255. It does not
wrap to a low value as a plain NumPy `uint8` addition does. Pixels above
195 become 255, so detail is lost there.

**Global Histogram Equalization** (`global_histogram_equalization`)

```python
enhanced = cv2.equalizeHist(gray)
```

One mapping is made for the whole image. It spreads the histogram over
0–255. Flat dark areas are stretched as much as detailed areas, so noise
grows there too.

**CLAHE** (`clahe`)

```python
enhanced = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(gray)
```

CLAHE divides the image into 8×8 tiles. It equalizes each tile. The
`clipLimit` of 2.0 limits the slope, so noise growth is limited. OpenCV
mixes the tile borders, so seams do not show.

### 3. Read the metrics

`contrast_stats()` reads these values for the original and each result:

| Value | What it shows |
|---|---|
| Mean | Whether the image got brighter |
| Std dev | Contrast (the main metric of this project) |
| Min / Max | Whether the full range 0–255 is used |
| Clipped pixels (%) | Detail lost at 0 or 255 |

`print_metrics()` prints the table and the percent change in std dev.

### 4. Save the figures

- `plot_comparison()` saves a 2×2 grid: Original, Linear Brightness,
  Global Histogram Equalization, CLAHE. Each panel uses `vmin=0,
  vmax=255`, so the four panels use the same brightness scale.
- `plot_histograms()` saves one histogram for each method, and one panel
  with all four histograms together.

## Web API

`src/api.py` is a small Flask API. It imports `linear_brightness`,
`global_histogram_equalization`, `clahe`, and `contrast_stats` from
`src/lowlight_enhancement.py`. It does not copy the image logic. The
script and the web page use the same functions.

| Method | Path | Use |
|---|---|---|
| `GET` | `/api/health` | Status, method IDs, and limits |
| `POST` | `/api/enhance` | Enhance one uploaded image |

`POST /api/enhance` uses `multipart/form-data`:

| Field | Required | Values | Default |
|---|---|---|---|
| `image` | Yes | JPEG, PNG, BMP, TIFF | — |
| `method` | Yes | `linear`, `histogram`, `clahe` | — |
| `beta` | No | Integer 0–255, for `linear` | 60 |
| `clipLimit` | No | Number 0.5–10.0, for `clahe` | 2.0 |
| `tileGridSize` | No | Integer 2–16, for `clahe` | 8 |

The web page only sends tile sizes 2, 4, 6, 8, 12, and 16. The API
accepts any integer from 2 to 16.

The JSON reply has the grayscale original and the enhanced image as PNG
data URLs. It has mean, std dev, min, max, and clipped percent for both
images. It also has a `histogram` field for both images: 256 pixel counts,
one for each intensity 0–255. The workbench draws both histograms in one
chart. It has the method values that were used, the source size, a
`resized` flag, and the server time in `elapsedMs`.

The reply also has `allMethods`: the original and all three enhanced
versions, each as a PNG data URL with its own stats and 256-bin histogram.
Those three methods use the fixed script defaults (beta 60, CLAHE clip
2.0, tile 8×8), not your chosen values. The workbench uses this field for
the 4-way compare section.

Limits:

- Upload size: 16 MB. A larger file gets a 413 error.
- Long edge: if the image is longer than 1600 px, the API resizes it with
  `INTER_AREA` before it runs a method.
- Bad input gets a 400 error with an `error` message in JSON.

Test the health check:

```bash
curl http://127.0.0.1:8000/api/health
```

CORS is allowed only for the Vite dev and preview origins:
`localhost:5173`, `127.0.0.1:5173`, `localhost:4173`, and
`127.0.0.1:4173`. Set `FLASK_DEBUG=1` to turn on Flask debug mode.

## Dataset

`data/original/` has 17 images. 16 images came from Wikimedia Commons.
They are listed in `dataset_sources.csv` with the source page, author,
licence, licence URL, size, and brightness stats. All 16 are public domain
or CC0.

One image has no row in the CSV:
`15_japan_tokyo_night.jpg`. It is an extra file in the folder. It is not
documented there, so do not treat the CSV as a full list of the folder.

`src/fetch_dataset.py` made the CSV. It searches Wikimedia Commons for
openly licensed night images and downloads them. It keeps images with
mean ≤ 95, std ≥ 18, and 99th percentile ≥ 90. It also limits the stored
size to a 1600 px long edge. In the current code, the download size in the
docstring and the search request is 1920 px wide.

That script needs network access, and it needs the `requests` package.
`requests` is not in `requirements.txt`. Install it for this script only:

```bash
pip install requests
python3 src/fetch_dataset.py
```

Running it again is optional. The images are already in the repository.
Note that the script writes files and rewrites `dataset_sources.csv`.

## Project structure

```text
.
├── src/
│   ├── lowlight_enhancement.py   # CLI script: methods, metrics, figures
│   ├── api.py                    # Flask API for the web workbench
│   └── fetch_dataset.py          # Dataset download from Wikimedia Commons
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/           # SiteHeader, SiteFooter
│   │   │   ├── sections/         # Hero, Workbench, MethodsOverview
│   │   │   ├── ui/               # Icons, SectionHeading
│   │   │   └── workbench/        # Upload, controls, slider, stats, histogram, compare-all, download
│   │   ├── data/methods.ts       # Method names and default values
│   │   ├── hooks/                # useImageUpload, useEnhancement
│   │   ├── lib/                  # api.ts, fileValidation.ts, download.ts
│   │   ├── styles/               # tokens.css, global.css
│   │   └── types/                # Shared TypeScript types
│   └── vite.config.ts            # Dev/preview ports and /api proxy
├── data/original/                # 17 input images
├── analysis/figures/             # Saved comparison and histogram PNGs
├── results/                      # Scratch space in the repo
├── dataset_sources.csv           # Source and licence data for 16 images
├── requirements.txt              # Python packages
└── README.md
```

## Limits

- **Grayscale only.** Colour processing is out of scope.
- **CLI values are fixed.** In the CLI script, `BETA = 60`,
  `clipLimit = 2.0`, and the tile grid is 8×8. The web workbench can
  change these values per request.
- **No ground truth.** The metrics show brightness, contrast, and
  clipping. They do not show true visual quality. No well-exposed
  reference image exists for these scenes.
- **Global equalization is a baseline.** Its std dev gain is mostly noise
  in flat regions. Do not read it as the best result.

## Files for study notes

`notes.md` is a personal study file. It is listed in `.gitignore`, so do
not use it as a project file.
