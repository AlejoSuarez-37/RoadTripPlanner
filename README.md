# RoadTripPlanner

Plan a road trip in the browser: search destinations, drag to reorder them, then let Google Maps compute the optimal route (traveling-salesman style waypoint optimization).

Pure client-side React + TypeScript app (Vite). No backend required — the Google Maps JavaScript API does autocomplete, routing and rendering directly in the browser.

## Getting started

1. **Get a Google Maps API key**

   - Go to the [Google Cloud Console](https://console.cloud.google.com/google/maps-apis)
   - Create/select a project and enable these APIs: **Maps JavaScript API**, **Places API**, **Directions API**
   - Billing must be enabled on the account for API calls to work
   - Create an API key and **restrict it to HTTP referrers** (add `http://localhost:*` for local dev) so it stays safe in the client bundle

2. **Configure the key**

   ```bash
   cd frontend
   cp .env.example .env   # then edit .env and set VITE_GOOGLE_MAPS_API_KEY=your-key
   ```

3. **Install and run**

   ```bash
   npm install
   npm run dev
   ```

   Open the printed URL.

## Usage

1. Set the **starting point** using the search box (e.g. your home city).
2. Search and pick **destinations** to add stops.
3. **Drag** stops around the list to set your preferred order (delete with the × button).
4. Click **Plan best route**. Google reorders the middle stops to minimize total driving time, then draws the optimized route and markers on the map.
5. The summary card shows total distance, total duration, the optimized stop order, and a per-leg breakdown.

## Notes & limits

- `optimizeWaypoints` (Google's TSP heuristic) supports up to **~23 intermediate stops** per request.
- The API key ships in the browser bundle — always key-restrict by referrer in the Console.
- The first destination is pinned as the trip's final stop; everything in between is optimized.
- `backend/` is intentionally unused; no server is needed.