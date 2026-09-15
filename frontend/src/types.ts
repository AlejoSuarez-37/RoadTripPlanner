export interface Place {
  id: string
  name: string
  address: string
  lat: number
  lng: number
}

export interface RouteLegSummary {
  startName: string
  endName: string
  distance: string
  duration: string
}

export interface RoutePlan {
  orderIndexes: number[]
  totalDistance: string
  totalDuration: string
  legs: RouteLegSummary[]
  shownOrder: string[]
}

export type MapsStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'no-key'
  | 'error'