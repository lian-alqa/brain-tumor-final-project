# Brain Tumor Analysis frontend (CPCS-432, King Abdulaziz University)

    cp .env.example .env
    npm install
    npm run dev

## Connecting the Python backend
Set `VITE_USE_MOCK_API=false` and `VITE_API_BASE_URL` in `.env`, restart, and enable CORS for http://localhost:5173.

- `GET /api/models` returns `{"models":[{"id":"shada_efficientnetb0","available":true}]}`
- `POST /api/analyze` is multipart: `image` (file) and `request` (JSON string `{"tasks":[],"models":[]}`)
- The response shape is `AnalysisResponse` in `src/types/analysis.ts`
- Model IDs come from `src/config/modelRegistry.ts`
- Boxes are in original-image pixels. Confidence, IoU and Dice are 0 to 1.
- Masks are transparent PNGs the same size as the input (data URL or http URL).

- `GET /api/health` returns any 200 response
- `GET /api/model-metrics` returns `{"metrics":[ModelMetrics]}` with values from 0 to 1
- Fusion requests add `fusion` (`FusionConfig`) to `request`; responses add `fusion` (`FusionResult[]`)

## Not built
Analysis history. Dataset details on the About page need to be filled in.
