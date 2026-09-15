import { useEffect, useRef } from 'react'
import type { Place } from '../types'
import { isMapsLoaded } from '../loader'

interface PlaceAutocompleteProps {
  placeholder: string
  ariaLabel: string
  value: string
  onChange: (value: string) => void
  onPlaceSelected: (place: Place) => void
  disabled?: boolean
}

let sequence = 0

export function PlaceAutocomplete({
  placeholder,
  ariaLabel,
  value,
  onChange,
  onPlaceSelected,
  disabled,
}: PlaceAutocompleteProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const propsRef = useRef({ onChange, onPlaceSelected })
  propsRef.current = { onChange, onPlaceSelected }

  useEffect(() => {
    const input = inputRef.current
    if (!input || !isMapsLoaded() || disabled) return

    const autocomplete = new google.maps.places.Autocomplete(input, {
      types: ['geocode'],
      fields: ['formatted_address', 'name', 'geometry'],
    })

    const handlePlaceChanged = () => {
      const place = autocomplete.getPlace()
      const lat = place.geometry?.location?.lat()
      const lng = place.geometry?.location?.lng()
      const address = place.formatted_address ?? place.name
      if (!address || lat == null || lng == null) return

      propsRef.current.onChange(address)
      propsRef.current.onPlaceSelected({
        id: `place-${Date.now()}-${sequence++}`,
        name: place.name && place.name !== address ? place.name : address,
        address,
        lat,
        lng,
      })
    }

    autocomplete.addListener('place_changed', handlePlaceChanged)
    return () => google.maps.event.clearInstanceListeners(autocomplete)
  }, [disabled])

  return (
    <input
      ref={inputRef}
      type="text"
      className="autocomplete-input"
      placeholder={placeholder}
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    />
  )
}