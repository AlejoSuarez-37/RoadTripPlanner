import { Loader } from '@googlemaps/js-api-loader'
import { getMapsApiKey } from './apiKey'

let loaderPromise: Promise<typeof google> | null = null

/** Loads the Google Maps JavaScript API once and returns the `google` namespace. */
export function loadGoogleMaps(): Promise<typeof google> {
  if (loaderPromise) return loaderPromise

  const apiKey = getMapsApiKey()
  if (!apiKey) return Promise.reject(new Error('missing-api-key'))

  const loader = new Loader({
    apiKey,
    version: 'weekly',
    libraries: ['places'],
  })

  loaderPromise = loader.load()
  return loaderPromise
}

export function isMapsLoaded(): boolean {
  return typeof window !== 'undefined' && !!window.google?.maps
}