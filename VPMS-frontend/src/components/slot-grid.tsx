"use client"

import { useMemo, useState, useEffect } from "react"
import { useParking } from "../context/parking-context"
import type { Slot } from "../types"

const API_BASE = "http://localhost:5000/api/parking"

export default function SlotGrid() {
  const { state, reserveSlot, cancelReservation, checkOut } = useParking()
  const [filter, setFilter] = useState<"all" | "available" | "occupied" | "reserved">("all")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [backendVehicles, setBackendVehicles] = useState<any[]>([])

  // Fetch vehicles from backend on component mount
  useEffect(() => {
    fetchVehicles()
    // Poll every 10 seconds to keep data fresh
    const interval = setInterval(fetchVehicles, 10000)
    
    // Listen for refresh events from CheckInForm
    const handleRefresh = () => fetchVehicles()
    window.addEventListener('refreshSlots', handleRefresh)
    
    return () => {
      clearInterval(interval)
      window.removeEventListener('refreshSlots', handleRefresh)
    }
  }, [])

  async function fetchVehicles() {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const res = await fetch(`${API_BASE}/vehicles`, {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      })

      if (!res.ok) throw new Error("Failed to fetch vehicles")
      
      const vehicles = await res.json()
      setBackendVehicles(vehicles)
      setError("")
    } catch (err) {
      console.error(err)
      // Don't show error on silent refresh
    }
  }

  async function handleCheckIn(slotId: number) {
    const plateNumber = prompt("Enter vehicle plate number:")
    if (!plateNumber) return

    const vehicleType = prompt("Enter vehicle type (car/bike/truck):") || "car"

    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      
      const res = await fetch(`${API_BASE}/checkin`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plateNumber: plateNumber.toUpperCase(),
          type: vehicleType,
          slotNumber: slotId
        })
      })

      const data = await res.json()
      
      if (res.ok) {
        alert(`Vehicle ${plateNumber} checked in successfully!`)
        await fetchVehicles() // Refresh backend data
      } else {
        alert(data.message || "Check-in failed")
      }
      
      setLoading(false)
    } catch (err) {
      console.error(err)
      alert("Server error during check-in")
      setLoading(false)
    }
  }

  async function handleBackendCheckout(slot: Slot) {
    if (!slot.vehiclePlate) return

    const confirm = window.confirm(
      `Check out vehicle ${slot.vehiclePlate}?`
    )
    if (!confirm) return

    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      
      const res = await fetch(`${API_BASE}/checkout`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plateNumber: slot.vehiclePlate
        })
      })

      const data = await res.json()
      
      setLoading(false)
    } catch (err) {
      console.error(err)
      alert("Server error during check-out")
      setLoading(false)
    }
  }

  // Merge backend data with frontend slots
  const mergedSlots = useMemo(() => {
    return state.slots.map((slot) => {
      // Check if this slot is occupied in backend
      const backendVehicle = backendVehicles.find(
        v => v.slotNumber === slot.id && v.status === "Parked"
      )
      
      if (backendVehicle) {
        return {
          ...slot,
          status: "occupied" as const,
          vehiclePlate: backendVehicle.plateNumber,
          isFromBackend: true
        }
      }
      
      return slot
    })
  }, [state.slots, backendVehicles])

  const slots = useMemo(() => {
    return mergedSlots.filter((s) => (filter === "all" ? true : s.status === filter))
  }, [mergedSlots, filter])

  return (
    <section
      className="card"
      aria-label="Parking Slots"
      style={{
        padding: "2rem",
        borderRadius: "1rem",
        background: "#ffffff",
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
      }}
    >
      {/* Header Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          gap: "1rem"
        }}
      >
        <h2 style={{ fontSize: "1.5rem", margin: 0, color: "#222" }}>Parking Slots</h2>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
          <button
            onClick={fetchVehicles}
            disabled={loading}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "8px",
              border: "none",
              background: "#3b82f6",
              color: "white",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <label htmlFor="slot-filter" style={{ fontWeight: 500 }}>
              Filter:
            </label>
            <select
              id="slot-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "8px",
                border: "1px solid #ccc",
                outline: "none",
                fontSize: "1rem",
              }}
            >
              <option value="all">All</option>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="reserved">Reserved</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ 
          padding: "1rem", 
          background: "#fee2e2", 
          color: "#991b1b", 
          borderRadius: "8px",
          marginBottom: "1rem"
        }}>
          {error}
        </div>
      )}

      {/* Grid Section */}
      <div
        className="slot-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: "1rem",
        }}
      >
        {slots.map((slot) => {
          const isBackendOccupied = (slot as any).isFromBackend
          
          return (
            <article
              key={slot.id}
              className="slot"
              aria-label={`Slot ${slot.id}`}
              style={{
                background: "#f9fafb",
                padding: "1rem",
                borderRadius: "10px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                textAlign: "center",
                border: isBackendOccupied ? "2px solid #3b82f6" : "none"
              }}
            >
              <div className="slot-id" style={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                #{slot.id}
                {isBackendOccupied && (
                  <span style={{ fontSize: "0.7rem", marginLeft: "0.5rem", color: "#3b82f6" }}>
                    🔗 DB
                  </span>
                )}
              </div>

              <div
                className={`badge ${slot.status}`}
                aria-live="polite"
                style={{
                  background:
                    slot.status === "available"
                      ? "#d1fae5"
                      : slot.status === "reserved"
                      ? "#fef3c7"
                      : "#fee2e2",
                  color:
                    slot.status === "available"
                      ? "#065f46"
                      : slot.status === "reserved"
                      ? "#92400e"
                      : "#991b1b",
                  padding: "0.3rem 0.7rem",
                  borderRadius: "12px",
                  fontWeight: 600,
                  display: "inline-block",
                  margin: "0.5rem 0",
                }}
              >
                {slot.status}
              </div>

              <div style={{ fontSize: "0.9rem", marginBottom: "0.5rem" }}>
                Type: <strong>{slot.type}</strong>
              </div>

              {slot.vehiclePlate && (
                <div
                  className="slot-plate"
                  style={{
                    fontSize: "0.9rem",
                    color: "#555",
                    marginBottom: "0.75rem",
                    background: "#e5e7eb",
                    padding: "0.3rem",
                    borderRadius: "6px",
                  }}
                >
                  {slot.vehiclePlate}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: "0.5rem",
                  flexWrap: "wrap",
                }}
              >
                {slot.status === "available" && (
                  <>
                    <button
                      className="btn"
                      onClick={() => handleCheckIn(slot.id)}
                      aria-label={`Check in to slot ${slot.id}`}
                      disabled={loading}
                      style={{
                        background: "#10b981",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        padding: "0.4rem 0.8rem",
                        cursor: loading ? "not-allowed" : "pointer",
                        opacity: loading ? 0.6 : 1,
                        fontSize: "0.85rem"
                      }}
                    >
                      📥 Check In
                    </button>
                    <button
                      className="btn"
                      onClick={() => reserveSlot(slot.id)}
                      aria-label={`Reserve slot ${slot.id}`}
                      style={{
                        background: "#f59e0b",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        padding: "0.4rem 0.8rem",
                        cursor: "pointer",
                        fontSize: "0.85rem"
                      }}
                    >
                      🔖 Reserve
                    </button>
                  </>
                )}
                {slot.status === "reserved" && (
                  <button
                    className="btn"
                    onClick={() => cancelReservation(slot.id)}
                    aria-label={`Cancel reservation for slot ${slot.id}`}
                    style={{
                      background: "#ef4444",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      padding: "0.4rem 0.8rem",
                      cursor: "pointer",
                      fontSize: "0.85rem"
                    }}
                  >
                    ❌ Cancel
                  </button>
                )}
                {slot.status === "occupied" && (
                  <button
                    className="btn btn-primary"
                    onClick={() => isBackendOccupied ? handleBackendCheckout(slot) : checkOut({ slotId: slot.id })}
                    aria-label={`Check out slot ${slot.id}`}
                    disabled={loading}
                    style={{
                      background: "#3b82f6",
                      color: "white",
                      border: "none",
                      borderRadius: "6px",
                      padding: "0.4rem 0.8rem",
                      cursor: loading ? "not-allowed" : "pointer",
                      opacity: loading ? 0.6 : 1,
                      fontSize: "0.85rem"
                    }}
                  >
                    📤 Check Out
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}