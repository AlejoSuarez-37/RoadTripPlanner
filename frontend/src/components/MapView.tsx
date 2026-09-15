import { useEffect, useRef } from 'react'
import type { Place } from '../types'
import { isMapsLoaded } from '../loader'

interface MapViewProps {
  places: Place[]
  routePath: google.maps.LatLngLiteral[] | null
}

const DEFAULT_CENTER: google.maps.LatLngLiteral = { lat: 39.5, lng: -98.35 }

export function MapView({ places, routePath }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const polylineRef = useRef<google.maps.Polyline | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el || !isMapsLoaded()) return

    const map = new google.maps.Map(el, {
      zoom: 4,
      center: DEFAULT_CENTER,
    })
    mapRef.current = map

    return () => {
      markersRef.current.forEach((m) => m.setMap(null))
      markersRef.current = []
      polylineRef.current?.setMap(null)
      polylineRef.current = null
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    markersRef.current.forEach((m) => m.setMap(null))
    markersRef.current = places.map((place, i) => {
      const marker = new google.maps.Marker({
        map,
        position: { lat: place.lat, lng: place.lng },
        label: String(i + 1),
        title: place.name,
      })
      marker.addListener('click', () => {
        marker.getAnimation() !== google.maps.Animation.BOUNCE
          ? marker.setAnimation(google.maps.Animation.BOUNCE)
          : marker.setAnimation(null)
        window.setTimeout(() => marker.setAnimation(null), 2000)
      })
      return marker
    })

    if (places.length > 0) {
      const bounds = new google.maps.LatLngBounds()
      places.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }))
      map.fitBounds(bounds)
    }
  }, [places])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    polylineRef.current?.setMap(null)
    polylineRef.current = null

    if (routePath && routePath.length > 0) {
      const polyline = new google.maps.Polyline({
        path: routePath,
        strokeColor: '#1a73e8',
        strokeOpacity: 0.9,
        strokeWeight: 5,
        map,
      })
      polylineRef.current = polyline

      const bounds = new google.maps.LatLngBounds()
      routePath.forEach((p) => bounds.extend(p))
      map.fitBounds(bounds)
    }
  }, [routePath])

  return <div className="map" ref={containerRef} />
}