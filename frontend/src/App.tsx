import { useState } from 'react'
import { useGoogleMaps } from './hooks/useGoogleMaps'
import { PlaceAutocomplete } from './components/PlaceAutocomplete'
import { DestinationList } from './components/DestinationList'
import { MapView } from './components/MapView'
import { RouteSummary } from './components/RouteSummary'
import type { Place, RoutePlan, RouteLegSummary } from './types'

function metersToMiles(meters: number): string {
  return `${(meters / 1609.344).toFixed(1)} mi`
}

function secondsToDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.round((seconds % 3600) / 60)
  if (hours > 0) return `${hours} hr ${minutes} min`
  return `${minutes} min`
}

export default function App() {
  const { status, retry } = useGoogleMaps()
  const mapReady = status === 'ready'

  const [origin, setOrigin] = useState<Place | null>(null)
  const [originText, setOriginText] = useState('')
  const [places, setPlaces] = useState<Place[]>([])
  const [searchText, setSearchText] = useState('')
  const [route, setRoute] = useState<RoutePlan | null>(null)
  const [routePath, setRoutePath] = useState<google.maps.LatLngLiteral[] | null>(null)
  const [planning, setPlanning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const clearRoute = () => {
    setRoute(null)
    setRoutePath(null)
  }

  const handleOriginSelected = (place: Place) => {
    setOrigin(place)
    clearRoute()
  }

  const handleClearOrigin = () => {
    setOrigin(null)
    setOriginText('')
    clearRoute()
  }

  const handleAddDestination = (place: Place) => {
    setSearchText('')
    setPlaces((prev) => [...prev, place])
    clearRoute()
  }

  const handleRemoveDestination = (id: string) => {
    setPlaces((prev) => prev.filter((p) => p.id !== id))
    clearRoute()
  }

  const handleReorder = (from: number, to: number) => {
    setPlaces((prev) => {
      const next = [...prev]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
    clearRoute()
  }

  const planRoute = () => {
    if (!mapReady || !origin || places.length === 0) {
      setError(origin ? 'Add at least one destination first.' : 'Set a starting point first.')
      return
    }

    setPlanning(true)
    setError(null)

    const directions = new google.maps.DirectionsService()
    const stopPlaces = places.slice(0, -1)
    const lastPlace = places[places.length - 1]

    const waypoints: google.maps.DirectionsWaypoint[] = stopPlaces.map((p) => ({
      location: { lat: p.lat, lng: p.lng },
      stopover: true,
    }))

    const request: google.maps.DirectionsRequest = {
      origin: { lat: origin.lat, lng: origin.lng },
      destination: { lat: lastPlace.lat, lng: lastPlace.lng },
      waypoints,
      optimizeWaypoints: waypoints.length >= 2,
      travelMode: google.maps.TravelMode.DRIVING,
      unitSystem: google.maps.UnitSystem.IMPERIAL,
    }

    directions
      .route(request)
      .then((result) => {
        const best = result.routes[0]

        const legs: RouteLegSummary[] = best.legs.map((leg) => ({
          startName: leg.start_address,
          endName: leg.end_address,
          distance: leg.distance ? metersToMiles(leg.distance.value) : '—',
          duration: leg.duration ? secondsToDuration(leg.duration.value) : '—',
        }))

        const totalDistance = best.legs.reduce((sum, leg) => sum + (leg.distance?.value ?? 0), 0)
        const totalDuration = best.legs.reduce((sum, leg) => sum + (leg.duration?.value ?? 0), 0)

        const waypointOrder =
          best.waypoint_order ?? stopPlaces.map((_, i) => i)

        const shownOrder = [
          origin?.name ?? 'Start',
          ...waypointOrder.map((i) => stopPlaces[i].name),
          lastPlace.name,
        ]

        const path = best.overview_path.map((p) => ({
          lat: p.lat(),
          lng: p.lng(),
        }))

        setRoute({
          orderIndexes: waypointOrder,
          totalDistance: metersToMiles(totalDistance),
          totalDuration: secondsToDuration(totalDuration),
          legs,
          shownOrder,
        })
        setRoutePath(path)
      })
      .catch((err: unknown) => {
        console.error('Directions request failed:', err)
        setError(
          'Could not plan the route. Check your API key, billing, and that all places are routable.',
        )
      })
      .finally(() => setPlanning(false))
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Road Trip Planner</h1>
        <p>Add stops, drag to reorder them, then find the best route in one click.</p>
      </header>

      {status === 'no-key' && (
        <section className="card notice warning">
          <h2>Missing Google Maps API key</h2>
          <p>
            Create a key in the{' '}
            <a href="https://console.cloud.google.com/google/maps-apis" target="_blank" rel="noreferrer">
              Google Cloud Console
            </a>{' '}
            with the <em>Maps JavaScript</em>, <em>Places</em> and <em>Directions</em> APIs enabled, then set it in{' '}
            <code>frontend/.env</code> as <code>VITE_GOOGLE_MAPS_API_KEY=...</code> and reload.
          </p>
        </section>
      )}

      {status === 'error' && (
        <section className="card notice warning">
          <h2>Could not load Google Maps</h2>
          <p>
            The API key was rejected. Make sure the key is valid, the Services are enabled, and billing
            is active. Retry after fixing it.
          </p>
          <button className="btn" onClick={retry}>
            Retry
          </button>
        </section>
      )}

      <section className="layout">
        <div className="panel">
          <div className="card">
            <h2>Starting point</h2>
            <PlaceAutocomplete
              placeholder="Search your home or start city…"
              ariaLabel="Starting point search"
              value={originText}
              onChange={setOriginText}
              onPlaceSelected={handleOriginSelected}
              disabled={!mapReady}
            />
            {origin && (
              <div className="chip">
                <span>
                  <strong>{origin.name}</strong> · {origin.address}
                </span>
                <button type="button" className="icon-btn" aria-label="Clear starting point" onClick={handleClearOrigin}>
                  x
                </button>
              </div>
            )}
          </div>

          <div className="card">
            <h2>Destinations ({places.length})</h2>
            <PlaceAutocomplete
              placeholder="Search a destination to add…"
              ariaLabel="Destination search"
              value={searchText}
              onChange={setSearchText}
              onPlaceSelected={handleAddDestination}
              disabled={!mapReady}
            />
            <DestinationList places={places} onReorder={handleReorder} onRemove={handleRemoveDestination} />

            <button
              className="btn primary"
              onClick={planRoute}
              disabled={!mapReady || planning || !origin || places.length === 0}
            >
              {planning ? 'Planning…' : 'Plan best route'}
            </button>
          </div>

          {error && <p className="error">{error}</p>}
          {route && !error && <RouteSummary route={route} />}
        </div>

        <div className="map-wrap">
          <MapView places={places} routePath={routePath} />
        </div>
      </section>
    </main>
  )
}