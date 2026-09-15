import type { RoutePlan } from '../types'

export function RouteSummary({ route }: { route: RoutePlan }) {
  return (
    <section className="card">
      <h2>Best route</h2>
      <p className="route-totals">
        <span className="badge">{route.totalDistance}</span>
        <span className="badge">{route.totalDuration}</span>
      </p>

      <h3>Optimized order</h3>
      <ol className="route-order">
        {route.shownOrder.map((name, i) => (
          <li key={`${name}-${i}`}>
            <span className="dest-index">{i + 1}</span>
            {name}
          </li>
        ))}
      </ol>

      <h3>Legs</h3>
      <ul className="route-legs">
        {route.legs.map((leg, i) => (
          <li key={i}>
            <span className="leg-route">
              {leg.startName} → {leg.endName}
            </span>
            <span className="leg-meta">
              {leg.distance} · {leg.duration}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}