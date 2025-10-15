"use client"
import { useParking } from "../context/parking-context"

export default function AppHeader() {
  const { occupiedCount, availableCount, reservedCount, state, reset } = useParking()
  const total = state.slots.length
  const occPct = Math.round((occupiedCount / total) * 100)

  function handleLogout() {
    localStorage.removeItem("isLoggedIn")
    location.reload() // Reloads to force App.tsx to re-evaluate login state
  }

  return (
    <header className="header" role="banner">
      <div className="brand">
        <div className="brand-badge" aria-hidden>
          P
        </div>
        <div>
          <h1 className="text-balance">Vehicle Parking Management</h1>
          <div aria-live="polite">
            <span className="helper">
              Occupancy: <strong>{occPct}%</strong> • Total slots: <strong>{total}</strong>
            </span>
          </div>
        </div>
      </div>

      <div className="header-cta" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <a className="btn btn-primary" href="#check-in">
          Check In
        </a>
        <button className="btn btn-outline" onClick={reset} aria-label="Reset demo data">
          Reset
        </button>
        <button className="btn btn-secondary" onClick={handleLogout} aria-label="Log out of app">
          Logout
        </button>
      </div>
    </header>
  )
}
