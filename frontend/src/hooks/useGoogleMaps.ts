import { useCallback, useEffect, useState } from 'react'
import type { MapsStatus } from '../types'
import { getMapsApiKey } from '../apiKey'
import { loadGoogleMaps } from '../loader'

export function useGoogleMaps(): { status: MapsStatus; retry: () => void } {
  const [status, setStatus] = useState<MapsStatus>(() =>
    getMapsApiKey() ? 'loading' : 'no-key',
  )

  const load = useCallback(() => {
    if (!getMapsApiKey()) {
      setStatus('no-key')
      return
    }
    setStatus('loading')
    loadGoogleMaps()
      .then(() => setStatus('ready'))
      .catch((err: unknown) => {
        console.error('Failed to load Google Maps API:', err)
        setStatus('error')
      })
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { status, retry: load }
}